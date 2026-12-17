import Link from "next/link";
import { getPublishedPosts, getCategories } from "@/lib/posts";
import Container from "@/components/site/Container";
import SectionHeading from "@/components/site/SectionHeading";
import PostCard from "@/components/site/PostCard";
import PostFeature from "@/components/site/PostFeature";
import PostListItem from "@/components/site/PostListItem";
import PostGrid from "@/components/site/PostGrid";
import CategorySection from "@/components/site/CategorySection";
import AdSlot from "@/components/site/AdSlot";
import SiteJsonLd from "@/components/site/SiteJsonLd";
import { SITE_DESCRIPTION, SITE_NAME, pageMeta } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = pageMeta({
  title: `${SITE_NAME} – ${SITE_DESCRIPTION}`,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default async function HomePage() {
  const [{ posts, total }, categories] = await Promise.all([
    getPublishedPosts({ limit: 14 }),
    getCategories(),
  ]);

  if (posts.length === 0) {
    return (
      <Container className="py-16">
        <SiteJsonLd />
        <SectionHeading as="h1">Latest</SectionHeading>
        <p className="mt-6 text-neutral-500">
          No posts yet. Log in at /admin to publish your first one.
        </p>
      </Container>
    );
  }

  const [lead, ...rest] = posts;
  const left = rest.slice(0, 2);
  const right = rest.slice(2, 5);
  const more = rest.slice(5);
  const hasSides = left.length > 0;

  // Category blocks only appear once the blog has enough posts to make them worthwhile
  const featured =
    total >= 8
      ? [...categories]
          .sort((a, b) => b.count - a.count)
          .filter((c) => c.count >= 3)
          .slice(0, 2)
      : [];
  const sections = await Promise.all(
    featured.map(async (c) => ({
      ...c,
      posts: (await getPublishedPosts({ categorySlug: c.slug, limit: 5 }))
        .posts,
    })),
  );

  return (
    <>
      <SiteJsonLd />
      <Container className="py-8">
        <h1 className="sr-only">{SITE_NAME} – latest articles</h1>
        <div className={`mb-5 ${hasSides ? "lg:hidden" : ""}`}>
          <SectionHeading>Latest</SectionHeading>
        </div>

        <div
          className={
            hasSides
              ? `grid gap-8 ${right.length > 0 ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"}`
              : "mx-auto max-w-3xl"
          }
        >
          {hasSides && (
            <div className="order-2 lg:order-1">
              <div className="mb-5 hidden lg:block">
                <SectionHeading>Latest</SectionHeading>
              </div>
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-1">
                {left.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>
            </div>
          )}
          <div
            className={`order-1 lg:order-2 ${hasSides ? "lg:border-l lg:border-dashed lg:border-neutral-300 lg:pl-8" : ""} ${right.length > 0 ? "lg:pr-8" : ""}`}
          >
            <PostFeature post={lead} />
          </div>
          {right.length > 0 && (
            <div className="order-3 divide-y divide-dashed divide-neutral-300 lg:border-l lg:border-dashed lg:border-neutral-300 lg:pl-8">
              {right.map((p) => (
                <PostListItem key={p.id} post={p} thumb />
              ))}
            </div>
          )}
        </div>

        <AdSlot placement="home" height={250} />
      </Container>

      {sections.map((s, i) => (
        <CategorySection
          key={s.slug}
          name={s.name}
          slug={s.slug}
          posts={s.posts}
          variant={i % 2 === 0 ? "split" : "dark"}
        />
      ))}

      {more.length > 0 && (
        <Container className="mt-12">
          <SectionHeading>More stories</SectionHeading>
          <PostGrid posts={more} />
        </Container>
      )}

      <Container>
        <p className="mt-10 text-center">
          <Link href="/blog" className="text-sm font-bold hover:text-brand">
            Show more →
          </Link>
        </p>
      </Container>
    </>
  );
}
