import { getAllPostsForAdmin } from "@/lib/posts";
import { PageHeader } from "@/components/ui/Layout";
import { ButtonLink } from "@/components/ui/Button";
import PostsTable from "@/components/admin/PostsTable";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const posts = await getAllPostsForAdmin();
  return (
    <>
      <PageHeader title={`Posts (${posts.length})`} action={<ButtonLink href="/admin/new" prefetch={false}>+ New post</ButtonLink>} />
      <PostsTable posts={posts} />
    </>
  );
}
