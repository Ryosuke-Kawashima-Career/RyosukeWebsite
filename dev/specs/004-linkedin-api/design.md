# design

## Interfaces and data flow

| Method | Path | Access | Success |
|---|---|---|---|
| GET | `/api/linkedin-posts?limit=6&cursor=` | public | 200 `{ items, next_cursor }` |
| GET | `/api/admin/linkedin-posts` | admin | 200, includes hidden |
| POST | `/api/admin/linkedin-posts` | admin | 201 |
| POST | `/api/admin/linkedin-posts/validate` | admin | 200 `{ embed_url, urn }` |
| PATCH | `/api/admin/linkedin-posts/{id}` | admin | 200 |
| DELETE | `/api/admin/linkedin-posts/{id}` | admin | 204 |

- Create body: `{ input, note?, featured?, published_at?, height? }`, where `input` is the snippet or URL.
- PATCH edits note, height (200–2000), featured, hidden, date and position, and sets `updated_at`.
- Order: `published_at DESC NULLS LAST, created_at DESC, id DESC`, matching the index. An offset is fine to start; use a keyset cursor later.
- Move the router into `lib.rs` as `app(state)` so integration tests can call it. `#[sqlx::test]` gives each test a fresh database.
- `AppError` exists, but it still needs `IntoResponse` and conversions from `EmbedError` and `sqlx::Error` (code 23505 becomes 409).

Code examples are in [phase1_guide.md](context/phase1_guide.md).

## Failure modes
If the API is down, a page that fetches per request breaks. Decide on caching or a static fallback before LA-08.

## Alternatives and rollout
**Gaps to settle before coding**
1. The table has no `title`, but the site shows one for every post. Add a column in a new migration.
2. `position` exists, but the public order ignores it. Define how it affects the order, or leave it unused.
3. Decide whether an empty `published_at` is filled from the URN, as the site does now.
