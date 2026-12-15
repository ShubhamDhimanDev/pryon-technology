import { NextResponse, type NextRequest } from "next/server";

/**
 * A quick first check: visitors with no admin cookie go straight to the sign-in page.
 * It is not the security boundary. Every admin page, action and route checks the session
 * against the database itself.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname !== "/admin/login" && !request.cookies.has("pryon_admin")) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
