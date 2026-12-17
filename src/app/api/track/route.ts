// PUBLIC endpoint the browser calls to record visits/clicks. Never trusts input: validates and clips everything.
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { parseUA } from "@/lib/ua";
import TrackEvent from "@/models/TrackEvent";
import Ad from "@/models/Ad";

const TYPES = ["pageview", "click", "share", "ad_view", "ad_click"];
const clip = (v: unknown, n: number) => String(v ?? "").slice(0, n);
const done = () => new NextResponse(null, { status: 204 });

function refHost(ref: string, host: string) {
  try {
    const h = new URL(ref).hostname.replace(/^www\./, "");
    return h === host.replace(/^www\./, "").split(":")[0] ? "" : h;
  } catch { return ""; }
}

export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  const { bot, device, browser } = parseUA(ua);
  if (bot) return done();

  const b = await req.json().catch(() => null);
  if (!b || !TYPES.includes(b.type)) return done();
  const path = clip(b.path, 300);
  if (!path.startsWith("/") || path.startsWith("/admin")) return done();

  // Beyond anonymous ad counters, we need the ids the browser only sends after cookie consent
  const vid = clip(b.vid, 64), sid = clip(b.sid, 64);
  const hasIds = /^[\w-]{8,64}$/.test(vid) && /^[\w-]{8,64}$/.test(sid);
  const isAd = (b.type === "ad_view" || b.type === "ad_click") && /^[a-f0-9]{24}$/.test(String(b.adId));
  if (!hasIds && !isAd) return done();

  try {
    await connectDB();

    // Ad counters are anonymous and don't need consent
    if (isAd) await Ad.updateOne({ _id: b.adId }, { $inc: b.type === "ad_view" ? { impressions: 1 } : { clicks: 1 } });
    if (!hasIds) return done();

    const search = new URLSearchParams(clip(b.search, 400));
    const entry = b.type === "pageview" && b.entry === true;

    await TrackEvent.create({
      type: b.type, path,
      target: clip(b.type === "ad_view" || b.type === "ad_click" ? b.adId : b.target, 300),
      label: clip(b.label, 100),
      visitorId: vid, sessionId: sid, entry,
      referrer: entry ? refHost(clip(b.referrer, 300), req.headers.get("host") ?? "") : "",
      device, browser,
      country: (req.headers.get("x-vercel-ip-country") ?? req.headers.get("cf-ipcountry") ?? "").slice(0, 2),
      utmSource: entry ? clip(search.get("utm_source"), 80) : "",
      utmMedium: entry ? clip(search.get("utm_medium"), 80) : "",
      utmCampaign: entry ? clip(search.get("utm_campaign"), 80) : "",
    });
  } catch (e) {
    console.error("[track]", (e as Error).message); // tracking must never break the site
  }
  return done();
}
