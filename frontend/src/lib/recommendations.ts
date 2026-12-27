import {
  recommendations,
  recommendationTypes,
  type Recommendation,
  type RecommendationType,
} from "@/content/recommendations";

export function isRecommendationType(value: string): value is RecommendationType {
  return recommendationTypes.some((type) => type === value);
}

export function recommendationsOfType(
  type: RecommendationType,
  items: Recommendation[] = recommendations,
): Recommendation[] {
  return items.filter((item) => item.type === type);
}
