import { connectDB } from "./db";
import Category from "@/models/Category";
import Post from "@/models/Post";

export type CategoryDTO = { id: string; name: string; slug: string; description: string; posts: number };

export async function ensureDefaultCategory() {
  await connectDB();
  await Category.updateOne({ slug: "general" }, { $setOnInsert: { name: "General", slug: "general" } }, { upsert: true });
}

export async function listCategories(): Promise<CategoryDTO[]> {
  await ensureDefaultCategory();
  const [cats, counts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Post.aggregate([{ $group: { _id: "$categorySlug", n: { $sum: 1 } } }]),
  ]);
  const map = new Map<string, number>(counts.map((c) => [c._id as string, c.n as number]));
  return cats.map((c) => ({ id: String(c._id), name: c.name, slug: c.slug, description: c.description ?? "", posts: map.get(c.slug) ?? 0 }));
}

export async function resolveCategory(slug: string) {
  await ensureDefaultCategory();
  const cat = (await Category.findOne({ slug }).lean()) ?? (await Category.findOne({ slug: "general" }).lean());
  return { category: cat!.name, categorySlug: cat!.slug };
}
