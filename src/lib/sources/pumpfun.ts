import { db } from "@/lib/db";
import { rawSources } from "@/lib/db/schema";

interface PumpFunToken {
  mint: string;
  name: string;
  symbol: string;
  description: string;
  image_uri?: string;
  creator: string;
  created_timestamp: number;
  market_cap?: number;
  reply_count?: number;
  usd_market_cap?: number;
}

export async function ingestPumpFun(): Promise<number> {
  // Fetch latest token launches from pump.fun API
  const res = await fetch("https://frontend-api-v2.pump.fun/coins/latest", {
    headers: { "User-Agent": "NNN-Ingest/1.0" },
  });

  if (!res.ok) {
    throw new Error(`pump.fun API error: ${res.status}`);
  }

  const tokens: PumpFunToken[] = await res.json();
  let ingested = 0;

  for (const token of tokens.slice(0, 30)) {
    const externalId = `pumpfun-${token.mint}`;

    const existing = await db.query.rawSources.findFirst({
      where: (rs, { eq }) => eq(rs.externalId, externalId),
    });

    if (existing) continue;

    await db.insert(rawSources).values({
      sourceType: "pumpfun",
      externalId,
      title: `${token.name} ($${token.symbol})`,
      content: token.description || `New token launch: ${token.name} ($${token.symbol})`,
      author: token.creator,
      url: `https://pump.fun/coin/${token.mint}`,
      metadata: JSON.stringify({
        mint: token.mint,
        symbol: token.symbol,
        name: token.name,
        marketCap: token.usd_market_cap,
        replyCount: token.reply_count,
        imageUri: token.image_uri,
      }),
    });

    ingested++;
  }

  return ingested;
}
