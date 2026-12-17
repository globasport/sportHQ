const str = (v: unknown, max: number) =>
  String(v ?? "")
    .trim()
    .slice(0, max);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseMatch(b: any) {
  const home = str(b?.home, 60);
  const away = str(b?.away, 60);
  if (!home || !away) return { error: "Both team names are required" } as const;

  const kickoff = new Date(str(b?.kickoff, 40));
  if (Number.isNaN(kickoff.getTime()))
    return { error: "Choose the kick-off date and time" } as const;

  const streamUrl = str(b?.streamUrl, 1000);
  if (streamUrl && !/^https:\/\//i.test(streamUrl))
    return { error: "Stream link must start with https://" } as const;

  return {
    data: {
      home,
      away,
      kickoff,
      streamUrl,
      competition: str(b?.competition, 80),
      broadcaster: str(b?.broadcaster, 80),
    },
  } as const;
}
