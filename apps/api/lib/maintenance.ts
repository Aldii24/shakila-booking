import { timingSafeEqual } from "node:crypto";
import { getIntegrationMode } from "@booking/validation";

export function authorizedMaintenanceRequest(request: Request) {
  if (getIntegrationMode().backgroundJobMode !== "request") return false;
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32) return false;
  const provided = request.headers.get("authorization");
  if (!provided?.startsWith("Bearer ")) return false;
  const supplied = Buffer.from(provided.slice(7));
  const expected = Buffer.from(secret);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}
