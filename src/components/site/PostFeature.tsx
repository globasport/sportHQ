import Link from "next/link";
import type { PostDTO } from "@/lib/posts";
import PostImage from "./PostImage";
import PostMeta from "./PostMeta";

export default function PostFeature({ post, align = "center" }: { post: PostDTO; align?: "center" | "left" }) {
  const center = align === "center";
  return (
    <article className={`group ${center ? "text-center" : ""}`}>
      <Link href={`/blog/${post.slug}`} className="block overflow-hidden" tabIndex={-1} aria-hidden>
        <PostImage eager src={post.images[0]} alt={post.title} className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
      </Link>
      <div className="mt-4">
        <PostMeta post={post} center={center} />
        <h2 className="mt-2 font-heading text-3xl font-extrabold leading-[1.15] tracking-tight text-black sm:text-4xl">
          <Link href={`/blog/${post.slug}`} className="hover:underline">{post.title}</Link>
        </h2>
        {post.excerpt && <p className={`mt-3 line-clamp-3 text-neutral-500 ${center ? "mx-auto max-w-xl" : "max-w-xl"}`}>{post.excerpt}</p>}
      </div>
    </article>
  );
}
