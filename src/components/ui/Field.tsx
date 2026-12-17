import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const control = "w-full rounded border border-slate-300 px-3 py-2 text-sm";

function Wrap({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

type Base = { label: string; hint?: string };

export function TextField({ label, hint, className = "", ...p }: Base & InputHTMLAttributes<HTMLInputElement>) {
  return <Wrap label={label} hint={hint}><input {...p} className={`${control} ${className}`} /></Wrap>;
}
export function TextAreaField({ label, hint, className = "", ...p }: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <Wrap label={label} hint={hint}><textarea {...p} className={`${control} ${className}`} /></Wrap>;
}
export function SelectField({ label, hint, children, ...p }: Base & SelectHTMLAttributes<HTMLSelectElement>) {
  return <Wrap label={label} hint={hint}><select {...p} className={control}>{children}</select></Wrap>;
}
export function CheckboxField({ label, ...p }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...p} /> {label}</label>;
}
export const controlClass = control;
