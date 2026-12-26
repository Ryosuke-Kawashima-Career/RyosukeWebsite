# Phase 2 Guide: Home Page and Site Shell

Companion to `mvp_plan.md` Step 2. The skeleton **builds and renders**. Fill 18 TODOs (+ 2 optional stretch goals).

## Architecture: layout vs page

```
app/layout.tsx  ── wraps EVERY route, stays mounted between navigations
 ├─ <SiteHeader/>        components/SiteHeader.tsx   name + nav (Home, LinkedIn)
 ├─ {children}  ◄── swapped per URL:
 │     "/"         → app/page.tsx           Hero · About · Latest 3 posts
 │     "/linkedin" → app/linkedin/page.tsx  all posts (Step 1)
 └─ <SiteFooter/>        components/SiteFooter.tsx   © year + links

Data (content as code)            Logic (pure functions)
content/profile.ts  ─────────┐    lib/linkedin.ts: latestPosts(n)
content/linkedin.ts ─────────┴──► used by pages and components
```

**Separation of concerns:** *content* (what you say) → *logic* (how data is shaped) → *components* (how it looks) → *routes* (which URL shows what). Change your bio → edit one data file; change the card style → edit one component; both pages update.

## TODO list

### A. Content — `src/content/profile.ts`

- [X] **1** tagline
- [X] **2** bio paragraphs
- [X] **3** LinkedIn URL (done)

### B. Logic — `src/lib/linkedin.ts`

- [X] **4** `latestPosts(count)` → expected: Muslim Wedding, First Hackathon Win…, Think Travel…

### C. Shell — `SiteHeader.tsx`, `SiteFooter.tsx`, `layout.tsx`

- [X] **5–7** header bar, name link, nav with `<Link>`
- [X] **8–9** footer style and links
- [X] **10** copyright year with `"use cache"` (Next.js 16 concept, see below)
- [X] **16** site metadata with a title template
- [X] **17** render header and footer in the layout

### D. Home page — `src/app/page.tsx`

- [X] **11** container
- [X] **12** hero: name, tagline, link pills
- [X] **13** about paragraphs
- [X] **14–15** latest posts header + 3-column grid

### E. Styles — `src/app/globals.css`

- [X] **18** fix the font (template bug: Arial overrides Geist)

### Stretch (optional)

- [ ] Active nav link with a small Client Component (`usePathname`) — see bottom of `SiteHeader.tsx`
- [ ] Dia-like gradient glow behind the hero — see bottom of `globals.css`

### Finish

- [ ] `npm run lint` → 0 warnings (the 3 current ones are your checklist again)
- [ ] `npx tsc --noEmit` and `npm run build` pass; `/` and `/linkedin` stay `○ (Static)`
- [ ] Phone width check (Ctrl+Shift+M in DevTools); light and dark mode (DevTools → Rendering → prefers-color-scheme)
- [ ] Browser tab shows "LinkedIn posts | Ryosuke Kawashima" on `/linkedin`
- [ ] Commit → PR → CI green → merge → **this is the content you deploy in Step 3 (Vercel)**

## Key concepts

**Layouts and nested routing.** `layout.tsx` receives the current page as `children`. When you click Home → LinkedIn, only `children` changes; the header/footer are not re-created. Any folder can have its own `layout.tsx` (e.g. a future `app/blog/layout.tsx` with a sidebar).

**`<Link>` vs `<a>`.** `<a href="/linkedin">` = full page reload (browser downloads everything again). `<Link href="/linkedin">` = Next.js fetches only the new page's data and swaps it in (client-side navigation), and **prefetches** links visible on screen, so clicks feel instant. Rule: `<Link>` for your own pages, `<a target="_blank">` for other sites.

**Server vs Client Components (revisited).** Everything so far runs on the server and ships no JS. The stretch goal is your first `"use client"`: the *current URL* exists only in the browser, so the component reading it (`usePathname`) must run there. Pattern: keep the big parent on the server, make only the small interactive leaf a Client Component.

**Static vs dynamic rendering, and `"use cache"` (TODO 10).** With `cacheComponents: true`, Next.js must decide per value: bake it into the HTML at build time (static, fast, free to serve) or compute per request (dynamic). `new Date()` is ambiguous — "the time of the build" or "the time of the visit"? — so you must say which:

- `"use cache"` at the top of a function → computed once, stored in the static page. Right for a year.
- `await io()` + `<Suspense>` → computed per request. Right for "time now" or user-specific data.
  Trade-off: the cached year updates at the next build/revalidation, and since every merge redeploys, that is fine.

**Metadata and SEO.** `export const metadata` becomes `<title>`, `<meta name="description">` and Open Graph tags in `<head>`. Search engines show title + description in results; LinkedIn/Slack/X use Open Graph for link preview cards. `title.template` lets child pages set only their part.

**Semantic HTML.** `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, one `<h1>` per page, then `<h2>`s. Same look as `<div>`s, but screen readers can jump between regions and search engines understand the outline.

**Responsive design, mobile first.** Unprefixed Tailwind classes apply to every width; `md:` (≥768px) and `lg:` (≥1024px) override upward. Design for the phone first, then widen. Home uses `lg:grid-cols-3` (three 504px-wide embeds need a wide screen); `/linkedin` uses `md:grid-cols-2`.

**DRY and reuse.** `LinkedInEmbed` is used by both pages, and `latestPosts` reuses `postsNewestFirst`. A style fix or bug fix is made once and applies everywhere.

## If you get stuck

- Footer floats mid-page on short pages: check `mt-auto` on `<footer>` and that the layout renders it inside `<body>` (flex column).
- Build error `Next.js encountered the unstable value new Date() while prerendering`: that's TODO 10 working as intended — add `"use cache"`.
- Title template not applied on `/`: the home page has no own title, so `title.default` is used. That's expected.
