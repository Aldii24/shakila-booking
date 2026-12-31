import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@booking/database", () => ({ getDb: vi.fn(() => { throw new Error("Unexpected database access"); }) }));
vi.mock("resend", () => ({ Resend: vi.fn(() => { throw new Error("Unexpected email delivery"); }) }));

import { getDb } from "@booking/database";
import { Resend } from "resend";
import { prepareConfirmationEmail } from "./index";

afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("disabled confirmation email", () => {
  it("skips delivery and EMAIL_SENT persistence without requiring database or Resend credentials", async () => {
    vi.stubEnv("APP_MODE", "production");
    vi.stubEnv("EMAIL_PROVIDER", "disabled");
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("RESEND_FROM_EMAIL", "");

    expect(await prepareConfirmationEmail("booking-id")).toEqual({
      delivered: false, provider: "DISABLED", skipped: true,
    });
    expect(getDb).not.toHaveBeenCalled();
    expect(Resend).not.toHaveBeenCalled();
  });
});
