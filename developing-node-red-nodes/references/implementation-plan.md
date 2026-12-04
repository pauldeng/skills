# Implementation Plan and Handoff

The `general` skill owns the plan format, the tracer bullet, and handoffs. This file adds the Node-RED order. A new package or a dependency major uses a plan file (kept out of git) with the milestone order below and the approval cadence the maintainer sets.

The tracer bullet for a node is runtime, editor and help, and one focused real-runtime check. For a connection-backed node, front-load client viability and lifecycle probes; then choose resource ownership and implement one node; add a config node when sharing requires it. For a stateless node, omit clients, config nodes, connection tests, Docker, and release automation unless requested. Reuse the repository's harness and scripts before copying templates.

## Milestone order for a new package (lowered risk in practice)

1. Skeleton and gates: `package.json` (scoped name, license, engines, `node-red` block, `files`, exact pins), `AGENTS.md`, lint and format, `scripts/check-*.mjs`, CI with job timeouts.
2. Harness before features: the real Node-RED harness plus a strict fake or the real service; every later milestone lands with a runtime test.
3. Config node and one consumer node end to end: ownership, status, close, credentials, help, example; full and modified-node redeploy tests here, not at the end.
4. Remaining node types, one per milestone, each with runtime tests, editor contract, help, example, and changelog line in the same diff.
5. Editor polish with Playwright: persistence, both themes, wide and narrow trays, screenshots inspected.
6. Integration matrix only for real axes (auth, TLS, topologies); capability gating; opt-in cloud tier.
7. Packaging rehearsal: `npm pack --dry-run`, tarball into a clean Node-RED, registry version check.
8. Docs written against the final behaviour: README, `docs/`, troubleshooting per error code, changelog.

Front-load the probes that changed designs in real projects: library transport support, `close()` with the server down, enum presence at runtime, immutable server-side settings, fake-versus-real wire format.

## Definition of done

In addition to the `general` skill: runtime, editor, help, and examples agree where affected, and no orphan resources remain after close or redeploy.

## Dependency changes

Read the targeted API/source for relevant changes; pin existing public shapes with characterization tests. Bump and fix only observed or documented incompatibilities. Tests may stay green when a major preserves the used API; do not manufacture expected failures. Choose the package version from actual public compatibility changes and repository policy.
