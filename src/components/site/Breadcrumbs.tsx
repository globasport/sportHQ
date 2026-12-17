import { Fragment } from "react";
import Link from "next/link";

export default function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-neutral-800">
      {items.map((it, i) => (
        <Fragment key={`${i}-${it.label}`}>
          {i > 0 && <span aria-hidden className="mx-1.5 text-neutral-400">›</span>}
          {it.href ? <Link href={it.href} className="hover:text-brand">{it.label}</Link> : <span className="text-neutral-500">{it.label}</span>}
        </Fragment>
      ))}
    </nav>
  );
}
