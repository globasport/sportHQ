import type { AnalyticsData } from "@/lib/analytics";
import { Card } from "@/components/ui/Layout";

const when = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

function PageChips({ pages }: { pages: string[] }) {
  const uniq = [...new Set(pages)];
  return (
    <div className="flex max-w-md flex-wrap gap-1">
      {uniq.slice(0, 6).map((p) => <span key={p} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{p}</span>)}
      {uniq.length > 6 && <span className="text-xs text-slate-400">+{uniq.length - 6} more</span>}
    </div>
  );
}

export default function VisitorsTable({ visitors }: { visitors: AnalyticsData["visitorRows"] }) {
  return (
    <Card title="Recent visitors & the pages they viewed" className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs text-slate-500">
          <tr><th className="p-2 pl-3">Visitor</th><th className="p-2">Last seen</th><th className="p-2">From</th><th className="p-2">Device</th><th className="p-2">Views</th><th className="p-2">Pages</th></tr>
        </thead>
        <tbody>
          {visitors.map((v) => (
            <tr key={v.id} className="border-t border-slate-50 align-top">
              <td className="p-2 pl-3 font-mono text-xs">{v.id}{v.country && <span className="ml-1 text-slate-400">{v.country}</span>}</td>
              <td className="whitespace-nowrap p-2">{when(v.last)}</td>
              <td className="p-2">{v.source}</td>
              <td className="p-2">{v.device} · {v.browser}</td>
              <td className="p-2">{v.views}</td>
              <td className="p-2"><PageChips pages={v.pages} /></td>
            </tr>
          ))}
          {visitors.length === 0 && <tr><td colSpan={6} className="p-4 text-slate-400">No visitors yet. Open your site, accept cookies, and browse a few pages.</td></tr>}
        </tbody>
      </table>
    </Card>
  );
}
