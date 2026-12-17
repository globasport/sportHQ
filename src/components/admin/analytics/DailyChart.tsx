import type { AnalyticsData } from "@/lib/analytics";
import { Card } from "@/components/ui/Layout";

export default function DailyChart({ daily }: { daily: AnalyticsData["daily"] }) {
  const max = Math.max(1, ...daily.map((d) => d.views));
  return (
    <Card title="Page views per day" className="p-0">
      <div className="p-4">
        <div className="flex h-40 items-end gap-0.5">
          {daily.map((d) => (
            <div key={d.date} className="flex h-full flex-1 items-end" title={`${d.date}: ${d.views} views, ${d.visitors} visitors`}>
              <div className="w-full rounded-t bg-blue-500" style={{ height: `${(d.views / max) * 100}%`, minHeight: d.views ? 2 : 0 }} />
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-xs text-slate-400"><span>{daily[0]?.date}</span><span>{daily.at(-1)?.date}</span></div>
      </div>
    </Card>
  );
}
