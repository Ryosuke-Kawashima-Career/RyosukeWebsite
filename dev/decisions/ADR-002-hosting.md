# ADR-002 · Where to host the first release · Accepted 2026-12-26

**Context.** The original brief says AWS, Azure or GCP. The later MVP plan recommends Vercel, which is none of those. The first release is frontend only.

| Option | Setup (plan's estimate) | Cost (plan's estimate) | Trade-off |
|---|---|---|---|
| **Vercel** (recommended by the MVP plan) | ~15 min | Free Hobby tier | HTTPS, deploy on merge and PR previews built in. Teaches little about servers |
| AWS Amplify Hosting | ~30–60 min | Small, pay per use | Matches the brief. Support for the newest Next.js can lag |
| AWS Lightsail with Compose and Caddy | ~5–8 h | ~$12/month | Runs the full stack and teaches the most. Slowest |

**Decision.** Vercel for the frontend now; AWS for the backend and PostgreSQL later (006, where Lightsail is the proposed service). This gets the site live quickly and keeps the AWS learning goal.

**Consequences.** The first release runs outside AWS, so the cloud-server learning goal waits for 006. Hosting the two halves apart means 006 must settle how the browser sees one origin.

**Checked on 2026-12-26** in Vercel's [Hobby plan](https://vercel.com/docs/plans/hobby) and [Next.js](https://vercel.com/docs/frameworks/full-stack/nextjs) docs: Hobby is free, allows 100 deployments a day, and pauses a feature for up to 30 days when its limit is exceeded. The Next.js page describes Next.js 16 features and lists no version limit. Not checked: Vercel's terms on commercial use, and the AWS figures above.

**Revisit when** 006 starts, or if the site becomes commercial.
