# Security

Report vulnerabilities privately through the repository's security advisory form, not in public issues.

## Your responsibilities

The nodes use the credentials and the settings that you give them. They do not secure your Node-RED server or your service account. You are responsible for these points:

- Give the service credentials only the permissions that the flows need.
- In production, turn on `adminAuth` and serve the editor over HTTPS. Give the permission `flows.write` only to users that you trust with the stored credentials.
- Set `credentialSecret` in `settings.js`, and read it from an environment variable. By default, without it, Node-RED stores the generated key in `.config.runtime.json`, in the same user directory as the credentials file. With Node-RED Projects, configure the credential encryption for each project.
- A message can hold secret data. Debug nodes and logs can show it. Remove such Debug nodes from production flows.
- Keep Node.js, Node-RED, and the nodes up to date.

## Rules for this repository

- Secrets live only in Node-RED credentials or environment variables; never in flow exports, examples, tests, logs, screenshots, or issues.
- Inbound listeners bind to loopback by default; TLS verification is on by default.
- Admin endpoints require the narrowest `RED.auth.needsPermission` scope and return bounded, redacted responses.
- `npm audit --omit=dev` must be zero before a release; development-only advisories are tracked in `docs/TESTING.md`.
