import Link from "next/link";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/seo";
import Container from "./Container";
import Logo from "./Logo";
import type { CategoryLink } from "./Header";
import CookieSettingsButton from "./CookieSettingsButton";

export default function Footer({ categories }: { categories: CategoryLink[] }) {
  return (
    <footer className="mt-16 border-t-4 border-black">
      <Container className="grid gap-10 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo className="text-2xl" />
          <p className="mt-4 max-w-xs text-sm font-bold leading-relaxed">{SITE_TAGLINE}</p>
        </div>
        <div>
          <h2 className="font-heading text-base font-bold">More from {SITE_NAME}</h2>
          <ul className="mt-3 space-y-2 text-sm text-neutral-700">
            {categories.slice(0, 6).map((c) => (
              <li key={c.slug}><Link href={`/category/${c.slug}`} className="hover:text-brand">{c.name}</Link></li>
            ))}
            <li><Link href="/blog" className="hover:text-brand">All articles</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-heading text-base font-bold">About</h2>
          <ul className="mt-3 space-y-2 text-sm text-neutral-700">
            <li><Link href="/about" className="hover:text-brand">About us</Link></li>
            <li><Link href="/contact" className="hover:text-brand">Contact us</Link></li>
            <li><Link href="/privacy" className="hover:text-brand">Privacy Policy</Link></li>
            <li><CookieSettingsButton /></li>
          </ul>
        </div>
      </Container>
      <Container>
        <p className="border-t border-neutral-300 py-5 text-xs text-neutral-500">© {new Date().getFullYear()} {SITE_NAME}</p>
      </Container>
    </footer>
  );
}
