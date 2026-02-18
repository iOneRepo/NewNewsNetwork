import { db } from "@/lib/db";
import { rawSources } from "@/lib/db/schema";

interface ChanThread {
  no: number;
  sub?: string;
  com?: string;
  name: string;
  time: number;
  replies: number;
  images: number;
}

interface CatalogPage {
  page: number;
  threads: ChanThread[];
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<wbr\s*\/?>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, " ");
}

export async function ingest4chan(board = "biz"): Promise<number> {
  const res = await fetch(`https://a.4cdn.org/${board}/catalog.json`, {
    headers: { "User-Agent": "NNN-Ingest/1.0" },
  });

  if (!res.ok) {
    throw new Error(`4chan API error: ${res.status}`);
  }

  const catalog: CatalogPage[] = await res.json();
  const threads = catalog
    .flatMap((page) => page.threads)
    .filter((t) => t.replies >= 5) // Only threads with engagement
    .sort((a, b) => b.replies - a.replies)
    .slice(0, 25); // Top 25 threads

  let ingested = 0;

  for (const thread of threads) {
    const externalId = `4chan-${board}-${thread.no}`;
    const title = thread.sub ? stripHtml(thread.sub) : undefined;
    const content = thread.com ? stripHtml(thread.com) : "[image post]";

    const existing = await db.query.rawSources.findFirst({
      where: (rs, { eq }) => eq(rs.externalId, externalId),
    });

    if (existing) continue;

    await db.insert(rawSources).values({
      sourceType: "4chan",
      externalId,
      title,
      content,
      author: thread.name,
      url: `https://boards.4chan.org/${board}/thread/${thread.no}`,
      metadata: JSON.stringify({
        board,
        threadNo: thread.no,
        replies: thread.replies,
        images: thread.images,
      }),
    });

    ingested++;
  }

  return ingested;
}
