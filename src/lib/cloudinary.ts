// Server-only Cloudinary helper. Signed uploads over the REST API (no SDK needed).
// Env: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET, optional CLOUDINARY_FOLDER.
import { createHash } from "crypto";

export const cloudinaryEnabled = () =>
  !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

// Cloudinary signature = sha1("<sorted k=v&k=v>" + api_secret). file/api_key/resource_type are never signed.
function sign(params: Record<string, string>) {
  const toSign = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return createHash("sha1").update(toSign + process.env.CLOUDINARY_API_SECRET).digest("hex");
}

export async function uploadToCloudinary(file: Blob, filename: string): Promise<{ url: string; publicId: string }> {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME!;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const params: Record<string, string> = { timestamp };
  const folder = process.env.CLOUDINARY_FOLDER || "blog";
  if (folder) params.folder = folder;

  const fd = new FormData();
  fd.append("file", file, filename);
  fd.append("api_key", process.env.CLOUDINARY_API_KEY!);
  for (const [k, v] of Object.entries(params)) fd.append(k, v);
  fd.append("signature", sign(params));

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: fd });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message || `Cloudinary upload failed (${res.status})`);
  }
  return { url: data.secure_url as string, publicId: data.public_id as string };
}
