#!/usr/bin/env node
// Verifies environment variables BEFORE a build/deploy so a wrong .env can never reach production.
//   node scripts/check-env.mjs            -> checks the local/dev setup
//   node scripts/check-env.mjs production -> checks what `next build` / `next start` will use
// Runs automatically before `npm run build`, `build:site` and `build:admin` (see "prebuild*" in package.json).
// Hosting dashboards (Vercel/Render/...) inject variables as process.env, which wins over every file, so this works there too.
// Skip with SKIP_ENV_CHECK=1. Allow a localhost URL in a local production test with ALLOW_LOCAL_PROD=1.
import fs from "node:fs";
import path from "node:path";

const target = process.argv[2] === "production" ? "production" : "development";
const root = process.cwd();

function parse(file) {
  const out = {};
  if (!fs.existsSync(file)) return null;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][\w.-]*)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    let v = m[2];
    if (/^(['"]).*\1$/.test(v)) v = v.slice(1, -1);
    else v = v.replace(/\s+#.*$/, "");
    out[m[1]] = v;
  }
  return out;
}

// Same precedence as Next.js: process.env > .env.<mode>.local > .env.local > .env.<mode> > .env
const files = [`.env.${target}.local`, ".env.local", `.env.${target}`, ".env"];
const loaded = files.map((f) => [f, parse(path.join(root, f))]);
const env = {};
for (const [, vars] of [...loaded].reverse()) if (vars) Object.assign(env, vars);
Object.assign(env, Object.fromEntries(Object.entries(process.env).filter(([, v]) => v !== undefined)));

const errors = [], warnings = [];
const mode = (env.APP_MODE || "all").toLowerCase();
const needsAdmin = mode !== "site";
const needsSite = mode !== "admin";
const get = (k) => (env[k] ?? "").trim();
const bad = (cond, msg) => cond && errors.push(msg);
const warn = (cond, msg) => cond && warnings.push(msg);

if (!["all", "site", "admin"].includes(mode)) errors.push(`APP_MODE must be all, site or admin (got "${mode}").`);

// ---- always ----
bad(!get("MONGODB_URI"), "MONGODB_URI is missing.");
const url = get("NEXT_PUBLIC_SITE_URL");
bad(!url, "NEXT_PUBLIC_SITE_URL is missing (canonical URLs, sitemap and social previews depend on it).");

if (target === "production" && url && !process.env.ALLOW_LOCAL_PROD) {
  bad(/localhost|127\.0\.0\.1|CHANGE-ME/i.test(url), `NEXT_PUBLIC_SITE_URL is "${url}". Production must use your real https:// domain (SEO canonicals, sitemap and Open Graph would point to the wrong place).`);
  bad(!/^https:\/\//i.test(url) && !/localhost|CHANGE-ME/i.test(url), `NEXT_PUBLIC_SITE_URL must start with https:// in production (got "${url}").`);
}
if (target === "production") {
  warn(!get("NEXT_PUBLIC_SITE_NAME") || /^my blog$/i.test(get("NEXT_PUBLIC_SITE_NAME")), "NEXT_PUBLIC_SITE_NAME is still the default \"My Blog\" - it appears in every page title.");
}

// ---- admin side (admin or all) ----
if (needsAdmin) {
  bad(get("AUTH_SECRET").length < 32, "AUTH_SECRET must be 32+ characters (openssl rand -base64 32).");
  warn(!get("AUTH_REFRESH_SECRET"), "AUTH_REFRESH_SECRET is empty: refresh tokens fall back to a key derived from AUTH_SECRET.");
  warn(!get("ADMIN_SIGNUP_CODE") && target === "production", "ADMIN_SIGNUP_CODE is empty: sign-up only works while no admin exists.");
  warn(get("ADMIN_SIGNUP_CODE") && get("ADMIN_SIGNUP_CODE").length < 10 && target === "production", "ADMIN_SIGNUP_CODE is short; use a long random code in production.");
  const cloud = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
  const set = cloud.filter((k) => get(k));
  if (set.length && set.length < 3) errors.push(`Cloudinary is half configured (missing: ${cloud.filter((k) => !get(k)).join(", ")}).`);
  warn(set.length === 0, "Cloudinary is not configured: uploads fall back to MongoDB (/media/<id>). Set CLOUDINARY_CLOUD_NAME / _API_KEY / _API_SECRET.");
}

// ---- admin <-> public site link (split hosting) ----
if (mode === "admin") {
  warn(!get("SITE_REVALIDATE_URL") && !get("NEXT_PUBLIC_SITE_URL"), "SITE_REVALIDATE_URL is empty: the public site will only refresh on its own (every 60 s).");
  warn(!get("REVALIDATE_SECRET"), "REVALIDATE_SECRET is empty: the admin cannot refresh the public site instantly. It must equal the value on the public site.");
}
if (mode === "site") warn(!get("REVALIDATE_SECRET"), "REVALIDATE_SECRET is empty: the admin cannot refresh this site instantly (pages still refresh every 60 s).");
if (mode === "admin" && target === "production") warn(/localhost/.test(get("SITE_REVALIDATE_URL")), "SITE_REVALIDATE_URL points to localhost in production.");

// ---- the classic trap: .env.local silently beats .env.production in `next build` / `next start` ----
if (target === "production") {
  const local = parse(path.join(root, ".env.local")), prod = parse(path.join(root, ".env.production"));
  if (local && prod) {
    const diff = Object.keys(prod).filter((k) => k in local && local[k] !== prod[k] && !(k in process.env));
    warn(diff.length > 0, `.env.local overrides .env.production for a build on THIS machine (${diff.join(", ")}). Fine on Vercel/Render (they use dashboard variables), but a local "npm run build && npm start" will use the .env.local values.`);
    const same = ["AUTH_SECRET", "AUTH_REFRESH_SECRET"].filter((k) => local[k] && local[k] === prod[k]);
    warn(same.length > 0, `${same.join(", ")} are identical in .env.local and .env.production. Use different secrets for production.`);
  }
}

const used = loaded.filter(([, v]) => v).map(([f]) => f);
console.log(`[env-check] target=${target} APP_MODE=${mode} files: ${used.join(", ") || "(none, using process.env only)"}`);
for (const w of warnings) console.log(`  warning: ${w}`);
for (const e of errors) console.error(`  ERROR:   ${e}`);
if (errors.length && !process.env.SKIP_ENV_CHECK) {
  console.error(`[env-check] ${errors.length} problem(s). Fix them (or set SKIP_ENV_CHECK=1 to bypass).`);
  process.exit(1);
}
console.log("[env-check] ok");
