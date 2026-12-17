"use client";
// Ad from the ad network (AdSense etc.). Only renders after cookie consent.
import { useEffect } from "react";
import { useConsent } from "@/hooks/useConsent";

// `height` is kept for the AdSlot API but no space is reserved: unfilled ads collapse (see .network-ad in globals.css)
export default function NetworkAd({ slot }: { slot?: string; height?: number }) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const consent = useConsent();

  const live = Boolean(client && slot && consent === "all");
  useEffect(() => {
    if (!live) return;
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const w = window as any;
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {}
  }, [live]);

  // No ad configured / no consent yet: render nothing at all (no placeholder, no empty space)
  if (!live) return null;
  return (
    <div className="network-ad my-8 w-full overflow-hidden">
      <ins className="adsbygoogle" style={{ display: "block" }} data-ad-client={client} data-ad-slot={slot}
           data-ad-format="auto" data-full-width-responsive="true" />
    </div>
  );
}
