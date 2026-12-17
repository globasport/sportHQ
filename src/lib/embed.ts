// Turns a stream link into a player URL. Only known platforms (plus licensed providers you list in
// LIVE_EMBED_HOSTS, comma separated) are ever put in an iframe. Anything else is shown as a normal link.
export function toEmbedUrl(
  raw: string,
  extraHosts = process.env.LIVE_EMBED_HOSTS ?? "",
): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  const youtube = (id?: string | null) =>
    id && /^[\w-]{11}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : null;

  if (host === "youtu.be") return youtube(parts[0]);
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") return youtube(url.searchParams.get("v"));
    if (parts[0] === "embed" && parts[1] === "live_stream") {
      const channel = url.searchParams.get("channel");
      return channel && /^[\w-]+$/.test(channel)
        ? `https://www.youtube.com/embed/live_stream?channel=${channel}`
        : null;
    }
    return parts[0] === "live" || parts[0] === "embed"
      ? youtube(parts[1])
      : null;
  }
  if (host === "vimeo.com")
    return /^\d+$/.test(parts[0] ?? "") && parts.length === 1
      ? `https://player.vimeo.com/video/${parts[0]}`
      : null;
  if (host === "dailymotion.com")
    return parts[0] === "video" && /^\w+$/.test(parts[1] ?? "")
      ? `https://www.dailymotion.com/embed/video/${parts[1]}`
      : null;

  const allowed = extraHosts
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(url.hostname) ? url.toString() : null;
}
