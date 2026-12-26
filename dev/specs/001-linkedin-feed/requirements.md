# requirements

Accepted · built

## User outcome
A visitor can see Ryosuke's selected LinkedIn posts without leaving the site. Ryosuke can add one by editing a single file.

## Requirement IDs and observable behavior
- **LF-01** `/linkedin` shows every curated post, newest first.
- **LF-02** Each post is defined by a URN and a title, with an optional height and note. Raw iframe HTML is never stored.
- **LF-03** Each post shows its title, its date in UTC, its note if there is one, and LinkedIn's official iframe.
- **LF-04** Every embed has a "View on LinkedIn" link that works even when the iframe does not load.
- **LF-05** Iframes load lazily, have a descriptive title, and use a sandbox and a restricted referrer policy.
- **LF-06** The browser refuses iframes from any host except `https://www.linkedin.com`.
- **LF-07** The page has one column on phones and two from 768px.
- **LF-08** The page is static and works without the backend.

## Exclusions
Automatic syncing; editing in the browser (005). Loading skeletons, "Load more" and a limit of about 6 initial embeds were in the full plan but are not built. Propose them in `dev/changes/` if the page becomes slow.
