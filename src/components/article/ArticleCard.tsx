import Link from "next/link";
import { categoryLabel, categoryColor, formatDateShort } from "@/lib/utils";

interface ArticleCardProps {
  title: string;
  subtitle?: string | null;
  slug: string;
  category: string;
  publishedAt: Date | null;
  featured?: boolean;
}

export function ArticleCard({
  title,
  subtitle,
  slug,
  category,
  publishedAt,
  featured = false,
}: ArticleCardProps) {
  return (
    <Link
      href={`/article/${slug}`}
      className={`block group ${featured ? "col-span-2 row-span-2" : ""}`}
    >
      <article className="bg-[#1a1a2e] border border-gray-800 hover:border-red-700/50 transition-colors h-full flex flex-col">
        {/* Category badge */}
        <div className="px-4 pt-4 pb-2">
          <span
            className={`${categoryColor(category)} text-white text-[10px] font-bold px-2 py-0.5 tracking-widest`}
          >
            {categoryLabel(category)}
          </span>
        </div>

        {/* Content */}
        <div className="px-4 pb-4 flex-1 flex flex-col">
          <h3
            className={`font-bold text-white group-hover:text-red-400 transition-colors leading-tight ${
              featured ? "text-2xl mb-3" : "text-base mb-2"
            }`}
          >
            {title}
          </h3>
          {subtitle && (
            <p
              className={`text-gray-400 leading-relaxed flex-1 ${
                featured ? "text-sm" : "text-xs"
              }`}
            >
              {subtitle}
            </p>
          )}
          {publishedAt && (
            <p className="text-gray-600 text-[10px] mt-3 tracking-wide">
              {formatDateShort(publishedAt)}
            </p>
          )}
        </div>
      </article>
    </Link>
  );
}
