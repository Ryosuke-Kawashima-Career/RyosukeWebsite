# MVP Plan: Ship the Personal Website (Fastest Path)

## Context

`dev/plans/linkedin_curated_embeds_plan.md` deploys only after a full Phase 1 (DB, Rust CRUD API, admin auth, admin UI): 2–3 weeks before anyone sees the site. The repo today has Docker Compose, CI, a migration and the Rust embed parser, but the home page is a placeholder and nothing is deployed.

Two cuts make the MVP fast:
1. **Content in Git instead of an admin UI.** You are the only author, so the LinkedIn post list is a file in the repo. Adding a post = edit file → PR → merge → auto-deploy. No DB, auth or admin page needed yet.
2. **Host the Next.js app on Vercel instead of a self-managed server.** With content in Git, the MVP needs no backend at all, so the server setup (VM, Docker install, firewall, Caddy, registry, SSH deploy) can wait.

### Quicker-deploy comparison

| Option | Time to live (deploy part) | Cost | Notes |
|---|---|---|---|
| **Vercel (recommended for MVP)** | ~15 min | Free (Hobby) | Made by the Next.js team, so Next.js 16 works with no config. Free HTTPS on `*.vercel.app`, auto-deploy on merge, **preview URL for every PR**. |
| AWS Amplify Hosting | ~30–60 min | Pay per use, small | Stays on AWS, git-connected. Support for the newest Next.js version can lag, so it is riskier with Next 16. |
| Lightsail VM + Compose + Caddy (previous plan) | ~5–8 h | ~$12/month | Runs the full stack incl. Rust + Postgres. Best for learning servers and Docker deploys, but slowest. |

Trade-off of Vercel: the Rust backend and the Docker deploy are not live in the MVP. They come in Phase B, and Vercel can stay as the frontend host (or move to AWS later).

---

## Essential concepts (read once)

| Concept | Meaning | Where it shows up |
|---|---|---|
| Client / server, HTTP | Browser sends a request, server returns HTML/JSON | Browser → Vercel |
| **HTTPS / TLS** | Encrypted HTTP; needs a certificate for the domain | Vercel issues it automatically |
| **Domain + DNS** | DNS maps a name to a server (A/CNAME records) | Optional in MVP; `*.vercel.app` works at once |
| SSR / static rendering | Next.js builds HTML on the server or at build time, so pages load fast and Google can index them | `/` and `/linkedin` |
| Build vs runtime | Code is compiled once (build), then served (runtime) | Vercel runs `npm run build` on each merge |
| iframe embed | Another site's page shown inside yours | LinkedIn posts load from `www.linkedin.com` |
| **Env vars / secrets** | Config and passwords live outside the code | Not needed in MVP; used in Phase B |
| **CI vs CD** | CI = test every change; CD = deploy every merged change | `ci.yml` (exists) + Vercel's Git integration |
| Preview environment | A temporary live copy of the site for a PR | Vercel posts the URL on each PR |
| Branch → PR → merge | Changes reach `main` only after checks pass; `main` = what is live | Every step below |

---

## Step-by-step

### Step 0 — Close the current branch (15 min)
Commit the `.gitignore` change, push `feat/p1-2-migration`, open a PR, merge when CI is green. Use one branch per step below.

### Step 1 — LinkedIn posts as content in Git (half a day)
1. **P1-1:** on LinkedIn, ⋯ → *Embed this post* for 3–6 public posts; copy each `src` URL and note the URN.
2. New `frontend/src/content/linkedin.ts`:
   ```ts
   export type LinkedInPost = { urn: string; publishedAt: string; note?: string; height?: number };
   export const linkedinPosts: LinkedInPost[] = [
     { urn: "urn:li:share:7123...", publishedAt: "2026-10-01", note: "..." },
   ];
   ```
   Store only the URN and build the URL in code (`https://www.linkedin.com/embed/feed/update/${urn}`). Never paste raw iframe HTML (plan §4.3).
3. `frontend/src/components/LinkedInEmbed.tsx`: an `<iframe>` with the fixed attributes from `phase1_guide.md` P1-6 (title, `loading="lazy"`, sandbox, referrerPolicy) plus the "View on LinkedIn ↗" fallback link.
4. `frontend/src/app/linkedin/page.tsx`: sort by `publishedAt` (newest first), render a `grid gap-6 md:grid-cols-2`, set `metadata.title`.
5. Add the CSP header `frame-src https://www.linkedin.com` via `headers()` in `frontend/next.config.ts` (Caddy is not in front on Vercel).

### Step 2 — Minimal home page (2–3 h)
`frontend/src/app/page.tsx`: name, a 2–3 sentence bio, LinkedIn and GitHub links, the 3 newest posts (reuse `LinkedInEmbed`), a link to `/linkedin`. Set the site title and description in `layout.tsx`. Plain Tailwind for now.

Check locally: `cd frontend && npm run dev` → `http://localhost:3000` and `/linkedin`. Run `npm run lint && npx tsc --noEmit && npm run build`.

### Step 3 — Deploy on Vercel (15 min)
1. Sign up at vercel.com with GitHub → *Add New Project* → import the repo.
2. **Root Directory: `frontend`** (monorepo). Framework preset: Next.js (auto-detected). No env vars needed.
3. Deploy → site live at `https://<project>.vercel.app`.
4. From now on: every PR gets a preview URL, every merge to `main` updates production. Your GitHub Actions CI keeps running as the quality gate.

### Step 4 — Prove the loop (10 min)
Branch → add one post to `linkedin.ts` → PR (CI green, check the preview URL) → merge → new post is live. **MVP shipped.**

### Step 5 — Custom domain (optional, 30 min + DNS wait)
Buy a domain (Cloudflare Registrar, Route 53, or directly in Vercel) → Vercel *Settings → Domains* → add it → create the DNS records Vercel shows → HTTPS is issued automatically.

---

## After launch
- **Phase B (Rust + Docker live):** P1-4 API, P1-5 auth, P1-7 admin UI, then host backend + Postgres (Lightsail with Compose, or a managed option). The previous Lightsail steps (prod Compose, Caddy, GHCR push in CI, SSH deploy) apply here.
- Dia-style design, SEO / Open Graph (Phase 2).
- Recommendations page and blog, both starting as content files / Markdown in Git.
- Security headers, monitoring (Phase 6).

## Files touched
- New: `frontend/src/content/linkedin.ts`, `frontend/src/components/LinkedInEmbed.tsx`, `frontend/src/app/linkedin/page.tsx`
- Edit: `frontend/src/app/page.tsx`, `frontend/src/app/layout.tsx`, `frontend/next.config.ts` (CSP header), `README.md` (deploy section)
- No change to backend, Docker or CI files.

## Verification
- Local: dev server shows `/` and `/linkedin` with embeds and fallback links; lint, typecheck and build pass.
- CI green on the PR; Vercel preview URL renders the same pages.
- Production: `https://<project>.vercel.app/linkedin` shows posts, the response has the CSP header (browser DevTools → Network), and Step 4 works end to end.
