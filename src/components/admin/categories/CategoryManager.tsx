import type { CategoryDTO } from "@/lib/categories";
import { TableShell } from "@/components/ui/Layout";
import CategoryAddForm from "./CategoryAddForm";
import CategoryRow from "./CategoryRow";

export default function CategoryManager({ categories }: { categories: CategoryDTO[] }) {
  return (
    <div className="space-y-6">
      <CategoryAddForm />
      <TableShell headers={["Name", "URL", "Posts", "Actions"]}>
        {categories.map((c) => <CategoryRow key={c.id} category={c} />)}
      </TableShell>
    </div>
  );
}
