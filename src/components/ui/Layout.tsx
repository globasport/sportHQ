import type { ReactNode } from "react";

export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold">{title}</h1>
      {action}
    </div>
  );
}

export function Card({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-lg border border-slate-200 bg-white ${className}`}>
      {title && <h3 className="border-b border-slate-100 p-3 text-sm font-semibold">{title}</h3>}
      {children}
    </div>
  );
}

// Scrollable table with a header row and an empty state
export function TableShell({ headers, empty, children }: { headers: string[]; empty?: string; children: ReactNode }) {
  const rows = Array.isArray(children) ? children.length : children ? 1 : 0;
  return (
    <Card className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-100 text-slate-600">
          <tr>{headers.map((h) => <th key={h} className="p-3">{h}</th>)}</tr>
        </thead>
        <tbody>
          {children}
          {rows === 0 && <tr><td colSpan={headers.length} className="p-6 text-center text-slate-500">{empty ?? "Nothing here yet."}</td></tr>}
        </tbody>
      </table>
    </Card>
  );
}
