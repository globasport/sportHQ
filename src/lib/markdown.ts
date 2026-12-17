import slugify from "slugify";
import { marked } from "marked";

// Images are controlled by the post's 3 image slots, so strip images typed inside the Markdown.
marked.use({
  renderer: {
    image: () => "",
    html: ({ text }: { text: string }) => text.replace(/<img[^>]*>/gi, ""),
  },
});

export function renderMarkdown(md: string) {
  return marked.parse(md, { async: false }) as string;
}

/* ---------- Article rendering with a table of contents ---------- */
export type TocItem = { id: string; text: string };

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

// Renders Markdown, adds an id to every h2/h3 so it can be linked, and collects the h2s for the "Contents" box.
export function renderArticle(md: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const used = new Map<string, number>();
  const html = renderMarkdown(md).replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, level: string, inner: string) => {
    const text = decode(inner.replace(/<[^>]+>/g, "")).trim();
    const base = slugify(text, { lower: true, strict: true }) || "section";
    const n = used.get(base) ?? 0;
    used.set(base, n + 1);
    const id = n === 0 ? base : `${base}-${n + 1}`;
    if (level === "2") toc.push({ id, text });
    return `<h${level} id="${id}">${inner}</h${level}>`;
  });
  return { html, toc };
}
