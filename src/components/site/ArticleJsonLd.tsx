import type { PostDTO } from "@/lib/posts";
import { SITE_NAME, SITE_URL, absoluteUrl, jsonLd, postDescription } from "@/lib/seo";

// BlogPosting + BreadcrumbList in one @graph (Google: Article rich results and breadcrumb trail).
export default function ArticleJsonLd({ post }: { post: PostDTO }) {
  const url = `${SITE_URL}/blog/${post.slug}`;
  const org = { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL };
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        headline: post.seoTitle || post.title,
        description: postDescription(post),
        image: post.images.map((i) => absoluteUrl(i)),
        datePublished: post.publishedAt ?? undefined,
        dateModified: post.updatedAt,
        author: org,
        publisher: org,
        articleSection: post.category,
        keywords: post.tags.length ? post.tags.join(", ") : undefined,
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: post.category, item: `${SITE_URL}/category/${post.categorySlug}` },
          { "@type": "ListItem", position: 4, name: post.title, item: url },
        ],
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
