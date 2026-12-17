import slugify from "slugify";
import Post from "@/models/Post";

export const makeSlug = (s: string) => slugify(s, { lower: true, strict: true, trim: true });

export async function uniqueSlug(base: string, excludeId?: string) {
  const root = base || "post";
  let slug = root;
  let i = 2;
  // eslint-disable-next-line no-await-in-loop
  while (await Post.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) slug = `${root}-${i++}`;
  return slug;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseInput(body: any) {
  const title = String(body?.title ?? "").trim();
  const content = String(body?.content ?? "").trim();
  if (!title) return { error: "Title is required" } as const;
  if (!content) return { error: "Content is required" } as const;

  const tags = String(Array.isArray(body?.tags) ? body.tags.join(",") : body?.tags ?? "")
    .split(",").map((t) => t.trim()).filter(Boolean);

  // Hard limit: 3 images per post
  const images = (Array.isArray(body?.images) ? body.images : [])
    .filter((u: unknown): u is string => typeof u === "string" && (u.startsWith("/media/") || /^https?:\/\//i.test(u)))
    .slice(0, 3);

  return {
    data: {
      title, content, images, tags,
      slugInput: String(body?.slug ?? "").trim(),
      excerpt: String(body?.excerpt ?? "").trim(),
      categorySlug: String(body?.categorySlug ?? "general").trim(),
      status: body?.status === "published" ? ("published" as const) : ("draft" as const),
      seoTitle: String(body?.seoTitle ?? "").trim(),
      seoDescription: String(body?.seoDescription ?? "").trim(),
    },
  } as const;
}
