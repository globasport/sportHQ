"use client";
import { useRouter } from "next/navigation";
import { adminJson } from "@/lib/admin-fetch";
import { useApiAction } from "@/hooks/useApiAction";
import { Button } from "@/components/ui/Button";

export default function DeleteButton({ url, title }: { url: string; title: string }) {
  const router = useRouter();
  const { busy, error, run } = useApiAction();
  return (
    <>
      <Button variant="danger" disabled={busy} title={error || undefined} onClick={async () => {
        if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
        if (await run(() => adminJson(url, "DELETE"))) router.refresh();
        else alert(error || "Delete failed");
      }}>Delete</Button>
    </>
  );
}
