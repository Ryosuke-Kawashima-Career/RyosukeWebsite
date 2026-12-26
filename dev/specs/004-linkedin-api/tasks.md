# tasks

The migration (P1-2) and parser (P1-3) are built. The [M4 guide](../006-backend-hosting/context/m4_guide.md) explains each step. Remaining work, in order:

- **T1** Settle the three gaps in `design.md`; mark the spec Accepted.
- **T2** Add a migration for `title`.
- **T3** Build shared state, `app(state)` and error responses (LA-07).
- **T4** Add a PostgreSQL service to the `backend` job in `ci.yml` and write the first integration test.
- **T5** Build the public list (LA-04). After T3.
- **T6** Build the validate and admin routes (LA-05, LA-06). After 005 T3, so they are never online without a login.
- **T7** Import the 12 posts and switch the pages to the API (LA-08). After 005 and 006.
- **T8** Add `PROXY_HOST_PORT=18000` to `.env.example`; Compose uses it but the file omits it.

## Linked issues for live status
None yet.
