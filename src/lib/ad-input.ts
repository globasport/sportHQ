import { PLACEMENT_IDS } from "./ads-config";

const isHttp = (s: string) => /^https?:\/\//i.test(s);
const isImg = (s: string) => s.startsWith("/media/") || isHttp(s);
const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseAd(b: any) {
  const name = str(b?.name, 120);
  if (!name) return { error: "Ad name is required" } as const;
  const placement = str(b?.placement, 40);
  if (!PLACEMENT_IDS.includes(placement)) return { error: "Choose a valid placement" } as const;

  const type = b?.type === "html" ? "html" : "image";
  const imageUrl = str(b?.imageUrl, 500);
  const linkUrl = str(b?.linkUrl, 1000);
  const html = String(b?.html ?? "").slice(0, 20000);

  if (type === "image") {
    if (!imageUrl || !isImg(imageUrl)) return { error: "Upload an image for this ad" } as const;
    if (!isHttp(linkUrl)) return { error: "Link URL must start with http:// or https://" } as const;
  } else if (!html.trim()) {
    return { error: "Paste the ad HTML / script" } as const;
  }

  const date = (v: unknown, end: boolean) => {
    const s = String(v ?? "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    return new Date(`${s}T${end ? "23:59:59.999" : "00:00:00.000"}Z`);
  };
  const h = Number(b?.height);
  return {
    data: {
      name, placement, type: type as "image" | "html",
      imageUrl: type === "image" ? imageUrl : "", linkUrl: type === "image" ? linkUrl : "",
      altText: str(b?.altText, 200), html: type === "html" ? html : "",
      height: Number.isFinite(h) ? Math.min(600, Math.max(50, h)) : 250,
      active: b?.active === true || b?.active === "on",
      startsAt: date(b?.startsAt, false), endsAt: date(b?.endsAt, true),
    },
  } as const;
}
