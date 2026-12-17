"use client";
import { useRouter } from "next/navigation";
import { adminJson } from "@/lib/admin-fetch";
import { useApiAction } from "@/hooks/useApiAction";
import { TextField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/Feedback";

export default function CategoryAddForm() {
  const router = useRouter();
  const { busy, error, run } = useApiAction();
  return (
    <div className="space-y-2">
      <form className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end" onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        if (await run(() => adminJson("/api/admin/categories", "POST", Object.fromEntries(new FormData(form))))) { form.reset(); router.refresh(); }
      }}>
        <TextField label="Name" name="name" required placeholder="e.g. Personal Finance" />
        <TextField label="Description (optional)" name="description" />
        <Button disabled={busy}>Add category</Button>
      </form>
      <FormError message={error} />
    </div>
  );
}
