// Data-access layer. Server-only.
import { connectDB } from "./db";
import Post from "@/models/Post";

export type PostDTO = {
  id: string; title: string; slug: string; excerpt: string; content: string; images: string[];
  category: string; categorySlug: string; tags: string[]; status: "draft" | "published";
  publishedAt: string | null; updatedAt: string; seoTitle: string; seoDescription: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toDTO(p: any): PostDTO {
  return {
    id: String(p._id), title: p.title, slug: p.slug, excerpt: p.excerpt ?? "", content: p.content ?? "",
    images: p.images ?? [], category: p.category ?? "General", categorySlug: p.categorySlug ?? "general",
    tags: p.tags ?? [], status: p.status,
    publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : null,
    updatedAt: new Date(p.updatedAt).toISOString(), seoTitle: p.seoTitle ?? "", seoDescription: p.seoDescription ?? "",
  };
}

/* ---------------- PUBLIC (client end) ---------------- */
export async function getPublishedPosts(opts: { page?: number; limit?: number; categorySlug?: string } = {}) {
  const { page = 1, limit = 10, categorySlug } = opts;
  try {
    await connectDB();
    const filter: Record<string, unknown> = { status: "published" };
    if (categorySlug) filter.categorySlug = categorySlug;
    const [docs, total] = await Promise.all([
      Post.find(filter).sort({ publishedAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Post.countDocuments(filter),
    ]);
    return { posts: docs.map(toDTO), total, pages: Math.max(1, Math.ceil(total / limit)) };
  } catch (e) {
    console.error("[posts] getPublishedPosts failed:", (e as Error).message);
    return { posts: [] as PostDTO[], total: 0, pages: 1 };
  }
}

export async function getPostBySlug(slug: string) {
  try {
    await connectDB();
    const doc = await Post.findOne({ slug, status: "published" }).lean();
    return doc ? toDTO(doc) : null;
  } catch (e) {
    console.error("[posts] getPostBySlug failed:", (e as Error).message);
    return null;
  }
}

export async function getCategories() {
  try {
    await connectDB();
    const rows = await Post.aggregate([
      { $match: { status: "published" } },
      { $group: { _id: "$categorySlug", name: { $first: "$category" }, count: { $sum: 1 } } },
      { $sort: { name: 1 } },
    ]);
    return rows.map((r) => ({ slug: r._id as string, name: r.name as string, count: r.count as number }));
  } catch { return []; }
}

export async function getSitemapEntries() {
  try {
    await connectDB();
    const docs = await Post.find({ status: "published" }).select("slug updatedAt").lean();
    return docs.map((d) => ({ slug: d.slug, updatedAt: d.updatedAt as Date }));
  } catch { return []; }
}

/* ---------------- ADMIN ---------------- */
export async function getAllPostsForAdmin() {
  await connectDB();
  return (await Post.find().sort({ createdAt: -1 }).lean()).map(toDTO);
}
export async function getPostById(id: string) {
  await connectDB();
  try { const doc = await Post.findById(id).lean(); return doc ? toDTO(doc) : null; } catch { return null; }
}
