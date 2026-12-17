import type { AdDTO } from "@/lib/ads";
import { PLACEMENTS } from "@/lib/ads-config";
import { ButtonLink } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Feedback";
import { TableShell } from "@/components/ui/Layout";
import DeleteButton from "./DeleteButton";
import ToggleAdButton from "./ToggleAdButton";

const placementLabel = (id: string) => PLACEMENTS.find((p) => p.id === id)?.label ?? id;

export default function AdsTable({ ads }: { ads: AdDTO[] }) {
  return (
    <TableShell headers={["Ad", "Placement", "Status", "Views", "Clicks", "CTR", "Actions"]} empty="No direct ads yet.">
      {ads.map((a) => (
        <tr key={a.id} className="border-t border-slate-100">
          <td className="p-3 font-medium">{a.name}<span className="block text-xs font-normal text-slate-500">{a.type}</span></td>
          <td className="p-3">{placementLabel(a.placement)}</td>
          <td className="p-3"><Badge tone={a.active ? "green" : "slate"}>{a.active ? "active" : "paused"}</Badge></td>
          <td className="p-3">{a.impressions}</td>
          <td className="p-3">{a.clicks}</td>
          <td className="p-3">{a.impressions ? ((a.clicks / a.impressions) * 100).toFixed(2) + "%" : "-"}</td>
          <td className="flex gap-4 p-3">
            <ButtonLink variant="link" href={`/admin/ads/${a.id}/edit`} prefetch={false}>Edit</ButtonLink>
            <ToggleAdButton id={a.id} active={a.active} />
            <DeleteButton url={`/api/admin/ads/${a.id}`} title={a.name} />
          </td>
        </tr>
      ))}
    </TableShell>
  );
}
