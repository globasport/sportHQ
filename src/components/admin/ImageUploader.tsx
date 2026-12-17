"use client";
import { useRef, useState } from "react";
import { adminFetch } from "@/lib/admin-fetch";
import { useApiAction } from "@/hooks/useApiAction";
import { FormError } from "@/components/ui/Feedback";

type Props = { value: string[]; onChange: (v: string[]) => void; max: number };

function Thumb({ src, isCover, onCover, onRemove }: { src: string; isCover: boolean; onCover: () => void; onRemove: () => void }) {
  return (
    <div className="w-32">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="aspect-video w-full rounded border border-slate-200 object-cover" />
      <div className="mt-1 flex justify-between text-xs">
        {isCover ? <span className="font-medium text-green-700">Cover</span>
          : <button type="button" onClick={onCover} className="text-blue-600">Make cover</button>}
        <button type="button" onClick={onRemove} className="text-red-600">Remove</button>
      </div>
    </div>
  );
}

export default function ImageUploader({ value, onChange, max }: Props) {
  const { busy, error, setError, run } = useApiAction();
  const [url, setUrl] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const full = value.length >= max;

  async function upload(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await run(() => adminFetch("/api/admin/upload", { method: "POST", body: fd }));
    if (fileRef.current) fileRef.current.value = "";
    if (!res) return;
    const data = await res.json();
    onChange([...value, data.url].slice(0, max));
  }

  function makeCover(i: number) {
    const next = [...value];
    next.unshift(...next.splice(i, 1));
    onChange(next);
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-3">
        {value.map((src, i) => (
          <Thumb key={src} src={src} isCover={i === 0} onCover={() => makeCover(i)} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
        ))}
      </div>
      {full ? (
        <p className="text-xs text-slate-500">Maximum of {max} image{max > 1 ? "s" : ""} reached. Remove one to add another.</p>
      ) : (
        <div className="space-y-2">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" disabled={busy}
            onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} className="block text-sm" />
          <div className="flex gap-2">
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL"
              className="w-full rounded border border-slate-300 px-3 py-1.5 text-sm" />
            <button type="button" className="rounded border border-slate-300 px-3 text-sm" onClick={() => {
              if (/^https?:\/\//i.test(url)) { onChange([...value, url].slice(0, max)); setUrl(""); setError(""); }
              else setError("URL must start with http(s)://");
            }}>Add</button>
          </div>
          <p className="text-xs text-slate-500">{value.length}/{max} images · JPG, PNG, WebP or GIF · max 4 MB each</p>
        </div>
      )}
      {busy && <p className="text-sm text-slate-500">Uploading…</p>}
      <FormError message={error} />
    </div>
  );
}
