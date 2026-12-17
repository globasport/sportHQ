import { NextResponse } from "next/server";
import { revalidateSite } from "@/lib/revalidate";
import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { makeSlug, parseInput, uniqueSlug } from "@/lib/post-input";
import { resolveCategory } from "@/lib/categories";
import Post from "@/models/Post";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const parsed = parseInput(await req.json().catch(() => ({})));
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { slugInput, categorySlug, ...data } = parsed.data;

  await connectDB();
  const existing = await Post.findById(id).catch(() => null);
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const cat = await resolveCategory(categorySlug);
  const slug = slugInput ? await uniqueSlug(makeSlug(slugInput), id) : existing.slug;
  existing.set({ ...data, ...cat, slug, publishedAt: data.status === "published" ? existing.publishedAt ?? new Date() : null });
  await existing.save();

  await revalidateSite();
  return NextResponse.json({ id, slug });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await connectDB();
  await Post.findByIdAndDelete(id).catch(() => null);
  await revalidateSite();
  return NextResponse.json({ ok: true });
}
