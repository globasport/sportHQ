import Link from "next/link";
import type { PostDTO } from "@/lib/posts";
import PostImage from "./PostImage";
import PostMeta from "./PostMeta";

export default function PostOverlay({ post }: { post: PostDTO }) {
  return (
    <article className="group relative overflow-hidden bg-neutral-800">
      <PostImage src={post.images[0]} alt={post.title} className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03] sm:aspect-[21/9]" />
      <div className="absolute inset-0 flex flex-col justify-end bg-linear-to-t from-black/85 via-black/30 to-transparent p-5 sm:p-8">
        <h3 className="max-w-3xl font-heading text-2xl font-extrabold leading-tight text-white sm:text-4xl">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
        </h3>
        <div className="mt-3"><PostMeta post={post} tone="dark" /></div>
      </div>
    </article>
  );
}
