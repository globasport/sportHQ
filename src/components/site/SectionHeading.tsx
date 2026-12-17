import Link from "next/link";

type Props = {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  dark?: boolean;      // white text for black sections
  rule?: boolean;      // short bar under the title
  href?: string;       // optional "View all" link on the right
};

export default function SectionHeading({ children, as = "h2", dark = false, rule = false, href }: Props) {
  const Tag = as;
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <Tag className={`text-[1.75rem] font-bold uppercase leading-none tracking-tight sm:text-3xl ${dark ? "text-white" : "text-brand"}`}>{children}</Tag>
        {rule && <span aria-hidden className={`mt-3 block h-[3px] w-12 ${dark ? "bg-white" : "bg-black"}`} />}
      </div>
      {href && (
        <Link href={href} className={`text-[11px] font-medium uppercase tracking-widest ${dark ? "text-white/60 hover:text-white" : "text-neutral-400 hover:text-black"}`}>
          View all
        </Link>
      )}
    </div>
  );
}
