# Phase 2 Review: Feedback and Key Terms

## Bugs found in review

Lint, typecheck and build all passed with every one of these present.

| Bug | Cause | Fix | Lesson |
|---|---|---|---|
| Home showed the 9 older posts, not the 3 newest | `slice(count)` means "from index 3 to the end" | `slice(0, count)` | Types check the *shape* of data, not its *meaning* |
| Bio appeared twice on the home page | The About block was pasted into "Latest on LinkedIn" | Removed the copy | Re-read pasted code; scroll the whole page |
| Name in the header was not clickable | `<Link ...></Link>` was empty, with the name in a separate `<span>` after it | Put the name inside the `<Link>` | The clickable area is whatever is *between* the tags |
| Header and footer content was squeezed to the left | No `justify-between`, no padding, no container in the footer | Same container as `<main>`: `mx-auto max-w-5xl px-4` | Share one container width so edges line up |
| `.hero-glow` had no effect | The class was defined in CSS but not used in any `className` | Added it to the hero `<section>` | CSS does nothing until an element uses it |
| Post dates depended on the machine's timezone | `toLocaleDateString` uses the local timezone by default | `timeZone: "UTC"` | "Works on my machine" bugs often come from time, locale or environment |

The timezone bug was in the Step 1 component. 7 of the 12 posts would show a different day on a computer in Japan than on a server running in UTC.

## Cleanup

- Removed finished TODO comments and commented-out imports. Comments should explain *why* the code is this way; Git remembers the rest.
- Deleted 5 unused template icons in `public/`. A `.gitkeep` holds the folder, because Git does not track empty folders and the Dockerfile copies `public/`.
- Consistent indentation, one JSX attribute per line when a tag gets long.

## Key terms

### React and Next.js
| Term | Meaning | In this project |
|---|---|---|
| Component | A function that returns UI | `SiteHeader`, `LinkedInEmbed` |
| Props | A component's inputs | `<LinkedInEmbed post={post} />` |
| JSX | HTML-like syntax inside TypeScript; `{}` inserts a value | Every `.tsx` file |
| `key` | Stable identity for a list item | `key={post.urn}` |
| Server Component | Runs on the server and sends HTML; its own code is not sent to the browser | All your components so far |
| Client Component | Marked `"use client"`; its code also runs in the browser, for clicks, state and the current URL | Not used yet |
| Layout / `children` | A shared frame around pages / the page placed inside it | `app/layout.tsx` |
| File-based routing | The folder path becomes the URL | `app/linkedin/page.tsx` → `/linkedin` |
| Client-side navigation | Only the page content is swapped, with no full reload | `<Link>` |

### Rendering
| Term | Meaning | In this project |
|---|---|---|
| Static rendering (prerendering) | HTML is made at build time | `○ (Static)` in the build output |
| Dynamic rendering | HTML is made on each request | Not used yet |
| `"use cache"` | Store a result and reuse it | `CopyrightYear` |
| Revalidation | Refresh a stored result after some time | `Revalidate 15m` in the build output |

### HTML, CSS and the web
| Term | Meaning | In this project |
|---|---|---|
| Semantic HTML | Tags that describe meaning, not looks | `<header>`, `<nav>`, `<main>`, `<section>` |
| Mobile first | Base styles for phones, then override for wider screens | `grid gap-6 lg:grid-cols-3` |
| Flexbox / Grid | Layout in one direction / in rows and columns | Header / post cards |
| Metadata / Open Graph | Title and description for search / for link previews | `metadata` in `layout.tsx` |
| CSP | A header telling the browser what may load | `frame-src` in `next.config.ts` |

### Engineering
| Term | Meaning | In this project |
|---|---|---|
| Pure function | Same input gives the same output, with no side effects | `embedUrl`, `publishedAt` |
| Mutation | Changing existing data in place | Avoided with `[...linkedinPosts].sort()` |
| DRY | One piece of knowledge lives in one place | `latestPosts` reuses `postsNewestFirst` |
| Separation of concerns | Content, logic, look and routes are separate | `content/`, `lib/`, `components/`, `app/` |
| Dead code | Code nothing uses | Commented-out imports, unused icons |
| Regression | Something that worked and then broke | What an automated test catches |

## What each check can catch

| Check | Catches | Misses |
|---|---|---|
| `npx tsc --noEmit` | Wrong types, typos in names | Wrong logic with the right type |
| `npm run lint` | Unused variables, risky patterns | Wrong output |
| `npm run build` | Pages that crash or cannot be prerendered | Pages that render the wrong thing |
| Automated test | Wrong output, every time it runs | Cases you did not write |
| Your own eyes | Layout, duplicates, "does this make sense?" | Things you forget to look at |

## Exercises

1. **Write your first test** for `latestPosts(3)`: it returns 3 posts and the first is the newest. It would have caught the `slice` bug. (Try Vitest, then add it to `ci.yml`.)
2. **Heading levels.** On the home page, post titles are `<h2>` directly under another `<h2>`. They should be `<h3>` there but `<h2>` on `/linkedin`. Hint: a prop on `LinkedInEmbed`.
3. **Active nav link** with `usePathname`: your first Client Component.

## Before you commit

1. Read your own `git diff` line by line, as if someone else wrote it.
2. Compare the page with the expected result in the guide.
3. Scroll the whole page, at desktop and phone width, and click every link.
4. Run lint, typecheck and build.
