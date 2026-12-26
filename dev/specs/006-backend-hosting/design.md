# design

## Interfaces and data flow

```text
merge → GitHub Actions → images to GHCR → SSH → docker compose pull && up -d
Browser → Caddy (443) → Axum → PostgreSQL (private network)
nightly pg_dump → S3
```

- Proposed server: one AWS Lightsail instance (EC2 also works). See [ADR-002](../../decisions/ADR-002-hosting.md).
- Tag images with the commit so a rollback names an exact version.
- Deploy secrets live in GitHub Actions; runtime secrets live in a file on the server.
- SSH must be reachable by the deploy job. Decide how before HO-03: a restricted port, or AWS Systems Manager with no open port.

**Domain layout, to be decided.** Admin cookies need one origin (005). Either serve both apps from Caddy, or keep Vercel and forward `/api/*` to the backend. An earlier note warns that Next.js rewrites are fixed at build time in standalone builds.

## Failure modes
Migrations run at startup and are not undone by rolling back an image. Make each migration work with the previous version too.

## Alternatives and rollout
ECS Fargate with RDS is more realistic but costs more and takes longer.
