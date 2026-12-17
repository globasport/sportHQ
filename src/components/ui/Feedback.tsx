import type { ReactNode } from "react";

export function FormError({ message }: { message?: string }) {
  return message ? <p role="alert" className="text-sm text-red-600">{message}</p> : null;
}

const tones = { green: "bg-green-100 text-green-700", amber: "bg-amber-100 text-amber-700", slate: "bg-slate-200 text-slate-600" } as const;
export function Badge({ tone = "slate", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`rounded px-2 py-0.5 text-xs ${tones[tone]}`}>{children}</span>;
}
