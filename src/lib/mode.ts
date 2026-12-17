// Edge-safe. One codebase, three ways to run it (set APP_MODE per deployment):
//   site  -> public blog only   (/admin and /api/admin return 404)
//   admin -> admin panel only   (public pages are hidden; "/" goes to /admin)
//   all   -> everything in one deployment (default, same as before)
export type AppMode = "site" | "admin" | "all";

export function appMode(): AppMode {
  const m = (process.env.APP_MODE ?? "all").toLowerCase();
  return m === "site" || m === "admin" ? m : "all";
}
