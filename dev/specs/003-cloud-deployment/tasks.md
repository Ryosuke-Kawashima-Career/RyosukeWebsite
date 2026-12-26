# tasks

The site is live at <https://ryosuke-website.vercel.app>, and both pages and the header were checked there on 2026-12-26 (DP-01, DP-05, DP-06). Remaining work, in order. [m2_guide.md](context/m2_guide.md) explains each step.

- **T1** Make CI pass: run `npx next typegen` before `tsc` in `ci.yml`. PR 4 fixed `scripts/check.py` but added the CI step after the failing one, so CI still fails; see task 0 of the [M3 guide](../007-recommendations/context/m3_guide.md). Then fix anything the `docker` job reveals.
- **T2** Turn off GitHub Pages, which publishes a second site from this repository.
- **T3** Protect `main`: require a PR, 0 approvals, and the `backend`, `frontend` and `docker` checks (DP-04). After T1.
- **T4** Prove the loop: a broken PR is blocked, its fix shows on a preview, and the merge goes live (DP-02, DP-03, DP-04). After T3.
- **T5** Add the live URL and publishing steps to `README.md`.
- **T6** Optional: buy a domain, create the DNS records, and set it as the site's URL (DP-07).

## Linked issues for live status
None yet.
