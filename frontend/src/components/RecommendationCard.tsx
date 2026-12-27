import type { Recommendation } from "@/content/recommendations";

type Props = { item: Recommendation };

export function RecommendationCard({ item }: Props) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              {item.title} ↗
            </a>
          </h2>
          {item.creator && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {item.creator}
            </p>
          )}
        </div>

        <span className="shrink-0 rounded-full border border-zinc-200 px-2.5 py-0.5 text-xs uppercase tracking-wide text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
          {item.type}
        </span>
      </div>

      {item.note && (
        <p className="text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          {item.note}
        </p>
      )}

      {item.tags && item.tags.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}