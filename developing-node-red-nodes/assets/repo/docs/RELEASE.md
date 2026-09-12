# Release

## One-time bootstrap

1. Confirm the scoped name is free: `npm view @your-scope/node-red-contrib-acme`.
2. First publish manually with 2FA (or a single-use token, revoked afterwards).
3. Register the npm Trusted Publisher: owner `<org>`, repository `<repo>`, workflow `release.yml`, environment `release`. Renaming the workflow file breaks it.
4. Require 2FA and disallow tokens on the package. Protect `main` (required checks; a solo maintainer needs no required reviews).

## Every release

1. Bump version, move CHANGELOG `Unreleased` entries, `npm view <name> versions` shows the new version is unpublished.
2. `npm run lint && npm run format:check && npm test && npm run test:e2e && npm run check:release`; add real-service tests for the adapted client, and install the actual tarball into clean Node-RED.
3. `npm audit --omit=dev` zero; full audit reviewed against `docs/TESTING.md`.
4. `npm pack --dry-run` inspected; `npm publish --dry-run`.
5. PR to `main`; CI green; tag `v<version>`; publish a GitHub Release; approve the `release` environment.
6. Verify: `npm view <name>@<version> dist` shows attestations; install into a clean Node-RED 5 and deploy one example; refresh flows.nodered.org.

## Recovery

Broken release: publish a new patch, never retag. Harmful release: `npm deprecate`.
