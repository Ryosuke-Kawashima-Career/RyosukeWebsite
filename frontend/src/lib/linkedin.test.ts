import { expect, test } from "vitest";
import { linkedinPosts } from "@/content/linkedin";
import { latestPosts, postsNewestFirst, publishedAt } from "./linkedin";

test("keeps every post and puts the newest first", () => {
  const posts = postsNewestFirst();
  const times = posts.map((post) => publishedAt(post.urn).getTime());

  expect(posts).toHaveLength(linkedinPosts.length);
  expect(times).toEqual([...times].sort((a, b) => b - a));
});

test("returns only the requested number of newest posts", () => {
  expect(latestPosts(3)).toEqual(postsNewestFirst().slice(0, 3));
});
