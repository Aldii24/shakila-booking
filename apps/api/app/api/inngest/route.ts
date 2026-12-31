import {serve} from "inngest/next";
import {inngest} from "@/lib/inngest";
import {bookingFunctions} from "@/lib/jobs";
import { getIntegrationMode } from "@booking/validation";
const handlers = serve({client:inngest,functions:bookingFunctions});
export const GET = (...args: Parameters<typeof handlers.GET>) => getIntegrationMode().backgroundJobMode === "inngest"
  ? handlers.GET(...args) : new Response(null, { status: 404 });
export const POST = (...args: Parameters<typeof handlers.POST>) => getIntegrationMode().backgroundJobMode === "inngest"
  ? handlers.POST(...args) : new Response(null, { status: 404 });
export const PUT = (...args: Parameters<typeof handlers.PUT>) => getIntegrationMode().backgroundJobMode === "inngest"
  ? handlers.PUT(...args) : new Response(null, { status: 404 });
