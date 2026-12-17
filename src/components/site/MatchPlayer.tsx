"use client";
import { useState } from "react";

// The third-party player loads only after the visitor presses play, so no outside cookies before that
export default function MatchPlayer({ src, title }: { src: string; title: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="aspect-video w-full bg-black">
      {on ? (
        <iframe src={src} title={title} className="h-full w-full" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-presentation allow-popups" referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <button type="button" onClick={() => setOn(true)} className="flex h-full w-full items-center justify-center text-white">
          <span className="rounded-full bg-brand px-6 py-3 text-sm font-medium uppercase tracking-widest">▶ Watch</span>
        </button>
      )}
    </div>
  );
}