"use client";
// Admin sidebar: fixed on desktop, slide-in drawer (with a top bar and menu button) on phones.
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LogoutButton from "./LogoutButton";

const icon = (d: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {d}
  </svg>
);

type Item = {
  href: string;
  label: string;
  icon: ReactNode;
  active: (p: string) => boolean;
};

const items: Item[] = [
  {
    href: "/admin",
    label: "Posts",
    icon: icon(
      <>
        <path d="M6 3h9l4 4v14H6z" />
        <path d="M14 3v5h5M9 13h7M9 17h7" />
      </>,
    ),
    // the post editor lives at /admin/<id>/edit, so it also belongs to "Posts"
    active: (p) => p === "/admin" || /^\/admin\/[^/]+\/edit$/.test(p),
  },
  {
    href: "/admin/new",
    label: "New post",
    icon: icon(<path d="M12 5v14M5 12h14" />),
    active: (p) => p === "/admin/new",
  },
  {
    href: "/admin/categories",
    label: "Categories",
    icon: icon(
      <>
        <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
      </>,
    ),
    active: (p) => p.startsWith("/admin/categories"),
  },
  {
    href: "/admin/ads",
    label: "Ads",
    icon: icon(
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M7 10h6M7 14h3" />
      </>,
    ),
    active: (p) => p.startsWith("/admin/ads"),
  },
  {
    href: "/admin/analytics",
    label: "Analytics",
    icon: icon(<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />),
    active: (p) => p.startsWith("/admin/analytics"),
  },
  {
    href: "/admin/matches",
    label: "Live football",
    icon: icon(
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M10 8l6 4-6 4z" />
      </>,
    ),
    active: (p) => p.startsWith("/admin/matches"),
  },
];

export default function AdminNav({
  siteUrl,
  siteName,
}: {
  siteUrl: string;
  siteName: string;
}) {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]); // close the drawer after navigating
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const link =
    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors";

  return (
    <>
      {/* Phone top bar */}
      <header className="sticky top-0 z-30 flex items-center gap-3 bg-slate-900 px-4 py-3 text-white lg:hidden">
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="admin-sidebar"
          onClick={() => setOpen(true)}
          className="rounded-md p-1.5 hover:bg-white/10"
        >
          {icon(<path d="M4 6h16M4 12h16M4 18h16" />)}
        </button>
        <span className="truncate text-sm font-semibold">{siteName} admin</span>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}

      <aside
        id="admin-sidebar"
        aria-label="Admin"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-200 transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Link
            href="/admin"
            prefetch={false}
            className="truncate text-base font-bold text-white"
          >
            {siteName}
            <span className="ml-1.5 text-xs font-medium text-slate-400">
              admin
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
          >
            {icon(<path d="M6 6l12 12M18 6L6 18" />)}
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {items.map((it) => {
            const on = it.active(pathname);
            return (
              // prefetch off: avoids background requests triggering token refreshes
              <Link
                key={it.href}
                href={it.href}
                prefetch={false}
                aria-current={on ? "page" : undefined}
                className={`${link} ${on ? "bg-white/10 text-white" : "hover:bg-white/5 hover:text-white"}`}
              >
                {it.icon}
                {it.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-white/10 px-3 py-4">
          <a
            href={siteUrl}
            target="_blank"
            rel="noreferrer"
            className={`${link} hover:bg-white/5 hover:text-white`}
          >
            {icon(
              <>
                <path d="M14 4h6v6M20 4l-9 9" />
                <path d="M18 14v5H5V6h5" />
              </>,
            )}
            View site
          </a>
          <LogoutButton
            className={`${link} w-full text-left hover:bg-white/5 hover:text-white`}
            icon={icon(
              <>
                <path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9" />
              </>,
            )}
          />
        </div>
      </aside>
    </>
  );
}
