import { connectDB } from "./db";
import Ad from "@/models/Ad";

export type AdDTO = {
  id: string;
  name: string;
  placement: string;
  type: "image" | "html";
  imageUrl: string;
  linkUrl: string;
  altText: string;
  html: string;
  height: number;
  active: boolean;
  startsAt: string;
  endsAt: string;
  impressions: number;
  clicks: number;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toAdDTO(a: any): AdDTO {
  return {
    id: String(a._id),
    name: a.name,
    placement: a.placement,
    type: a.type,
    imageUrl: a.imageUrl ?? "",
    linkUrl: a.linkUrl ?? "",
    altText: a.altText ?? "",
    html: a.html ?? "",
    height: a.height ?? 250,
    active: !!a.active,
    startsAt: a.startsAt ? new Date(a.startsAt).toISOString() : "",
    endsAt: a.endsAt ? new Date(a.endsAt).toISOString() : "",
    impressions: a.impressions ?? 0,
    clicks: a.clicks ?? 0,
  };
}

// PUBLIC: pick one active direct ad for a placement (random if several).
export async function getActiveAd(placement: string): Promise<AdDTO | null> {
  try {
    await connectDB();
    const now = new Date();
    const ads = await Ad.find({
      active: true,
      placement,
      $and: [
        { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
        { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
      ],
    }).lean();
    if (!ads.length) return null;
    return toAdDTO(ads[Math.floor(Math.random() * ads.length)]);
  } catch {
    return null;
  }
}

export async function getAllAds() {
  await connectDB();
  return (await Ad.find().sort({ createdAt: -1 }).lean()).map(toAdDTO);
}
export async function getAdById(id: string) {
  await connectDB();
  try {
    const a = await Ad.findById(id).lean();
    return a ? toAdDTO(a) : null;
  } catch {
    return null;
  }
}
