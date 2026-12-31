import { NextResponse } from "next/server";
import { expireDueBookings } from "@booking/booking";
import { authorizedMaintenanceRequest } from "@/lib/maintenance";
import { failure } from "@/lib/http";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST(request: Request) {
  if (!authorizedMaintenanceRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const { expiredCount } = await expireDueBookings();
    return NextResponse.json({ expiredCount }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const response = failure(error);
    response.headers.set("Cache-Control", "no-store");
    return response;
  }
}
