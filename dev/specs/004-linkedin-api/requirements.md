# requirements

Draft · partly built

LA-01 to LA-03 are built. The rest is planned.

## User outcome
Posts can be stored in a database and managed through a safe API, so publishing no longer needs a code change.

## Requirement IDs and observable behavior
- **LA-01** (built) The backend creates the `linkedin_posts` table at startup, and the migration can be reverted.
- **LA-02** (built) The parser accepts a pasted snippet or a bare embed URL. It requires `https`, the exact host `www.linkedin.com`, and a `share`, `ugcPost` or `activity` URN with a numeric ID.
- **LA-03** (built) The parser returns a rebuilt URL and the URN. Everything else in the input is discarded.
- **LA-04** `GET /api/linkedin-posts` lists non-hidden posts in pages, newest first.
- **LA-05** Admin routes can list all posts, create, edit and delete them.
- **LA-06** An admin route validates input without saving it, so the rules live only in Rust.
- **LA-07** Errors are JSON with a clear message: 422 invalid, 409 duplicate, 404 missing. A 500 hides the details and logs them.
- **LA-08** `/linkedin` and the home page read from the API, and the 12 posts in Git are moved over with nothing lost.

## Exclusions
Login (005). **Admin routes must not be exposed publicly before 005 is done.**
