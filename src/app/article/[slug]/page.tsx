import { db } from "@/lib/db";
import { articles } from "@/lib/db/schema";
import { notFound } from "next/navigation";
import { categoryLabel, categoryColor, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let article: typeof articles.$inferSelect | undefined;

  try {
    article = await db.query.articles.findFirst({
      where: (a, { eq }) => eq(a.slug, slug),
    });
  } catch {
    notFound();
  }

  if (!article) {
    notFound();
  }

  const paragraphs = article.body.split("\n\n").filter(Boolean);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Category + timestamp */}
      <div className="flex items-center gap-3 mb-4">
        <span
          className={`${categoryColor(article.category)} text-white text-[10px] font-bold px-2 py-0.5 tracking-widest`}
        >
          {categoryLabel(article.category)}
        </span>
        {article.publishedAt && (
          <span className="text-gray-500 text-xs">
            {formatDate(article.publishedAt)}
          </span>
        )}
      </div>

      {/* Headline */}
      <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight mb-3">
        {article.title}
      </h1>

      {/* Subtitle */}
      {article.subtitle && (
        <p className="text-lg text-gray-400 mb-6 border-l-4 border-red-700 pl-4">
          {article.subtitle}
        </p>
      )}

      {/* Byline */}
      <div className="flex items-center gap-2 mb-8 pb-6 border-b border-gray-800">
        <span className="text-gray-500 text-sm">
          NNN Wire Service &bull; New News Network
        </span>
      </div>

      {/* Body */}
      <div className="prose prose-invert max-w-none">
        {paragraphs.map((p, i) => (
          <p key={i} className="text-gray-300 leading-relaxed mb-4 text-base">
            {p}
          </p>
        ))}
      </div>

      {/* Source attribution */}
      <div className="mt-12 pt-6 border-t border-gray-800">
        <p className="text-gray-600 text-xs italic">
          This report was compiled by NNN&apos;s automated wire service from
          verified open-source intelligence. New News Network maintains the
          highest standards of factual accuracy.
        </p>
      </div>
    </div>
  );
}
