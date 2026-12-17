import { NextResponse } from "next/server";
import { revalidateSite } from "@/lib/revalidate";
import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { parseMatch } from "@/lib/match-input";
import Match from "@/models/Match";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const parsed = parseMatch(await req.json().catch(() => ({})));
  if ("error" in parsed)
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  await connectDB();
  const match = await Match.findByIdAndUpdate(id, parsed.data).catch(
    () => null,
  );
  if (!match) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await revalidateSite();
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin()))
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await connectDB();
  const match = await Match.findByIdAndDelete(id).catch(() => null);
  if (!match) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await revalidateSite();
  return NextResponse.json({ ok: true });
}
