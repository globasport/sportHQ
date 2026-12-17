import Link from "next/link";
import Container from "./Container";
import Logo from "./Logo";
import TopBar from "./TopBar";

export type CategoryLink = { slug: string; name: string; count: number };

export default function Header({ categories }: { categories: CategoryLink[] }) {
  const items = [
    { href: "/", label: "Home" },
    { href: "/blog", label: "All articles" },
    { href: "/live", label: "Live Football" },
    ...categories
      .slice(0, 6)
      .map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
    
  ];

  return (
    <header>
      <TopBar />
      <Container className="flex items-center justify-between py-5 sm:py-7">
        <Logo />
        <Link
          href="/blog"
          className="hidden items-center rounded-full border border-neutral-300 px-4 py-2 text-xs font-medium hover:border-black sm:inline-flex"
        >
          Browse all articles →
        </Link>
      </Container>
      <Container>
        <nav aria-label="Main" className="border-b border-t-4 border-black">
          <ul className="flex items-center overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {items.map((it, i) => (
              <li key={it.href} className="flex items-center">
                {i > 0 && <span aria-hidden className="h-4 w-px bg-black" />}
                <Link
                  href={it.href}
                  className={`py-3 text-[13px] uppercase tracking-[0.18em] text-neutral-900 hover:text-brand ${i === 0 ? "pr-5" : "px-5"}`}
                >
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </header>
  );
}
