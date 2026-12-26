# design

## Interfaces and data flow

```text
app/layout.tsx          metadata, fonts
 ├─ SiteHeader.tsx      navItems: add a page = add a line
 ├─ {children}          app/page.tsx: hero, about, latest posts
 └─ SiteFooter.tsx      year and links
content/profile.ts      name, tagline, bio, links
```

- Paths are relative to `frontend/src/`. All components are Server Components, so they ship no JavaScript of their own.
- The header, footer and pages share one container: `mx-auto max-w-5xl px-4`.
- The copyright year uses `"use cache"`, so it updates on rebuild or revalidation.
- The hero gradient is `.hero-glow` in `globals.css`.

## Failure modes
`new Date()` in a static page without `"use cache"` fails the build. This is a Next.js 16 rule.

## Alternatives and rollout
Lessons and known bugs are in [phase2_review.md](context/phase2_review.md); the concepts are in [phase2_guide.md](context/phase2_guide.md).
