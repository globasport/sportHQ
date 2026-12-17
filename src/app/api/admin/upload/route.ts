import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import Media from "@/models/Media";
import { cloudinaryEnabled, uploadToCloudinary } from "@/lib/cloudinary";

const MAX = 4 * 1024 * 1024; // 4 MB (Vercel request bodies are capped at ~4.5 MB)

// Check the real file signature instead of trusting the browser-reported type
function sniff(b: Buffer): string | null {
  if (b.length > 12) {
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
    if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
    if (b.subarray(0, 4).toString() === "GIF8") return "image/gif";
    if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  }
  return null;
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "Image must be under 4 MB" }, { status: 413 });

  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) return NextResponse.json({ error: "Only JPG, PNG, WebP or GIF images are allowed" }, { status: 400 });

  // Preferred: Cloudinary (set CLOUDINARY_* env vars). Fallback: store in MongoDB.
  if (cloudinaryEnabled()) {
    try {
      const { url } = await uploadToCloudinary(new Blob([new Uint8Array(buf)], { type }), file.name || "image");
      return NextResponse.json({ url }, { status: 201 });
    } catch (e) {
      console.error("[upload] cloudinary failed:", (e as Error).message);
      return NextResponse.json({ error: "Image upload failed. Check your Cloudinary settings." }, { status: 502 });
    }
  }

  await connectDB();
  const m = await Media.create({ filename: file.name.slice(0, 120), contentType: type, size: buf.length, data: buf });
  return NextResponse.json({ url: `/media/${m._id}` }, { status: 201 });
}
