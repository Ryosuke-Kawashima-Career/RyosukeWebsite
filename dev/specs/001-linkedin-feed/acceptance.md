# acceptance

No frontend tests exist yet, so these are manual checks unless noted. T1 in `tasks.md` automates the logic.

- **LF-01** Given the 12 current posts, when `/linkedin` opens, then "Muslim Wedding" is first and "HPAIR" is last.
- **LF-02** Given an entry without `urn`, when `npx tsc --noEmit` runs, then it fails.
- **LF-03** Given the "IIT Delhi" post, then its date is Oct 16, 2026 in any machine timezone. "HPAIR" shows Aug 24, 2025.
- **LF-04** Given an ad blocker that blocks LinkedIn, then each card still has a link that opens the post in a new tab.
- **LF-05** Given the page source, then each iframe has `title`, `loading="lazy"`, `sandbox` and `referrerpolicy`.
- **LF-06** Given any page response, then its headers include `Content-Security-Policy: frame-src https://www.linkedin.com`.
- **LF-07** Given widths of 375px and 1024px, then the grid has one and two columns.
- **LF-08** Given `npm run build`, then `/linkedin` is listed as `○ (Static)`.
