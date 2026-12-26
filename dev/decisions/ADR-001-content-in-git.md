# ADR-001 · Content in Git before a database · Accepted

**Context.** The full plan needed a database, API, login and admin page before anyone could see the site: 2–3 weeks. There is one author.

**Decision.** Keep content in typed files under `frontend/src/content/`. Adding a post is an edit, a PR and a merge. Recommendations and the blog also start this way.

**Consequences.** The site is static and needs no backend, Git keeps the history, and TypeScript checks the shape. Publishing needs a PR, so there is no phone-friendly editor. The existing migration and Rust parser stay unused until 004.

**Revisit when** editing through Git becomes annoying, or when 004 and 005 are built as learning work. The component only needs a post object, so the source can change without redesigning the page.
