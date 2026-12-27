import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecommendationCard } from "@/components/RecommendationCard";
import { RecommendationFilters } from "@/components/RecommendationFilters";
import { recommendationTypes, type RecommendationType } from "@/content/recommendations";
import { isRecommendationType, recommendationsOfType } from "@/lib/recommendations";

const headings: Record<RecommendationType, string> = {
  book: "Books",
  video: "Videos",
  site: "Sites",
};

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return recommendationTypes.map((type) => ({ type }));
}

export async function generateMetadata({
  params,
}: PageProps<"/recommendations/[type]">): Promise<Metadata> {
  const { type } = await params;
  if (!isRecommendationType(type)) return {};
  return {
    title: `${headings[type]} — Recommendations`,
    description: `Recommended ${headings[type].toLowerCase()}.`,
  };
}

export default async function RecommendationTypePage({
  params,
}: PageProps<"/recommendations/[type]">) {
  const { type } = await params;
  if (!isRecommendationType(type)) notFound();
  const items = recommendationsOfType(type);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Recommendations</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Books, videos, and sites I find worth sharing.
      </p>

      <RecommendationFilters active={type} />

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {items.map((item) => (
          <RecommendationCard key={item.url} item={item} />
        ))}
      </div>
    </main>
  );
}
