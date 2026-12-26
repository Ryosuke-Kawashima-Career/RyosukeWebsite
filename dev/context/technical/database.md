# Database

PostgreSQL 17, accessed through SQLx. **No page or route reads it yet**; public posts come from `frontend/src/content/linkedin.ts`.

One table, `linkedin_posts`, created by `backend/migrations/20261115120000_create_linkedin_posts.up.sql`:

| Column | Notes |
|---|---|
| `id` | UUID primary key |
| `embed_url`, `urn` | Unique; normalized by `parse_embed` |
| `post_url`, `note` | Optional |
| `height` | Default 600, between 200 and 2000 |
| `featured`, `hidden` | Default false |
| `published_at` | Date, optional |
| `position` | Optional manual order |
| `created_at`, `updated_at` | Every UPDATE must set `updated_at` |

The partial index `linkedin_posts_feed_idx` serves non-hidden posts, newest first.

- Migrations run at backend startup. Never edit an applied migration; add a new one.
- `sqlx::query!` checks SQL against a live database at compile time. CI and the Docker build have none, so use runtime queries, or commit `.sqlx/` and set `SQLX_OFFLINE=true`.
