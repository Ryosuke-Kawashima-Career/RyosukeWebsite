# ADR-003 · Curated LinkedIn embeds · Accepted

**Context.** LinkedIn has no open API for reading one's own posts.

**Decision.** Pick posts by hand using "Embed this post". Store only the URN, build the iframe in code, and allow frames only from `www.linkedin.com`.

**Consequences.** No scraping and no API approval, and pasted HTML never reaches the site. New posts are not added automatically, and embeds depend on LinkedIn's format and cookies.

**Dates.** The original plan entered dates by hand. The site instead decodes them from the URN, whose high bits hold a timestamp. This is observed behavior, not a documented LinkedIn guarantee, so 004 keeps a `published_at` column.
