import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@booking/booking", () => ({
  expireDueBookings: vi.fn(async () => ({ expiredCount: 2, bookingIds: ["private-id"] })),
  DomainError: class DomainError extends Error {},
}));

import { expireDueBookings } from "@booking/booking";
import { POST } from "../app/api/v1/internal/maintenance/route";

const secret = "s".repeat(64);
const request = (authorization?: string) => new Request("https://api.example.com/api/v1/internal/maintenance", {
  method: "POST", headers: authorization ? { Authorization: authorization } : {},
});

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("scheduled booking maintenance", () => {
  it("rejects missing, wrong, and short credentials before any booking mutation", async () => {
    vi.stubEnv("BACKGROUND_JOB_MODE", "request");
    vi.stubEnv("CRON_SECRET", secret);
    for (const auth of [undefined, "Bearer wrong", `Bearer ${"x".repeat(64)}`]) {
      expect((await POST(request(auth))).status).toBe(401);
    }
    vi.stubEnv("CRON_SECRET", "short");
    expect((await POST(request("Bearer short"))).status).toBe(401);
    expect(expireDueBookings).not.toHaveBeenCalled();
  });

  it("disables the endpoint for Inngest deployments", async () => {
    vi.stubEnv("BACKGROUND_JOB_MODE", "inngest");
    vi.stubEnv("CRON_SECRET", secret);
    expect((await POST(request(`Bearer ${secret}`))).status).toBe(401);
    expect(expireDueBookings).not.toHaveBeenCalled();
  });

  it("delegates to the existing domain service and returns only the count without caching", async () => {
    vi.stubEnv("BACKGROUND_JOB_MODE", "request");
    vi.stubEnv("CRON_SECRET", secret);
    const response = await POST(request(`Bearer ${secret}`));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ expiredCount: 2 });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(expireDueBookings).toHaveBeenCalledOnce();
  });
});
