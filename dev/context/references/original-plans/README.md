# Original documents

Unedited copies from `dev_old/`. They record where each requirement came from. **They are not the current contract**: where they disagree with `dev/specs/`, the spec wins.

| Old path | Now |
|---|---|
| `specs/web_functions.md` | [web_functions.md](web_functions.md) |
| `plans/linkedin_curated_embeds_plan.md` | [linkedin_curated_embeds_plan.md](linkedin_curated_embeds_plan.md) (the full plan, phases 0–7) |
| `plans/mvp_plan.md` | [mvp_plan.md](mvp_plan.md) (newer; changes the order and hosting) |
| `plans/step1_guide.md` | [001 context](../../../specs/001-linkedin-feed/context/step1_guide.md) |
| `context/linkedin/linkedin-frames.md` | [001 context](../../../specs/001-linkedin-feed/context/linkedin-frames.md) |
| `plans/phase2_guide.md` | [002 context](../../../specs/002-site-shell/context/phase2_guide.md) |
| `plans/phase2_review.md` | [002 context](../../../specs/002-site-shell/context/phase2_review.md) |
| `plans/phase1_guide.md` | [004 context](../../../specs/004-linkedin-api/context/phase1_guide.md) (also covers 005) |

The comment in `backend/migrations/20261115120000_create_linkedin_posts.up.sql` still names `dev/plans/linkedin_curated_embeds_plan.md`. Leave it: SQLx checksums applied migrations, so editing even a comment makes the backend refuse to start on an existing database.
