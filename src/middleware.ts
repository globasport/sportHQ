import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, verifyAccess } from "@/lib/token";
import { appMode } from "@/lib/mode";

const OPEN = ["/api/admin/auth/login", "/api/admin/auth/signup", "/api/admin/auth/refresh", "/api/admin/auth/logout"];
const isAdminPath = (p: string) => p === "/admin" || p.startsWith("/admin/") || p === "/api/admin" || p.startsWith("/api/admin/");
// Still served by the admin deployment: robots, uploaded-image previews (/media) and Next internals
const ADMIN_MODE_ALLOWED = (p: string) => p === "/robots.txt" || p.startsWith("/media/") || p === "/favicon.ico";

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const mode = appMode();

  // ---- Separation of the two apps ----
  if (mode === "site" && isAdminPath(pathname)) {
    return pathname.startsWith("/api/")
      ? NextResponse.json({ error: "Not found" }, { status: 404 })
      : new NextResponse("Not found", { status: 404 });
  }
  if (mode === "admin" && !isAdminPath(pathname) && !ADMIN_MODE_ALLOWED(pathname)) {
    if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const url = req.nextUrl.clone();
    url.pathname = "/admin"; url.search = "";
    return NextResponse.redirect(url);
  }

  // Public routes need no login check
  if (!isAdminPath(pathname)) return NextResponse.next();

  // ---- Admin authentication ----
  if (OPEN.includes(pathname)) return NextResponse.next();

  const ok = await verifyAccess(req.cookies.get(ACCESS_COOKIE)?.value);

  if (pathname === "/admin/login" || pathname === "/admin/signup") {
    if (!ok) return NextResponse.next();
    const url = req.nextUrl.clone(); // already signed in
    url.pathname = "/admin"; url.search = "";
    return NextResponse.redirect(url);
  }
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized", code: "token_expired" }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/api/admin/auth/refresh";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

// Runs on every page and API route except Next's static assets
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map)$).*)"] };
