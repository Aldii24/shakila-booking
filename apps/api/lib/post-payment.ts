import { prepareConfirmationEmail } from "@booking/email";
import { prepareInvoice } from "@booking/invoice";
import { getIntegrationMode } from "@booking/validation";
import { inngest } from "./inngest";

export async function completePostPayment(bookingId: string) {
  const mode = getIntegrationMode();
  if (mode.backgroundJobMode === "inngest") {
    try {
      await inngest.send({ name: "booking/payment.confirmed", data: { bookingId } });
      return {mode:"async" as const,invoice:"queued" as const,email:mode.emailProvider === "disabled" ? "disabled" as const : "queued" as const};
    } catch (error) {
      console.error("Post-payment job dispatch failed", error instanceof Error ? error.message : "Unknown error");
      return {mode:"async" as const,invoice:"failed" as const,email:mode.emailProvider === "disabled" ? "disabled" as const : "failed" as const};
    }
  }
  if (mode.backgroundJobMode === "inline" && mode.appMode !== "demo") throw new Error("Inline post-payment requires APP_MODE=demo.");
  let invoice: "ready" | "failed" = "ready";
  let email: "preview" | "sent" | "failed" | "disabled" = mode.emailProvider === "disabled" ? "disabled" : mode.emailProvider === "resend" ? "sent" : "preview";
  try { await prepareInvoice(bookingId); } catch (error) {
    invoice = "failed";
    console.error("Post-payment invoice generation failed", error instanceof Error ? error.message : "Unknown error");
  }
  try { await prepareConfirmationEmail(bookingId); } catch (error) {
    email = "failed";
    console.error("Post-payment email preparation failed", error instanceof Error ? error.message : "Unknown error");
  }
  return {mode:mode.backgroundJobMode,invoice,email};
}
