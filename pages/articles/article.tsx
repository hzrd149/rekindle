import { nip19 } from "nostr-tools";
import { type NostrEvent } from "nostr-tools";
import { firstValueFrom } from "rxjs";
import { remark } from "remark";
import html from "remark-html";

import { getArticleTitle, getArticleSummary } from "applesauce-core/helpers";
import Document from "../../components/Document";
import Navbar from "../../components/Navbar";
import { css } from "../../helpers/css";
import { createMutations, page } from "../../helpers/mutations";
import { eventStore } from "../../services/nostr";

const articleStyles = css`
  .article-container {
    padding: 20px;
    max-width: 800px;
    margin: 0 auto;
    line-height: 1.6;
  }
  .article-header {
    margin-bottom: 30px;
    padding-bottom: 20px;
    border-bottom: 1px solid #e0e0e0;
  }
  .article-title {
    font-size: 28px;
    font-weight: bold;
    margin: 0 0 15px 0;
    color: #333;
    line-height: 1.3;
  }
  .article-meta {
    font-size: 14px;
    color: #666;
    margin-bottom: 10px;
  }
  .article-author {
    font-weight: 500;
  }
  .article-date {
    margin-left: 8px;
  }
  .article-summary {
    font-size: 16px;
    color: #555;
    font-style: italic;
    margin: 15px 0 0 0;
  }
  .article-content {
    font-size: 16px;
    color: #333;
    line-height: 1.7;
  }
  .article-content h1 {
    font-size: 24px;
    margin: 30px 0 15px 0;
    color: #333;
  }
  .article-content h2 {
    font-size: 22px;
    margin: 25px 0 12px 0;
    color: #333;
  }
  .article-content h3 {
    font-size: 20px;
    margin: 20px 0 10px 0;
    color: #333;
  }
  .article-content p {
    margin: 0 0 15px 0;
  }
  .article-content ul,
  .article-content ol {
    margin: 0 0 15px 20px;
  }
  .article-content li {
    margin-bottom: 5px;
  }
  .article-content blockquote {
    border-left: 4px solid #ddd;
    padding-left: 15px;
    margin: 15px 0;
    color: #666;
    font-style: italic;
  }
  .article-content code {
    background-color: #f5f5f5;
    padding: 2px 4px;
    border-radius: 3px;
    font-family: monospace;
    font-size: 14px;
  }
  .article-content pre {
    background-color: #f5f5f5;
    padding: 15px;
    border-radius: 5px;
    overflow-x: auto;
    margin: 15px 0;
  }
  .article-content pre code {
    background: none;
    padding: 0;
  }
  .article-content img {
    max-width: 100%;
    height: auto;
    display: block;
    margin: 15px 0;
  }
  .article-tags {
    margin-top: 30px;
    padding-top: 20px;
    border-top: 1px solid #e0e0e0;
  }
  .article-tag {
    display: inline-block;
    background: #f0f0f0;
    padding: 4px 8px;
    margin-right: 8px;
    margin-bottom: 4px;
    font-size: 12px;
    color: #666;
    border-radius: 3px;
  }
  .loading-message {
    text-align: center;
    padding: 40px 20px;
    color: #666;
    font-size: 16px;
  }
  .error-message {
    text-align: center;
    padding: 40px 20px;
    color: #d32f2f;
    font-size: 16px;
  }
`;

function formatDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleDateString();
}

async function renderMarkdown(content: string): Promise<string> {
  const result = await remark().use(html).process(content);
  return result.toString();
}

async function ArticleView({ event }: { event: NostrEvent }) {
  const title = getArticleTitle(event) || "Untitled";
  const summary = getArticleSummary(event);
  const publishedAtStr = event.tags.find(
    (t: string[]) => t[0] === "published_at",
  )?.[1];
  const publishedAt = publishedAtStr ? parseInt(publishedAtStr) : undefined;
  const tags = event.tags
    .filter((t: string[]) => t[0] === "t")
    .map((t: string[]) => t[1]);

  // Format author pubkey (show first 8 chars)
  const shortAuthor = `${event.pubkey.substring(0, 8)}...`;

  // Use published_at if available, otherwise use created_at
  const displayDate = publishedAt
    ? formatDate(publishedAt)
    : formatDate(event.created_at);

  // Render markdown to HTML on the server
  const htmlContent = await renderMarkdown(event.content);

  return (
    <div id="article-content">
      <div class="article-header">
        <h1 class="article-title" safe>
          {title}
        </h1>
        <div class="article-meta">
          <span class="article-author" safe>
            {shortAuthor}
          </span>
          <span class="article-date" safe>
            {displayDate}
          </span>
        </div>
        {summary ? (
          <p class="article-summary" safe>
            {summary}
          </p>
        ) : null}
      </div>
      <div class="article-content">{htmlContent}</div>
      {tags.length > 0 && (
        <div class="article-tags">
          {tags.map((tag) => (
            <span class="article-tag" safe>
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

const ArticlePage = page(async ({ req }) => {
  const url = new URL(req.url);
  const naddr = url.pathname.split("/").pop() || "";

  try {
    // Decode the naddr to get the address pointer
    const decoded = nip19.decode(naddr);

    if (decoded.type !== "naddr") throw new Error("Invalid naddr format");

    // Load the event using eventStore.addressable
    const event = await firstValueFrom(eventStore.addressable(decoded.data));

    if (!event) {
      throw new Error("Article not found");
    }

    return (
      <Document title={`reKindle - ${getArticleTitle(event) || "Article"}`}>
        <>
          {articleStyles}
          <Navbar title="Article" back="/articles" />
          <div class="article-container">
            <ArticleView event={event} />
          </div>
        </>
      </Document>
    );
  } catch (error) {
    console.error("Error loading article:", error);
    return (
      <Document title="reKindle - Error">
        <>
          {articleStyles}
          <Navbar title="Article" back="/articles" />
          <div class="article-container">
            <div class="error-message">
              Error loading article:{" "}
              {error instanceof Error ? error.message : "Unknown error"}
            </div>
          </div>
        </>
      </Document>
    );
  }
});

export default ArticlePage;
