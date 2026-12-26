# Milestones

GitHub owns live status. This file defines the order and when each goal is complete.

| Milestone | Specs | Exit criteria |
|---|---|---|
| **M0 · Foundation** (built) | none | Compose stack, Dockerfiles, CI, health endpoint |
| **M1 · Pages** (built) | [001](../specs/001-linkedin-feed/requirements.md), [002](../specs/002-site-shell/requirements.md) | `/` and `/linkedin` show the profile and curated posts |
| **M2 · Live on the cloud** (next) | [003](../specs/003-cloud-deployment/requirements.md) | A merge to `main` updates a public HTTPS site with no manual step |
| **M3 · Recommendations and blog** | [007](../specs/007-recommendations/requirements.md), [008](../specs/008-blog/requirements.md) | Both published from files in Git |
| **M4 · Full stack live** | [004](../specs/004-linkedin-api/requirements.md), [005](../specs/005-admin-console/requirements.md), [006](../specs/006-backend-hosting/requirements.md) | A post added in the admin page appears on the live site |
| **M5 · Hardening** | [009](../specs/009-hardening/requirements.md) | Headers, audits, monitoring and accessibility checks in place |

M2 depends on M1 and uses Vercel ([ADR-002](../decisions/ADR-002-hosting.md)). M3 and M4 are independent of each other; swap them if Rust practice matters more than content. Within M4, the read-only API goes to AWS first (004 T1–T5, then 006). Login and the admin routes follow (005 with 004 T6), so no admin route is ever online without a login. Guides: [M3](../specs/007-recommendations/context/m3_guide.md), [M4](../specs/006-backend-hosting/context/m4_guide.md).

## Later ideas
- ECS Fargate, RDS and CloudFront, defined in Terraform.
- LinkedIn API access with automatic syncing beside the manual list.
- Click-to-load embeds for privacy.

## Open questions
1. Which domain name, and is Route 53 used for DNS?
2. Is click-to-load needed for cookie consent, for example for EU visitors?
3. After M4, do recommendations and the blog move to the database or stay in Git?
