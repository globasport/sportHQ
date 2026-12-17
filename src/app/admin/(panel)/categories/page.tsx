import { listCategories } from "@/lib/categories";
import { PageHeader } from "@/components/ui/Layout";
import CategoryManager from "@/components/admin/categories/CategoryManager";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await listCategories();
  return (<><PageHeader title="Categories" /><CategoryManager categories={categories} /></>);
}
