import { notFound } from "next/navigation";
import { getPostById } from "@/lib/posts";
import { listCategories } from "@/lib/categories";
import PostForm from "@/components/admin/PostForm";

export const dynamic = "force-dynamic";

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const [post, categories] = await Promise.all([getPostById((await params).id), listCategories()]);
  if (!post) notFound();
  return (<><h1 className="mb-6 text-2xl font-bold">Edit post</h1><PostForm post={post} categories={categories} /></>);
}
