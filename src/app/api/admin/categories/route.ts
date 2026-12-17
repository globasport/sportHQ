import { NextResponse } from "next/server";
import { revalidateSite } from "@/lib/revalidate";
import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { makeSlug } from "@/lib/post-input";
import Category from "@/models/Category";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const name = String(b?.name ?? "").trim().slice(0, 60);
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  await connectDB();
  const base = makeSlug(name) || "category";
  let slug = base, i = 2;
  // eslint-disable-next-line no-await-in-loop
  while (await Category.exists({ slug })) slug = `${base}-${i++}`;
  const cat = await Category.create({ name, slug, description: String(b?.description ?? "").trim().slice(0, 300) });
  await revalidateSite();
  return NextResponse.json({ id: String(cat._id), slug }, { status: 201 });
}
