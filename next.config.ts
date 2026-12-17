import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// `npm run dev:site` and `npm run dev:admin` can run at the same time, so each dev server
// gets its own build folder. Sharing one `.next` makes them overwrite each other's files
// (symptoms: random 404s and "__webpack_modules__[moduleId] is not a function").
// Production builds keep the normal `.next` folder.
export default function config(phase: string): NextConfig {
  const mode = (process.env.APP_MODE ?? "all").toLowerCase();
  const dev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    poweredByHeader: false,
    compress: true,
    ...(dev && (mode === "site" || mode === "admin") ? { distDir: `.next-${mode}` } : {}),
    // robots.txt alone does not stop indexing; these headers do. Admin pages and API responses never get indexed.
    async headers() {
      const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
      if (mode === "admin") return [{ source: "/:path*", headers: noindex }];
      return [
        { source: "/admin/:path*", headers: noindex },
        { source: "/api/:path*", headers: noindex },
      ];
    },
  };
}
