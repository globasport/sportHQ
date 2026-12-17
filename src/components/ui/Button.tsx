import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

const styles = {
  primary: "bg-slate-900 text-white disabled:opacity-50",
  secondary: "border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50",
  danger: "text-red-600 hover:underline",
  link: "text-blue-600 hover:underline",
} as const;
type Variant = keyof typeof styles;

const cls = (v: Variant, extra = "") => `${v === "danger" || v === "link" ? "" : "rounded px-4 py-2 text-sm font-medium"} ${styles[v]} ${extra}`;

export function Button({ variant = "primary", className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button {...p} className={cls(variant, className)} />;
}
export function ButtonLink({ variant = "primary", className, ...p }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link {...p} className={cls(variant, className)} />;
}
