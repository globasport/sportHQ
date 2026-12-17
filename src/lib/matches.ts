// Server-only
import { connectDB } from "./db";
import Match from "@/models/Match";

// Covers 90 minutes, half-time, extra time and penalties
export const MATCH_WINDOW_MS = 180 * 60 * 1000;

export type MatchDTO = {
  id: string;
  home: string;
  away: string;
  competition: string;
  kickoff: string;
  streamUrl: string;
  broadcaster: string;
};

async function find(filter: object) {
  await connectDB();
  const rows = await Match.find(filter).sort({ kickoff: 1 }).limit(100).lean();
  return rows.map(
    (m): MatchDTO => ({
      id: String(m._id),
      home: m.home,
      away: m.away,
      competition: m.competition ?? "",
      kickoff: m.kickoff.toISOString(),
      streamUrl: m.streamUrl ?? "",
      broadcaster: m.broadcaster ?? "",
    }),
  );
}

export const listAllMatches = () => find({});
export const listCurrentMatches = () =>
  find({ kickoff: { $gte: new Date(Date.now() - MATCH_WINDOW_MS) } });
export const isLive = (m: MatchDTO) =>
  new Date(m.kickoff).getTime() <= Date.now();
