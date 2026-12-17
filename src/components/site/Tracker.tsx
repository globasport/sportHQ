"use client";
// Records page views and clicks, but ONLY after the visitor accepted analytics cookies.
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useConsent } from "@/hooks/useConsent";
import { track } from "@/lib/track-client";

export default function Tracker() {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  const consent = useConsent();

  // Page views (also fires on client-side navigation)
  useEffect(() => {
    if (consent !== "all" || lastPath.current === pathname) return;
    lastPath.current = pathname;
    track({ type: "pageview", path: pathname });
  }, [consent, pathname]);

  // Link clicks: which pages/links visitors click on
  useEffect(() => {
    if (consent !== "all") return;
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("a[href], [data-track]") as HTMLElement | null;
      if (!el || el.hasAttribute("data-no-track")) return;
      let target = el.getAttribute("data-track") ?? "";
      if (!target && el instanceof HTMLAnchorElement) {
        try {
          const u = new URL(el.href, location.href);
          if (!/^https?:$/.test(u.protocol)) return;
          target = u.origin === location.origin ? u.pathname : u.href;
        } catch { return; }
      }
      if (!target) return;
      track({ type: "click", target: target.slice(0, 300), label: (el.textContent ?? "").trim().slice(0, 80) });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [consent]);

  return null;
}
