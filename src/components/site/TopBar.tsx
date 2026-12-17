import { Fragment } from "react";
import Link from "next/link";
import Container from "./Container";
import TopDate from "./TopDate";

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/privacy", label: "Privacy Policy" },
];

export default function TopBar() {
  return (
    <div className="bg-black text-white">
      <Container className="flex items-center gap-4 py-2 text-xs sm:text-[13px]">
        <TopDate />
        <span aria-hidden className="hidden h-4 w-px bg-white/40 sm:block" />
        <nav aria-label="Secondary" className="hidden items-center gap-3 sm:flex">
          {LINKS.map((l, i) => (
            <Fragment key={l.href}>
              {i > 0 && <span aria-hidden className="size-1.5 bg-brand" />}
              <Link href={l.href} className="hover:underline">{l.label}</Link>
            </Fragment>
          ))}
        </nav>
      </Container>
    </div>
  );
}
