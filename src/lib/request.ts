// Reject cross-site POSTs (extra CSRF protection on top of SameSite cookies).
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser / same-origin GET
  try { return new URL(origin).host === req.headers.get("host"); } catch { return false; }
}
