const api = "http://localhost:3003/api/v1";

async function check(name, url, verify, options) {
  try {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(90_000) });
    await verify(response);
    console.log(`OK ${name}`);
    return true;
  } catch (error) {
    console.error(`GAGAL ${name} (${url}) — ${error.message}`);
    process.exitCode = 1;
    return false;
  }
}

function expectStatus(response, expected) {
  if (response.status !== expected) throw new Error(`HTTP ${response.status}, seharusnya ${expected}`);
}

const demo = await check("Central API (mode demo)", `${api}/health`, async (response) => {
  expectStatus(response, 200);
  const health = await response.json();
  if (health.status !== "ok" || health.mode !== "demo") throw new Error("Periksa APP_MODE=demo di .env.local");
});

if (demo) {
  let accommodationSlug;
  const pages = [
    ["Glamping", "http://localhost:3000/"],
    ["Kalender Glamping", "http://localhost:3000/availability"],
    ["Shakila Grup", "http://localhost:3000/group"],
    ["Jeep", "http://localhost:3001/"],
    ["Kalender Jeep", "http://localhost:3001/availability"],
    ["Login Admin", "http://localhost:3002/login"],
  ];
  const catalogs = [
    ["Katalog akomodasi", "/public/glamping/types"],
    ["Katalog bundling", "/public/glamping/bundles"],
    ["Katalog Jeep", "/public/jeep/packages"],
  ];
  for (const [name, url] of pages) {
    await check(name, url, async (response) => {
      expectStatus(response, 200);
      await response.body?.cancel();
    });
  }
  for (const [name, path] of catalogs) {
    await check(name, `${api}${path}`, async (response) => {
      expectStatus(response, 200);
      const { data } = await response.json();
      if (!Array.isArray(data) || data.length === 0) throw new Error("Katalog kosong. Periksa seed database development.");
      if (path === "/public/glamping/types") accommodationSlug = data[0].slug;
    });
  }
  await check("Validasi pembuatan booking", `${api}/public/bookings`, async (response) => {
    expectStatus(response, 400);
    const { error } = await response.json();
    if (error?.code !== "VALIDATION_ERROR") throw new Error("Respons validasi booking tidak sesuai");
  }, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
  await check("Proteksi Admin", `${api}/admin/dashboard/overview`, async (response) => {
    expectStatus(response, 401);
    const { error } = await response.json();
    if (error?.code !== "UNAUTHORIZED") throw new Error("Respons autentikasi Admin tidak sesuai");
  });

  if (accommodationSlug) {
    const jakartaDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", dateStyle: "short" });
    const futureDate = (days) => jakartaDate.format(new Date(Date.now() + days * 86_400_000));
    await check("Penawaran harga Glamping", `${api}/public/bookings/quote`, async (response) => {
      expectStatus(response, 200);
      const { data } = await response.json();
      if (!Number.isInteger(data?.requiredDpAmount) || data.requiredDpAmount < 1) throw new Error("Nominal DP tidak valid");
    }, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        business: "glamping",
        productSlug: accommodationSlug,
        checkInDate: futureDate(7),
        checkOutDate: futureDate(8),
        quantity: 1,
        guestCount: 1,
      }),
    });
  }

  const email = process.env.DEMO_ADMIN_EMAIL;
  const password = process.env.DEMO_ADMIN_PASSWORD;
  if (!email || !password) {
    console.error("GAGAL Login Admin — periksa DEMO_ADMIN_EMAIL dan DEMO_ADMIN_PASSWORD di .env.local");
    process.exitCode = 1;
  } else {
    let sessionCookie;
    await check("Masuk dengan akun demo", `${api}/admin/auth/login`, async (response) => {
      expectStatus(response, 200);
      sessionCookie = response.headers.getSetCookie()[0]?.split(";", 1)[0];
      if (!sessionCookie) throw new Error("Cookie sesi Admin tidak tersedia");
      await response.body?.cancel();
    }, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:3002" },
      body: JSON.stringify({ email, password }),
    });

    if (sessionCookie) {
      for (const [format, signature] of [["pdf", "%PDF"], ["xlsx", "PK"]]) {
        await check(`Ekspor laporan ${format.toUpperCase()}`, `${api}/admin/reports?business=accommodation&period=this_month&format=${format}`, async (response) => {
          expectStatus(response, 200);
          const file = Buffer.from(await response.arrayBuffer());
          if (file.subarray(0, signature.length).toString() !== signature) throw new Error("Format unduhan tidak sesuai");
        }, { headers: { Cookie: sessionCookie } });
      }
    }
  }
}
