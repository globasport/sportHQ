import type { AnalyticsData } from "@/lib/analytics";
import { Card } from "@/components/ui/Layout";

export default function SharesTable({ shares }: { shares: AnalyticsData["shareRows"] }) {
  return (
    <Card title="Social shares by platform">
      <table className="w-full text-sm"><tbody>
        {shares.map((s) => (
          <tr key={s.platform} className="border-t border-slate-50"><td className="p-2 pl-3 capitalize">{s.platform}</td><td className="p-2 pr-3 text-right font-medium">{s.shares}</td></tr>
        ))}
        {shares.length === 0 && <tr><td className="p-3 text-slate-400">No shares yet</td></tr>}
      </tbody></table>
    </Card>
  );
}
