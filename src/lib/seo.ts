import type { Metadata } from "next";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME ?? "My Blog";
export const SITE_TAGLINE = "Helpful, well-researched articles.";
export const SITE_DESCRIPTION = process.env.NEXT_PUBLIC_SITE_DESCRIPTION || SITE_TAGLINE;

export function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function formatShortDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

/* ---------------- SEO helpers ---------------- */

/** "/blog/x" -> "https://yourdomain.com/blog/x". Absolute URLs pass through unchanged. */
export const absoluteUrl = (path: string) =>
  /^https?:\/\//i.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;

/** Collapse whitespace and cut at a word boundary (meta descriptions: ~155 characters). */
export function truncate(s: string, max = 155) {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
}

/** Plain-text description for a post: SEO description, else excerpt, else the start of the article. */
export function postDescription(p: { seoDescription?: string; excerpt?: string; content?: string }) {
  const raw = p.seoDescription || p.excerpt || (p.content ?? "").replace(/[#*_`>\[\]()!~-]/g, " ");
  return truncate(raw) || SITE_DESCRIPTION;
}

/** JSON for <script type="application/ld+json">. Escapes "<" so a title can never close the script tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

/** Cloudinary delivery optimisation (auto format + quality + width). Other URLs are returned untouched. */
export function optimizedImage(url: string | undefined, width = 1200) {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/image/upload/")) return url;
  if (/\/image\/upload\/[^/]*(f_auto|q_auto|w_\d+)/.test(url)) return url; // already transformed
  return url.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${width}/`);
}

/** 1200x630 JPEG crop for Open Graph / Twitter cards (scrapers do not reliably accept AVIF/WebP). */
export function socialImage(url: string) {
  if (!url.includes("res.cloudinary.com") || !url.includes("/image/upload/")) return url;
  return url.replace("/image/upload/", "/image/upload/c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/");
}

type PageMetaInput = {
  title: string;
  description: string;
  path: string; // canonical path, e.g. "/blog" or "/blog?page=2"
  image?: string;
  type?: "website" | "article";
  absoluteTitle?: boolean; // true = do not append " | Site name"
  article?: { publishedTime?: string; modifiedTime?: string; section?: string; tags?: string[] };
};

/** One place that builds title, description, canonical, Open Graph and Twitter tags consistently. */
export function pageMeta(o: PageMetaInput): Metadata {
  const url = absoluteUrl(o.path);
  const img = o.image ? socialImage(absoluteUrl(o.image)) : undefined;
  const openGraph = {
    type: o.type ?? "website",
    siteName: SITE_NAME,
    locale: "en_US",
    url,
    title: o.title,
    description: o.description,
    images: img ? [{ url: img, width: 1200, height: 630, alt: o.title }] : undefined,
    ...(o.type === "article" ? o.article : {}),
  } as Metadata["openGraph"];
  return {
    title: o.absoluteTitle ? { absolute: o.title } : o.title,
    description: o.description,
    alternates: { canonical: o.path },
    openGraph,
    twitter: { card: img ? "summary_large_image" : "summary", title: o.title, description: o.description, images: img ? [img] : undefined },
  };
}
