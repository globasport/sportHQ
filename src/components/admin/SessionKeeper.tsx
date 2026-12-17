"use client";
// Silently renews the short-lived access cookie while the admin tab is open (using the refresh cookie).
import { useEffect } from "react";
import { refreshSession } from "@/lib/admin-fetch";

const EVERY = 10 * 60 * 1000;

export default function SessionKeeper() {
  useEffect(() => {
    let last = Date.now();
    const tick = async () => {
      last = Date.now();
      if (!(await refreshSession())) window.location.assign("/admin/login"); // refresh token expired or revoked
    };
    const id = setInterval(tick, EVERY);
    const onVisible = () => { if (document.visibilityState === "visible" && Date.now() - last > EVERY) void tick(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", onVisible); };
  }, []);
  return null;
}
