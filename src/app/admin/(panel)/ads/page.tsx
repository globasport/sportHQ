import { getAllAds } from "@/lib/ads";
import { PageHeader } from "@/components/ui/Layout";
import { ButtonLink } from "@/components/ui/Button";
import AdsTable from "@/components/admin/AdsTable";

export const dynamic = "force-dynamic";

export default async function AdsPage() {
  const ads = await getAllAds();
  return (
    <>
      <PageHeader title={`Direct ads (${ads.length})`} action={<ButtonLink href="/admin/ads/new" prefetch={false}>+ New ad</ButtonLink>} />
      <p className="-mt-3 mb-6 text-sm text-slate-500">Ads you upload yourself. Where no direct ad is active, the network ad (AdSense) is shown instead.</p>
      <AdsTable ads={ads} />
    </>
  );
}
