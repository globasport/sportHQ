// Exchanges the refresh cookie for a new access + refresh cookie pair.
//  POST -> used by the browser's fetch() wrapper and the session keeper (returns JSON)
//  GET  -> used by middleware when a page is requested with an expired access token (redirects back)
import { NextResponse, type NextRequest } from "next/server";
import { clearAuthCookies, setAuthCookies } from "@/lib/auth-cookies";
import { sameOrigin } from "@/lib/request";
import { rotateSession } from "@/lib/sessions";
import { REFRESH_COOKIE } from "@/lib/token";

async function rotate(req: NextRequest) {
  try {
    return await rotateSession(req.cookies.get(REFRESH_COOKIE)?.value, req.headers.get("user-agent") ?? "");
  } catch (e) {
    console.error("[auth] refresh failed:", (e as Error).message);
    return null;
  }
}

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  const tokens = await rotate(req);
  if (!tokens) {
    const res = NextResponse.json({ error: "Session expired" }, { status: 401 });
    clearAuthCookies(res);
    return res;
  }
  const res = NextResponse.json({ ok: true });
  setAuthCookies(res, tokens);
  return res;
}

export async function GET(req: NextRequest) {
  // Only allow redirecting back into the admin area (prevents open redirects)
  const raw = req.nextUrl.searchParams.get("next") ?? "/admin";
  const next = raw.startsWith("/admin") && !raw.startsWith("//") ? raw : "/admin";

  const tokens = await rotate(req);
  if (!tokens) {
    const res = NextResponse.redirect(new URL("/admin/login", req.url));
    clearAuthCookies(res);
    return res;
  }
  const res = NextResponse.redirect(new URL(next, req.url));
  setAuthCookies(res, tokens);
  return res;
}
