"use client";
import { useRouter } from "next/navigation";
import { adminJson } from "@/lib/admin-fetch";
import { useApiAction } from "@/hooks/useApiAction";

export default function ToggleAdButton({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const { busy, run } = useApiAction();
  return (
    <button disabled={busy} className="text-slate-600 hover:underline" onClick={async () => {
      if (await run(() => adminJson(`/api/admin/ads/${id}`, "PATCH", { active: !active }))) router.refresh();
    }}>{active ? "Pause" : "Resume"}</button>
  );
}
