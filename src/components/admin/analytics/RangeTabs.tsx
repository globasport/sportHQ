import Link from "next/link";

export default function RangeTabs({ days, options = [7, 30, 90] }: { days: number; options?: number[] }) {
  return (
    <div className="flex gap-2 text-sm">
      {options.map((d) => (
        <Link key={d} href={`/admin/analytics?days=${d}`} prefetch={false}
          className={`rounded px-3 py-1 ${d === days ? "bg-slate-900 text-white" : "border border-slate-300"}`}>{d} days</Link>
      ))}
    </div>
  );
}
