# requirements

Draft

## User outcome
A visitor can browse books, YouTube videos and websites that Ryosuke recommends, and see why.

## Requirement IDs and observable behavior
- **RC-01** A page lists recommendations of three types: book, video and site.
- **RC-02** Each has a title, URL and type, with optional creator, note, cover or thumbnail, tags and rating.
- **RC-03** A visitor can filter the list by type.
- **RC-04** YouTube items use a thumbnail link or the `youtube-nocookie.com` player, never the standard tracking embed.

## Exclusions
Visitor ratings and comments. The original plan's database, API and admin form are deferred by [ADR-001](../../decisions/ADR-001-content-in-git.md).
