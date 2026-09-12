# Documentation, Packaging, and Release

Read only the sections in scope. A local/private node does not require public repository URLs, a release plan, or publishing automation. Preserve existing project conventions and prior authorization.

## Documentation proportional to the project

For a small node, package metadata, editor help, an example, and a concise README can be sufficient. Maintain one canonical source for each contract. Public help must explain input/output fields, defaults, overrides, meaningful zero, errors, and behavior users must know.

For a larger package, selectively adapt `assets/repo/docs/`: architecture/resource ownership, a reference map, per-node guide, testing, troubleshooting, and release guidance. Do not copy all eight documents by default or duplicate the same contract in each. Keep `AGENTS.md` short with actual commands and links to relevant details; optional `CLAUDE.md` can reference it. Do not impose new authorization or compatibility policy through templates.

Synchronize affected help/examples/docs in the same change. Use executable checks for claims with meaningful machine-verifiable contracts, not tests that only match prose. Keep historical release entries immutable; correct them with a new entry. Temporary plans and evaluation reports follow repository retention policy.

## Package checks

- `node-red.nodes` maps entry files, not necessarily one key per registered type; one entry may register several runtime/editor types.
- Declare tested support ranges and runtime dependencies; do not ship test tools as production dependencies. Use the repository's pin/range policy and update strategy.
- Use a `files` allowlist. Inspect the actual pack manifest: all runtime/editor/library/icons/locales/examples needed must ship, while tests, credentials, caches, and internal agent files stay out.
- `node scripts/check-package.mjs [dir]` checks local package structure; `--release` also requires publication metadata. It is a sanity checker, not the official Flow Library scorecard, a license validator, or a secret scanner. Review warnings.
- For a public package verify scope/name ownership, SPDX license and license file, truthful repository/bugs URLs, `node-red` keyword, support ranges, README/help, and example coverage. Run the current official [Flow Library validation](https://flows.nodered.org/add/node) when publishing there; the rule ids below are what its scorecard reports (source: `node-red-dev-cli/docs`), and `check-package.mjs --release` mirrors them offline.

| Rule | Requirement | Scorecard weight |
|---|---|---|
| P01 | `license` is an SPDX id and `LICENSE` exists | hard fail |
| P02, P03 | `repository` or `bugs` present and matching the hosted repository | warn |
| P04 | scoped name `@scope/node-red-contrib-<name>` (the unscoped name usually belongs to the upstream maintainer) | hard fail |
| P05 | `keywords` includes `node-red` | hard fail |
| P06, P07 | `node-red.version` (`>=5.0.0`) and `engines.node` (`>=24`) declared and satisfiable | warn |
| P08, N01 | package and node type names unique (prefix types with the package short name) | warn |
| N02 | every node type appears in an example flow | warn |
| D01, D02, D03 | at most six runtime dependencies, none known-bad (hard fail), none out of date | warn |
- When package layout/dependencies change, install the actual tarball into a clean Node-RED environment and deploy an example. The supplied offline extraction/registration test is narrower: it links workspace dependencies and cannot prove a clean install.

## Release workflow, when requested

Prefer the repository's established release process. If setting up npm trusted publishing, verify [current npm requirements](https://docs.npmjs.com/trusted-publishers/), supported CI provider, CLI version, package visibility, and exact owner/repository/workflow/environment tuple. The supplied GitHub workflow is an optional starting point, not authorization to configure or publish anything.

1. Verify version availability, public compatibility/versioning impact, changelog, relevant tests, audit policy, package manifest, and a clean packed install. A dry run cannot prove OIDC authentication or publication.
2. Ensure the released tag/commit matches the verified tree. Gate that exact revision with the required lint/runtime/editor/service/install checks; add service/topology gates only for supported features. The template's publish job reruns local and editor checks, but real-service and clean-install checks must be added for the adapted product.
3. For trusted publishing grant only the required permissions (`contents: read`, `id-token: write` for the supplied GitHub example), use the registered environment, check tag against package version, and publish with provenance. Do not invent reusable token secrets.
   Bootstrap once, with the user's authorization: the first publish of a new name is manual (`npm login` with 2FA) or a single-use token revoked afterwards; then register the Trusted Publisher with the exact owner, repository, workflow filename, and environment name (renaming the workflow file breaks it; an empty environment field caused a 404 after a successful-looking publish); record the tuple in `docs/RELEASE.md`; then require 2FA and disallow tokens. After bootstrap never publish from an agent session or a laptop.
4. After publication verify from the registry, not the workflow log: `npm view <name>@<version> dist` shows the version and attestations, the released tree hash equals the tested tree (squash-merges change it), and the published package installs into clean Node-RED and deploys an example. Submit/refresh the Flow Library entry if requested.

A broken release requires a new version; do not retag a published version. Deprecation or rollback actions follow user authorization. Never label a local dry run as release success.
