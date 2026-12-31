import { describe, expect, it } from "vitest";
import { paymentProofRequestSchema, paymentProofUploadLimits } from "./index.js";

const proof = {
  claimedAmount: 500_000,
  fileName: "bukti.png",
  mimeType: "image/png",
  fileSize: 1,
  fileDataBase64: "AA==",
};

describe("payment proof transport limits", () => {
  it("rejects uploads above the Vercel limit while preserving the VPS allowance", () => {
    const input = { ...proof, fileSize: 3 * 1024 * 1024 + 1 };
    expect(paymentProofRequestSchema(true).safeParse(input).success).toBe(false);
    expect(paymentProofRequestSchema(false).safeParse(input).success).toBe(true);
    expect(paymentProofRequestSchema(false).safeParse({ ...proof, fileSize: 5 * 1024 * 1024 + 1 }).success).toBe(false);
  });

  it("keeps a maximum-size base64 upload below Vercel's request payload limit", () => {
    const { maxBytes } = paymentProofUploadLimits(true);
    const payload = {
      ...proof,
      fileName: "b".repeat(251) + ".png",
      fileSize: maxBytes,
      fileDataBase64: "AAAA".repeat(maxBytes / 3),
      turnstileToken: "t".repeat(2048),
    };
    expect(paymentProofRequestSchema(true).safeParse(payload).success).toBe(true);
    // All fixture characters are ASCII, so string length equals UTF-8 bytes.
    const json = JSON.stringify(payload);
    expect(json).toMatch(/^[ -~]*$/);
    expect(json.length).toBeLessThan(4_500_000);
    expect(paymentProofRequestSchema(true).safeParse({
      ...payload, fileDataBase64: payload.fileDataBase64 + "AAAA",
    }).success).toBe(false);
  });
});
