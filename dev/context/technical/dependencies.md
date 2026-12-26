# Dependencies

| Area | In use |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript 5, Tailwind CSS 4 |
| Backend | Rust edition 2024, Axum 0.8, Tokio, SQLx 0.8, Serde, tower-http |
| Database | PostgreSQL 17 |
| Local | Docker Compose, Caddy 2 |
| CI | GitHub Actions; Node 24, stable Rust, image builds |
| Spec checks | Python 3.11+, standard library only |

- Next.js 16 with `cacheComponents` differs from older tutorials. Read `frontend/AGENTS.md` and the bundled docs in `frontend/node_modules/next/dist/docs/` first.
- Axum 0.8 paths use `/{id}`, not `/:id`.
- LinkedIn is the only runtime third party. It offers no open API for reading one's own posts, and its embed format can change.
- Planned, not installed: `argon2`, `axum-extra`, `tower_governor` (005) and Vitest (001).
