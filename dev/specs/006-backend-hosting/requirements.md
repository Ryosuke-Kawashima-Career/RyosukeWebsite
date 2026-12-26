# requirements

Draft

## User outcome
The Rust API and database run on the cloud, deploy themselves, and survive a server loss.

## Requirement IDs and observable behavior
- **HO-01** (built) Backend and frontend images are multi-stage and run as a non-root user.
- **HO-02** A production Compose file runs the backend, PostgreSQL with a persistent volume, and Caddy with automatic HTTPS.
- **HO-03** The server exposes only ports 80 and 443 publicly. SSH accepts keys only.
- **HO-04** A merge to `main` with green CI builds and publishes images and updates the server with no manual step.
- **HO-05** Production secrets are never in the repository or in images.
- **HO-06** The database is backed up nightly to storage outside the server, and a restore has been tested.
- **HO-07** A failed release can be rolled back to the previous image.

## Exclusions
ECS, RDS and Terraform (later ideas in the milestones).
