import { renderArticle } from "@/lib/markdown";
import ArticleToc from "./ArticleToc";

export default function ArticleBody({ markdown }: { markdown: string }) {
  const { html, toc } = renderArticle(markdown);
  return (
    <>
      <ArticleToc items={toc} />
      <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
