"use client";
import { useEffect, useState } from "react";
import { getConsent, onConsentChange, type Consent } from "@/lib/consent";

// Current cookie-consent choice. "loading" until the browser has been read (avoids hydration mismatch).
export function useConsent(): Consent | "loading" {
  const [consent, setConsent] = useState<Consent | "loading">("loading");
  useEffect(() => {
    setConsent(getConsent());
    return onConsentChange(setConsent);
  }, []);
  return consent;
}
