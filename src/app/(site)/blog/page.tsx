import type { Metadata } from "next";
import { getPublishedPosts, getCategories } from "@/lib/posts";
import Container from "@/components/site/Container";
import SectionHeading from "@/components/site/SectionHeading";
import PostGrid from "@/components/site/PostGrid";
import CategoryPills from "@/components/site/CategoryPills";
import Pagination from "@/components/site/Pagination";
import AdSlot from "@/components/site/AdSlot";
import { SITE_NAME, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = { searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  // Each pagination page is its own canonical URL; page 1 is plain /blog
  return pageMeta({
    title: page > 1 ? `Articles – Page ${page}` : "Articles",
    description: `Browse every article on ${SITE_NAME}: the latest guides, news and analysis.`,
    path: page > 1 ? `/blog?page=${page}` : "/blog",
  });
}

export default async function BlogIndex({ searchParams }: Props) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [{ posts, pages }, categories] = await Promise.all([getPublishedPosts({ page, limit: 12 }), getCategories()]);
  return (
    <Container className="py-8">
      <SectionHeading as="h1" rule>Articles</SectionHeading>
      <CategoryPills categories={categories} />
      <PostGrid posts={posts} />
      <AdSlot placement="blog-list" height={250} />
      <Pagination page={page} pages={pages} basePath="/blog" />
    </Container>
  );
}
