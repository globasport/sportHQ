import type { AnalyticsData } from "@/lib/analytics";
import { Card } from "@/components/ui/Layout";

export default function ClicksTable({ clicks }: { clicks: AnalyticsData["topClicks"] }) {
  return (
    <Card title="Most clicked links">
      <table className="w-full text-sm"><tbody>
        {clicks.map((c) => (
          <tr key={c.target} className="border-t border-slate-50">
            <td className="max-w-[16rem] truncate p-2 pl-3" title={c.target}>{c.target}<span className="block text-xs text-slate-400">from {c.from}</span></td>
            <td className="p-2 pr-3 text-right font-medium">{c.clicks}</td>
          </tr>
        ))}
        {clicks.length === 0 && <tr><td className="p-3 text-slate-400">No clicks yet</td></tr>}
      </tbody></table>
    </Card>
  );
}
