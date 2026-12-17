import Link from "next/link";
import type { PostDTO } from "@/lib/posts";
import { formatDate } from "@/lib/seo";

export default function ArticleHeader({ post }: { post: PostDTO }) {
  return (
    <header className="mt-5">
      <Link href={`/category/${post.categorySlug}`} className="text-sm font-bold text-black hover:text-brand">{post.category}</Link>
      <h1 className="mt-2 font-heading text-3xl font-extrabold leading-[1.12] tracking-tight text-black sm:text-5xl">{post.title}</h1>
      <p className="mt-3 text-sm text-neutral-500">{post.publishedAt ? <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> : null}</p>
    </header>
  );
}
