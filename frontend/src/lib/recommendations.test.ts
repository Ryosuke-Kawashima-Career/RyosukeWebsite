import { expect, test } from "vitest";
import { isRecommendationType, recommendationsOfType } from "./recommendations";

test("returns only recommendations of the requested type", () => {
  const books = recommendationsOfType("book");

  expect(books.length).toBeGreaterThan(0);
  expect(books.every((item) => item.type === "book")).toBe(true);
});

test("rejects unknown recommendation types", () => {
  expect(isRecommendationType("book")).toBe(true);
  expect(isRecommendationType("podcast")).toBe(false);
});
