import type { NextResponse } from "next/server";
import { ACCESS_COOKIE, ACCESS_TTL, REFRESH_COOKIE, REFRESH_PATH, REFRESH_TTL } from "./token";

const secure = process.env.NODE_ENV === "production";

export function setAuthCookies(res: NextResponse, t: { access: string; refresh: string }) {
  res.cookies.set(ACCESS_COOKIE, t.access, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: ACCESS_TTL });
  // Strict + scoped path: the refresh token is only ever sent to /api/admin/auth/*, from this site
  res.cookies.set(REFRESH_COOKIE, t.refresh, { httpOnly: true, secure, sameSite: "strict", path: REFRESH_PATH, maxAge: REFRESH_TTL });
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(ACCESS_COOKIE, "", { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 0 });
  res.cookies.set(REFRESH_COOKIE, "", { httpOnly: true, secure, sameSite: "strict", path: REFRESH_PATH, maxAge: 0 });
}
