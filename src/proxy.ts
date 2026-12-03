import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifyAccessToken } from "@/lib/jwt";

/**
 * Optimistic auth check for the admin area. The real authorization check
 * happens again in the admin layout, server actions and API routes.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const isAuthed = Boolean(await verifyAccessToken(token));
  const isLoginPage = pathname === "/admin/login";

  if (isLoginPage && isAuthed) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (!isLoginPage && !isAuthed) {
    const loginUrl = new URL("/admin/login", request.url);
    const response = NextResponse.redirect(loginUrl);
    if (token) response.cookies.delete(ADMIN_COOKIE); // expired / tampered token
    return response;
  }

  const response = NextResponse.next();
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
