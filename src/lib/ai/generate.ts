import { db } from "@/lib/db";
import { rawSources, articles } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { anthropic } from "./client";
import { NNN_SYSTEM_PROMPT, ARTICLE_GENERATION_PROMPT } from "./prompts";
import slugify from "slugify";

interface GeneratedArticle {
  title: string;
  subtitle: string;
  category: string;
  body: string;
}

export async function generateArticle(): Promise<GeneratedArticle | null> {
  // Get unprocessed sources, batch up to 5
  const unprocessed = await db.query.rawSources.findMany({
    where: (rs, { eq }) => eq(rs.processed, false),
    limit: 5,
    orderBy: (rs, { desc }) => desc(rs.ingestedAt),
  });

  if (unprocessed.length === 0) {
    return null;
  }

  const sourceMaterial = unprocessed
    .map(
      (s, i) =>
        `[Source ${i + 1} — ${s.sourceType.toUpperCase()}]\nTitle: ${s.title || "N/A"}\nAuthor: ${s.author || "Unknown"}\nContent: ${s.content}\nURL: ${s.url || "N/A"}\n`
    )
    .join("\n---\n");

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 2048,
    system: NNN_SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: ARTICLE_GENERATION_PROMPT + sourceMaterial,
      },
    ],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";

  let parsed: GeneratedArticle;
  try {
    // Extract JSON from response (may be wrapped in markdown code blocks)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("No JSON found in response");
    parsed = JSON.parse(jsonMatch[0]);
  } catch {
    console.error("Failed to parse article JSON:", text);
    return null;
  }

  const slug = slugify(parsed.title, { lower: true, strict: true });
  const sourceIds = unprocessed.map((s) => s.id);

  // Save article
  await db.insert(articles).values({
    title: parsed.title,
    slug,
    subtitle: parsed.subtitle,
    body: parsed.body,
    category: parsed.category.toLowerCase(),
    sourceIds: JSON.stringify(sourceIds),
    status: "published",
    publishedAt: new Date(),
  });

  // Mark sources as processed
  for (const source of unprocessed) {
    await db
      .update(rawSources)
      .set({ processed: true })
      .where(eq(rawSources.id, source.id));
  }

  return parsed;
}
