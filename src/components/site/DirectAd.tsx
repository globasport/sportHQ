"use client";
// Ad uploaded by the admin (image + link, or custom HTML in a sandboxed iframe).
import { useEffect, useRef } from "react";
import type { AdDTO } from "@/lib/ads";
import { track } from "@/lib/track-client";

export default function DirectAd({ ad }: { ad: AdDTO }) {
  const ref = useRef<HTMLDivElement>(null);

  // Count an impression once, when at least half of the ad is visible
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) {
        track({ type: "ad_view", adId: ad.id });
        io.disconnect();
      }
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [ad.id]);

  return (
    <div ref={ref} className="my-8">
      <p className="mb-1 text-center text-[11px] uppercase tracking-widest text-neutral-400">– Advertisement –</p>
      {ad.type === "image" ? (
        <a href={ad.linkUrl} target="_blank" rel="sponsored nofollow noopener noreferrer" data-no-track
           onClick={() => track({ type: "ad_click", adId: ad.id })}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ad.imageUrl} alt={ad.altText || "Advertisement"} className="mx-auto max-h-[600px] max-w-full" loading="lazy" />
        </a>
      ) : (
        <iframe title={ad.name} srcDoc={ad.html} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
                className="w-full border-0" style={{ height: ad.height }} loading="lazy" />
      )}
    </div>
  );
}
