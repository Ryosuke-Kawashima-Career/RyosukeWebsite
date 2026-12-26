# design

## Interfaces and data flow

```text
frontend/src/content/linkedin.ts         posts: { urn, title, height?, note? }
  → frontend/src/lib/linkedin.ts         embedUrl, postUrl, publishedAt, postsNewestFirst, latestPosts
  → frontend/src/components/LinkedInEmbed.tsx
  → frontend/src/app/linkedin/page.tsx
frontend/next.config.ts                  frame-src header
```

- `publishedAt` shifts the numeric ID right by 22 bits to get milliseconds since 1970. It uses `BigInt` because the IDs exceed what `number` holds exactly.
- The default height is 628px, from LinkedIn's snippets.
- Snippets carry `?collapsed=1`; the site drops it.

## Failure modes

| Failure | Result |
|---|---|
| Post deleted, private or blocked | Empty iframe; the fallback link remains |
| LinkedIn changes its embed URL | All embeds break; fix `embedUrl` |
| LinkedIn changes its ID scheme | Wrong dates; add an explicit date field |

## Alternatives and rollout
See [ADR-001](../../decisions/ADR-001-content-in-git.md) and [ADR-003](../../decisions/ADR-003-curated-embeds.md). The real snippets are in [context](context/linkedin-frames.md) and the teaching notes in [step1_guide.md](context/step1_guide.md).
