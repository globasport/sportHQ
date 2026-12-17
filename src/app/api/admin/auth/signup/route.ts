import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "crypto";
import { connectDB } from "@/lib/db";
import { sameOrigin } from "@/lib/request";
import { hashPassword } from "@/lib/password";
import { setAuthCookies } from "@/lib/auth-cookies";
import { startSession } from "@/lib/sessions";
import Admin from "@/models/Admin";

const safeEqual = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sign-up rules:
//  - If ADMIN_SIGNUP_CODE is set, it is always required (invite code).
//  - If it is not set, sign-up is only open while no admin exists yet (first-admin setup).
export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Bad origin" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const code = typeof body.code === "string" ? body.code : "";

  if (!EMAIL.test(email)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  if (password.length < 8 || password.length > 200)
    return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });

  try {
    await connectDB();
    const required = process.env.ADMIN_SIGNUP_CODE ?? "";
    if (required) {
      if (!safeEqual(code, required)) return NextResponse.json({ error: "Invalid sign-up code" }, { status: 403 });
    } else if ((await Admin.countDocuments()) > 0 || process.env.ADMIN_EMAIL) {
      return NextResponse.json({ error: "Admin sign-up is closed. Set ADMIN_SIGNUP_CODE to invite more admins." }, { status: 403 });
    }

    if (await Admin.exists({ email })) return NextResponse.json({ error: "An admin with this email already exists" }, { status: 409 });
    await Admin.create({ name, email, passwordHash: await hashPassword(password) });

    const tokens = await startSession(req.headers.get("user-agent") ?? "");
    const res = NextResponse.json({ ok: true }, { status: 201 });
    setAuthCookies(res, tokens);
    return res;
  } catch (e) {
    console.error("[auth] signup failed:", (e as Error).message);
    return NextResponse.json({ error: "Could not create the account. Check the database connection." }, { status: 503 });
  }
}
