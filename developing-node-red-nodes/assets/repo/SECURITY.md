# Security

Report vulnerabilities privately through the repository's security advisory form, not in public issues.

Rules for this repository:

- Secrets live only in Node-RED credentials or environment variables; never in flow exports, examples, tests, logs, screenshots, or issues.
- Inbound listeners bind to loopback by default; TLS verification is on by default.
- Admin endpoints require the narrowest `RED.auth.needsPermission` scope and return bounded, redacted responses.
- `npm audit --omit=dev` must be zero before a release; development-only advisories are tracked in `docs/TESTING.md`.
