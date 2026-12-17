"use client";
// Loads the network ad script (AdSense) only after the visitor accepted cookies.
import Script from "next/script";
import { useConsent } from "@/hooks/useConsent";

export default function AdsScript() {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const consent = useConsent();
  if (!client || consent !== "all") return null;
  return <Script async strategy="afterInteractive" crossOrigin="anonymous"
    src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`} />;
}
