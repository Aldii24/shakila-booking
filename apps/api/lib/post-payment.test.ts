import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@booking/email", () => ({ prepareConfirmationEmail: vi.fn() }));
vi.mock("@booking/invoice", () => ({ prepareInvoice: vi.fn() }));
vi.mock("./inngest", () => ({ inngest: { send: vi.fn() } }));

import { inngest } from "./inngest";
import { prepareInvoice } from "@booking/invoice";
import { prepareConfirmationEmail } from "@booking/email";
import { completePostPayment } from "./post-payment";

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("post-payment with email disabled", () => {
  it("still queues invoice generation and reports email as disabled", async () => {
    vi.stubEnv("APP_MODE", "production");
    vi.stubEnv("EMAIL_PROVIDER", "disabled");
    vi.stubEnv("BACKGROUND_JOB_MODE", "inngest");
    expect(await completePostPayment("booking-id")).toEqual({ mode: "async", invoice: "queued", email: "disabled" });
    expect(inngest.send).toHaveBeenCalledWith({ name: "booking/payment.confirmed", data: { bookingId: "booking-id" } });
  });

  it("does not report an email failure when invoice dispatch fails", async () => {
    vi.stubEnv("APP_MODE", "production");
    vi.stubEnv("EMAIL_PROVIDER", "disabled");
    vi.stubEnv("BACKGROUND_JOB_MODE", "inngest");
    vi.mocked(inngest.send).mockRejectedValueOnce(new Error("Dispatch unavailable"));
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(await completePostPayment("booking-id")).toEqual({ mode: "async", invoice: "failed", email: "disabled" });
    } finally { errorLog.mockRestore(); }
  });

  it("generates the production invoice without contacting Inngest in request mode", async () => {
    vi.stubEnv("APP_MODE", "production");
    vi.stubEnv("EMAIL_PROVIDER", "disabled");
    vi.stubEnv("BACKGROUND_JOB_MODE", "request");
    expect(await completePostPayment("booking-id")).toEqual({ mode: "request", invoice: "ready", email: "disabled" });
    expect(prepareInvoice).toHaveBeenCalledWith("booking-id");
    expect(inngest.send).not.toHaveBeenCalled();
  });

  it("keeps a verified payment successful when invoice storage fails", async () => {
    vi.stubEnv("APP_MODE", "production");
    vi.stubEnv("EMAIL_PROVIDER", "disabled");
    vi.stubEnv("BACKGROUND_JOB_MODE", "request");
    vi.mocked(prepareInvoice).mockRejectedValueOnce(new Error("Storage unavailable"));
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(await completePostPayment("booking-id")).toEqual({ mode: "request", invoice: "failed", email: "disabled" });
      expect(prepareConfirmationEmail).toHaveBeenCalled();
      expect(inngest.send).not.toHaveBeenCalled();
    } finally { errorLog.mockRestore(); }
  });
});
