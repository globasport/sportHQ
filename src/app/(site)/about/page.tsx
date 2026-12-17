import type { Metadata } from "next";
import Container from "@/components/site/Container";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "About", description: "Who we are, what we cover and why this site exists.", path: "/about" });

export default function Page() {
  return (
    <Container className="py-10">
      <div className="article-body mx-auto max-w-2xl">
      <h1>About</h1>
      <p>Tell readers who you are and why this site exists. Ad networks look for a real About page.</p>
      </div>
    </Container>
  );
}
