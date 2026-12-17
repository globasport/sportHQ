// CLIENT-ONLY: sends events to /api/track.
import { consumeEntry, getVisitorIds } from "./consent";

type Payload = { type: "pageview" | "click" | "share" | "ad_view" | "ad_click"; path?: string; target?: string; label?: string; adId?: string };

export function track(p: Payload) {
  const isAd = p.type.startsWith("ad_");
  const ids = getVisitorIds();
  if (!ids && !isAd) return; // no consent -> nothing is tracked (ad counters are anonymous)

  const payload: Record<string, unknown> = { ...p, path: p.path ?? location.pathname };
  if (ids) {
    payload.vid = ids.vid;
    payload.sid = ids.sid;
    if (p.type === "pageview" && consumeEntry()) {
      payload.entry = true; // first page view of this visit -> record where the visitor came from
      payload.referrer = document.referrer;
      payload.search = location.search;
    }
  }
  const body = JSON.stringify(payload);
  try {
    if (navigator.sendBeacon && navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }))) return;
  } catch {}
  fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}
