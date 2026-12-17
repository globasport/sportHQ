export default function PostGallery({ images, alt }: { images: string[]; alt: string }) {
  if (images.length === 0) return null;
  return (
    <div className={`mt-8 grid gap-4 ${images.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {images.map((src) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt={alt} className="aspect-video w-full object-cover" loading="lazy" />
      ))}
    </div>
  );
}
