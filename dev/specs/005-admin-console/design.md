# design

## Interfaces and data flow

| Method | Path | Result |
|---|---|---|
| POST | `/api/auth/login` | 204 and cookie, 401 or 429 |
| POST | `/api/auth/logout` | clears the cookie |
| GET | `/api/auth/me` | 200 or 401 |

- **Session:** start with an encrypted cookie (`axum-extra` `PrivateCookieJar`). It is stateless, so logout cannot revoke a stolen cookie. `tower-sessions` stored in PostgreSQL can.
- **Hash:** a `hash-password` command prints the argon2id string. In a Compose `.env`, escape each `$` as `$$` or use single quotes.
- **Environment:** `ADMIN_PASSWORD_HASH`, `SESSION_KEY` (64 random bytes), `PUBLIC_ORIGIN`.
- **Rate limit:** `tower_governor` on login only. Behind Caddy, read the client IP from `X-Forwarded-For`.
- **Pages:** `/admin/login` and `/admin/linkedin`. The redirect to login is only a convenience; the server enforces access.
- **Validation:** wait about 400 ms after typing, then call the validate route from 004. The preview reuses `LinkedInEmbed`.

Details are in [phase1_guide.md](../004-linkedin-api/context/phase1_guide.md), P1-5 and P1-7.

## Failure modes
A changed `SESSION_KEY` logs Ryosuke out. A lost password is replaced by setting a new hash.

## Alternatives and rollout
The cookie relies on the browser seeing one origin. If the frontend stays on Vercel and the API runs on AWS, settle the domain layout in 006 before coding.
