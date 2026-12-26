# design

## Interfaces and data flow
One Markdown file per post, in a content folder in the frontend. Its front matter holds title, summary, date, tags and `draft | published`; the file name is the slug. Pages are generated at build time.

Check the front matter during the build so a missing title fails CI.

## Failure modes
Renaming a file breaks its shared links; add a redirect. The GitHub repository is public, so a committed draft is readable there even when the site hides it. Keep private drafts out of Git.

## Alternatives and rollout
The Markdown library is undecided. Check that it works with Next.js 16 and sanitizes HTML. The database editor from the original plan remains possible after 005.
