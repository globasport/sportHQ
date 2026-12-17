"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CategoryDTO } from "@/lib/categories";
import { adminJson } from "@/lib/admin-fetch";
import { useApiAction } from "@/hooks/useApiAction";
import { TextField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/Feedback";

export default function CategoryRow({ category: c }: { category: CategoryDTO }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const { busy, error, run } = useApiAction();

  if (editing) {
    return (
      <tr className="border-t border-slate-100">
        <td colSpan={4} className="p-3">
          <form className="grid gap-2 sm:grid-cols-[1fr_2fr_auto_auto] sm:items-end" onSubmit={async (e) => {
            e.preventDefault();
            if (await run(() => adminJson(`/api/admin/categories/${c.id}`, "PUT", Object.fromEntries(new FormData(e.currentTarget))))) { setEditing(false); router.refresh(); }
          }}>
            <TextField label="Name" name="name" defaultValue={c.name} required />
            <TextField label="Description" name="description" defaultValue={c.description} />
            <Button disabled={busy}>Save</Button>
            <Button type="button" variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
          </form>
          <FormError message={error} />
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-slate-100">
      <td className="p-3 font-medium">{c.name}{c.description && <span className="block text-xs font-normal text-slate-500">{c.description}</span>}</td>
      <td className="p-3 text-slate-500">/category/{c.slug}</td>
      <td className="p-3">{c.posts}</td>
      <td className="p-3">
        <div className="flex gap-4">
          <Button variant="link" onClick={() => setEditing(true)}>Edit</Button>
          <Button variant="danger" disabled={busy} onClick={async () => {
            if (confirm(`Delete category "${c.name}"?`) && (await run(() => adminJson(`/api/admin/categories/${c.id}`, "DELETE")))) router.refresh();
          }}>Delete</Button>
        </div>
        <FormError message={error} />
      </td>
    </tr>
  );
}
