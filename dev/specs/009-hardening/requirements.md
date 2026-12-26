# requirements

Draft

## User outcome
The live site is safe, fast and accessible, and Ryosuke hears about problems before visitors do.

## Requirement IDs and observable behavior
- **HD-01** Responses carry a full Content Security Policy, HSTS and `X-Content-Type-Options`.
- **HD-02** Public API routes are rate limited.
- **HD-03** Known vulnerable dependencies are reported automatically for Rust and npm.
- **HD-04** Ryosuke is alerted when the site is down, and backend errors are logged without secrets.
- **HD-05** Pages have no serious accessibility problems.
- **HD-06** Pages stay fast despite the embeds.
- **HD-07** A privacy note explains that LinkedIn embeds may set cookies.

## Exclusions
Analytics dashboards.
