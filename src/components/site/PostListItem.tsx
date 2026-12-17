import Link from "next/link";
import type { PostDTO } from "@/lib/posts";
import PostImage from "./PostImage";
import PostMeta from "./PostMeta";

export default function PostListItem({ post, thumb = false }: { post: PostDTO; thumb?: boolean }) {
  return (
    <article className="group flex gap-3 py-4 first:pt-0 last:pb-0">
      {thumb && (
        <Link href={`/blog/${post.slug}`} className="block w-24 shrink-0 self-start overflow-hidden" tabIndex={-1} aria-hidden>
          <PostImage src={post.images[0]} alt={post.title} className="aspect-square w-full transition-transform duration-500 group-hover:scale-105" />
        </Link>
      )}
      <div className="min-w-0">
        <PostMeta post={post} />
        <h3 className="mt-1 font-heading text-[0.95rem] font-bold leading-snug text-black">
          <Link href={`/blog/${post.slug}`} className="hover:underline">{post.title}</Link>
        </h3>
      </div>
    </article>
  );
}
