import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const rawSources = sqliteTable("raw_sources", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sourceType: text("source_type").notNull(), // 'twitter' | 'pumpfun' | '4chan'
  externalId: text("external_id"),
  title: text("title"),
  content: text("content").notNull(),
  author: text("author"),
  url: text("url"),
  metadata: text("metadata"), // JSON string for source-specific data
  ingestedAt: integer("ingested_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  processed: integer("processed", { mode: "boolean" }).notNull().default(false),
});

export const articles = sqliteTable("articles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  subtitle: text("subtitle"),
  body: text("body").notNull(),
  category: text("category").notNull(), // 'markets' | 'intelligence' | 'culture' | 'breaking'
  sourceIds: text("source_ids"), // JSON array of raw_sources IDs
  status: text("status").notNull().default("draft"), // 'draft' | 'published'
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  publishedAt: integer("published_at", { mode: "timestamp" }),
});

export const tweetsPosted = sqliteTable("tweets_posted", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  articleId: integer("article_id").references(() => articles.id),
  tweetId: text("tweet_id").notNull(),
  content: text("content").notNull(),
  postedAt: integer("posted_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});
