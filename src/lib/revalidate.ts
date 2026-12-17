// Server-only. Called after every admin change (post/category/ad create, edit, delete).
//  - clears this deployment's page cache
//  - when the admin runs on its own domain, also tells the PUBLIC site to clear its cache
//    (POST <site>/api/revalidate with a shared secret). If that call fails, the public site
//    still refreshes by itself within 60 seconds (its pages use revalidate = 60).
import { revalidatePath } from "next/cache";
import { appMode } from "./mode";

export async function revalidateSite() {
  revalidatePath("/", "layout");

  if (appMode() !== "admin") return;
  const base = (process.env.SITE_REVALIDATE_URL || process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const secret = process.env.REVALIDATE_SECRET;
  if (!base || !secret) return;
  try {
    await fetch(`${base}/api/revalidate`, {
      method: "POST",
      headers: { "x-revalidate-secret": secret },
      signal: AbortSignal.timeout(4000),
    });
  } catch (e) {
    console.error("[revalidate] public site not reachable:", (e as Error).message);
  }
}
