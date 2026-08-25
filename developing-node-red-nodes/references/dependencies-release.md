# Dependencies, Packaging, and Release

Read this file when changing adapters, dependency versions, public package metadata, examples, compatibility claims, or release workflows.

## Dependency and Adapter Verification

- Check wrapper calls against the resolved dependency version's authoritative API or installed source: argument order, defaults, return shapes, transforms, and error behavior.
- Reproduce the exact values sent by the editor/runtime. A protocol can be permissive while a client library transform table is exact-match.
- Prefer live/runtime introspection over copied catalogs for pluggable surfaces when the dependency exposes capabilities directly.
- Prefer a dependency's complete native operation over reimplementing its batching, retries, cleanup, or scheduling unless the Node-RED public contract requires different behavior.
- Cover public dispatch with compact table-driven cases plus focused serialization and error-path tests.
- For dependency updates, inspect the resolved tree, duplicate runtime copies, peer/engine constraints, and upstream defaults/options actually enabled by the package.
- Do not claim an upstream fix applies merely because the upstream version contains it; confirm the package configuration reaches the fixed path.
- Treat a client-library major bump as potentially semver-major for the node package when connection options, message shapes, or other user-facing contracts change.

## Package Contract

- Confirm `package.json` exposes intended runtime entrypoints under `node-red.nodes` and lists runtime modules in `dependencies`.
- Declare supported Node.js and Node-RED ranges according to repository policy/current authoritative packaging guidance.
- Keep examples syntactically valid and aligned with current node properties/help.
- Inspect the `npm pack` file list for tests, local configuration, internal documents, certificates, private keys, credentials, and other unintended files.
- Test the tarball rather than relying only on the working tree when package layout/install behavior changes.
- Exercise registration and a representative flow in a clean Node-RED installation when entrypoints, dependencies, or install behavior change.

## Compatibility and Artifact Identity

- Follow explicit task/repository compatibility requirements; do not invent compatibility work.
- When compatibility is required, test the declared minimum and relevant newest allowed versions rather than one convenient local version.
- Treat an external artifact reference as one identity: name plus version/tag plus digest/integrity plus compatibility settings where applicable.
- Validate/install the exact referenced artifact before publishing an example that depends on it.

## Release Verification

- Separate production dependency audit findings from development-tool findings.
- Scope any advisory allowlist to an exact identifier and rationale rather than a broad dependency/severity exemption.
- Use an unpublished version for publish/dry-run checks where registry collisions would otherwise make the result ambiguous.
- Do not infer release success from local tests. Confirm the hosted workflow, registry metadata, integrity/provenance when used, and the installed published artifact.
- Keep historical changelogs/release records historical. Add amendments according to repository convention rather than rewriting past facts to match the present.
