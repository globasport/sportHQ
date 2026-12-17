import { NextResponse } from "next/server";
import { revalidateSite } from "@/lib/revalidate";
import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { parseAd } from "@/lib/ad-input";
import Ad from "@/models/Ad";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const parsed = parseAd(await req.json().catch(() => ({})));
  if ("error" in parsed)
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  await connectDB();
  const res = await Ad.findByIdAndUpdate(id, parsed.data).catch(() => null);
  if (!res) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await revalidateSite();
  return NextResponse.json({ ok: true });
}

// PATCH: quick pause / resume
export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  await connectDB();
  await Ad.findByIdAndUpdate(id, { active: b?.active === true }).catch(
    () => null,
  );
  await revalidateSite();
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await connectDB();
  await Ad.findByIdAndDelete(id).catch(() => null);
  await revalidateSite();
  return NextResponse.json({ ok: true });
}
