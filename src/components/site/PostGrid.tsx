import type { PostDTO } from "@/lib/posts";
import PostCard from "./PostCard";

export default function PostGrid({ posts, tone = "light" }: { posts: PostDTO[]; tone?: "light" | "dark" }) {
  return (
    <div className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
      {posts.map((p) => <PostCard key={p.id} post={p} tone={tone} />)}
    </div>
  );
}
