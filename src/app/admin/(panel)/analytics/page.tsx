import { getAnalytics } from "@/lib/analytics";
import { PageHeader } from "@/components/ui/Layout";
import StatCard from "@/components/admin/analytics/StatCard";
import RankTable from "@/components/admin/analytics/RankTable";
import DailyChart from "@/components/admin/analytics/DailyChart";
import ClicksTable from "@/components/admin/analytics/ClicksTable";
import SharesTable from "@/components/admin/analytics/SharesTable";
import VisitorsTable from "@/components/admin/analytics/VisitorsTable";
import RangeTabs from "@/components/admin/analytics/RangeTabs";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const raw = Number((await searchParams).days);
  const days = [7, 30, 90].includes(raw) ? raw : 30;
  const a = await getAnalytics(days);

  return (
    <div className="space-y-6">
      <PageHeader title="Analytics" action={<RangeTabs days={days} />} />
      <p className="-mt-3 text-sm text-slate-500">Only visitors who accepted cookies are counted. Bots are filtered out.</p>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Online now" value={a.activeNow} sub="last 5 minutes" />
        <StatCard label="Visitors" value={a.visitors} />
        <StatCard label="Page views" value={a.views} sub={a.sessions ? `${(a.views / a.sessions).toFixed(1)} per session` : undefined} />
        <StatCard label="Link clicks" value={a.clicks} />
        <StatCard label="Social shares" value={a.shares} />
      </div>

      <DailyChart daily={a.daily} />

      <div className="grid gap-4 md:grid-cols-2">
        <RankTable title="Top pages" rows={a.pages} />
        <RankTable title="Traffic sources (where visitors came from)" rows={a.sources} />
        <ClicksTable clicks={a.topClicks} />
        <SharesTable shares={a.shareRows} />
        <RankTable title="Devices" rows={a.devices} />
        <RankTable title="Countries" rows={a.countries} empty="Country data appears when hosted on Vercel/Cloudflare" />
        <RankTable title="Browsers" rows={a.browsers} />
      </div>

      <VisitorsTable visitors={a.visitorRows} />
    </div>
  );
}
