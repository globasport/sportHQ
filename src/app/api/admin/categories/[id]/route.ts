import { NextResponse } from "next/server";
import { revalidateSite } from "@/lib/revalidate";
import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import Category from "@/models/Category";
import Post from "@/models/Post";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const b = await req.json().catch(() => ({}));
  const name = String(b?.name ?? "").trim().slice(0, 60);
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  await connectDB();
  const cat = await Category.findById(id).catch(() => null);
  if (!cat) return NextResponse.json({ error: "Not found" }, { status: 404 });
  cat.name = name; // slug stays the same so existing URLs keep working
  cat.description = String(b?.description ?? "").trim().slice(0, 300);
  await cat.save();
  await Post.updateMany({ categorySlug: cat.slug }, { category: name });
  await revalidateSite();
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  await connectDB();
  const cat = await Category.findById(id).catch(() => null);
  if (!cat) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const used = await Post.countDocuments({ categorySlug: cat.slug });
  if (used > 0) return NextResponse.json({ error: `${used} post(s) use this category. Move them first.` }, { status: 409 });
  await cat.deleteOne();
  await revalidateSite();
  return NextResponse.json({ ok: true });
}
