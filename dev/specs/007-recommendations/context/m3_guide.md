# M3 Guide: Recommendations and Blog

Covers specs [007](../requirements.md) and [008](../../008-blog/requirements.md). You write the code; each task says what you should see. The code here was built and tested in a separate copy of the site on 2026-12-26.

## What you will learn

| Task | You build | You practice |
|---|---|---|
| 0 | Green CI and a protected `main` | Reading logs, order of steps |
| 1 | A test runner | Unit tests |
| 2 | `/recommendations` | Types, components, routes |
| 3 | `/recommendations/book` and others | Dynamic routes, 404s |
| 4 | `/blog` | Reading files at build time, validation |
| 5 | RSS feed and sitemap | Machine-readable pages |

## Key terms

| Term | Meaning | In this project |
|---|---|---|
| Route | A URL that shows a page | `app/blog/page.tsx` is `/blog` |
| Dynamic route | One file that serves many URLs | `app/blog/[slug]/page.tsx` |
| Slug | The readable last part of a URL | `first-deploy` |
| Component | A reusable piece of the page | `RecommendationCard` |
| Static page | HTML made once, at build time | Every page here |
| Front matter | Settings at the top of a Markdown file | Title, date, status |
| Unit test | Code that checks one small function | `blog.test.tsx` |
| XSS | An attack that runs a script in a visitor's browser | Why raw HTML is not rendered |
| RSS / sitemap | Lists of pages for feed readers / search engines | `/feed.xml`, `/sitemap.xml` |

## The loop for every task

```powershell
git fetch
git switch --no-track -c <branch> origin/main
npm run dev --prefix frontend
```

Edit while watching <http://localhost:3000>. Then:

```powershell
python scripts/check.py
git diff
git add <the files you changed>
git commit -m "<what changed>"
git push -u origin <branch>
gh pr create --fill
gh pr checks --watch
```

Look at the Vercel preview. Merge only when all checks pass.

## Task 0. Finish the M2 gate

**Status:** the CI fix is merged (PR 5). GitHub Pages and the protection of `main` are still to do.

**Why.** PR 4 was merged while CI was red. The new line was added after the step that fails, so CI stops before reaching it. Steps run from top to bottom and stop at the first failure.

Branch: `fix/ci-step-order`. In `.github/workflows/ci.yml`, make the end of the `frontend` job exactly this. Each command appears once:

```yaml
      - run: npm ci
      - run: npm run lint
      - run: npx next typegen
      - run: npx tsc --noEmit
      - run: npm run build
```

**You should see** `backend` and `frontend` pass. Then `docker` runs, possibly for the first time. If it fails, read the first error with `gh run view --log-failed`.

Then do tasks 2 and 3 of the [M2 guide](../../003-cloud-deployment/context/m2_guide.md): turn off GitHub Pages and protect `main`. With protection on, GitHub would have blocked the merge of PR 4.

## Task 1. Add a test runner

**Status:** the changes below, with two tests for the LinkedIn list, are ready on `chore/frontend-tests`. Read them, then open the PR.

Branch: `chore/frontend-tests`.

```powershell
npm install --prefix frontend -D vitest @types/node@24
npm pkg set --prefix frontend scripts.test="vitest run"
```

`@types/node` moves to 24 because Vitest rejects version 20. It also matches the Node version in CI.

Create `frontend/vitest.config.mts`, so tests understand `@/` imports:

```ts
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
```

Write the first test yourself, in `frontend/src/lib/linkedin.test.ts`: `postsNewestFirst()` returns 12 posts, and each date is not older than the next.

Add `      - run: npm test` after the lint step in `ci.yml`, and this lane to `scripts/check.py`:

```python
        [("frontend", "npm test")],
```

**You should see** the test pass. Break the sort order on purpose and watch it fail, then undo that.

## Task 2. The recommendations page

Branch: `feat/recommendations`. Decisions to confirm first: the URL is `/recommendations`, the filter uses one page per type, videos are plain links, and you have 5 real items including one of each type.

Create `frontend/src/content/recommendations.ts`:

```ts
export const recommendationTypes = ["book", "video", "site"] as const;
export type RecommendationType = (typeof recommendationTypes)[number];

export type Recommendation = {
  type: RecommendationType;
  title: string;
  url: string;
  creator?: string;
  /** Why you recommend it, in your own words. */
  note?: string;
  tags?: string[];
};

export const recommendations: Recommendation[] = [
  // your items
];
```

Spec 007 also allows a cover and a rating. Leave them out until you want them.

**Write yourself:**
1. `components/RecommendationCard.tsx`. Copy the style of the cards you already have. Show optional fields only when they exist: `{item.note && <p>{item.note}</p>}`.
2. `app/recommendations/page.tsx`. Use `app/linkedin/page.tsx` as the pattern.
3. One line in `navItems` in `SiteHeader.tsx`.

**You should see** your items on the page. Remove a `url` and `npx tsc --noEmit` fails (RC-02). Check the header at phone width, since it now has more links.

## Task 3. Filter by type

Same branch. Create `frontend/src/lib/recommendations.ts`:

```ts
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
```

Test it in `recommendations.test.ts`: only books come back for `"book"`, and `"podcast"` is not a type.

Create `frontend/src/app/recommendations/[type]/page.tsx`:

```tsx
import { notFound } from "next/navigation";
import { recommendationTypes } from "@/content/recommendations";
import { isRecommendationType, recommendationsOfType } from "@/lib/recommendations";

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return recommendationTypes.map((type) => ({ type }));
}

export default async function RecommendationTypePage({
  params,
}: PageProps<"/recommendations/[type]">) {
  const { type } = await params;
  if (!isRecommendationType(type)) notFound();
  const items = recommendationsOfType(type);
  // return the same layout as the main page, with these items
}
```

Add links between the four pages.

**You should see** `/recommendations/book` show only books. Without `ensureStatic`, an unknown type shows "not found" but answers with status 200. Check the real status in a production build:

```powershell
npm run build --prefix frontend
npm start --prefix frontend
```

In a second terminal:

```powershell
curl.exe -s -o NUL -w "%{http_code}" http://localhost:3000/recommendations/podcast
```

It should print `404`. A warning about `output: standalone` is expected here.

## Task 4. The blog

Branch: `feat/blog`. Proposed library: `react-markdown`. It does not render raw HTML and removes `javascript:` links by default, which is what BL-04 asks for. MDX is not used, because it runs code from the post.

```powershell
npm install --prefix frontend react-markdown remark-gfm yaml
npm install --prefix frontend -D @tailwindcss/typography
```

`npm audit` may report a moderate issue in the typography plugin. It only runs on your own CSS during the build, so do not use `--force` to fix it.

In `src/app/globals.css`, add this under the first line, so article text gets heading and list styles:

```css
@plugin "@tailwindcss/typography";
```

Create your first post, `frontend/content/blog/first-deploy.md`. The file name becomes the URL:

```markdown
---
title: What I learned from my first deploy
summary: Why my checks passed at home and failed in CI.
date: 2027-01-15
tags: [cloud, learning]
status: published
---

## What happened
```

Create `frontend/src/lib/blog.ts`. A bad file throws an error, so it fails the build and never goes live:

```ts
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";

export type BlogPost = {
  slug: string;
  title: string;
  summary: string;
  /** YYYY-MM-DD */
  date: string;
  tags: string[];
  status: "draft" | "published";
  body: string;
};

const blogDir = path.join(process.cwd(), "content", "blog");

/** Turn one Markdown file into a post. Throws on bad front matter, so the build fails. */
export function parsePost(slug: string, source: string): BlogPost {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`${slug}: front matter is missing`);

  const data = parse(match[1]) ?? {};
  for (const key of ["title", "summary", "date"]) {
    if (typeof data[key] !== "string" || !data[key].trim()) {
      throw new Error(`${slug}: "${key}" is missing`);
    }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
    throw new Error(`${slug}: date must look like 2027-01-15`);
  }
  if (data.status !== "draft" && data.status !== "published") {
    throw new Error(`${slug}: status must be draft or published`);
  }
  return {
    slug,
    title: data.title,
    summary: data.summary,
    date: data.date,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    status: data.status,
    body: match[2],
  };
}

export function publishedNewestFirst(posts: BlogPost[]): BlogPost[] {
  return posts
    .filter((post) => post.status === "published")
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function publishedPosts(): BlogPost[] {
  const posts = readdirSync(blogDir)
    .filter((name) => name.endsWith(".md"))
    .map((name) =>
      parsePost(name.replace(/\.md$/, ""), readFileSync(path.join(blogDir, name), "utf8")),
    );
  return publishedNewestFirst(posts);
}
```

Create `frontend/src/components/Markdown.tsx`:

```tsx
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/** Raw HTML in the Markdown is not rendered, and unsafe link addresses are removed. */
export function Markdown({ children }: { children: string }) {
  return <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>;
}
```

Create `frontend/src/lib/blog.test.tsx`:

```tsx
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { Markdown } from "@/components/Markdown";
import { parsePost, publishedNewestFirst } from "./blog";

const file = (date: string, status: string) =>
  `---\ntitle: Hello\nsummary: First post\ndate: ${date}\nstatus: ${status}\n---\nText`;

test("hides drafts and puts the newest first", () => {
  const posts = [
    parsePost("old", file("2027-01-01", "published")),
    parsePost("secret", file("2027-01-03", "draft")),
    parsePost("new", file("2027-01-02", "published")),
  ];
  expect(publishedNewestFirst(posts).map((post) => post.slug)).toEqual(["new", "old"]);
});

test("rejects a post without a title", () => {
  expect(() => parsePost("bad", "---\nsummary: x\n---\nText")).toThrow("title");
});

test("removes scripts and unsafe links", () => {
  const html = renderToStaticMarkup(
    <Markdown>{"<script>alert(1)</script>\n\n[click](javascript:alert(1))"}</Markdown>,
  );
  expect(html).not.toContain("<script");
  expect(html).not.toContain("javascript:");
});
```

Create `frontend/src/app/blog/[slug]/page.tsx`:

```tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/Markdown";
import { publishedPosts } from "@/lib/blog";

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return publishedPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = publishedPosts().find((item) => item.slug === slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = publishedPosts().find((item) => item.slug === slug);
  if (!post) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">{post.title}</h1>
      <time dateTime={post.date}>{post.date}</time>
      <div className="prose mt-8 dark:prose-invert">
        <Markdown>{post.body}</Markdown>
      </div>
    </main>
  );
}
```

**Write yourself:** the list page `app/blog/page.tsx`, with title, date, summary and tags for each post, and the nav link.

**You should see** the post at `/blog/first-deploy`. Set its status to `draft` in a second file and that one returns 404 in a production build.

Two limits:
- At least one post must be published, or the build fails.
- The repository is public. A committed draft is hidden on the site but readable on GitHub.

## Task 5. RSS feed and sitemap

Branch: `feat/feed`. Create `frontend/src/content/site.ts`. If you buy a domain, change it here only:

```ts
export const siteUrl = "https://ryosuke-website.vercel.app";
```

Create `frontend/src/app/sitemap.ts`:

```ts
import type { MetadataRoute } from "next";
import { recommendationTypes } from "@/content/recommendations";
import { siteUrl } from "@/content/site";
import { publishedPosts } from "@/lib/blog";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "/",
    "/linkedin",
    "/recommendations",
    ...recommendationTypes.map((type) => `/recommendations/${type}`),
    "/blog",
  ];
  return [
    ...pages.map((page) => ({ url: `${siteUrl}${page}` })),
    ...publishedPosts().map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: post.date,
    })),
  ];
}
```

Create `frontend/src/app/feed.xml/route.ts`. Text inside XML must be escaped, or a title containing `&` breaks the feed:

```ts
import { profile } from "@/content/profile";
import { siteUrl } from "@/content/site";
import { publishedPosts } from "@/lib/blog";

const escapes: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};
const escapeXml = (text: string) => text.replace(/[&<>"']/g, (char) => escapes[char]);

export function GET() {
  const items = publishedPosts().map((post) => {
    const url = `${siteUrl}/blog/${post.slug}`;
    return `<item>
<title>${escapeXml(post.title)}</title>
<link>${url}</link>
<guid>${url}</guid>
<pubDate>${new Date(post.date).toUTCString()}</pubDate>
<description>${escapeXml(post.summary)}</description>
</item>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
<title>${escapeXml(profile.name)}</title>
<link>${siteUrl}/blog</link>
<description>Daily insights and lessons</description>
${items.join("\n")}
</channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
```

**You should see** both files in the browser. After the merge, test the live feed at <https://validator.w3.org/feed/>.

## M3 is finished when

- [ ] CI is green on `main`, and `main` is protected
- [ ] `/recommendations` shows at least one book, video and site, and the filter works
- [ ] `/blog` shows a real post, and a draft returns 404
- [ ] The feed passes the validator, and the sitemap lists every public page

## Check your understanding

1. Why did adding the right command in the wrong place not fix CI?
2. What does `generateStaticParams` do, and when does it run?
3. Why is it better for a missing title to break the build than to show an empty heading?
4. Why must a missing page answer 404 and not 200?
