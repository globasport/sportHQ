import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { getCategories, getSitemapEntries } from "@/lib/posts";
import { appMode } from "@/lib/mode";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (appMode() === "admin") return []; // the admin host has nothing to index
  const [entries, categories] = await Promise.all([
    getSitemapEntries(),
    getCategories(),
  ]);
  const latest = entries.reduce<Date | undefined>(
    (a, e) => (!a || e.updatedAt > a ? e.updatedAt : a),
    undefined,
  );
  return [
    {
      url: SITE_URL,
      lastModified: latest,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: latest,
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...categories.map((c) => ({
      url: `${SITE_URL}/category/${c.slug}`,
      lastModified: latest,
      changeFrequency: "daily" as const,
      priority: 0.6,
    })),
    ...entries.map((e) => ({
      url: `${SITE_URL}/blog/${e.slug}`,
      lastModified: e.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/live`, changeFrequency: "hourly", priority: 0.7 },
  ];
}