import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_ROUTES = new Set(["/", "/login", "/signup"]);
const PROTECTED_PREFIXES = ["/dashboard", "/snippets", "/settings", "/help"];

function isJwtFormatAndNotExpired(token: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  try {
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded)) as { exp?: unknown };

    if (typeof payload.exp === "number") {
      return payload.exp * 1000 > Date.now();
    }

    return true;
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rawToken = request.cookies.get("token")?.value;
  const hasValidToken = Boolean(rawToken && isJwtFormatAndNotExpired(rawToken));

  if (AUTH_ROUTES.has(pathname)) {
    if (hasValidToken) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    if (rawToken && !hasValidToken) {
      const response = NextResponse.next();
      response.cookies.delete("token");
      return response;
    }
    return NextResponse.next();
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );

  if (isProtected && !hasValidToken) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    if (rawToken) {
      response.cookies.delete("token");
    }
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/signup",
    "/dashboard/:path*",
    "/snippets/:path*",
    "/settings/:path*",
    "/help/:path*",
  ],
};
