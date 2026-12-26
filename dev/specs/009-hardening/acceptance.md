# acceptance

- **HD-01** Given `curl -I` on the live site, then all three headers are present and every page still works.
- **HD-02** Given requests beyond the limit, then the API returns 429.
- **HD-03** Given a dependency with a known advisory, then Dependabot or an audit job reports it.
- **HD-04** Given the site is stopped, then an alert arrives. Logs contain no passwords or cookies.
- **HD-05** Given Lighthouse and keyboard-only use, then every control is reachable and labeled. Set the target score in T1.
- **HD-06** Given Lighthouse on mobile for `/linkedin`, then it meets the target set in T1.
- **HD-07** Given any page with an embed, then the privacy note is one click away.
