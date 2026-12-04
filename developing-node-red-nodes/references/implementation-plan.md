# Implementation Plan and Handoff

The `general` skill owns the plan format, the tracer bullet, and handoffs. This file adds the Node-RED order. A new package or a dependency major uses a plan file. Keep the plan file out of git. The plan file has the milestone order below and the approval cadence that the maintainer sets.

The tracer bullet for a node is runtime, editor and help, and one focused real-runtime check. For a connection-backed node, do the client viability and lifecycle probes first. Then choose resource ownership. Then implement one node. If more than one node uses the resource, add a config node.

Unless the user requests them, omit clients, config nodes, connection tests, Docker, and release automation for a stateless node. Before you copy templates, reuse the harness and scripts of the repository.

## Milestone order for a new package (lowered risk in practice)

1. Create the package structure and the necessary checks. Add these items:
   - `package.json` (scoped name, license, engines, `node-red` block, `files`, exact pins).
   - `AGENTS.md`.
   - Lint and format.
   - `scripts/check-*.mjs`.
   - CI with job timeouts.
2. Build the harness before features. Use the real Node-RED harness plus a strict fake or the real service. Include a runtime test in every later milestone.
3. Build a config node and one consumer node end to end. Cover ownership, status, close, credentials, help, and an example. Do the full and modified-node redeploy tests here, not at the end.
4. Add the other node types, one per milestone. In the same diff, add runtime tests, the editor contract, help, an example, and a changelog line.
5. Finish the editor with Playwright. Cover persistence, both themes, and wide and narrow trays. Examine the screenshots.
6. Use an integration matrix only for real axes (auth, TLS, topologies). Add capability gating. Make the cloud tier opt-in.
7. Test the pack and install steps. Run `npm pack --dry-run`. Install the tarball into a clean Node-RED. Examine the registry version.
8. Write the docs against the final behavior. Include README, `docs/`, troubleshooting per error code, and changelog.

Do these probes first. They changed designs in real projects:

- library transport support
- `close()` with the server down
- enum presence at runtime
- immutable server-side settings
- fake-versus-real wire format

## Definition of done

In addition to the `general` skill, make sure that runtime, editor, help, and examples agree where affected. Make sure that no orphan resources remain after close or redeploy.

## Dependency changes

Read the targeted API/source for relevant changes. Pin the public shapes that the package uses now with characterization tests. Increase the dependency version. Fix only observed or documented incompatibilities.

The tests can pass on both versions if the major version preserves the API that the package uses. Do not add expected failures that are not real. Choose the package version from actual public compatibility changes and repository policy.
