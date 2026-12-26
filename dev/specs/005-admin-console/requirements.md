# requirements

Draft

## User outcome
Ryosuke can add a LinkedIn post from a browser in about 30 seconds. Nobody else can.

## Requirement IDs and observable behavior
- **AD-01** One administrator logs in with a password. Only its argon2 hash is stored, in an environment variable.
- **AD-02** Login sets a session cookie that is `HttpOnly`, `SameSite=Lax`, `Secure` in production, and expires after about 7 days. Logout clears it.
- **AD-03** Every `/api/admin/*` route returns 401 without a valid session.
- **AD-04** Login attempts are limited to about 5 per minute per IP.
- **AD-05** Requests that change data are rejected with 403 unless they come from the site's own origin as JSON.
- **AD-06** `/admin/linkedin` shows live validation and a preview while a snippet is pasted, then saves it.
- **AD-07** The admin list can edit, reorder, feature, hide and delete posts. Delete asks for confirmation.
- **AD-08** Admin pages are not indexed by search engines.

## Exclusions
Several users, password reset by email, and admin forms for recommendations or the blog.
