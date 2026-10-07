import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { isGroupHost } from "./lib/site-hosts";

export function proxy(request: NextRequest) {
  if (isGroupHost(request.headers)) {
    return NextResponse.rewrite(new URL("/group", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/",
};
