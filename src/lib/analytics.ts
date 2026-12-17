// Admin analytics queries (server-only). All numbers come from the TrackEvent collection.
import { connectDB } from "./db";
import TrackEvent from "@/models/TrackEvent";

type Match = Record<string, unknown>;
export type Row = { key: string; views: number; visitors: number };

async function groupUnique(field: string, match: Match, limit = 10): Promise<Row[]> {
  const rows = await TrackEvent.aggregate([
    { $match: match },
    { $group: { _id: { k: `$${field}`, v: "$visitorId" }, views: { $sum: 1 } } },
    { $group: { _id: "$_id.k", visitors: { $sum: 1 }, views: { $sum: "$views" } } },
    { $sort: { views: -1 } },
    { $limit: limit },
  ]);
  return rows.map((r) => ({ key: (r._id ?? "") as string, views: r.views as number, visitors: r.visitors as number }));
}

async function countDistinct(field: string, match: Match) {
  const r = await TrackEvent.aggregate([{ $match: match }, { $group: { _id: `$${field}` } }, { $count: "n" }]);
  return (r[0]?.n as number) ?? 0;
}

export async function getAnalytics(days: number) {
  await connectDB();
  const since = new Date(Date.now() - days * 864e5);
  const inRange = { createdAt: { $gte: since } };
  const pv = { ...inRange, type: "pageview" };

  const [views, visitors, sessions, clicks, shares, dailyRaw, pages, sources, devices, countries, browsers, topClicks, shareRows, visitorRows, activeNow] =
    await Promise.all([
      TrackEvent.countDocuments(pv),
      countDistinct("visitorId", pv),
      countDistinct("sessionId", pv),
      TrackEvent.countDocuments({ ...inRange, type: "click" }),
      TrackEvent.countDocuments({ ...inRange, type: "share" }),
      TrackEvent.aggregate([
        { $match: pv },
        { $group: { _id: { d: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, v: "$visitorId" }, views: { $sum: 1 } } },
        { $group: { _id: "$_id.d", views: { $sum: "$views" }, visitors: { $sum: 1 } } },
      ]),
      groupUnique("path", pv, 10),
      groupUnique("referrer", { ...pv, entry: true }, 10),
      groupUnique("device", pv, 5),
      groupUnique("country", pv, 8),
      groupUnique("browser", pv, 6),
      TrackEvent.aggregate([
        { $match: { ...inRange, type: "click" } },
        { $group: { _id: "$target", clicks: { $sum: 1 }, label: { $first: "$label" }, from: { $first: "$path" } } },
        { $sort: { clicks: -1 } }, { $limit: 10 },
      ]),
      TrackEvent.aggregate([
        { $match: { ...inRange, type: "share" } },
        { $group: { _id: "$target", shares: { $sum: 1 } } }, { $sort: { shares: -1 } },
      ]),
      TrackEvent.aggregate([
        { $match: pv },
        { $sort: { createdAt: 1 } },
        { $group: {
            _id: "$visitorId", first: { $first: "$createdAt" }, last: { $last: "$createdAt" }, views: { $sum: 1 },
            device: { $first: "$device" }, browser: { $first: "$browser" }, country: { $first: "$country" },
            source: { $max: { $cond: [{ $eq: ["$entry", true] }, "$referrer", null] } },
            pages: { $push: "$path" },
        } },
        { $sort: { last: -1 } }, { $limit: 40 },
      ]),
      countDistinct("visitorId", { createdAt: { $gte: new Date(Date.now() - 5 * 60 * 1000) } }),
    ]);

  // fill missing days
  const map = new Map<string, { views: number; visitors: number }>(dailyRaw.map((d) => [d._id as string, { views: d.views, visitors: d.visitors }]));
  const daily: { date: string; views: number; visitors: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10);
    daily.push({ date, ...(map.get(date) ?? { views: 0, visitors: 0 }) });
  }

  return {
    views, visitors, sessions, clicks, shares, activeNow, daily, pages,
    sources: sources.map((s) => ({ ...s, key: s.key || "Direct / unknown" })),
    devices, countries, browsers,
    topClicks: topClicks.map((c) => ({ target: c._id as string, clicks: c.clicks as number, label: (c.label ?? "") as string, from: (c.from ?? "") as string })),
    shareRows: shareRows.map((s) => ({ platform: s._id as string, shares: s.shares as number })),
    visitorRows: visitorRows.map((v) => ({
      id: String(v._id).slice(0, 8), first: (v.first as Date).toISOString(), last: (v.last as Date).toISOString(),
      views: v.views as number, device: (v.device ?? "") as string, browser: (v.browser ?? "") as string,
      country: (v.country ?? "") as string, source: v.source === null || v.source === undefined ? "-" : v.source || "Direct",
      pages: v.pages as string[],
    })),
  };
}

export type AnalyticsData = Awaited<ReturnType<typeof getAnalytics>>;
