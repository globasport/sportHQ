import Link from "next/link";

export default function Pagination({ page, pages, basePath }: { page: number; pages: number; basePath: string }) {
  if (pages <= 1) return null;
  const link = "hover:text-brand";
  return (
    <nav aria-label="Pagination" className="mt-12 grid grid-cols-3 items-center border-t-2 border-black pt-4 text-sm font-bold uppercase tracking-wider">
      <span>{page > 1 && <Link href={`${basePath}?page=${page - 1}`} className={link}>← Newer</Link>}</span>
      <span className="text-center text-xs font-medium text-neutral-500">Page {page} of {pages}</span>
      <span className="text-right">{page < pages && <Link href={`${basePath}?page=${page + 1}`} className={link}>Older →</Link>}</span>
    </nav>
  );
}
