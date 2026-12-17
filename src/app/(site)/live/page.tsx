import { isLive, listCurrentMatches, type MatchDTO } from "@/lib/matches";
import { toEmbedUrl } from "@/lib/embed";
import Container from "@/components/site/Container";
import SectionHeading from "@/components/site/SectionHeading";
import MatchPlayer from "@/components/site/MatchPlayer";
import LocalTime from "@/components/site/LocalTime";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({
  title: "Live football",
  description: "Watch live football and see upcoming kick-off times.",
  path: "/live",
});

function Title({ m }: { m: MatchDTO }) {
  return (
    <div className="py-3">
      {m.competition && (
        <p className="text-xs uppercase tracking-[0.18em] text-brand">
          {m.competition}
        </p>
      )}
      <h3 className="font-bold">
        {m.home} v {m.away}
      </h3>
      <p className="text-sm text-neutral-500">
        <LocalTime iso={m.kickoff} />
        {m.broadcaster && ` · ${m.broadcaster}`}
      </p>
    </div>
  );
}

export default async function LivePage() {
  const matches = await listCurrentMatches();
  const live = matches.filter(isLive);
  const upcoming = matches.filter((m) => !isLive(m));

  return (
    <Container className="py-8">
      <SectionHeading as="h1" rule>
        Live football
      </SectionHeading>
      {live.length === 0 && (
        <p className="py-6 text-neutral-500">No match is live right now.</p>
      )}
      <div className="grid gap-8 md:grid-cols-2">
        {live.map((m) => {
          const embed = m.streamUrl ? toEmbedUrl(m.streamUrl) : null;
          return (
            <article key={m.id}>
              {embed && (
                <MatchPlayer src={embed} title={`${m.home} v ${m.away}`} />
              )}
              <Title m={m} />
              {!embed &&
                (m.streamUrl ? (
                  <a
                    href={m.streamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-brand underline"
                  >
                    Watch on the official site →
                  </a>
                ) : (
                  <p className="text-sm text-neutral-500">
                    Stream not available.
                  </p>
                ))}
            </article>
          );
        })}
      </div>
      {upcoming.length > 0 && (
        <section className="mt-10">
          <SectionHeading rule>Coming up</SectionHeading>
          <ul className="divide-y divide-dashed divide-neutral-300">
            {upcoming.map((m) => (
              <li key={m.id}>
                <Title m={m} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Container>
  );
}
