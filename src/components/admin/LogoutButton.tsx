"use client";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

export default function LogoutButton({ className = "text-slate-300 hover:text-white", icon }: { className?: string; icon?: ReactNode }) {
  const router = useRouter();
  return (
    <button type="button" className={className} onClick={async () => {
      await fetch("/api/admin/auth/logout", { method: "POST", credentials: "same-origin" }); // revokes the refresh token server-side
      router.push("/admin/login");
      router.refresh();
    }}>{icon}Log out</button>
  );
}
