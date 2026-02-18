import { db } from "@/lib/db";
import { rawSources } from "@/lib/db/schema";

interface Tweet {
  id: string;
  text: string;
  author_id: string;
  created_at: string;
  public_metrics?: {
    retweet_count: number;
    reply_count: number;
    like_count: number;
    quote_count: number;
  };
}

interface TwitterSearchResponse {
  data?: Tweet[];
  includes?: {
    users?: { id: string; name: string; username: string }[];
  };
}

const SEARCH_QUERIES = [
  "crypto lang:en -is:retweet",
  "solana memecoin lang:en -is:retweet",
  "pump.fun lang:en -is:retweet",
  "degen crypto lang:en -is:retweet",
];

export async function ingestTwitter(): Promise<number> {
  const bearerToken = process.env.TWITTER_BEARER_TOKEN;
  if (!bearerToken) {
    console.warn("TWITTER_BEARER_TOKEN not set, skipping Twitter ingestion");
    return 0;
  }

  let totalIngested = 0;

  for (const query of SEARCH_QUERIES) {
    const params = new URLSearchParams({
      query,
      max_results: "10",
      "tweet.fields": "created_at,public_metrics,author_id",
      expansions: "author_id",
      "user.fields": "name,username",
    });

    const res = await fetch(
      `https://api.twitter.com/2/tweets/search/recent?${params}`,
      {
        headers: { Authorization: `Bearer ${bearerToken}` },
      }
    );

    if (!res.ok) {
      console.error(`Twitter API error for query "${query}": ${res.status}`);
      continue;
    }

    const data: TwitterSearchResponse = await res.json();
    if (!data.data) continue;

    const usersMap = new Map(
      data.includes?.users?.map((u) => [u.id, u]) || []
    );

    for (const tweet of data.data) {
      const externalId = `twitter-${tweet.id}`;
      const existing = await db.query.rawSources.findFirst({
        where: (rs, { eq }) => eq(rs.externalId, externalId),
      });

      if (existing) continue;

      const user = usersMap.get(tweet.author_id);

      await db.insert(rawSources).values({
        sourceType: "twitter",
        externalId,
        content: tweet.text,
        author: user ? `@${user.username}` : tweet.author_id,
        url: `https://x.com/${user?.username || "i"}/status/${tweet.id}`,
        metadata: JSON.stringify({
          metrics: tweet.public_metrics,
          authorName: user?.name,
          authorUsername: user?.username,
          query,
        }),
      });

      totalIngested++;
    }
  }

  return totalIngested;
}
