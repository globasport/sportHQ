"use client";
import Link from "next/link";
import { setConsent } from "@/lib/consent";
import { useConsent } from "@/hooks/useConsent";

export default function CookieBanner() {
  const consent = useConsent();
  if (consent !== null) return null; // hidden while loading or after a choice

  return (
    <div role="dialog" aria-label="Cookie consent" className="fixed inset-x-0 bottom-3 z-50 px-3">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 bg-black p-4 text-[13px] text-white shadow-2xl sm:flex-row sm:items-center sm:justify-between">
        <p className="leading-relaxed">
          We use cookies to understand how the site is used and to show ads. Necessary cookies are always on.{" "}
          <Link href="/privacy" className="font-bold underline">Learn more</Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => setConsent("necessary")} className="border border-white/60 px-4 py-1.5 font-medium hover:bg-white hover:text-black">
            Necessary only
          </button>
          <button onClick={() => setConsent("all")} className="bg-brand px-5 py-1.5 font-bold text-white hover:bg-brand-dark">
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}
