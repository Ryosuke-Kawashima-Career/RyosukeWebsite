# acceptance

LA-02 and LA-03 are covered by the 15 tests in `backend/src/linkedin/embed.rs`. LA-04 to LA-07 need `backend/tests/linkedin_api.rs`, running against PostgreSQL locally and in CI.

- **LA-01** Given an empty database, when the backend starts, then `linkedin_posts` exists. `sqlx migrate revert` then `run` succeeds.
- **LA-02** Given `http`, `linkedin.com`, `www.linkedin.com.evil.com`, `user@` hosts, a custom port, an extra path segment, a non-digit ID or `javascript:`, then each is rejected.
- **LA-03** Given a full snippet with `?collapsed=1`, then the stored URL has no query and no other attributes.
- **LA-04** Given one hidden and two visible posts, then only the visible two are returned, newest first. A `limit` outside 1–24 is clamped.
- **LA-05** Given a new post, then create returns 201, edit changes only the fields sent, and delete returns 204.
- **LA-06** Given a valid snippet, then validate returns `embed_url` and `urn`, and the table is unchanged.
- **LA-07** Given an `evil.com` URL, then 422; the same URN twice, then 409; an unknown ID, then 404.
- **LA-08** Given the moved data, then `/linkedin` shows the same 12 posts, titles, heights and order as before.
