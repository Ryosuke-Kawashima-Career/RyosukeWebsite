# design

## Interfaces and data flow
- Headers come from `next.config.ts`, and from Caddy for the API.
- Audits: Dependabot, `cargo audit` and `npm audit`.
- Rate limits reuse the approach from 005.

## Failure modes
A strict policy can block Next.js scripts or the embeds. Start in report-only mode. HSTS is hard to undo, so begin with a short duration.

## Alternatives and rollout
Click-to-load embeds would improve both speed and privacy. Decide using the measured results.
