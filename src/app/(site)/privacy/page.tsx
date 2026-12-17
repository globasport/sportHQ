import type { Metadata } from "next";
import Container from "@/components/site/Container";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Privacy & Cookie Policy", description: "How we use cookies and analytics, what we record and how to change your cookie choice.", path: "/privacy" });

export default function Page() {
  return (
    <Container className="py-10">
      <div className="article-body mx-auto max-w-2xl">
      <h1>Privacy &amp; Cookie Policy</h1>
      <p>This is a starter policy. Review it with a legal professional and adapt it to your business before going live.</p>
      <h2>Cookies we use</h2>
      <ul>
        <li><strong>cookie_consent</strong> (necessary): remembers your cookie choice for 180 days.</li>
        <li><strong>vid</strong> (analytics, only if you accept): a random visitor ID kept for 1 year so we can count unique visitors.</li>
        <li><strong>sid</strong> (analytics, only if you accept): a random session ID that expires when you close the browser.</li>
        <li><strong>Advertising cookies</strong> (only if you accept): set by our advertising partners, such as Google AdSense, to show and measure ads.</li>
      </ul>
      <h2>What we record</h2>
      <p>If you accept, we record the pages you view, links you click, share buttons you use, your device type, browser, country and the site you came from. We do not store your IP address and we do not know who you are.</p>
      <p>If you choose &ldquo;Necessary only&rdquo;, no analytics or advertising cookies are set and none of this is recorded. Ad impression and click counters for ads shown on this site are anonymous totals.</p>
      <h2>Changing your mind</h2>
      <p>Use the &ldquo;Cookie settings&rdquo; link in the footer at any time to change your choice.</p>
      </div>
    </Container>
  );
}
