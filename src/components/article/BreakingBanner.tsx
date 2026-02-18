import Link from "next/link";

interface BreakingBannerProps {
  title: string;
  slug: string;
}

export function BreakingBanner({ title, slug }: BreakingBannerProps) {
  return (
    <Link href={`/article/${slug}`}>
      <div className="bg-red-700 text-white px-6 py-3 flex items-center gap-4 hover:bg-red-800 transition-colors">
        <span className="bg-white text-red-700 text-xs font-black px-2 py-0.5 tracking-widest animate-pulse">
          BREAKING
        </span>
        <span className="font-semibold text-sm truncate">{title}</span>
      </div>
    </Link>
  );
}
