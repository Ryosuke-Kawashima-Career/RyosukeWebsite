# acceptance

- **HO-01** Given both images, then `docker run --rm --entrypoint id <image>` does not print `uid=0`.
- **HO-02** Given a server reboot, then the API answers over HTTPS and the data is still there.
- **HO-03** Given a port scan from outside, then only 80, 443 and any restricted SSH port respond. PostgreSQL does not.
- **HO-04** Given a merged backend change, then the live API shows it without a manual step.
- **HO-05** Given a search of the repository and image history, then no production secret appears.
- **HO-06** Given last night's backup, then restoring it to an empty database returns the same number of posts.
- **HO-07** Given a bad release, then redeploying the previous tag restores the API.
