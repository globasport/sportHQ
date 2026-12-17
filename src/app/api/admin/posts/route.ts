import { NextResponse } from "next/server";
import { revalidateSite } from "@/lib/revalidate";
import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { makeSlug, parseInput, uniqueSlug } from "@/lib/post-input";
import { resolveCategory } from "@/lib/categories";
import Post from "@/models/Post";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = parseInput(await req.json().catch(() => ({})));
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const { slugInput, categorySlug, ...data } = parsed.data;

  await connectDB();
  const cat = await resolveCategory(categorySlug);
  const slug = await uniqueSlug(makeSlug(slugInput || data.title));
  const post = await Post.create({ ...data, ...cat, slug, publishedAt: data.status === "published" ? new Date() : null });

  await revalidateSite();
  return NextResponse.json({ id: String(post._id), slug }, { status: 201 });
}
