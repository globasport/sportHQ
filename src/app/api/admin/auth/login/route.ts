import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";
import { setAuthCookies } from "@/lib/auth-cookies";
import { sameOrigin } from "@/lib/request";
import { startSession } from "@/lib/sessions";
import { connectDB } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import Admin from "@/models/Admin";

const safeEqual = (a: string, b: string) =>
  timingSafeEqual(
    createHash("sha256").update(a).digest(),
    createHash("sha256").update(b).digest(),
  );

export async function POST(req: Request) {
  if (!sameOrigin(req))
    return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  const { email, password } = await req.json().catch(() => ({}));
  if (typeof email !== "string" || typeof password !== "string")
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

  // 1) Admins who signed up (stored in MongoDB)  2) the single admin from .env (still works)
  let ok = false;
  try {
    await connectDB();
    const admin = await Admin.findOne({ email: email.trim().toLowerCase() });
    if (admin) ok = await verifyPassword(password, admin.passwordHash);
  } catch (e) {
    console.error("[auth] admin lookup failed:", (e as Error).message);
  }
  if (!ok) {
    const okEmail = process.env.ADMIN_EMAIL ?? "";
    const okPass = process.env.ADMIN_PASSWORD ?? "";
    ok = !!okEmail && !!okPass && safeEqual(email, okEmail) && safeEqual(password, okPass);
  }
  if (!ok) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

  try {
    const tokens = await startSession(req.headers.get("user-agent") ?? "");
    const res = NextResponse.json({ ok: true });
    setAuthCookies(res, tokens);
    return res;
  } catch (e) {
    console.error("[auth] login failed:", (e as Error).message);
    return NextResponse.json(
      { error: "Could not start a session. Check the database connection." },
      { status: 503 },
    );
  }
}
