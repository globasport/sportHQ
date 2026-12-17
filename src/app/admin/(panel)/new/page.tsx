import PostForm from "@/components/admin/PostForm";
import { PageHeader } from "@/components/ui/Layout";
import { listCategories } from "@/lib/categories";

export const dynamic = "force-dynamic";

export default async function NewPost() {
  const categories = await listCategories();
  return (<><PageHeader title="New post" /><PostForm categories={categories} /></>);
}
