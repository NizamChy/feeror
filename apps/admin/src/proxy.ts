import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "@feeror/auth";

/** Optimistic gate: bounce visitors without a session cookie. Real role checks run on the server. */
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request, { cookiePrefix: "feeror" })) {
    const url = new URL("/login", request.url);
    if (request.nextUrl.pathname !== "/") {
      url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    }
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!login|setup|api/auth|_next|seed|icon.svg|favicon.ico).*)"],
};
