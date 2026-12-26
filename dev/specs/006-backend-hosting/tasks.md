# tasks

The Dockerfiles (P5-1) are built. Needs 004 T1–T5. Only the read-only API goes online before 005 is done. The [M4 guide](context/m4_guide.md) explains each step and proposes the T1 decisions.

- **T1** Decide the domain layout and SSH access; mark the spec Accepted.
- **T2** Write `docker-compose.prod.yml` and a production Caddyfile, and test them locally (HO-02).
- **T3** Ryosuke creates the AWS server, DNS records and SSH key (HO-03).
- **T4** Publish the image from CI and let the server fetch updates; put the secrets in the server's `.env` (HO-04, HO-05).
- **T5** Practice a rollback (HO-07).
- **T6** Add the nightly backup and document a tested restore (HO-06).

## Linked issues for live status
None yet.
