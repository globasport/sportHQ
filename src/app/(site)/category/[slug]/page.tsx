import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedPosts } from "@/lib/posts";
import Container from "@/components/site/Container";
import SectionHeading from "@/components/site/SectionHeading";
import PostGrid from "@/components/site/PostGrid";
import AdSlot from "@/components/site/AdSlot";
import { SITE_NAME, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { posts } = await getPublishedPosts({ categorySlug: slug, limit: 1 });
  if (posts.length === 0) return { robots: { index: false, follow: false } };
  const name = posts[0].category;
  return pageMeta({ title: `${name} articles`, description: `The latest ${name} articles, guides and news from ${SITE_NAME}.`, path: `/category/${slug}` });
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const { posts } = await getPublishedPosts({ categorySlug: slug, limit: 30 });
  if (posts.length === 0) notFound();
  return (
    <Container className="py-8">
      <SectionHeading as="h1" rule>{posts[0].category}</SectionHeading>
      <PostGrid posts={posts} />
      <AdSlot placement="blog-list" height={250} />
    </Container>
  );
}
