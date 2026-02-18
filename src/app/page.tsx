import { db } from "@/lib/db";
import { articles } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";
import { ArticleCard } from "@/components/article/ArticleCard";
import { BreakingBanner } from "@/components/article/BreakingBanner";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let allArticles: (typeof articles.$inferSelect)[] = [];

  try {
    allArticles = await db
      .select()
      .from(articles)
      .where(eq(articles.status, "published"))
      .orderBy(desc(articles.publishedAt))
      .limit(20);
  } catch {
    // DB may not be initialized yet
  }

  const breaking = allArticles.find((a) => a.category === "breaking");
  const latest = allArticles.slice(0, 12);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Breaking news banner */}
      {breaking && <BreakingBanner title={breaking.title} slug={breaking.slug} />}

      {/* Hero section */}
      <section className="px-6 pt-8 pb-4">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-px flex-1 bg-red-700/50" />
          <h2 className="text-red-600 text-xs font-bold tracking-[0.3em]">
            LATEST DISPATCHES
          </h2>
          <div className="h-px flex-1 bg-red-700/50" />
        </div>

        {latest.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {latest.map((article, i) => (
              <ArticleCard
                key={article.id}
                title={article.title}
                subtitle={article.subtitle}
                slug={article.slug}
                category={article.category}
                publishedAt={article.publishedAt}
                featured={i === 0}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="bg-[#1a1a2e] border border-gray-800 inline-block px-12 py-8">
              <div className="bg-red-700 text-white font-black text-4xl px-4 py-2 mb-4 inline-block">
                NNN
              </div>
              <h2 className="text-white text-xl font-bold mb-2">
                STANDBY FOR DISPATCHES
              </h2>
              <p className="text-gray-500 text-sm max-w-md">
                New News Network correspondents are currently in the field.
                Reporting will commence shortly. Trigger ingestion via{" "}
                <code className="text-red-400">POST /api/ingest</code> followed
                by <code className="text-red-400">POST /api/generate</code>.
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Source info strip */}
      <section className="px-6 py-4 border-t border-gray-800">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="bg-[#1a1a2e] border border-gray-800 p-4">
            <p className="text-red-600 text-xs font-bold tracking-widest mb-1">
              SOURCE: PUMP.FUN
            </p>
            <p className="text-gray-400 text-xs">
              Monitoring token issuance platform for market-moving launches
            </p>
          </div>
          <div className="bg-[#1a1a2e] border border-gray-800 p-4">
            <p className="text-blue-500 text-xs font-bold tracking-widest mb-1">
              SOURCE: X / TWITTER
            </p>
            <p className="text-gray-400 text-xs">
              Tracking key opinion leaders and narrative developments
            </p>
          </div>
          <div className="bg-[#1a1a2e] border border-gray-800 p-4">
            <p className="text-green-500 text-xs font-bold tracking-widest mb-1">
              SOURCE: 4CHAN /BIZ/
            </p>
            <p className="text-gray-400 text-xs">
              Intelligence gathered from anonymous market participants
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
