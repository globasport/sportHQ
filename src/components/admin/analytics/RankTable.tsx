import type { Row } from "@/lib/analytics";
import { Card } from "@/components/ui/Layout";

export default function RankTable({ title, rows, empty = "No data yet" }: { title: string; rows: Row[]; empty?: string }) {
  return (
    <Card title={title}>
      <table className="w-full text-sm">
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="border-t border-slate-50">
              <td className="max-w-[16rem] truncate p-2 pl-3" title={r.key}>{r.key || "(unknown)"}</td>
              <td className="p-2 text-right text-slate-500">{r.visitors} <span className="text-xs">visitors</span></td>
              <td className="p-2 pr-3 text-right font-medium">{r.views}</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td className="p-3 text-slate-400">{empty}</td></tr>}
        </tbody>
      </table>
    </Card>
  );
}
