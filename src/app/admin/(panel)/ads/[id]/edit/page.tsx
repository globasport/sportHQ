import { notFound } from "next/navigation";
import { getAdById } from "@/lib/ads";
import { PageHeader } from "@/components/ui/Layout";
import AdForm from "@/components/admin/AdForm";

export const dynamic = "force-dynamic";

export default async function EditAd({ params }: { params: Promise<{ id: string }> }) {
  const ad = await getAdById((await params).id);
  if (!ad) notFound();
  return (<><PageHeader title="Edit ad" /><AdForm ad={ad} /></>);
}
