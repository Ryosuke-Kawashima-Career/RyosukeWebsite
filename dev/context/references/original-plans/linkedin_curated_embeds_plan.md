# Implementation Plan: Personal Website with Curated LinkedIn Embeds (Option A)

Source spec: `dev/specs/web_functions.md`

## 1. Goals and scope

**Most critical feature:** show my LinkedIn posts on the site.

**Approach (Option A, curated embeds):** LinkedIn offers no open API for reading my own posts. So I curate them by hand. For each post I want to show, I use LinkedIn's "Embed this post" feature and paste the result into a protected admin page. The site stores the embed URL and renders LinkedIn's official iframe.

**Other features:** recommendations (books, YouTube videos, websites) and a blog.

**Non-goals for v1:** automatic syncing from LinkedIn, comments, multi-user support, analytics dashboards.

**Learning objectives:** hands-on web development with Rust and TypeScript, plus Git, Docker and a CI/CD pipeline.

## 2. Tech stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS | SSR/SSG for SEO, large ecosystem, easy to match Dia's minimal look |
| Backend | Rust + Axum, Tokio, SQLx, Serde, tower-http | Idiomatic modern Rust web stack |
| Database | PostgreSQL (SQLite acceptable for local dev) | Relational model fits the content |
| Auth | Single admin user, password hash (argon2) + signed session cookie (HttpOnly, Secure, SameSite=Lax) | Simple, secure enough for one user |
| Cloud | AWS. Phase 1: Lightsail or EC2 with Docker Compose and Caddy. Phase 2 (optional): ECS Fargate + RDS | Cheap first, realistic later |
| CI/CD | GitHub Actions, images in GHCR (or ECR) | Matches the learning goal |
| IaC (optional) | Terraform | Phase 2 |

## 3. Architecture

```
Browser ─▶ Caddy (HTTPS, reverse proxy)
            ├─▶ Next.js container  (SSR pages, calls API server-side)
            └─▶ /api/* ─▶ Rust Axum container ─▶ PostgreSQL
Browser ─▶ LinkedIn iframe (www.linkedin.com/embed/...)   // loaded client-side
```

Repo layout (monorepo):

```
RyosukeWebsite/
├─ frontend/            # Next.js app
├─ backend/             # Rust Axum API (+ migrations/)
├─ docker-compose.yml          # local dev
├─ docker-compose.prod.yml
├─ .github/workflows/   # ci.yml, deploy.yml
└─ dev/{specs,plans}/
```

## 4. LinkedIn curated-embed design (core feature)

### 4.1 Authoring workflow (manual, about 30 seconds per post)

1. On LinkedIn, open my post and choose **⋯ → Embed this post**. This only works for **public** posts.
2. Copy the generated `<iframe ...>` snippet. The `src` looks like `https://www.linkedin.com/embed/feed/update/urn:li:share:<id>` (it may also use `ugcPost` or `activity`).
3. Open `/admin/linkedin` on my site and paste the snippet, or just the URL. Optionally add a note and a "featured" flag.
4. Save. The post appears on the feed immediately.

Embed behaviour can change, so verify the exact snippet format on LinkedIn before building the parser (task P1-1).

### 4.2 Data model

```sql
CREATE TABLE linkedin_posts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  embed_url     TEXT NOT NULL UNIQUE,   -- validated, normalized
  post_url      TEXT,                   -- optional public link to the post
  urn           TEXT NOT NULL UNIQUE,   -- e.g. urn:li:share:123, used for dedupe
  note          TEXT,                   -- my optional commentary
  height        INT NOT NULL DEFAULT 600,
  featured      BOOLEAN NOT NULL DEFAULT FALSE,
  published_at  DATE,                   -- original post date, entered by me (used for ordering)
  position      INT,                    -- optional manual ordering
  hidden        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

The date is entered manually because the embed gives no metadata.

### 4.3 Security: strict input validation (important)

An admin form that stores an iframe source is an injection risk, so never store or render raw HTML.

- Accept either a pasted snippet or a bare URL. The server extracts only the `src` value, ignoring everything else.
- Parse it with a URL parser and require `scheme == https`, `host == www.linkedin.com`, and a path matching `^/embed/feed/update/urn:li:(share|ugcPost|activity):\d+$`.
- Extract the URN from the path, normalize the URL, and store only the normalized value.
- The frontend builds the `<iframe>` itself from the stored URL, with fixed attributes: `title`, `loading="lazy"`, `allowfullscreen`, `sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"`, `referrerpolicy="strict-origin-when-cross-origin"`. Verify in testing that the sandbox does not break the embed, and loosen only if needed.
- Content-Security-Policy: `frame-src https://www.linkedin.com`.
- Unit tests cover: valid URLs of each type, a snippet with extra attributes, wrong host, `http`, extra path segments, `javascript:` URLs, and look-alike hosts such as `www.linkedin.com.evil.com`.

### 4.4 API

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/linkedin-posts?limit&cursor` | public | List non-hidden posts, newest first (by `published_at`, then `created_at`) |
| POST | `/api/admin/linkedin-posts` | admin | Create from snippet or URL; returns 422 with a clear message on validation failure and 409 on a duplicate URN |
| PATCH | `/api/admin/linkedin-posts/:id` | admin | Edit note, height, featured, hidden, date, position |
| DELETE | `/api/admin/linkedin-posts/:id` | admin | Remove |

### 4.5 Frontend rendering

- `LinkedInFeed` page at `/linkedin`, plus a "Latest posts" strip (3 featured posts) on the home page. Fetch on the server, render the iframes on the client.
- `LinkedInEmbed` component:
  - Responsive container, max width about 504px, centered. Cards in a responsive grid or a single column on mobile.
  - Lazy-load iframes with `IntersectionObserver` (plus `loading="lazy"`).
  - Placeholder skeleton while loading.
  - **Fallback:** a visible "View on LinkedIn" link under every embed. If the iframe fails to load (post deleted or made private), the link is still there.
  - Optional `note` shown above the embed.
- A "Follow me on LinkedIn" call to action in the page header.
- Admin UI at `/admin/linkedin`: a paste box with live validation and preview, a list with drag-to-reorder or position field, and hide, feature and delete actions.

### 4.6 Failure modes and mitigations

| Risk | Mitigation |
|---|---|
| LinkedIn changes the embed URL format | Validation is isolated in one function with tests; a failing format gets a clear admin error. |
| Post becomes private or deleted | The "View on LinkedIn" fallback remains; the admin list has a "check" button that loads the preview. |
| Embeds blocked by ad blockers or tracking prevention | Show the fallback link and a short explanation. |
| Slow page with many iframes | Lazy loading, pagination ("Load more"), and a limit of about 6 initial embeds. |
| Privacy and cookies from the LinkedIn iframe | Mention it in the privacy note. Consider click-to-load later. |

## 5. Phases and tasks

### Phase 0: Foundation (about 1 week)

- P0-1: Create the Git repo (`main` + feature branches, PR workflow), `.gitignore`, README.
- P0-2: Scaffold `frontend/` (Next.js + TS + Tailwind, ESLint, Prettier) and `backend/` (Axum "health" endpoint, `cargo fmt`, `clippy`).
- P0-3: `docker-compose.yml` with `frontend`, `backend` and `postgres`, and a `.env.example`.
- P0-4: GitHub Actions `ci.yml`: frontend lint, typecheck and build; backend fmt, clippy and test; Docker build.
- **Done when:** `docker compose up` shows both apps talking to each other, and CI is green on a pull request.

### Phase 1: LinkedIn feature (vertical slice, about 1–2 weeks)

- P1-1: Check the real LinkedIn embed snippet for one of my posts, and record the exact format in this plan.
- P1-2: SQLx migration for `linkedin_posts`.
- P1-3: Embed parser and validator module, with the unit tests from 4.3 written first.
- P1-4: Public list endpoint and admin CRUD endpoints, with integration tests against a test database.
- P1-5: Admin auth (argon2, session cookie, login rate limiting, CSRF protection for admin mutations).
- P1-6: Frontend `LinkedInEmbed` component and `/linkedin` page.
- P1-7: Admin page `/admin/linkedin`: paste, validate, preview, edit, reorder, hide, delete.
- P1-8: Add 5–10 of my real posts.
- **Done when:** I can paste an embed snippet and see the post on the public page, and invalid input is rejected with a clear message.

### Phase 2: Site shell and design (about 1 week)

- P2-1: Design tokens and layout in the style of Dia's site (minimal, soft gradients, generous whitespace, rounded cards). Gather reference screenshots first.
- P2-2: Home page, navigation and footer, dark/light mode (optional), responsive checks.
- P2-3: Basic SEO metadata, Open Graph tags and favicon.

### Phase 3: Recommendations (about 1 week)

- P3-1: Model `recommendations` (type: book | video | site, title, url, creator, note, cover or thumbnail URL, tags, rating).
- P3-2: Endpoints, admin form and public page with a type filter.
- P3-3: YouTube items use the privacy-friendly `youtube-nocookie.com` embed or a thumbnail linking out.

### Phase 4: Blog (about 1–2 weeks)

- P4-1: Model `blog_posts` (slug, title, summary, markdown body, status draft | published, dates, tags).
- P4-2: Admin editor with Markdown preview; render with a safe Markdown pipeline (sanitized HTML).
- P4-3: Public list and detail pages (static generation with revalidation), RSS feed, sitemap.

### Phase 5: Containers and deployment (about 1 week)

- P5-1: Multi-stage Dockerfiles: Rust with cargo-chef (small runtime image), Next.js with `output: "standalone"`; run as non-root.
- P5-2: `docker-compose.prod.yml` with Caddy (automatic HTTPS) and a persistent Postgres volume.
- P5-3: Provision AWS (Lightsail or EC2), domain and DNS, firewall with only 80 and 443 open, SSH keys only.
- P5-4: `deploy.yml`: on merge to `main`, build and push images, then SSH to the server and run `docker compose pull && up -d`. Store secrets in GitHub Actions secrets.
- P5-5: Nightly `pg_dump` backup to S3, and a documented restore test.
- **Done when:** a merge to `main` deploys to the live site with no manual steps.

### Phase 6: Hardening and polish (ongoing)

- Security headers (CSP, HSTS, X-Content-Type-Options), rate limiting, dependency audits (`cargo audit`, `npm audit`, Dependabot).
- Logging and uptime monitoring.
- Accessibility check and performance check (Lighthouse).

### Phase 7: Stretch goals (optional)

- Move to ECS Fargate + RDS + CloudFront, defined in Terraform.
- Preview environments per pull request.
- Apply for LinkedIn API access, and add an automated `PostSource` alongside the manual one.
- Click-to-load embeds for privacy.

## 6. Testing strategy

- **Backend:** unit tests (validator), integration tests with a real Postgres in CI, API contract checks.
- **Frontend:** component tests for `LinkedInEmbed` and the admin form; Playwright end-to-end test for "log in, paste a snippet, see the post on the public page".
- **Manual:** check embeds on desktop and mobile, in light and dark mode, and with an ad blocker on.

## 7. Open questions

1. Is a hosted blog admin UI wanted, or are Markdown files in Git preferred for blog posts? (This plan assumes an admin UI with the database.)
2. Cheap single-server first (this plan's default), or go straight to ECS?
3. Domain name, and whether to use Route 53.
4. Is click-to-load for embeds needed for cookie and privacy compliance (for example, for EU visitors)?

## 8. Suggested order of work

P0 → P1 (the critical feature, shipped end to end locally) → P5 (deploy early, so the LinkedIn page goes live) → P2 → P3 → P4 → P6. Deploying right after P1 gives an early, visible result and exercises the CI/CD learning goal sooner.
