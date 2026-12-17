import { listAllMatches } from "@/lib/matches";
import { PageHeader } from "@/components/ui/Layout";
import MatchManager from "@/components/admin/matches/MatchManager";

export const dynamic = "force-dynamic";

export default async function MatchesPage() {
  const matches = await listAllMatches();
  return (<><PageHeader title="Live football" /><MatchManager matches={matches} /></>);
}