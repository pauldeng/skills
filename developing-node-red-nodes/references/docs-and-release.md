# Documentation, Packaging, and Release

Read only the sections in scope. A local/private node does not need public repository URLs, a release plan, or publication automation. Preserve the conventions of the project and prior authorization.

## Documentation proportional to the project

For a small node, these can be sufficient: package metadata, editor help, an example, and a concise README. Maintain one canonical source for each contract. Public help must explain input/output fields, defaults, overrides, meaningful zero, errors, and behavior that users must know.

For a larger package, selectively adapt `assets/repo/docs/`: architecture/resource ownership, a reference map, per-node guide, tests, troubleshooting, and release guidance. Do not copy all eight documents by default. Do not duplicate the same contract in each. Keep `AGENTS.md` short, with actual commands and links to relevant details. Optional `CLAUDE.md` can refer to it. Do not impose new authorization or compatibility policy through templates.

Adapt the user responsibilities in [SECURITY.md](../assets/repo/SECURITY.md).

In the same change, synchronize affected help/examples/docs. For claims with meaningful machine-verifiable contracts, use executable checks. Do not use tests that only match prose for those claims. Keep historical release entries immutable. Correct them with a new entry. Temporary plans and evaluation reports follow the repository retention policy.

## Package checks

- `node-red.nodes` maps entry files, not necessarily one key per registered type. One entry can register several runtime/editor types.
- Declare tested support ranges and runtime dependencies. Do not ship test tools as production dependencies. Use the pin/range policy and update strategy of the repository.
- Use a `files` allowlist. Examine the actual pack manifest. Ship all runtime/editor/library/icons/locales/examples that the package needs. Keep tests, credentials, caches, and internal agent files out.
- `node scripts/check-package.mjs [dir]` checks local package structure. `--release` also needs publication metadata. It is not the official Flow Library scorecard, a license validator, or a secret scanner. Review warnings.
- For a public package, make sure that these items are correct:
  - scope/name ownership
  - SPDX license and license file
  - truthful repository/bugs URLs
  - `node-red` keyword
  - support ranges
  - README/help
  - example coverage
- When you publish to the Flow Library, run the current official [Flow Library validation](https://flows.nodered.org/add/node).
- The rule ids below are what its scorecard reports (source: `node-red-dev-cli/docs`). `check-package.mjs --release` mirrors them offline.

| Rule | Requirement | Scorecard weight |
|---|---|---|
| P01 | `license` is an SPDX id and `LICENSE` exists | hard fail |
| P02, P03 | `repository` or `bugs` present and matching the hosted repository | warn |
| P04 | scoped name `@scope/node-red-contrib-<name>`. The unscoped name usually belongs to the upstream maintainer. | hard fail |
| P05 | `keywords` includes `node-red` | hard fail |
| P06, P07 | `node-red.version` (`>=5.0.0`) and `engines.node` (`>=24`) declared and satisfiable | warn |
| P08, N01 | package and node type names unique. Prefix types with the package short name. | warn |
| N02 | every node type appears in an example flow | warn |
| D01, D02, D03 | at most six runtime dependencies, none known-bad, none out of date. A known-bad dependency is a hard fail. | warn |
- When package layout/dependencies change, install the actual tarball into a clean Node-RED environment. Deploy an example. The supplied offline extraction/registration test is narrower. It links workspace dependencies and cannot prove a clean install.

## Release workflow, when requested

Prefer the established release process of the repository. If you set up npm trusted publishing, verify the setup against these items:

- [current npm requirements](https://docs.npmjs.com/trusted-publishers/)
- supported CI provider
- CLI version
- package visibility
- exact owner/repository/workflow/environment tuple

The supplied GitHub workflow is an optional template. It is not authorization to configure or publish anything.

1. Verify these items:
   - Version availability.
   - Public compatibility/versioning impact.
   - Changelog.
   - Relevant tests.
   - Audit policy.
   - Package manifest.
   - A clean packed install.

   A dry run cannot prove OIDC authentication or publication.
2. Make sure that the released tag/commit matches the verified tree. Run the necessary lint/runtime/editor/service/install checks on that exact revision. Only after all necessary checks pass, release that revision. For supported features only, add service/topology checks. Only after these checks pass too, release.

   The publish job of the template reruns local and editor checks. For the adapted product, add real-service and clean-install checks.
3. For trusted publishing, do these actions:
   - Grant only the necessary permissions (`contents: read`, `id-token: write` for the supplied GitHub example).
   - Use the registered environment. In GitHub Actions, the first run that names an environment creates it with no protection if it does not exist. Before that run, make sure that the environment exists and has the approved protection rules. Do this check again after a rename.
   - Compare the tag with the package version.
   - Publish with provenance.
   - If the owner wants the tarball on a GitHub Release that is not immutable, pack it once. Publish that file. Then upload the same file with `gh release upload`. The publish job needs `contents: write`, `id-token: write`, and `GH_TOKEN`. Job permissions replace the workflow permissions.
   - Do not invent reusable token secrets.

   For trusted publishing, bootstrap once, with the authorization of the user. Do these steps in order:
   1. Make the first publish of a new name manually (`npm login` with 2FA) or with a single-use token. If you used a single-use token, revoke it after publication.
   2. Register the Trusted Publisher with the exact owner, repository, workflow filename, and environment name.
   3. Record the tuple in `docs/RELEASE.md`.
   4. Make 2FA mandatory.
   5. Disallow tokens.

   A rename of the workflow file breaks the registration. An empty environment field caused a 404 after a publish that looked successful. After bootstrap, never publish from an agent session or a laptop.
4. After publication, examine the registry, not the workflow log. Do these actions:
   - Run `npm view <name>@<version> dist`. Examine the version and attestations.
   - Make sure that the released tree and the tested tree have the same hash. A squash-merge changes the tree hash.
   - Install the published package into clean Node-RED. Deploy an example.
   - The registry can show the earlier version, or E404 for the new version, for one or two minutes. Retry `npm view` after a delay before you report a failure.

   If requested, submit/refresh the Flow Library entry. After the new version appears on the Flow Library, examine its README links there.

If no other eligible reviewer exists, require pull requests with zero approvals. GitHub does not let an author approve a pull request of the same author. Require the CI job names as status checks.

A broken release needs a new version. Do not retag a published version. Deprecation or rollback actions follow user authorization. Never label a local dry run as release success.
