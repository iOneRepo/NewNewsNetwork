import { db } from "@/lib/db";
import { articles } from "@/lib/db/schema";
import { desc, eq, and } from "drizzle-orm";
import { ArticleCard } from "@/components/article/ArticleCard";
import { categoryLabel } from "@/lib/utils";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

const VALID_CATEGORIES = ["markets", "intelligence", "culture", "breaking"];

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ cat: string }>;
}) {
  const { cat } = await params;

  if (!VALID_CATEGORIES.includes(cat)) {
    notFound();
  }

  let categoryArticles: (typeof articles.$inferSelect)[] = [];

  try {
    categoryArticles = await db
      .select()
      .from(articles)
      .where(and(eq(articles.status, "published"), eq(articles.category, cat)))
      .orderBy(desc(articles.publishedAt))
      .limit(20);
  } catch {
    // DB may not be initialized
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="h-px flex-1 bg-red-700/50" />
        <h1 className="text-red-600 text-xs font-bold tracking-[0.3em]">
          {categoryLabel(cat)}
        </h1>
        <div className="h-px flex-1 bg-red-700/50" />
      </div>

      {categoryArticles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryArticles.map((article) => (
            <ArticleCard
              key={article.id}
              title={article.title}
              subtitle={article.subtitle}
              slug={article.slug}
              category={article.category}
              publishedAt={article.publishedAt}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <p className="text-gray-500 text-sm">
            No dispatches in this category yet. Correspondents are in the field.
          </p>
        </div>
      )}
    </div>
  );
}
