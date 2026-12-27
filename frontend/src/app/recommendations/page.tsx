import type { Metadata } from "next";
import { RecommendationCard } from "@/components/RecommendationCard";
import { RecommendationFilters } from "@/components/RecommendationFilters";
import { recommendations } from "@/content/recommendations";

export const metadata: Metadata = {
  title: "Recommendations",
  description: "Books, videos, and sites I recommend.",
};

export default function RecommendationsPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Recommendations</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Books, videos, and sites I find worth sharing.
      </p>

      <RecommendationFilters />

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {recommendations.map((item) => (
          <RecommendationCard key={item.url} item={item} />
        ))}
      </div>
    </main>
  );
}