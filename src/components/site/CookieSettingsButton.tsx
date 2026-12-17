"use client";
import { setConsent } from "@/lib/consent";

export default function CookieSettingsButton() {
  return <button onClick={() => setConsent("reset")} className="text-left hover:text-brand">Cookie settings</button>;
}
