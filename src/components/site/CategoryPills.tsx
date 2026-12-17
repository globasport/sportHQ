import Link from "next/link";

export default function CategoryPills({ categories }: { categories: { slug: string; name: string; count: number }[] }) {
  if (categories.length === 0) return null;
  return (
    <nav aria-label="Categories" className="mt-5 flex flex-wrap gap-x-6 gap-y-2 border-y border-neutral-300 py-3 text-[13px] font-medium uppercase tracking-widest">
      {categories.map((c) => (
        <Link key={c.slug} href={`/category/${c.slug}`} className="hover:text-brand">
          {c.name} <span className="font-normal text-neutral-400">({c.count})</span>
        </Link>
      ))}
    </nav>
  );
}
