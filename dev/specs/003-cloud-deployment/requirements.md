# requirements

Accepted · partly built

The host is Vercel; see [ADR-002](../../decisions/ADR-002-hosting.md).

## User outcome
Anyone can open the site on the internet. Ryosuke publishes a change by merging a PR.

## Requirement IDs and observable behavior
- **DP-01** `/` and `/linkedin` are served over HTTPS at a public URL.
- **DP-02** A merge to `main` updates the live site with no manual step.
- **DP-03** Each PR gets a preview URL.
- **DP-04** A PR cannot be merged to `main` until CI passes.
- **DP-05** The live site sends the same `frame-src` header as the local one.
- **DP-06** The first release needs no backend, database or secrets.
- **DP-07** Optional: the site uses a custom domain with HTTPS.

## Exclusions
Hosting the Rust backend and PostgreSQL (006).
