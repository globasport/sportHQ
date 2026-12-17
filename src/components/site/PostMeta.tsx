import Link from "next/link";
import type { PostDTO } from "@/lib/posts";
import { formatShortDate } from "@/lib/seo";

// "Category | Nov 26, 2026"
export default function PostMeta({ post, tone = "light", center = false }: { post: PostDTO; tone?: "light" | "dark"; center?: boolean }) {
  return (
    <p className={`flex flex-wrap items-center gap-2 text-[13px] font-medium ${center ? "justify-center" : ""} ${tone === "dark" ? "text-white" : "text-black"}`}>
      <Link href={`/category/${post.categorySlug}`} className="relative z-10 hover:text-brand">{post.category}</Link>
      {post.publishedAt && (
        <>
          <span aria-hidden className="h-3 w-px bg-current opacity-30" />
          <time dateTime={post.publishedAt} className="font-normal opacity-80">{formatShortDate(post.publishedAt)}</time>
        </>
      )}
    </p>
  );
}
