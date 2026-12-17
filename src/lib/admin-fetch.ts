// CLIENT-ONLY. fetch() wrapper for the admin area.
// Tokens live in httpOnly cookies, so this code never sees them. If the short-lived access
// cookie has expired, it asks the server for a fresh pair (using the refresh cookie) and retries once.
let refreshing: Promise<boolean> | null = null;

export function refreshSession(): Promise<boolean> {
  refreshing ??= fetch("/api/admin/auth/refresh", { method: "POST", credentials: "same-origin" })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => { refreshing = null; }); // share one refresh between simultaneous requests
  return refreshing;
}

export async function adminFetch(input: string, init: RequestInit = {}) {
  const send = () => fetch(input, { ...init, credentials: "same-origin" });
  let res = await send();
  if (res.status === 401) {
    if (await refreshSession()) res = await send();
    else window.location.assign("/admin/login");
  }
  return res;
}

export function adminJson(url: string, method: string, data?: unknown) {
  return adminFetch(url, {
    method,
    headers: data === undefined ? undefined : { "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
}
