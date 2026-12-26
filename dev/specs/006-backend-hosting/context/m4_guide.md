# M4 Guide: Database, API and AWS

Covers specs [004](../../004-linkedin-api/requirements.md), [005](../../005-admin-console/requirements.md) and [006](../requirements.md). [phase1_guide.md](../../004-linkedin-api/context/phase1_guide.md) has more detail for the API and login (P1-4, P1-5, P1-7).

**What was tested on 2026-12-26:** the Rust code compiles and passes clippy, the Compose file is valid, and `/api` forwarding works against a stand-in server. **Not tested:** the database test, the Docker images, Caddy, the server scripts and anything on AWS.

## The plan

```text
Browser ─▶ Vercel (pages)
             └─ /api/* ─▶ AWS Lightsail: Caddy ─▶ Rust API ─▶ PostgreSQL
                                                                 └─ nightly backup ─▶ S3
```

| Stage | Result | Why in this order |
|---|---|---|
| A. Read-only API | The API lists posts on your computer | Nothing to protect yet |
| B. AWS | The same API is live and updates itself | Learn the cloud with a small, safe program |
| C. Login and admin | You add posts from the browser | Admin routes are never online without a login |
| D. Switch the site over | Pages read from the database | The old way works until the last step |

## Key terms

| Term | Meaning | In this project |
|---|---|---|
| API | URLs that return data for programs | `/api/linkedin-posts` |
| Migration | A numbered change to the database's tables | `backend/migrations/` |
| Integration test | A test of several parts together | API plus a real PostgreSQL |
| Image / container | A packaged program / one running copy | The Rust backend |
| Registry | A store for images | GHCR, GitHub's registry |
| Tag | A name for an image version | `main`, or a commit ID |
| VPS / instance | A server you rent | Lightsail |
| Region | The place where the server stands | Choose one near your visitors |
| Static IP | An address that survives a restart | Your DNS record points to it |
| DNS A record | Maps a name to an IP address | `api.yourdomain.com` |
| Firewall | Decides which ports accept connections | 80, 443, and 22 for you only |
| SSH key | A file used in place of a password | How you log in to the server |
| Reverse proxy | Receives requests and passes them on | Caddy, and Vercel for `/api` |
| Volume | Storage that outlives a container | Database files, certificates |
| Rollback | Going back to an older version | `BACKEND_TAG` |
| IAM user | An AWS identity with limited rights | Can only upload backups |

## Decisions to confirm

These are proposals. Change any you disagree with before coding.

| Question | Proposal | Reason |
|---|---|---|
| Where do pages run? | Stay on Vercel, which forwards `/api/*` | The browser sees one site, which login cookies need |
| A post has no `title` column | Add one | The site shows a title for every post |
| `position` column | Leave unused | Date order is enough |
| Empty `published_at` | Fill it from the URN | Same as the site does today |
| How does the server update? | It checks for a new version every 5 minutes | No SSH opening or server key for GitHub |
| Server size | Lightsail, 1 GB | Images are built in CI, so the server only runs them |

**Cost**, from AWS pages read on 2026-12-26:
- The [1 GB plan is $7 a month](https://aws.amazon.com/lightsail/pricing/), and 2 GB is $12. Check the price in the console before you create it.
- You also need a domain, which is a yearly fee. S3 is charged by use; backups this small should cost very little.
- New customers get [$100 in credits](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier.html) and can earn up to $100 more.
- The free plan ends after 6 months or when credits run out, and then [the account closes](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html). Upgrade to the paid plan before that to keep the server.
- A [stopped server is still billed](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-frequently-asked-questions-faq-billing-and-account-management.html). Only deleting it stops the charge. An unattached static IP also costs money.

---

## Stage A. Read-only API

Branch: `feat/api-list`. Start Docker Desktop first.

### A1. Start the database

```powershell
docker compose up -d postgres
```

Create `backend/.env`, which Git ignores. Use the password from your root `.env`:

```text
DATABASE_URL=postgres://app:<password>@localhost:15432/website
```

### A2. Add the title column

Never edit a migration that has already run. Add a new one, from the `backend` folder:

```powershell
sqlx migrate add -r add_linkedin_post_title
```

Up file: `ALTER TABLE linkedin_posts ADD COLUMN title TEXT NOT NULL DEFAULT '';`
Down file: `ALTER TABLE linkedin_posts DROP COLUMN title;`

**You should see** `sqlx migrate run`, `sqlx migrate revert` and `sqlx migrate run` all succeed.

### A3. Shared state and errors

```powershell
cargo add serde_json
```

`backend/src/state.rs`:

```rust
use sqlx::PgPool;

#[derive(Clone)]
pub struct AppState {
    pub pool: PgPool,
}
```

`backend/src/error.rs`. A 500 writes the details to the log and tells the visitor nothing:

```rust
use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde_json::json;

use crate::linkedin::embed::EmbedError;

pub enum AppError {
    Validation(String),      // 422
    Conflict(String),        // 409
    NotFound,                // 404
    Unauthorized,            // 401
    Internal(anyhow::Error), // 500
}

impl IntoResponse for AppError {
    fn into_response(self) -> Response {
        let (status, message) = match self {
            Self::Validation(message) => (StatusCode::UNPROCESSABLE_ENTITY, message),
            Self::Conflict(message) => (StatusCode::CONFLICT, message),
            Self::NotFound => (StatusCode::NOT_FOUND, "not found".into()),
            Self::Unauthorized => (StatusCode::UNAUTHORIZED, "login required".into()),
            Self::Internal(error) => {
                tracing::error!(?error, "request failed");
                (
                    StatusCode::INTERNAL_SERVER_ERROR,
                    "something went wrong".into(),
                )
            }
        };
        (status, Json(json!({ "error": message }))).into_response()
    }
}

impl From<EmbedError> for AppError {
    fn from(error: EmbedError) -> Self {
        Self::Validation(error.to_string())
    }
}

impl From<sqlx::Error> for AppError {
    fn from(error: sqlx::Error) -> Self {
        if let sqlx::Error::Database(db) = &error
            && db.is_unique_violation()
        {
            return Self::Conflict("This post is already on the site".into());
        }
        Self::Internal(error.into())
    }
}
```

### A4. The list route

`backend/src/linkedin/model.rs`:

```rust
use chrono::NaiveDate;
use serde::Serialize;
use uuid::Uuid;

#[derive(Serialize, sqlx::FromRow)]
pub struct LinkedInPost {
    pub id: Uuid,
    pub urn: String,
    pub title: String,
    pub note: Option<String>,
    pub height: i32,
    pub published_at: Option<NaiveDate>,
}
```

`backend/src/linkedin/routes.rs`:

```rust
use axum::{
    Json,
    extract::{Query, State},
};
use serde::{Deserialize, Serialize};

use super::model::LinkedInPost;
use crate::{error::AppError, state::AppState};

#[derive(Deserialize)]
pub struct ListQuery {
    limit: Option<i64>,
    cursor: Option<i64>,
}

#[derive(Serialize)]
pub struct Page {
    items: Vec<LinkedInPost>,
    next_cursor: Option<i64>,
}

pub async fn list_public(
    State(state): State<AppState>,
    Query(query): Query<ListQuery>,
) -> Result<Json<Page>, AppError> {
    let limit = query.limit.unwrap_or(6).clamp(1, 24);
    let offset = query.cursor.unwrap_or(0).max(0);

    // Ask for one extra row to learn whether another page exists.
    let mut items = sqlx::query_as::<_, LinkedInPost>(
        "SELECT id, urn, title, note, height, published_at
         FROM linkedin_posts
         WHERE hidden = FALSE
         ORDER BY published_at DESC NULLS LAST, created_at DESC, id DESC
         LIMIT $1 OFFSET $2",
    )
    .bind(limit + 1)
    .bind(offset)
    .fetch_all(&state.pool)
    .await?;

    let has_more = items.len() as i64 > limit;
    items.truncate(limit as usize);
    Ok(Json(Page {
        items,
        next_cursor: has_more.then_some(offset + limit),
    }))
}
```

Use `sqlx::query_as::<_, T>(...)`, not the `query!` macros. The macros need a database while compiling, which the Docker build does not have.

`backend/src/linkedin/mod.rs`:

```rust
pub mod embed;
pub mod model;
pub mod routes;
```

`backend/src/lib.rs`:

```rust
pub mod error;
pub mod linkedin;
pub mod state;

use axum::{Json, Router, routing::get};
use serde_json::{Value, json};
use tower_http::trace::TraceLayer;

use state::AppState;

async fn health() -> Json<Value> {
    Json(json!({ "status": "ok" }))
}

pub fn app(state: AppState) -> Router {
    Router::new()
        .route("/api/health", get(health))
        .route("/api/linkedin-posts", get(linkedin::routes::list_public))
        .layer(TraceLayer::new_for_http())
        .with_state(state)
}
```

In `main.rs`, delete `Health`, `health`, the old `app` and the old test. Add `use backend::{app, state::AppState};` and serve `app(AppState { pool })`.

### A5. Test against a real database

`backend/tests/linkedin_api.rs`. `#[sqlx::test]` gives every test its own empty database:

```rust
use axum::{
    body::{Body, to_bytes},
    http::Request,
};
use backend::{app, state::AppState};
use serde_json::Value;
use sqlx::PgPool;
use tower::ServiceExt;

async fn get(pool: PgPool, uri: &str) -> (u16, Value) {
    let request = Request::get(uri).body(Body::empty()).unwrap();
    let response = app(AppState { pool }).oneshot(request).await.unwrap();
    let status = response.status().as_u16();
    let bytes = to_bytes(response.into_body(), usize::MAX).await.unwrap();
    (status, serde_json::from_slice(&bytes).unwrap())
}

#[sqlx::test]
async fn lists_visible_posts_newest_first(pool: PgPool) {
    sqlx::query(
        "INSERT INTO linkedin_posts (embed_url, urn, title, published_at, hidden) VALUES
         ('a', 'a', 'old', '2026-01-01', FALSE),
         ('b', 'b', 'new', '2026-02-01', FALSE),
         ('c', 'c', 'secret', '2026-03-01', TRUE)",
    )
    .execute(&pool)
    .await
    .unwrap();

    let (status, body) = get(pool, "/api/linkedin-posts").await;

    assert_eq!(status, 200);
    let titles: Vec<_> = body["items"]
        .as_array()
        .unwrap()
        .iter()
        .map(|p| &p["title"])
        .collect();
    assert_eq!(titles, ["new", "old"]);
}
```

**Write yourself:** a test that `/api/health` returns 200, replacing the one you deleted, and a test that `?limit=1` returns one item and a `next_cursor`.

CI needs a database too. Add the `services` and `env` blocks from P1-4 of `phase1_guide.md` to the `backend` job.

**You should see** `cargo test` pass, and <http://localhost:18080/api/linkedin-posts> return an empty list after `docker compose up --build`. From now on, `check.py` needs the database running.

---

## Stage B. AWS

### B1. Publish the image from CI

Branch: `feat/backend-hosting`, also used for B2. Add this job to the end of `ci.yml`. It runs only after a merge, and only when the other jobs pass:

```yaml
  publish:
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    needs: [docker]
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          context: backend
          push: true
          tags: |
            ghcr.io/ryosuke-kawashima-career/ryosukewebsite-backend:main
            ghcr.io/ryosuke-kawashima-career/ryosukewebsite-backend:${{ github.sha }}
          cache-from: type=gha,scope=backend
```

GitHub provides `GITHUB_TOKEN`; you create no secret.

### B2. Production files

`docker-compose.prod.yml`. Only Caddy has public ports:

```yaml
services:
  postgres:
    image: postgres:17
    restart: unless-stopped
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?}
      POSTGRES_DB: website
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d website"]
      interval: 5s
      timeout: 3s
      retries: 10

  backend:
    image: ghcr.io/ryosuke-kawashima-career/ryosukewebsite-backend:${BACKEND_TAG:-main}
    restart: unless-stopped
    environment:
      DATABASE_URL: postgres://app:${POSTGRES_PASSWORD:?}@postgres:5432/website
    depends_on:
      postgres:
        condition: service_healthy

  caddy:
    image: caddy:2
    restart: unless-stopped
    ports: ["80:80", "443:443"]
    environment:
      API_DOMAIN: ${API_DOMAIN:?}
    volumes:
      - ./Caddyfile.prod:/etc/caddy/Caddyfile:ro
      - caddy_data:/data
    depends_on: [backend]

volumes:
  pgdata:
  caddy_data:
```

`Caddyfile.prod`. Caddy gets the HTTPS certificate by itself:

```text
{$API_DOMAIN} {
	handle /api/* {
		reverse_proxy backend:8080
	}
	handle {
		respond 404
	}
}
```

`deploy/update.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
cd /opt/site
git pull --quiet --ff-only
docker compose pull --quiet
docker compose up -d --remove-orphans
```

`.gitattributes`. Windows line endings break shell scripts on Linux:

```text
*.sh text eol=lf
```

Merge the PR. **You should see** the `publish` job pass and a package under your GitHub profile → **Packages**. It starts private: open its settings and make it **public**, so the server can download it without a password. It contains only compiled code from this public repository.

### B3. AWS account

You do this part yourself; never paste passwords or keys into this chat.

1. Create the account, then turn on **MFA** for the root user.
2. Open **Billing and Cost Management → Budgets → Create budget → Use a template**. Create a **Monthly cost budget** of about $15. Do this before creating anything that costs money.

### B4. Server

In the Lightsail console:

1. **Create instance**: Linux, **OS only**, Ubuntu 24.04 LTS, the $7 plan, a region near your visitors.
2. Download the SSH key. Keep it outside the project folder, for example in `C:\Users\kawas\.ssh\`.
3. **Networking → Create static IP** and attach it.
4. **Firewall**: keep HTTP 80, add HTTPS 443, and restrict SSH 22 to your own IP address. Edit the existing SSH rule. If two rules cover one port, [the more open one wins](https://docs.aws.amazon.com/lightsail/latest/userguide/understanding-firewall-and-port-mappings-in-amazon-lightsail.html).

Connect:

```powershell
ssh -i $HOME\.ssh\<key-file>.pem ubuntu@<static-ip>
```

If SSH says the key's permissions are too open:

```powershell
icacls $HOME\.ssh\<key-file>.pem /inheritance:r /grant:r "$($env:USERNAME):(R)"
```

If it stops connecting one day, your home IP address has probably changed. Update the firewall rule.

### B5. Domain

Buy a domain, then create an **A record**: name `api`, value your static IP. Wait until this prints your IP:

```powershell
Resolve-DnsName api.<yourdomain>
```

Do this before starting Caddy. It cannot get a certificate until the name points to the server.

### B6. First start

On the server, install Docker with the current steps in [Docker's Ubuntu guide](https://docs.docker.com/engine/install/ubuntu/). Then:

```bash
sudo usermod -aG docker ubuntu    # log out and in again after this
sudo mkdir /opt/site && sudo chown ubuntu:ubuntu /opt/site
git clone https://github.com/Ryosuke-Kawashima-Career/RyosukeWebsite.git /opt/site
cd /opt/site
```

Create the settings file. The password is generated on the server and never leaves it:

```bash
umask 077
cat > .env <<EOF
COMPOSE_FILE=docker-compose.prod.yml
API_DOMAIN=api.<yourdomain>
POSTGRES_PASSWORD=$(openssl rand -hex 32)
BACKEND_TAG=main
EOF
bash deploy/update.sh
docker compose ps
```

**You should see** three running containers, and `https://api.<yourdomain>/api/health` returning `{"status":"ok"}`. If not, read `docker compose logs caddy` and `docker compose logs backend`.

Reboot the server and check the address again (HO-02).

### B7. Automatic updates

Run `crontab -e` on the server and add:

```text
*/5 * * * * flock -n /tmp/update.lock bash /opt/site/deploy/update.sh >> /home/ubuntu/update.log 2>&1
```

**You should see** a small backend change go live within about 5 minutes of the `publish` job finishing (HO-04).

After changing `Caddyfile.prod`, also run `docker compose up -d --force-recreate caddy`.

### B8. Connect Vercel

In `frontend/next.config.ts`, add this next to `headers()`:

```ts
  // Forward /api to the backend so the browser sees one origin.
  async rewrites() {
    const api = process.env.API_ORIGIN;
    return api ? [{ source: "/api/:path*", destination: `${api}/api/:path*` }] : [];
  },
```

In Vercel → **Settings → Environment Variables**, add `API_ORIGIN` = `https://api.<yourdomain>` for **Production only**. Otherwise previews would use the live database. The value is read during the build, so redeploy after changing it.

**You should see** `https://ryosuke-website.vercel.app/api/health` return the same answer as the server.

### B9. Practice a rollback

On the server, set `BACKEND_TAG` in `.env` to the commit ID of an older image and run `bash deploy/update.sh`. Then set it back to `main`. The database does not roll back, so every migration must also work with the previous version of the code.

### B10. Backups

Do this before the database holds anything you care about.

1. Create a private S3 bucket and an IAM user that may only run `s3:PutObject` on it. Set the bucket to delete old backups after 30 days.
2. On the server: `sudo snap install aws-cli --classic`, then `aws configure` with that user's key.
3. Add `deploy/backup.sh` through a PR:

```bash
#!/usr/bin/env bash
set -euo pipefail
cd /opt/site
file="$(mktemp)"
trap 'rm -f "$file"' EXIT
docker compose exec -T postgres pg_dump -U app -Fc website > "$file"
/snap/bin/aws s3 cp "$file" "s3://<your-bucket>/website-$(date -u +%F).dump"
```

4. Run it once by hand, then add it to `crontab -e`: `0 20 * * * bash /opt/site/deploy/backup.sh >> /home/ubuntu/backup.log 2>&1`

**Test a restore.** Download a backup in the AWS console, copy it to the server with `scp`, and run:

```bash
docker compose exec -T postgres createdb -U app restore_test
docker compose exec -T postgres pg_restore -U app -d restore_test < <file>.dump
docker compose exec -T postgres psql -U app -d restore_test -c "SELECT count(*) FROM linkedin_posts"
docker compose exec -T postgres dropdb -U app restore_test
```

The count must match the live database (HO-06). A backup you have never restored is only a hope.

---

## Stage C. Login and admin

Follow P1-4, P1-5 and P1-7 in `phase1_guide.md`, as four PRs:

| PR | Work | Proof |
|---|---|---|
| 1 | Login, logout, `me`, and the guard for admin routes | Tests: wrong password 401, no cookie 401 |
| 2 | Create, edit, delete and validate posts, behind the guard | Tests: 201, 409, 422, 404 |
| 3 | Rate limit and origin check | Tests: 429, 403 |
| 4 | `/admin/login` and `/admin/linkedin` | You add a post in the browser |

Three things differ from `phase1_guide.md`, because Vercel now stands in front:
- `PUBLIC_ORIGIN` is `https://ryosuke-website.vercel.app`, not the API address.
- **Rate limit.** Caddy sees Vercel's address, not the visitor's. A limit per IP (AD-04) would need extra trust settings. Proposal: one shared limit on login, since there is one user. The drawback is that an attacker could temporarily lock you out.
- `ADMIN_PASSWORD_HASH` and `SESSION_KEY` go in the server's `.env`. Put the hash in single quotes because it contains `$`. Add these variables to `docker-compose.prod.yml` too.

## Stage D. Switch the site over

1. Add the 12 posts through the live admin page, with the same titles and heights. This is also a real test of it. No two current posts share a date, so date order keeps them in place.
2. Decide what visitors see if the API is down. Proposal: cache the answer for a few minutes, and fall back to the list in Git.
3. Read `frontend/node_modules/next/dist/docs/` on `use cache`, then change `/linkedin` and the home page.
4. Compare the page with the old one before merging (LA-08).

## If something goes wrong

| Problem | Look at |
|---|---|
| The API address does not respond | Firewall ports 80 and 443, then the DNS record |
| Certificate error | `docker compose logs caddy`; usually DNS |
| 502 from Caddy | `docker compose logs backend`; it is probably restarting |
| `denied` when pulling the image | The package is still private |
| A merge does not reach the server | The `publish` job, then `update.log` |
| The bill is higher than expected | Lightsail: extra instances, snapshots, unattached static IPs |

## M4 is finished when

- [ ] A backend merge goes live with no manual step
- [ ] Only ports 80 and 443 are public
- [ ] You have done one rollback and one restore
- [ ] A post added in the admin page appears on the live site
- [ ] Without a login, every admin route returns 401

## Check your understanding

1. Why does PostgreSQL have no `ports` entry in the production file?
2. What survives if you delete the backend container? And the whole server?
3. Why does the server fetch updates, when GitHub could push them?
4. Why does Vercel forward `/api`, when the browser could call AWS directly?
