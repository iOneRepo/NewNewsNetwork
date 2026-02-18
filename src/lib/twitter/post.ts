import { db } from "@/lib/db";
import { tweetsPosted, articles } from "@/lib/db/schema";
import { eq, isNull } from "drizzle-orm";
import { sql } from "drizzle-orm";

interface TwitterPostResponse {
  data: {
    id: string;
    text: string;
  };
}

async function postTweet(text: string): Promise<string> {
  const apiKey = process.env.TWITTER_API_KEY!;
  const apiSecret = process.env.TWITTER_API_SECRET!;
  const accessToken = process.env.TWITTER_ACCESS_TOKEN!;
  const accessSecret = process.env.TWITTER_ACCESS_SECRET!;

  if (!apiKey || !apiSecret || !accessToken || !accessSecret) {
    throw new Error("Twitter API credentials not configured");
  }

  // OAuth 1.0a signing for Twitter API v2
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const nonce = Math.random().toString(36).substring(2);

  const url = "https://api.twitter.com/2/tweets";

  // For production, use a proper OAuth library.
  // This is a simplified version — install 'oauth-1.0a' for full signing.
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // In production, compute OAuth header with oauth-1.0a package
      Authorization: `OAuth oauth_consumer_key="${apiKey}", oauth_nonce="${nonce}", oauth_signature="PLACEHOLDER", oauth_signature_method="HMAC-SHA256", oauth_timestamp="${timestamp}", oauth_token="${accessToken}", oauth_version="1.0"`,
    },
    body: JSON.stringify({ text }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Twitter API error: ${res.status} — ${error}`);
  }

  const data: TwitterPostResponse = await res.json();
  return data.data.id;
}

export async function publishToTwitter(): Promise<number> {
  const siteUrl = process.env.SITE_URL || "http://localhost:3000";

  // Find published articles that haven't been tweeted yet
  const unpublished = await db
    .select()
    .from(articles)
    .where(eq(articles.status, "published"))
    .all();

  const posted = await db.select().from(tweetsPosted).all();
  const postedArticleIds = new Set(posted.map((t) => t.articleId));

  const toPost = unpublished.filter((a) => !postedArticleIds.has(a.id));

  let count = 0;

  for (const article of toPost.slice(0, 5)) {
    const prefix = article.category === "breaking" ? "BREAKING: " : "";
    const tweetText = `${prefix}${article.title}\n\n${article.subtitle || ""}\n\n${siteUrl}/article/${article.slug}`;

    // Truncate to 280 chars
    const finalText =
      tweetText.length > 280 ? tweetText.substring(0, 277) + "..." : tweetText;

    try {
      const tweetId = await postTweet(finalText);

      await db.insert(tweetsPosted).values({
        articleId: article.id,
        tweetId,
        content: finalText,
      });

      count++;
    } catch (err) {
      console.error(`Failed to tweet article ${article.id}:`, err);
    }
  }

  return count;
}
