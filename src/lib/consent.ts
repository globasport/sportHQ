// CLIENT-ONLY cookie consent + visitor id helpers.
export type Consent = "all" | "necessary" | null;
const CONSENT = "cookie_consent";

function read(name: string): string | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : null;
}
function write(name: string, value: string, maxAge?: number) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; SameSite=Lax${maxAge !== undefined ? `; max-age=${maxAge}` : ""}${secure}`;
}

export function getConsent(): Consent {
  const v = read(CONSENT);
  return v === "all" || v === "necessary" ? v : null;
}

export function setConsent(v: "all" | "necessary" | "reset") {
  if (v === "reset") write(CONSENT, "", 0);
  else write(CONSENT, v, 60 * 60 * 24 * 180);
  if (v !== "all") { write("vid", "", 0); write("sid", "", 0); } // remove analytics cookies
  window.dispatchEvent(new Event("consent-change"));
}

export function onConsentChange(cb: (c: Consent) => void) {
  const h = () => cb(getConsent());
  window.addEventListener("consent-change", h);
  return () => window.removeEventListener("consent-change", h);
}

function uuid() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// True once, right after a brand-new session cookie was created (= the first page view of a visit).
let pendingEntry = false;
export function consumeEntry() {
  const v = pendingEntry;
  pendingEntry = false;
  return v;
}

// Returns visitor/session ids ONLY if the visitor accepted analytics cookies.
export function getVisitorIds() {
  if (getConsent() !== "all") return null;
  let vid = read("vid");
  if (!vid) { vid = uuid(); write("vid", vid, 60 * 60 * 24 * 365); }
  let sid = read("sid");
  if (!sid) { sid = uuid(); write("sid", sid); pendingEntry = true; } // session cookie
  return { vid, sid };
}
