"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { MatchDTO } from "@/lib/matches";
import { adminJson } from "@/lib/admin-fetch";
import { useApiAction } from "@/hooks/useApiAction";
import { TextField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/Feedback";
import { TableShell } from "@/components/ui/Layout";
import DeleteButton from "@/components/admin/DeleteButton";
import LocalTime from "@/components/site/LocalTime";

// <input type="datetime-local"> works in the admin's own time zone
const toInput = (iso: string) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function MatchForm({ match, onDone }: { match?: MatchDTO; onDone: () => void }) {
  const router = useRouter();
  const { busy, error, run } = useApiAction();
  return (
    <form className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2" onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
      data.kickoff = new Date(data.kickoff).toISOString();
      const url = match ? `/api/admin/matches/${match.id}` : "/api/admin/matches";
      if (await run(() => adminJson(url, match ? "PUT" : "POST", data))) { form.reset(); onDone(); router.refresh(); }
    }}>
      <TextField label="Home team" name="home" required defaultValue={match?.home} />
      <TextField label="Away team" name="away" required defaultValue={match?.away} />
      <TextField label="Competition" name="competition" placeholder="e.g. NPFL" defaultValue={match?.competition} />
      <TextField label="Kick-off (your local time)" name="kickoff" type="datetime-local" required defaultValue={match ? toInput(match.kickoff) : ""} />
      <TextField label="Official stream link" name="streamUrl" type="url" hint="Only streams you have the right to show. Can be added later." defaultValue={match?.streamUrl} />
      <TextField label="Broadcaster (optional)" name="broadcaster" defaultValue={match?.broadcaster} />
      <div className="flex gap-2 sm:col-span-2">
        <Button disabled={busy}>{match ? "Save" : "Add match"}</Button>
        {match && <Button type="button" variant="secondary" onClick={onDone}>Cancel</Button>}
      </div>
      <FormError message={error} />
    </form>
  );
}

export default function MatchManager({ matches }: { matches: MatchDTO[] }) {
  const [editing, setEditing] = useState<MatchDTO | null>(null);
  return (
    <div className="space-y-6">
      <MatchForm key={editing?.id ?? "new"} match={editing ?? undefined} onDone={() => setEditing(null)} />
      <TableShell headers={["Match", "Kick-off", "Stream", "Actions"]}>
        {matches.map((m) => (
          <tr key={m.id} className="border-t border-slate-100">
            <td className="p-3 font-medium">{m.home} v {m.away}<span className="block text-xs font-normal text-slate-500">{m.competition}</span></td>
            <td className="p-3"><LocalTime iso={m.kickoff} /></td>
            <td className="p-3 text-slate-500">{m.streamUrl ? "Added" : "Not yet"}</td>
            <td className="p-3">
              <div className="flex gap-4">
                <Button variant="link" onClick={() => setEditing(m)}>Edit</Button>
                <DeleteButton url={`/api/admin/matches/${m.id}`} title={`${m.home} v ${m.away}`} />
              </div>
            </td>
          </tr>
        ))}
      </TableShell>
    </div>
  );
}