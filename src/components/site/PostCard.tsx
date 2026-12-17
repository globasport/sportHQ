import Link from "next/link";
import type { PostDTO } from "@/lib/posts";
import PostImage from "./PostImage";
import PostMeta from "./PostMeta";

export default function PostCard({ post, tone = "light" }: { post: PostDTO; tone?: "light" | "dark" }) {
  return (
    <article className="group">
      <Link href={`/blog/${post.slug}`} className="block overflow-hidden" tabIndex={-1} aria-hidden>
        <PostImage src={post.images[0]} alt={post.title} className="aspect-[5/3] w-full transition-transform duration-500 group-hover:scale-105" />
      </Link>
      <div className="mt-3">
        <PostMeta post={post} tone={tone} />
        <h3 className={`mt-1.5 font-heading text-[1.05rem] font-bold leading-snug ${tone === "dark" ? "text-white" : "text-black"}`}>
          <Link href={`/blog/${post.slug}`} className="hover:underline">{post.title}</Link>
        </h3>
      </div>
    </article>
  );
}
