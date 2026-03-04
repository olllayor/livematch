# Security Policy

## Supported versions

Security fixes are applied to the `main` branch.

## Reporting a vulnerability

Do not open public GitHub issues for security-sensitive bugs.

Report security issues through a private GitHub security advisory or by
contacting the repository owner directly on GitHub. Include:

- a concise description of the issue
- reproduction steps
- impact assessment
- any proposed mitigation

The maintainer will acknowledge receipt as soon as practical and work toward a
fix before public disclosure.

## Scope notes

Please report:

- server-side request handling flaws
- exposed secrets or configuration leaks
- dependency vulnerabilities with real project impact
- injection, access control, or SSRF-style issues

Please do not report:

- upstream SportSRC outages or routine schema drift unless they create a security issue
- legal or content-policy concerns about third-party embeds
- generic rate-limit complaints without a concrete abuse path
