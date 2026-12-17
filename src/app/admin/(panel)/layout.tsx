import type { Metadata } from "next";
import AdminNav from "@/components/admin/AdminNav";
import SessionKeeper from "@/components/admin/SessionKeeper";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <SessionKeeper />
      <AdminNav siteUrl={SITE_URL} siteName={SITE_NAME} />
      <main className="min-w-0 flex-1 px-4 py-8 lg:px-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
