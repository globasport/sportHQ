import type { PostDTO } from "@/lib/posts";
import Container from "./Container";
import SectionHeading from "./SectionHeading";
import PostCard from "./PostCard";
import PostFeature from "./PostFeature";
import PostGrid from "./PostGrid";
import PostOverlay from "./PostOverlay";

type Props = { name: string; slug: string; posts: PostDTO[]; variant: "dark" | "split" };

export default function CategorySection({ name, slug, posts, variant }: Props) {
  if (posts.length === 0) return null;
  const [lead, ...rest] = posts;
  const href = `/category/${slug}`;

  if (variant === "dark") {
    return (
      <section className="mt-12 bg-black py-10 text-white">
        <Container>
          <SectionHeading dark rule href={href}>{name}</SectionHeading>
          <div className="mt-6"><PostOverlay post={lead} /></div>
          {rest.length > 0 && <PostGrid posts={rest.slice(0, 4)} tone="dark" />}
        </Container>
      </section>
    );
  }

  return (
    <section className="mt-12">
      <Container>
        <SectionHeading rule href={href}>{name}</SectionHeading>
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <PostFeature post={lead} align="left" />
          {rest.length > 0 && (
            <div className="flex flex-col gap-7 lg:border-l lg:border-dashed lg:border-neutral-300 lg:pl-8">
              {rest.slice(0, 2).map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
