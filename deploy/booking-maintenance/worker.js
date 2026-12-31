export default {
  async fetch() {
    return new Response("Scheduled maintenance only", { status: 404 });
  },
  async scheduled(_controller, env) {
    const url = new URL("/api/v1/internal/maintenance", env.API_URL);
    if (url.protocol !== "https:" || !env.CRON_SECRET || env.CRON_SECRET.length < 32) {
      throw new Error("Maintenance configuration is incomplete");
    }
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.CRON_SECRET}` },
      redirect: "manual",
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) throw new Error(`Maintenance API returned HTTP ${response.status}`);
    console.log("Booking maintenance completed", await response.json());
  },
};
