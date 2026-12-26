# Step 1 Guide: LinkedIn Page (Content in Git)

Companion to `mvp_plan.md` Step 1. The skeleton already **builds and renders**; your job is to fill 13 TODOs.

## Overview: how a request becomes a page

```
src/content/linkedin.ts   data (12 posts, filled in for you)
        │ imported by
src/lib/linkedin.ts       pure functions: URN → URL, URN → date, sort      TODO 1–4
        │ used by
src/components/LinkedInEmbed.tsx   one card = title + date + iframe + link  TODO 5–9
        │ rendered in a list by
src/app/linkedin/page.tsx          the /linkedin route, grid of cards       TODO 10–12
        │ served with header from
next.config.ts                     Content-Security-Policy                  TODO 13
```

At `npm run build`, Next.js runs this code once and saves `/linkedin` as static HTML. The browser then loads each iframe directly from `www.linkedin.com`.

## Run it

```powershell
npm run dev
```
(from `frontend/`) → open http://localhost:3000/linkedin. Save a file → the page reloads by itself (Hot Module Replacement).

Right now the page shows 12 unstyled boxes with broken iframes (the src is just the URN). Each TODO fixes one visible thing.

## TODO list (do them in order)

### A. Logic — `src/lib/linkedin.ts`
- [ ] **1** `embedUrl(urn)` — iframes start loading posts.
- [ ] **2** `postUrl(urn)` — needed for the fallback link.
- [ ] **3** `publishedAt(urn)` — decode the date from the ID (see *Snowflake IDs* below). Check: IIT Delhi → 2026-10-16, HPAIR → 2025-08-24.
- [ ] **4** `postsNewestFirst()` — first card should be *Muslim Wedding* (2026-11-22), last *HPAIR*.

### B. Component — `src/components/LinkedInEmbed.tsx`
- [ ] **5** card container classes
- [ ] **6** title + `<time>` date
- [ ] **7** optional note
- [ ] **8** full iframe attributes
- [ ] **9** "View on LinkedIn ↗" link

### C. Page — `src/app/linkedin/page.tsx`
- [ ] **10** `<main>` layout
- [ ] **11** heading + intro
- [ ] **12** responsive grid

### D. Security — `next.config.ts`
- [ ] **13** CSP `frame-src` header (restart `npm run dev` after editing the config)

### E. Finish
- [ ] `npm run lint` shows **0 warnings** (the 3 current warnings are unused variables that your TODOs will use — a free checklist).
- [ ] `npx tsc --noEmit` and `npm run build` pass.
- [ ] Check at phone width: DevTools → device toolbar (Ctrl+Shift+M) → 1 column.
- [ ] Commit on a branch, e.g. `feat/mvp-linkedin-page` → PR → CI green → merge.

## Key concepts

**Content as code.** Data lives in a typed TS file. Git history = edit history, PR = review, TypeScript = schema validation (a missing `urn` fails the build). Later you can swap the file for the Rust API without changing the component, because the component only needs a `LinkedInPost`.

**Server Component vs Client Component.** In the App Router every component is a Server Component by default: it runs on the server, outputs HTML, sends no JS. Add `"use client"` only when you need `useState`, `useEffect`, or `onClick`. `LinkedInEmbed` needs none.

**Static rendering.** The page reads no cookies/headers/request data, so the build marks it `○ (Static)`. You saw this in the build output:
```
└ ○ /linkedin      ○ (Static) prerendered as static content
```

**Props and `key`.** Props are a component's input: `<LinkedInEmbed post={post} />`. When rendering a list, React uses `key` to track which item is which between renders; it must be unique and stable — the URN is ideal (an array index is not, because it changes when you re-sort).

**Snowflake IDs (algorithm for TODO 3).** Many large systems (Twitter, Discord, LinkedIn) generate IDs as 64-bit numbers whose high bits are a timestamp:
```
| 41 bits: milliseconds since 1970 | 22 bits: machine + sequence |
```
So `id >> 22` (shift right 22 bits = drop the low 22 bits) gives the time. Example:
```
7516897432014581760 >> 22 = 1792168004993 ms → 2026-10-16T16:26:44Z
```
JS `number` is exact only up to 2^53 ≈ 9.0×10^15; these IDs are ≈ 7.5×10^18, so use `BigInt` (`123n`, `BigInt("123")`) for the shift, then convert the much smaller result with `Number()`.

**iframe attributes (TODO 8).**
| Attribute | Why |
|---|---|
| `title` | Screen readers announce it; required for accessibility |
| `loading="lazy"` | Browser loads the iframe only when it is near the screen → 12 embeds don't all load at once |
| `sandbox` | Starts from "allow nothing", then grants only what LinkedIn needs (scripts, its own cookies, opening links) |
| `referrerPolicy` | Sends only your origin to LinkedIn, not the full URL |
| `allowFullScreen` | Lets videos in posts go fullscreen |

**`target="_blank" rel="noopener noreferrer"`.** Opens in a new tab; `noopener` stops the new tab from controlling yours via `window.opener`.

**CSP (TODO 13).** An HTTP response header that whitelists where the page may load content from. `frame-src https://www.linkedin.com` means: even if someone injected an iframe, the browser refuses any iframe not from LinkedIn. Defense in depth: storing only URNs is layer 1, CSP is layer 2.

**Tailwind utility classes.** Each class is one CSS rule: `mx-auto` = center horizontally, `max-w-[504px]` = max width, `gap-6` = 1.5rem spacing, `md:grid-cols-2` = 2 columns from 768px up ("mobile first": unprefixed classes apply to all sizes, `md:` overrides at wider screens).

## If you get stuck
- Iframe shows "refused to connect": check the `src` starts with `https://www.linkedin.com/embed/`.
- Embed is blank with `sandbox`: remove one sandbox flag at a time to find which is needed; note it.
- Dates show 1970-01-01: TODO 3 still returns `new Date(0)`.
