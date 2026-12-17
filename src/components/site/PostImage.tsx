// Cover image, or a plain grey block when the post has none, so grids stay aligned.
// Cloudinary images are delivered as auto-format/auto-quality at a sensible width (faster pages = better SEO).
import { optimizedImage } from "@/lib/seo";

export default function PostImage({ src, alt, className = "", eager = false }: { src?: string; alt: string; className?: string; eager?: boolean }) {
  if (!src) return <div aria-hidden className={`bg-neutral-200 ${className}`} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={optimizedImage(src, eager ? 1200 : 800)} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" className={`object-cover ${className}`} />;
}
