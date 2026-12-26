# design

## Interfaces and data flow
The host is Vercel:

```text
PR    → GitHub Actions CI + Vercel preview
merge → main → Vercel runs the build in frontend/ → live site
```

- Import the GitHub repo with **Root Directory `frontend`** and the Next.js preset. No environment variables.
- The header comes from `next.config.ts`, because Caddy is not in front.
- Vercel deploys on merge whether or not CI passed, so DP-04 needs a GitHub branch protection rule on `main`.

## Failure modes

| Failure | Response |
|---|---|
| Build fails on the host | The previous version stays live; fix it in a new PR |
| A bad change goes live | Roll back to an earlier deployment on the host, then revert the PR |

## Alternatives and rollout
AWS Amplify and Lightsail were considered; [ADR-002](../../decisions/ADR-002-hosting.md) has the reasons. The backend goes to AWS in [006](../006-backend-hosting/requirements.md).
