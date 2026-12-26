# Architecture

## Today

```text
Browser ─▶ Next.js: / and /linkedin, static pages built from files in frontend/src/content/
Browser ─▶ www.linkedin.com/embed/...  (iframes, loaded by the visitor's browser)

Docker Compose, local only:
Caddy :18000 ─┬─ /api/* ─▶ Axum :8080 ─▶ PostgreSQL
              └─ else   ─▶ Next.js :3000
```

- The public pages do not call the backend.
- The backend serves only `GET /api/health`. It runs migrations at startup and needs `DATABASE_URL`. The embed parser exists but no route uses it yet.
- Caddy gives the browser a single origin, so future admin cookies need no CORS setup.
- `next.config.ts` sends `Content-Security-Policy: frame-src https://www.linkedin.com`.

| Path | Role |
|---|---|
| `frontend/src/content/` | What the site says: profile and posts |
| `frontend/src/lib/` | Pure functions |
| `frontend/src/components/` | How it looks |
| `frontend/src/app/` | Which URL shows what |
| `backend/src/linkedin/embed.rs` | Snippet parser and validator, with tests |
| `backend/migrations/` | SQLx migrations |

`backend/src/state.rs`, `linkedin/model.rs` and `linkedin/routes.rs` are empty placeholders.

## Direction

First host the frontend alone on Vercel (003). Later host the backend and database on AWS (006) once the API (004) and admin (005) exist. See [ADR-001](../../decisions/ADR-001-content-in-git.md) and [ADR-002](../../decisions/ADR-002-hosting.md).
