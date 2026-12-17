# Sport Business (Next.js + MongoDB)

## Quick start
1. `npm install`
2. Fill in `.env.development.local` (local) – see **Environment files** below
3. `npm run dev` → site: http://localhost:3000 · admin: http://localhost:3000/admin
4. Deploy: paste the variables from `.env.production` (or the `.env.site/.env.admin` templates) into your host's Environment settings.

## How the Next.js backend works
| Piece | Where | What it does |
|---|---|---|
| Server Components | `page.tsx` without `"use client"` | Run on the server, read MongoDB directly, send HTML. |
| Route Handlers | `app/**/route.ts` | API endpoints (`GET/POST/PUT/PATCH/DELETE`). Browser code calls them with `fetch`. |
| Middleware | `src/middleware.ts` | Blocks `/admin/*` and `/api/admin/*` without a valid login cookie. |
| Client Components | `"use client"` | Run in the browser: forms, cookie banner, tracker, share buttons. They never touch the DB. |

## Admin authentication (cookies only, no localStorage/sessionStorage)
Nothing auth-related is ever stored in browser storage, and no code in `src/` touches `localStorage` or `sessionStorage`.

| Token | Lifetime | Cookie | Flags |
|---|---|---|---|
| Access token (JWT) | 15 minutes | `admin_access`, path `/` | httpOnly, Secure (prod), SameSite=Lax |
| Refresh token (JWT) | 7 days | `admin_refresh`, path `/api/admin/auth` only | httpOnly, Secure (prod), SameSite=Strict |

- **Login** (`POST /api/admin/auth/login`) checks the credentials, then sets both cookies.
- **Every admin request** passes `src/middleware.ts`, which verifies the access cookie.
- **When the access token expires:** page requests are bounced through `GET /api/admin/auth/refresh`, which swaps the refresh cookie for a new pair and sends you back. API calls get a 401 and `lib/admin-fetch.ts` refreshes once and retries. `SessionKeeper` also renews it in the background every 10 minutes.
- **Rotation + theft detection:** each refresh token is single-use and recorded in MongoDB (`RefreshToken`). Reusing an old one (outside a 10 s grace window for multi-tab races) revokes that whole login.
- **Logout** (`POST /api/admin/auth/logout`) revokes the login server-side and clears both cookies.
- JavaScript cannot read either token. The refresh cookie is only sent to `/api/admin/auth/*`.
- Optional env var `AUTH_REFRESH_SECRET` gives refresh tokens their own signing key.

## Component structure
```
src/components/
  ui/                Button, Field (TextField, TextAreaField, SelectField, CheckboxField), Feedback (FormError, Badge), Layout (PageHeader, Card, TableShell)
  site/              Layout: Container, Logo, TopBar, TopDate, Header, Footer, CookieBanner, CookieSettingsButton
                     Posts: PostImage, PostMeta, SectionHeading, PostCard, PostFeature, PostOverlay, PostListItem, PostGrid,
                            CategorySection, CategoryPills, Pagination
                     Article: Breadcrumbs, ArticleHeader, ArticleToc, ArticleBody, PostGallery, ArticleJsonLd, ShareButtons
                     Ads & tracking: AdSlot, DirectAd, NetworkAd, AdsScript, Tracker
  admin/             AdminNav, SessionKeeper, LoginForm, LogoutButton, PostForm, PostsTable, AdForm, AdsTable, ImageUploader, DeleteButton, ToggleAdButton
  admin/categories/  CategoryManager, CategoryAddForm, CategoryRow
  admin/analytics/   StatCard, RankTable, DailyChart, ClicksTable, SharesTable, VisitorsTable, RangeTabs
src/hooks/           useApiAction (busy/error for every admin action), useConsent (cookie-consent state)
```
Pages in `src/app` only fetch data and compose these components.

## Client end vs admin end
```
src/app/(site)/        PUBLIC site (own layout: header, footer, cookie banner, tracker, ads)
src/app/admin/         ADMIN panel (own layout, noindex, no tracking/ads)
src/app/api/admin/*    ADMIN API (middleware + isAdmin() check)
src/app/api/track      PUBLIC: receives visit/click events
src/app/media/[id]     PUBLIC: serves uploaded images
```

## Public site design
Magazine-style layout: black top bar, red section titles, serif (Aleo) headlines, Roboto body text, dashed column dividers.
- Colours: `--color-brand` / `--color-brand-dark` in `src/app/globals.css` (`text-brand`, `bg-brand`).
- Fonts: loaded with `next/font/google` in `src/app/(site)/layout.tsx` (needs internet at build time). The admin keeps its own fonts.
- Article text styling (headings, red-quote pull quotes, lists): the `.article-body` rules in `globals.css`.
- The article "Contents" box is built automatically from `##` headings in the Markdown (shown when there are 3 or more).
- Home page category blocks appear automatically once the blog has 8+ posts and a category with 3+ posts.

## Features
**Cookies (client).** A banner asks for consent. "Necessary only" sets just `cookie_consent`. "Accept all" also sets `vid` (visitor id, 1 year) and `sid` (session), and allows network ads. Footer → "Cookie settings" reopens the choice. Policy text: `(site)/privacy/page.tsx`.

**Visitor tracking (client → admin).** `Tracker.tsx` sends page views (including client-side navigation) and link clicks to `/api/track` only after consent. IPs are never stored. Country comes from Vercel/Cloudflare headers. Events auto-delete after ~13 months.

**Analytics (admin → /admin/analytics).** Online now, visitors, page views, clicks, shares, daily chart, top pages, traffic sources, most-clicked links, shares by platform, devices, countries, browsers, and a recent-visitors table showing the pages each visitor viewed. Range: 7/30/90 days.

**Categories (admin → /admin/categories).** Add, rename and delete. Posts pick from a dropdown. A category with posts can't be deleted.

**Images.** Up to 3 per post (first is the cover). Upload from the admin (JPG/PNG/WebP/GIF, 2 MB, file signature verified) or paste a URL. Uploads are stored in MongoDB and served from `/media/<id>`. Images typed into the Markdown are stripped so the 3-image limit holds.

**Ads (admin → /admin/ads).** Upload your own image banners (with click-through link) or custom HTML (sandboxed iframe) for these placements: home, article list, article top, article bottom. Optional start/end dates, pause/resume, impressions, clicks, CTR. If a placement has no active direct ad, the network ad (AdSense via env vars) is shown instead.

**Sharing.** Facebook, X, WhatsApp, LinkedIn, Telegram, Reddit, Pinterest, Email, Copy link, and the phone's native share sheet. Shares are counted in analytics. Open Graph/Twitter tags make previews look right.

## Notes
- Without MongoDB credentials the public site renders empty and tracking silently does nothing.
- Image storage in MongoDB is fine for a few hundred images. For heavy use, move uploads to Cloudinary/S3 (only `api/admin/upload` and `media/[id]` change).
- Add Google Analytics (if wanted) in `(site)/layout.tsx` behind the same consent check.

## Cloudinary image uploads
Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (and optionally `CLOUDINARY_FOLDER`, default `blog`).
`POST /api/admin/upload` then uploads each image (signed upload, server-side, secret never reaches the browser) and returns the
Cloudinary `https://res.cloudinary.com/...` URL that is saved on the post. If the variables are missing it falls back to
storing images in MongoDB (`/media/:id`), so existing posts keep working.

## Admin sign-up
- Page: `/admin/signup` (linked from the login page). Passwords are hashed with scrypt and stored in the `Admin` collection.
- Login accepts DB admins first, then the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` as a fallback.
- Set `ADMIN_SIGNUP_CODE` to require an invite code for every sign-up. Without it, sign-up works only while no admin exists
  (and no `ADMIN_EMAIL` is configured), so strangers cannot create admin accounts.

## Hosting the admin separately
One codebase, two deployments, one shared MongoDB. `APP_MODE` decides what each deployment serves:

| | Public site | Admin |
|---|---|---|
| Example domain | `yourblog.com` | `admin.yourblog.com` |
| `APP_MODE` | `site` | `admin` |
| Serves | blog pages, `/api/track`, `/media`, `/api/revalidate` | `/admin/*`, `/api/admin/*`, `/media` |
| Everything else | `/admin` and `/api/admin` → 404 | public pages → redirect to `/admin`; `robots.txt` blocks indexing |
| Env template | `.env.site.example` | `.env.admin.example` |

**Backend integration**
- Both deployments use the same `MONGODB_URI`, so posts, categories, ads, analytics, admin accounts and images are shared.
- The admin writes content; the public site reads it. Visitor tracking events go to the public site's `/api/track` and show up in the admin's Analytics.
- After every change the admin calls `POST <site>/api/revalidate` (header `x-revalidate-secret`) so the public site updates immediately. If that call fails, public pages still refresh on their own within 60 s.
- Images go to Cloudinary from the admin deployment; the public site just renders the Cloudinary URLs.
- Login cookies stay on the admin domain only; nothing is shared across domains, so no CORS is needed.

**Deploy (Vercel)**: create two projects from the same repo. Project 1 → env from `.env.site.example`, domain `yourblog.com`. Project 2 → env from `.env.admin.example`, domain `admin.yourblog.com`.

**Local**: `npm install`, then `npm run dev:site` (port 3000) and `npm run dev:admin` (port 3001) in two terminals. For local testing set `NEXT_PUBLIC_SITE_URL=http://localhost:3000` and `SITE_REVALIDATE_URL=http://localhost:3000`. `npm run dev` still runs everything together (`APP_MODE=all`).

**Running both locally at once:** `dev:site` and `dev:admin` use separate build folders (`.next-site`, `.next-admin`, set in `next.config.ts`), so they no longer overwrite each other. If you ever see odd 404s or `__webpack_modules__ ... is not a function`, stop the servers, delete `.next`, `.next-site` and `.next-admin`, and start again.

## Environment files (local vs production)
| File | Used by | Purpose |
|---|---|---|
| `.env.development.local` | `next dev` only | Local database, `NEXT_PUBLIC_SITE_URL=http://localhost:3000`, local secrets |
| `.env.production` | `next build` / `next start` | Production database, your real `https://` domain, production-only secrets |
| `.env.site.example` / `.env.admin.example` | templates | Variables for the two deployments when admin is hosted separately |

- All three real env files are git-ignored. Hosts (Vercel/Render/...) never see them: copy the variables into the host's dashboard. `NEXT_PUBLIC_*` values are baked in at build time, so redeploy after changing them.
- Do **not** create a plain `.env.local`: Next.js loads it for production builds too and it would override `.env.production`.
- `npm run check:env` / `npm run check:env:prod` validate the setup, and run automatically before `npm run build`, `build:site` and `build:admin`. A production build fails if `NEXT_PUBLIC_SITE_URL` is localhost/not https, a secret is too short, or Cloudinary is half configured.
- Split hosting: `REVALIDATE_SECRET` and `MONGODB_URI` must be identical on both projects; the admin's `SITE_REVALIDATE_URL` is the public site's URL.

## SEO
- `src/lib/seo.ts` (`pageMeta`, `postDescription`, `jsonLd`, `optimizedImage`) builds titles, descriptions, canonical URLs, Open Graph and Twitter tags for every page.
- Per post: `seoTitle` / `seoDescription` from the admin (fallback: excerpt, then the start of the article), BlogPosting + BreadcrumbList JSON-LD, Cloudinary `f_auto,q_auto` delivery, 1200x630 social image.
- `/sitemap.xml` lists home, blog, categories, posts and the static pages. `/robots.txt` blocks `/admin` and `/api`; the admin deployment sends `X-Robots-Tag: noindex` on everything.
- Before launch: write real About / Contact / Privacy content, set `NEXT_PUBLIC_SITE_NAME`, add a favicon (`src/app/icon.png`) and submit `/sitemap.xml` in Google Search Console.
