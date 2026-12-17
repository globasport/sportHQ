import { NextResponse, type NextRequest } from "next/server";
import { clearAuthCookies } from "@/lib/auth-cookies";
import { sameOrigin } from "@/lib/request";
import { endSession } from "@/lib/sessions";
import { REFRESH_COOKIE } from "@/lib/token";

export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  try { await endSession(req.cookies.get(REFRESH_COOKIE)?.value); } catch {}
  const res = NextResponse.json({ ok: true });
  clearAuthCookies(res);
  return res;
}
