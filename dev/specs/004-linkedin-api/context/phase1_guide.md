# Phase 1 Step-by-Step Guide: LinkedIn Curated Embeds

Companion to `linkedin_curated_embeds_plan.md` (Phase 1, tasks P1-1 to P1-8).
Starting point: Phase 0 is done (Axum `/api/health`, Next.js 16 shell, Postgres in Compose, CI green).

Work rhythm for every step: **branch → small commits → `cargo fmt && cargo clippy && cargo test` / `npm run lint && npx tsc --noEmit` → PR → merge.**
Suggested branches: one per task, e.g. `feat/p1-2-migration`, `feat/p1-3-embed-parser`.

> Note: `dev/` is in `.gitignore`, so this guide and the plan are not version-controlled. If you want them in Git, remove `dev/` from `.gitignore`.

---

## Step 0: One preparatory change (recommended): put a reverse proxy in dev too

Production will be `Caddy → /api/* backend, everything else → frontend`. If you do the same locally, the browser sees **one origin**, so:

- admin session cookies just work (no CORS, no cross-port cookie trouble),
- the CSRF story stays simple (SameSite + Origin check),
- dev behaves like prod.

Add to `docker-compose.yml`:

```yaml
  caddy:
    image: caddy:2
    ports:
      - "127.0.0.1:${PROXY_HOST_PORT:-18000}:80"
    volumes:
      - ./Caddyfile.dev:/etc/caddy/Caddyfile:ro
    depends_on: [frontend, backend]
```

`Caddyfile.dev`:

```
:80 {
    handle /api/* {
        reverse_proxy backend:8080
    }
    handle {
        reverse_proxy frontend:3000
    }
}
```

Add `PROXY_HOST_PORT=18000` to `.env.example`, then use `http://localhost:18000` as "the site".
(Avoid Next.js `rewrites()` for this: with `output: "standalone"` the rewrite target is baked in at build time.)

---

## P1-1: Verify the real LinkedIn embed snippet (30 min, no code)

1. On LinkedIn, open one of your **public** posts → **⋯ → Embed this post** → copy the snippet.
2. Repeat for a post of a different kind if you have one (a repost, a post with an image or video, an article share), because the URN type can differ (`share`, `ugcPost`, `activity`).
3. Paste the raw snippets into section 4.1 of the plan, and write down:
   - the exact `src` pattern (host, path, any query string such as `?collapsed=1`),
   - the default `height` / `width` attributes,
   - whether the ID is always digits.
4. Open each `src` URL directly in the browser to confirm it renders.

**Done when:** the plan contains 2–3 real snippets, and the regex in 4.3 is confirmed or corrected (for example, if there is a query string you want to keep or strip).

---

## P1-2: SQLx migration for `linkedin_posts`

1. Install the CLI once: `cargo install sqlx-cli --no-default-features --features postgres,rustls`
2. Add dependencies in `backend/`:
   ```bash
   cargo add sqlx --features runtime-tokio,tls-rustls,postgres,uuid,chrono,migrate,macros
   cargo add uuid --features serde,v4
   cargo add chrono --features serde
   cargo add serde_json anyhow thiserror
   ```
3. Start only Postgres: `docker compose up -d postgres`, then in `backend/` set
   `DATABASE_URL=postgres://app:change-me@localhost:15432/website` (put it in `backend/.env`; it is gitignored).
4. Create the migration: `sqlx migrate add -r create_linkedin_posts` → edit the `up.sql` with the table from section 4.2 of the plan, plus:
   ```sql
   CREATE INDEX linkedin_posts_order_idx
     ON linkedin_posts (published_at DESC NULLS LAST, created_at DESC, id DESC)
     WHERE hidden = FALSE;
   ```

   and `down.sql` with `DROP TABLE linkedin_posts;`. (`gen_random_uuid()` is built into Postgres 13+, so no extension is needed.)
5. Run `sqlx migrate run`, then `sqlx migrate revert` and `run` again to prove the down migration works.
6. Run migrations automatically at startup in `main.rs`:
   ```rust
   let pool = sqlx::postgres::PgPoolOptions::new()
       .max_connections(5)
       .connect(&std::env::var("DATABASE_URL")?)
       .await?;
   sqlx::migrate!("./migrations").run(&pool).await?;
   ```

**Gotcha (CI and Docker):** the `sqlx::query!` macros check SQL against a live database **at compile time**. CI and `docker build` have no database. Two options:

- Use the runtime functions (`sqlx::query_as::<_, LinkedInPost>(...)`) at first. Easiest.
- Or use the macros and run `cargo sqlx prepare` to commit the `.sqlx/` folder, and set `SQLX_OFFLINE=true` in CI and the Dockerfile. This is better type safety and good to learn later.

**Done when:** `docker compose up --build` starts the backend, and `\d linkedin_posts` in `psql` shows the table.

---

## P1-3: Embed parser and validator (TDD, the most important step)

### 3a. Restructure the backend so tests can reach the code

Integration tests in `backend/tests/` can only import a library crate. Split it:

```
backend/src/
├─ main.rs            # only: read env, create pool, run migrations, serve
├─ lib.rs             # pub mod ...; pub fn app(state: AppState) -> Router
├─ state.rs           # #[derive(Clone)] pub struct AppState { pub db: PgPool, ... }
├─ error.rs           # AppError enum + impl IntoResponse
└─ linkedin/
   ├─ mod.rs
   ├─ embed.rs        # pure parsing and validation, no I/O  ← this step
   ├─ model.rs        # LinkedInPost struct (sqlx::FromRow, Serialize)
   └─ routes.rs       # handlers (P1-4)
```

### 3b. Write the tests first

`cargo add url regex` (and `cargo add once_cell` if you prefer it over `std::sync::LazyLock`).

Public API to aim for, in `linkedin/embed.rs`:

```rust
#[derive(Debug, PartialEq)]
pub struct ParsedEmbed {
    pub embed_url: String,  // normalized: https://www.linkedin.com/embed/feed/update/urn:li:share:123
    pub urn: String,        // urn:li:share:123
}

#[derive(Debug, PartialEq, thiserror::Error)]
pub enum EmbedError {
    #[error("no src attribute or URL found")]
    NoUrl,
    #[error("not a valid URL")]
    InvalidUrl,
    #[error("URL must use https")]
    NotHttps,
    #[error("URL must be on www.linkedin.com")]
    WrongHost,
    #[error("URL is not a LinkedIn post embed")]
    WrongPath,
}

pub fn parse_embed(input: &str) -> Result<ParsedEmbed, EmbedError> { todo!() }
```

Tests to write before implementing (from section 4.3 of the plan):

| Case                                          | Input                                                                                                                   | Expected                                                                |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| bare URL, share                               | `https://www.linkedin.com/embed/feed/update/urn:li:share:7123`                                                        | Ok, urn `urn:li:share:7123`                                           |
| ugcPost / activity                            | same with `ugcPost`, `activity`                                                                                     | Ok                                                                      |
| full snippet                                  | `<iframe src="…share:7123" height="600" width="504" frameborder="0" allowfullscreen title="Embedded post"></iframe>` | Ok, same normalized URL                                                 |
| snippet with single quotes / extra whitespace | `<iframe  src='…' >`                                                                                                 | Ok                                                                      |
| surrounding whitespace / newline              | `"  https://…  \n"`                                                                                                  | Ok                                                                      |
| query string or fragment                      | `…:7123?collapsed=1`                                                                                                 | Ok, normalized **without** query (or keep it, as decided in P1-1) |
| http                                          | `http://www.linkedin.com/embed/…`                                                                                    | `NotHttps`                                                            |
| wrong host                                    | `https://linkedin.com/embed/…`, `https://evil.com/embed/…`                                                        | `WrongHost`                                                           |
| look-alike host                               | `https://www.linkedin.com.evil.com/embed/…`                                                                          | `WrongHost`                                                           |
| userinfo trick                                | `https://www.linkedin.com@evil.com/embed/…`                                                                          | `WrongHost`                                                           |
| javascript                                    | `javascript:alert(1)`                                                                                                 | `NotHttps` or `InvalidUrl`                                          |
| extra path segment                            | `…:7123/extra`                                                                                                       | `WrongPath`                                                           |
| non-digit ID                                  | `…urn:li:share:abc`                                                                                                  | `WrongPath`                                                           |
| unknown URN type                              | `…urn:li:comment:7123`                                                                                               | `WrongPath`                                                           |
| empty / garbage                               | `""`, `"hello"`                                                                                                     | `NoUrl` / `InvalidUrl`                                              |

Run `cargo test` and watch them all fail. That is expected.

### 3c. Implement

Hints, not a full solution:

1. Trim the input. If it starts with `<`, find the `src` attribute with a small regex such as `(?i)\bsrc\s*=\s*["']([^"']+)["']`. Never try to "clean" the HTML; take only that value. Otherwise treat the whole input as the URL.
2. `url::Url::parse(...)` → check `scheme() == "https"`, `host_str() == Some("www.linkedin.com")`, `username().is_empty()`, `port().is_none()`.
3. Match `url.path()` against `^/embed/feed/update/(urn:li:(?:share|ugcPost|activity):\d+)$` (anchored at both ends!).
4. Rebuild the URL yourself from the captured URN: `format!("https://www.linkedin.com/embed/feed/update/{urn}")`. Never store the user's string.

**Done when:** all tests pass and `cargo clippy --all-targets -- -D warnings` is clean.

---

## P1-4: Public list and admin CRUD endpoints

### Error type (`error.rs`)

```rust
pub enum AppError {
    Validation(String),   // → 422 {"error": "..."}
    Conflict(String),     // → 409
    NotFound,             // → 404
    Unauthorized,         // → 401 (used in P1-5)
    Internal(anyhow::Error), // → 500, log the details, return a generic message
}
```

Implement `IntoResponse`, `From<EmbedError>` (→ `Validation`) and `From<sqlx::Error>`. In the latter, detect a unique violation:
`if let sqlx::Error::Database(e) = &err && e.code().as_deref() == Some("23505")` → `Conflict("This post is already on the site")`.

### Routes

```rust
Router::new()
    .route("/api/health", get(health))
    .route("/api/linkedin-posts", get(list_public))
    .nest("/api/admin", admin_router())   // auth middleware added in P1-5
    .with_state(state)
```

| Handler                                       | Notes                                                                                                                                                                                                                                                      |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/linkedin-posts?limit=6&cursor=…` | `WHERE hidden = FALSE ORDER BY published_at DESC NULLS LAST, created_at DESC, id DESC`. Clamp `limit` to 1..=24. Start with `offset` if a cursor feels heavy; switch to a keyset cursor later. Response: `{ "items": [...], "next_cursor": ... }`. |
| `POST /api/admin/linkedin-posts`            | Body `{ "input": "<snippet or URL>", "note"?, "featured"?, "published_at"?, "height"? }` → `parse_embed` → `INSERT ... RETURNING *` → 201.                                                                                                        |
| `POST /api/admin/linkedin-posts/validate`   | **Extra endpoint, recommended.** Runs `parse_embed` only and returns `{ embed_url, urn }` or 422. The admin UI uses it for live validation, so the rules live only in Rust.                                                                      |
| `PATCH /api/admin/linkedin-posts/:id`       | Body with all fields `Option<…>`. Use `COALESCE($n, column)` per field, and `updated_at = now()`. 404 if no row. Validate `height` (for example 200..=2000).                                                                                      |
| `DELETE /api/admin/linkedin-posts/:id`      | 204, or 404.                                                                                                                                                                                                                                               |
| `GET /api/admin/linkedin-posts`             | Admin list including hidden posts.                                                                                                                                                                                                                         |

Axum 0.8 path syntax is `/{id}`, not `/:id`.

### Integration tests (`backend/tests/linkedin_api.rs`)

Use `#[sqlx::test]`. It creates a **fresh database per test**, runs your migrations, and passes you a `PgPool`:

```rust
#[sqlx::test]
async fn create_then_list(pool: PgPool) {
    let app = backend::app(AppState::for_tests(pool));
    // POST a valid snippet → 201
    // POST the same again → 409
    // POST "https://evil.com/..." → 422
    // GET /api/linkedin-posts → contains 1 item
    // PATCH hidden=true → GET returns 0 items
}
```

In CI, add a Postgres service to the `backend` job in `.github/workflows/ci.yml`:

```yaml
    services:
      postgres:
        image: postgres:17
        env: { POSTGRES_USER: app, POSTGRES_PASSWORD: app, POSTGRES_DB: website }
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready -U app" --health-interval 5s --health-retries 10
    env:
      DATABASE_URL: postgres://app:app@localhost:5432/website
```

Try it by hand too: `curl -X POST localhost:18080/api/admin/linkedin-posts -H 'content-type: application/json' -d '{"input":"..."}'`.

**Done when:** integration tests pass locally and in CI.

---

## P1-5: Admin authentication

Single admin user, no user table needed.

1. **Password hash:** `cargo add argon2 rand`. Add a tiny CLI mode, `cargo run -- hash-password`, that reads a password from stdin and prints an argon2id PHC string. Put it in `.env` as `ADMIN_PASSWORD_HASH=...`. Never commit the real one; add a placeholder to `.env.example`.
   (In `.env` files a `$` can be read as variable interpolation by Compose. Escape each `$` as `$$`, or put the value in single quotes.)
2. **Session:** two good options:
   - `axum-extra` with the `cookie-private` feature (`PrivateCookieJar`): the cookie is encrypted and signed with `SESSION_KEY` (64 random bytes, from env). Store `{ "admin": true, "exp": <unix time> }`. Stateless and simple. **Recommended to start.**
   - `tower-sessions` + `tower-sessions-sqlx-store`: server-side sessions in Postgres, supports real logout and revocation.
     Cookie flags: `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production (make it configurable, since local dev is plain http), Max-Age about 7 days.
3. **Endpoints:** `POST /api/auth/login` `{password}` → verify with `argon2::PasswordVerifier` → set cookie → 204, or 401 with a generic message. `POST /api/auth/logout` clears the cookie. `GET /api/auth/me` → 200/401 (the frontend uses it).
4. **Middleware:** `admin_router().route_layer(axum::middleware::from_fn_with_state(state, require_admin))`, which returns `AppError::Unauthorized` when the cookie is missing, invalid or expired.
5. **Login rate limiting:** `tower_governor` on the login route only (for example 5 requests per minute per IP). Behind Caddy, use the `X-Forwarded-For` key extractor.
6. **CSRF for admin mutations:** `SameSite=Lax` already blocks cross-site POSTs carrying the cookie. Add a second layer: for every non-GET request under `/api/admin` and `/api/auth`, require that the `Origin` header equals your site origin (`PUBLIC_ORIGIN` env, e.g. `http://localhost:18000`), **and** require `Content-Type: application/json`. Reject with 403 otherwise.
7. **Tests:** no cookie → 401; wrong password → 401; login → cookie → POST works; bad `Origin` → 403; expired cookie → 401.

**Done when:** every `/api/admin/*` route returns 401 without logging in, and your P1-4 tests are updated to log in first.

---

## P1-6: Frontend `LinkedInEmbed` component and `/linkedin` page

**Read first:** this is Next.js 16 with `cacheComponents: true`. Data fetching and caching rules differ from older tutorials. Read the guides in `frontend/node_modules/next/dist/docs/` about data fetching, `"use cache"` and `Suspense` before writing the page.

Files:

```
frontend/src/
├─ lib/api.ts                      # typed fetch helpers, types LinkedInPost / Page<T>
├─ components/linkedin/
│  ├─ LinkedInEmbed.tsx            # "use client"
│  └─ LinkedInFeed.tsx             # grid + "Load more"
└─ app/linkedin/page.tsx           # server component
```

1. **`lib/api.ts`**: server-side calls use `process.env.API_BASE_URL` (`http://backend:8080` in Compose). Browser-side calls use relative `/api/...` (which goes through Caddy). Define a `LinkedInPost` TypeScript type that mirrors the Rust struct.
2. **`app/linkedin/page.tsx`** (server component): fetch the first 6 posts and render `<LinkedInFeed initial={...} />`. Wrap the dynamic part in `<Suspense>` with a skeleton fallback, as the docs require. Add `export const metadata = { title: "LinkedIn posts" }`.
3. **`LinkedInEmbed.tsx`** (`"use client"`):
   - Props: `embedUrl`, `height`, `note?`, `postUrl?`.
   - Container `mx-auto w-full max-w-[504px]`, rounded card.
   - `IntersectionObserver` (`rootMargin: "200px"`): render the `<iframe>` only once the card is near the viewport. Show a pulse skeleton of the same height until the iframe's `onLoad` fires.
   - The iframe **is built by you** from the stored URL, never from stored HTML:
     ```tsx
     <iframe
       src={embedUrl}
       height={height}
       className="w-full"
       title="Embedded LinkedIn post"
       loading="lazy"
       allowFullScreen
       sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
       referrerPolicy="strict-origin-when-cross-origin"
     />
     ```
   - Always render the fallback link under it: "View on LinkedIn ↗" (`postUrl` if set, otherwise derive `https://www.linkedin.com/feed/update/{urn}`), with `target="_blank" rel="noopener noreferrer"`.
4. **`LinkedInFeed.tsx`**: responsive grid (`grid gap-6 md:grid-cols-2`), and a "Load more" button that fetches `/api/linkedin-posts?cursor=...` from the browser.
5. **CSP:** add a `frame-src https://www.linkedin.com` policy. Either use `headers()` in `next.config.ts`, or (better, since it matches prod) set the header in `Caddyfile.dev`. Do the full CSP in Phase 6; for now at least `frame-src`.
6. **Manual checks:** desktop and mobile width, with an ad blocker on (the fallback link must stay visible), and with the `sandbox` attribute. If the embed breaks, loosen the sandbox **one flag at a time** and note which one was needed.

**Done when:** posts inserted with `curl` show up on `http://localhost:18000/linkedin`.

---

## P1-7: Admin page `/admin/linkedin`

```
app/admin/login/page.tsx           # password form → POST /api/auth/login
app/admin/linkedin/page.tsx        # checks /api/auth/me, otherwise redirects to /admin/login
components/admin/
├─ AddPostForm.tsx                 # paste box + live validation + preview
└─ PostList.tsx                    # edit / reorder / hide / feature / delete
```

1. **Login page:** a simple form. On 204, `router.push("/admin/linkedin")`. Show "Wrong password" on 401 and "Too many attempts" on 429.
2. **Auth gate:** in the admin page, call `/api/auth/me` and redirect if it returns 401. (The server enforces auth anyway; this is only UX.) Add `robots: { index: false }` to the admin metadata.
3. **AddPostForm:**
   - `<textarea>` for the snippet or URL. Debounce about 400 ms, then `POST /api/admin/linkedin-posts/validate`.
   - Valid → show a green "✓ urn:li:share:…" and a **live preview** using your own `LinkedInEmbed` with the returned `embed_url`.
   - Invalid → show the server's 422 message in red.
   - Fields: note, published date (`<input type="date">`), featured checkbox, height.
   - Save → `POST /api/admin/linkedin-posts`. Handle 409 ("already added") and refresh the list.
4. **PostList:** a row per post with: a small preview toggle, the note (inline editable), date, height, a featured toggle, a hidden toggle, a position number field (simpler than drag-and-drop; add drag later if you like), and delete (with `confirm()`). Each change → `PATCH`.
5. All `fetch` calls send `credentials: "same-origin"` and `Content-Type: application/json`, so they pass the CSRF check.

**Done when:** you can log in, paste a snippet, see the preview, save it, and see it on `/linkedin`, while invalid input shows a clear message.

---

## P1-8: Add 5–10 real posts

1. Pick posts that best show your work. Check each one is public.
2. Add them through the admin page, with the original post date and a short note where it helps.
3. Feature 3 of them (these will appear on the home page in Phase 2).
4. Note anything awkward in the workflow, and fix the small things now.

---

## Phase 1 exit checklist

- [ ] Plan section 4.1 contains real snippets (P1-1)
- [ ] Migration runs at startup; down migration tested (P1-2)
- [ ] Validator unit tests cover every case in the table (P1-3)
- [ ] Integration tests run against Postgres locally **and in CI** (P1-4)
- [ ] All admin routes return 401 without login; login is rate limited; bad `Origin` gets 403 (P1-5)
- [ ] `/linkedin` lazy-loads embeds, always shows the fallback link, CSP `frame-src` set (P1-6)
- [ ] Admin: paste → live validate → preview → save → visible publicly (P1-7)
- [ ] 5–10 real posts live locally (P1-8)
- [ ] `docker compose up --build` from a clean clone works, and the README is updated (new env vars, `hash-password` command)

Next, per the plan's suggested order: **Phase 5 (deploy)**, so the LinkedIn page goes live early.
