# design

## Interfaces and data flow
Follow the pattern of 001: `content/recommendations.ts`, pure functions in `lib/`, a card component and `app/recommendations/page.tsx`, plus one line in `navItems`.

The filter needs either a small Client Component or one static route per type. Prefer routes if they stay simple, since they can be linked and need no JavaScript.

## Failure modes
An embedded player needs `https://www.youtube-nocookie.com` added to `frame-src`; otherwise the browser blocks it. Broken cover images need a plain fallback.

## Alternatives and rollout
Thumbnail links are simplest and need no header change. Start there. Use only cover images that may be reused.
