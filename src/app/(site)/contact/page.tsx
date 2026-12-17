import type { Metadata } from "next";
import Container from "@/components/site/Container";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Contact", description: "How to get in touch with the team: questions, feedback and partnerships.", path: "/contact" });

export default function Page() {
  return (
    <Container className="py-10">
      <div className="article-body mx-auto max-w-2xl">
      <h1>Contact</h1>
      <p>Add a real contact email address here: hello@yourdomain.com</p>
      </div>
    </Container>
  );
}
