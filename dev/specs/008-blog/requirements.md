# requirements

Draft

## User outcome
Ryosuke can publish daily insights and lessons, and visitors can read and follow them.

## Requirement IDs and observable behavior
- **BL-01** `/blog` lists published posts, newest first, with title, date, summary and tags.
- **BL-02** Each post has its own page at `/blog/<slug>`, written in Markdown.
- **BL-03** Drafts are never publicly visible in production.
- **BL-04** Markdown cannot inject scripts or unsafe HTML.
- **BL-05** The site provides an RSS feed and a sitemap.

## Exclusions
Comments. The original plan's database and admin editor are deferred by [ADR-001](../../decisions/ADR-001-content-in-git.md).
