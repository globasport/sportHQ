import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { appMode } from "@/lib/mode";

export default function robots(): MetadataRoute.Robots {
  if (appMode() === "admin") return { rules: { userAgent: "*", disallow: "/" } }; // admin host: never indexed
  // /media (uploaded images) stays crawlable so Google Images and social previews work
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
