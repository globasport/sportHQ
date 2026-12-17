import type { TocItem } from "@/lib/markdown";

// "Contents" box built from the article's h2 headings. Hidden when there are fewer than 3.
export default function ArticleToc({ items }: { items: TocItem[] }) {
  if (items.length < 3) return null;
  return (
    <nav aria-label="Contents" className="mb-8 border border-black p-5 shadow-[4px_4px_0_0_#000]">
      <p className="font-heading text-lg font-bold">Contents</p>
      <ol className="mt-3 grid gap-x-8 gap-y-2.5 text-sm sm:grid-cols-2">
        {items.map((it, i) => (
          <li key={it.id} className="flex gap-2.5">
            <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center bg-black text-[11px] font-bold text-white">{i + 1}</span>
            <a href={`#${it.id}`} data-no-track className="font-medium leading-snug hover:text-brand">{it.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
