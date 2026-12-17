"use client";
import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import {
  FaFacebookF,
  FaWhatsapp,
  FaLinkedinIn,
  FaTelegramPlane,
  FaRedditAlien,
  FaPinterestP,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { HiOutlineEnvelope, HiOutlineLink, HiOutlineShare, HiCheck } from "react-icons/hi2";
import { track } from "@/lib/track-client";

type Props = { url: string; title: string; image?: string; variant?: "top" | "bottom" };

export default function ShareButtons({ url, title, image, variant = "top" }: Props) {
  const [copied, setCopied] = useState(false);
  const [canNative, setCanNative] = useState(false);
  useEffect(() => setCanNative(typeof navigator !== "undefined" && !!navigator.share), []);

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const absImage = image ? (image.startsWith("http") ? image : new URL(image, url).href) : "";

  const links: { name: string; href: string; Icon: IconType }[] = [
    { name: "Facebook", Icon: FaFacebookF, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "X", Icon: FaXTwitter, href: `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
    { name: "WhatsApp", Icon: FaWhatsapp, href: `https://wa.me/?text=${t}%20${u}` },
    { name: "LinkedIn", Icon: FaLinkedinIn, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "Telegram", Icon: FaTelegramPlane, href: `https://t.me/share/url?url=${u}&text=${t}` },
    { name: "Reddit", Icon: FaRedditAlien, href: `https://www.reddit.com/submit?url=${u}&title=${t}` },
    { name: "Pinterest", Icon: FaPinterestP, href: `https://pinterest.com/pin/create/button/?url=${u}&description=${t}${absImage ? `&media=${encodeURIComponent(absImage)}` : ""}` },
    { name: "Email", Icon: HiOutlineEnvelope, href: `mailto:?subject=${t}&body=${u}` },
  ];

  const pill = "inline-flex h-9 w-9 items-center justify-center border border-neutral-300 text-neutral-800 hover:border-black hover:bg-black hover:text-white";

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${variant === "top" ? "my-6 border-y border-neutral-200 py-3" : "mt-8 border-t-2 border-black pt-5"}`}
      aria-label="Share this article"
    >
      {variant === "top"
        ? <span className="mr-1 text-xs font-bold uppercase tracking-widest text-neutral-500">Share</span>
        : <span className="mr-2 font-heading text-lg font-bold">Share this article</span>}
      {canNative && (
        <button className={pill} data-no-track aria-label="Share" title="Share"
          onClick={() => { track({ type: "share", target: "native" }); navigator.share({ title, url }).catch(() => {}); }}>
          <HiOutlineShare size={18} aria-hidden />
        </button>
      )}
      {links.map((l) => (
        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className={pill} data-no-track
           aria-label={`Share on ${l.name}`} title={l.name}
           onClick={() => track({ type: "share", target: l.name.toLowerCase() })}>
          <l.Icon size={18} aria-hidden />
        </a>
      ))}
      <button className={pill} data-no-track aria-label="Copy link" title={copied ? "Copied!" : "Copy link"} onClick={async () => {
        try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
        track({ type: "share", target: "copy-link" });
      }}>
        {copied ? <HiCheck size={18} aria-hidden /> : <HiOutlineLink size={18} aria-hidden />}
      </button>
    </div>
  );
}