# tasks

The feature is built (PR 2). Remaining work, in order:

- **T1** Add Vitest. Test `latestPosts(3)`, the sort order and the two known dates, then run it in `ci.yml`. A past `slice` bug passed lint, types and build, and this test would have caught it.
- **T2** Fix heading levels: post titles are `<h2>` on both pages but should be `<h3>` on the home page. Pass the level as a prop.
- **T3** Optional: add notes to posts. None has one today.

## Linked issues for live status
None yet.
