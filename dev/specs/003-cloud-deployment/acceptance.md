# acceptance

- **DP-01** Given the public URL, when both pages open on a phone off the home network, then posts load and the padlock shows.
- **DP-02** Given a merged PR that adds a post to `linkedin.ts`, then the post appears live without further action.
- **DP-03** Given an open PR, then its preview URL shows the changed page.
- **DP-04** Given a PR with a type error, then GitHub blocks the merge.
- **DP-05** Given `curl -I <public URL>/linkedin`, then the output has `frame-src https://www.linkedin.com`.
- **DP-06** Given the host's settings, then no environment variables are set and the site still works.
- **DP-07** Given the custom domain, then it opens the site over HTTPS.
