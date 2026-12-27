import Link from "next/link";
import { recommendationTypes, type RecommendationType } from "@/content/recommendations";

type Props = { active?: RecommendationType };

const labels: Record<RecommendationType, string> = {
  book: "Books",
  video: "Videos",
  site: "Sites",
};

const linkClass = (isActive: boolean) =>
  isActive
    ? "rounded-full border border-zinc-900 bg-zinc-900 px-3 py-1 text-sm text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
    : "rounded-full border border-zinc-200 px-3 py-1 text-sm text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900";

export function RecommendationFilters({ active }: Props) {
  return (
    <nav aria-label="Filter recommendations" className="mt-6 flex flex-wrap gap-2">
      <Link href="/recommendations" className={linkClass(!active)}>
        All
      </Link>
      {recommendationTypes.map((type) => (
        <Link
          key={type}
          href={`/recommendations/${type}`}
          className={linkClass(active === type)}
        >
          {labels[type]}
        </Link>
      ))}
    </nav>
  );
}
