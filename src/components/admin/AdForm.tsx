"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { PLACEMENTS } from "@/lib/ads-config";
import type { AdDTO } from "@/lib/ads";
import { adminJson } from "@/lib/admin-fetch";
import { useApiAction } from "@/hooks/useApiAction";
import { CheckboxField, SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/Feedback";
import ImageUploader from "./ImageUploader";

type AdType = "image" | "html";

function AdTypePicker({ value, onChange }: { value: AdType; onChange: (t: AdType) => void }) {
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-slate-700">Ad type</span>
      <div className="flex gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="radio" checked={value === "image"} onChange={() => onChange("image")} /> Image banner</label>
        <label className="flex items-center gap-2"><input type="radio" checked={value === "html"} onChange={() => onChange("html")} /> Custom HTML / script</label>
      </div>
    </div>
  );
}

export default function AdForm({ ad }: { ad?: AdDTO }) {
  const router = useRouter();
  const { busy, error, run } = useApiAction();
  const [type, setType] = useState<AdType>(ad?.type ?? "image");
  const [images, setImages] = useState<string[]>(ad?.imageUrl ? [ad.imageUrl] : []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = { ...Object.fromEntries(fd), type, imageUrl: images[0] ?? "", active: fd.get("active") === "on" };
    const res = await run(() => adminJson(ad ? `/api/admin/ads/${ad.id}` : "/api/admin/ads", ad ? "PUT" : "POST", body));
    if (res) { router.push("/admin/ads"); router.refresh(); }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Ad name (internal) *" name="name" required defaultValue={ad?.name} />
        <SelectField label="Placement *" name="placement" defaultValue={ad?.placement ?? "post-top"}>
          {PLACEMENTS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </SelectField>
      </div>
      <AdTypePicker value={type} onChange={setType} />
      {type === "image" ? (
        <>
          <div><span className="mb-1 block text-sm font-medium text-slate-700">Banner image *</span><ImageUploader value={images} onChange={setImages} max={1} /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Click-through URL *" name="linkUrl" type="url" defaultValue={ad?.linkUrl} placeholder="https://advertiser.com/offer" />
            <TextField label="Alt text" name="altText" defaultValue={ad?.altText} />
          </div>
        </>
      ) : (
        <TextAreaField label="HTML / script *" name="html" rows={8} defaultValue={ad?.html} className="font-mono"
          hint="Runs inside a sandboxed iframe, so it cannot touch your site. Clicks inside HTML ads are not counted; impressions are." />
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField label="Height (px)" name="height" type="number" min={50} max={600} defaultValue={ad?.height ?? 250} />
        <TextField label="Start date (optional)" name="startsAt" type="date" defaultValue={ad?.startsAt.slice(0, 10)} />
        <TextField label="End date (optional)" name="endsAt" type="date" defaultValue={ad?.endsAt.slice(0, 10)} />
      </div>
      <CheckboxField label="Active (shown on the site)" name="active" defaultChecked={ad?.active ?? true} />
      <p className="text-xs text-slate-500">When an active direct ad exists for a placement it replaces the network ad there. With none, the network ad (AdSense) is used.</p>
      <FormError message={error} />
      <Button disabled={busy}>{busy ? "Saving…" : ad ? "Save changes" : "Create ad"}</Button>
    </form>
  );
}
