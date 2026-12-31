import { verifyBookingAccessToken } from "@booking/booking";
import { submitManualPaymentProof } from "@booking/payment";
import { paymentProofRequestSchema } from "@booking/contracts";
import { accessSecret, bearer, body, failure, ok } from "@/lib/http";
import { verifyHuman } from "@/lib/human-verification";
import { notifyAdminPaymentProofSubmitted } from "@/lib/push";

const proofSchema = paymentProofRequestSchema(process.env.VERCEL === "1");

export async function POST(
  request: Request,
  { params }: { params: Promise<{ bookingCode: string }> },
) {
  try {
    const { bookingCode } = await params;
    const access = verifyBookingAccessToken(
      bearer(request),
      accessSecret(),
      bookingCode,
      "payment:create",
    );
    const input = proofSchema.parse(await body(request));
    await verifyHuman(input.turnstileToken, request, "payment_proof");
    const result = await submitManualPaymentProof(bookingCode, access.bookingId, input);
    await notifyAdminPaymentProofSubmitted(bookingCode);
    return ok(result, 201);
  } catch (error) {
    return failure(error);
  }
}
