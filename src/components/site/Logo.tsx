import Link from "next/link";
import { SITE_NAME } from "@/lib/seo";

export default function Logo({ className = "text-3xl sm:text-4xl" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 font-heading font-black uppercase leading-none tracking-tight text-black ${className}`}>
      <span aria-hidden className="inline-block h-[0.9em] w-[0.28em] -skew-x-12 bg-brand" />
      {SITE_NAME}
    </Link>
  );
}
