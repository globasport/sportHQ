// SERVER component. Shows an admin-uploaded (direct) ad if one is active for this placement,
// otherwise falls back to the network ad (AdSense).
import { getActiveAd } from "@/lib/ads";
import type { PlacementId } from "@/lib/ads-config";
import DirectAd from "./DirectAd";
import NetworkAd from "./NetworkAd";

export default async function AdSlot({ placement, height = 280 }: { placement: PlacementId; height?: number }) {
  const ad = await getActiveAd(placement);
  if (ad) return <DirectAd ad={ad} />;
  return <NetworkAd slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT} height={height} />;
}
