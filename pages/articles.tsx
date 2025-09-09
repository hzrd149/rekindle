import type { NostrEvent } from "nostr-tools";
import { map, switchMap } from "rxjs";
// Extract article data manually since specific helper functions may not be available

import Document from "../components/Document";
import Navbar from "../components/Navbar";
import { css } from "../helpers/css";
import { createMutations, page } from "../helpers/mutations";
import { shareAndHold } from "../helpers/operators";
import { getConfig } from "../services/config";
import { contacts$ } from "../services/models";
import { getArticleSummary, getArticleTitle } from "applesauce-core/helpers";

const articleStyles = css`
  .articles-container {
    padding: 20px;
    max-width: 800px;
    margin: 0 auto;
  }
  .articles-subtitle {
    font-size: 16px;
    color: #666;
    margin: 0 0 20px 0;
    text-align: center;
  }
  .articles-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .article-card {
    border: 2px solid #b6b6b6;
    margin-bottom: 20px;
    background: white;
    cursor: pointer;
    transition: background-color 0.2s ease;
  }
  .article-card:hover {
    background-color: #f5f5f5;
  }
  .article-link {
    display: block;
    padding: 20px;
    color: black;
    text-decoration: none;
  }
  .article-header {
    margin-bottom: 15px;
  }
  .article-title {
    font-size: 20px;
    font-weight: bold;
    margin: 0 0 8px 0;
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
    line-height: 1.4;
    margin: 0;
  }
  .article-tags {
    margin-top: 12px;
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
  .no-articles {
    text-align: center;
    padding: 40px 20px;
    color: #666;
    font-size: 16px;
  }
`;

// Get articles from user's contacts
const articles$ = contacts$.pipe(
  switchMap((contacts) => {
    const config = getConfig();
    const contactPubkeys = contacts.map((c) => c.pubkey);

    if (contactPubkeys.length === 0) {
      return Promise.resolve([]);
    }

    // For now, return empty array - we'll implement proper querying later
    // TODO: Implement proper NIP-23 event querying using applesauce-core
    return Promise.resolve([]);
  }),
  map((events: NostrEvent[]) => {
    // Sort by created_at (most recent first)
    return events.sort(
      (a: NostrEvent, b: NostrEvent) => b.created_at - a.created_at,
    );
  }),
  shareAndHold(),
);

function formatDate(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleDateString();
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + "...";
}

function ArticleCard({ event }: { event: NostrEvent }) {
  // Extract data directly from event tags
  const title = getArticleTitle(event) || "Untitled";
  const summary = getArticleSummary(event) || "Untitled";
  const publishedAtStr = event.tags.find(
    (t: string[]) => t[0] === "published_at",
  )?.[1];
  const publishedAt = publishedAtStr ? parseInt(publishedAtStr) : undefined;
  const tags = event.tags
    .filter((t: string[]) => t[0] === "t")
    .map((t: string[]) => t[1]);

  // Use summary if available, otherwise truncate content
  const displaySummary = summary || truncateText(event.content, 200);

  // Format author pubkey (show first 8 chars)
  const shortAuthor = `${event.pubkey.substring(0, 8)}...`;

  // Use published_at if available, otherwise use created_at
  const displayDate = publishedAt
    ? formatDate(publishedAt)
    : formatDate(event.created_at);

  return (
    <li class="article-card">
      <a href={`/article/${event.id}`} class="article-link">
        <div class="article-header">
          <h3 class="article-title" safe>
            {title}
          </h3>
          <div class="article-meta">
            <span class="article-author" safe>
              {shortAuthor}
            </span>
            <span class="article-date" safe>
              {displayDate}
            </span>
          </div>
        </div>
        {displaySummary ? (
          <p class="article-summary" safe>
            {displaySummary}
          </p>
        ) : null}
        {tags.length > 0 && (
          <div class="article-tags">
            {tags.slice(0, 5).map((tag) => (
              <span class="article-tag" safe>
                {tag}
              </span>
            ))}
          </div>
        )}
      </a>
    </li>
  );
}

function ArticlesList({ events }: { events: NostrEvent[] }) {
  if (events.length === 0) {
    return (
      <div class="no-articles">
        <p>No articles found from your contacts.</p>
        <p>
          Make sure you're following some people who publish long-form content!
        </p>
      </div>
    );
  }

  return (
    <ul class="articles-list">
      {events.map((event) => (
        <ArticleCard event={event} />
      ))}
    </ul>
  );
}

const articlesMutations = createMutations({
  loadArticles: async (stream) => {
    try {
      const articles = await new Promise<NostrEvent[]>((resolve, reject) => {
        const subscription = articles$.subscribe({
          next: (events) => resolve(events),
          error: (error) => reject(error),
        });

        // Clean up subscription after getting data
        setTimeout(() => subscription.unsubscribe(), 5000);
      });

      const articlesListHtml = await (<ArticlesList events={articles} />);
      stream.patchElements(articlesListHtml, { selector: "#articles-content" });
    } catch (error) {
      console.error("Error loading articles:", error);
      const errorHtml = await (
        <div class="error-message">
          Error loading articles. Please try again.
        </div>
      );
      stream.patchElements(errorHtml, { selector: "#articles-content" });
    }
  },
});

const articles = page(({ req, mutations }) => {
  const config = getConfig();
  const hasAccount = !!config.account;

  if (!hasAccount) {
    return (
      <Document title="reKindle - Sign In Required">
        <>
          <Navbar title="Articles" back="/" />
          <div class="articles-container">
            <p class="articles-subtitle">
              You need to sign in to read articles from your contacts.
            </p>
            <div style="text-align: center;">
              <a href="/signin" style="color: #007bff; text-decoration: none;">
                Go to Sign In →
              </a>
            </div>
          </div>
        </>
      </Document>
    );
  }

  return (
    <Document title="reKindle - Articles">
      <>
        {articleStyles}
        <Navbar title="Articles" back="/" />
        <div class="articles-container">
          <p class="articles-subtitle">Long-form content from your contacts</p>
          <div
            id="articles-content"
            data-on-load={mutations?.anchors.loadArticles()}
          >
            <div class="loading-message">Loading articles...</div>
          </div>
        </div>
      </>
    </Document>
  );
}, articlesMutations);

export default {
  "/articles": articles,
};
