import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPostBySlug, getPublishedPosts } from "@/lib/posts";
import {
  SITE_NAME,
  SITE_URL,
  optimizedImage,
  pageMeta,
  postDescription,
} from "@/lib/seo";
import AdSlot from "@/components/site/AdSlot";
import ShareButtons from "@/components/site/ShareButtons";
import ArticleHeader from "@/components/site/ArticleHeader";
import ArticleBody from "@/components/site/ArticleBody";
import ArticleJsonLd from "@/components/site/ArticleJsonLd";
import PostGallery from "@/components/site/PostGallery";
import Container from "@/components/site/Container";
import Breadcrumbs from "@/components/site/Breadcrumbs";
import SectionHeading from "@/components/site/SectionHeading";
import PostListItem from "@/components/site/PostListItem";
import PostGrid from "@/components/site/PostGrid";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug);
  if (!post) return { robots: { index: false, follow: false } };
  return pageMeta({
    title: post.seoTitle || post.title,
    description: postDescription(post),
    path: `/blog/${post.slug}`,
    image: post.images[0],
    type: "article",
    article: {
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
      section: post.category,
      tags: post.tags,
    },
  });
}

export default async function PostPage({ params }: Props) {
  const post = await getPostBySlug((await params).slug);
  if (!post) notFound();
  const url = `${SITE_URL}/blog/${post.slug}`;
  const [cover, ...more] = post.images;

  const [latest, sameCategory] = await Promise.all([
    getPublishedPosts({ limit: 6 }),
    getPublishedPosts({ categorySlug: post.categorySlug, limit: 5 }),
  ]);
  const sidebar = latest.posts.filter((p) => p.id !== post.id).slice(0, 5);
  const related = sameCategory.posts
    .filter((p) => p.id !== post.id)
    .slice(0, 4);

  return (
    <Container className="py-6">
      {cover && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={optimizedImage(cover, 1600)}
          alt={post.title}
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
          className="aspect-[16/9] w-full object-cover sm:aspect-[21/9]"
        />
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-0">
        <article className="min-w-0 lg:border-r lg:border-dashed lg:border-neutral-300 lg:pr-10">
          <ArticleJsonLd post={post} />
          <Breadcrumbs
            items={[
              { label: SITE_NAME, href: "/" },
              { label: "Blog", href: "/blog" },
              { label: post.category, href: `/category/${post.categorySlug}` },
              { label: post.title },
            ]}
          />
          <ArticleHeader post={post} />
          <ShareButtons
            url={url}
            title={post.title}
            image={cover}
            variant="top"
          />
          <AdSlot placement="post-top" height={280} />
          <ArticleBody markdown={post.content} />
          <PostGallery images={more} alt={post.title} />
          {post.tags.length > 0 && (
            <div className="mt-10">
              <span aria-hidden className="block h-0.5 w-10 bg-black" />
              <p className="mt-4 text-sm">
                <span className="mr-2 text-xs font-bold uppercase tracking-widest text-neutral-500">
                  Tagged:
                </span>
                <span className="font-medium">{post.tags.join(", ")}</span>
              </p>
            </div>
          )}
          <AdSlot placement="post-bottom" height={280} />
          
        </article>

        {sidebar.length > 0 && (
          <aside className="lg:self-start lg:pl-10">
            <SectionHeading>Latest</SectionHeading>
            <div className="mt-5 divide-y divide-dashed divide-neutral-300">
              {sidebar.map((p) => (
                <PostListItem key={p.id} post={p} thumb />
              ))}
            </div>
          </aside>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <SectionHeading>Related news</SectionHeading>
          <PostGrid posts={related} />
        </section>
      )}
    </Container>
  );
}
