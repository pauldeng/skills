# Implementation Plan and Handoff

Use for multi-step changes or a designer-to-implementer handoff. A small fix or simple node uses a short task list. A new package or a dependency major uses a plan file (kept out of git) with the milestone order below and the approval cadence the maintainer sets.

## Minimal plan

1. Link the accepted contract and existing evidence; list only unresolved consequential questions.
2. Implement one complete vertical slice: runtime, editor/help, and a focused behavioral check.
3. Add only remaining requested capabilities and the tests their risks require.
4. Verify affected surfaces, inspect the final diff, and report evidence and limits.

For a connection-backed node, front-load client viability and lifecycle probes; then choose resource ownership and implement one node; add a config node when sharing requires it. For a stateless node, omit clients, config nodes, connection tests, Docker, and release automation unless requested. Reuse the repository's harness and scripts before copying templates.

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

- Requested behavior works; runtime/editor/help/examples agree where affected.
- Regression checks distinguish the fixed behavior; characterization checks preserve intentional behavior.
- Required checks ran on the final tree, or limitations are explicit.
- No orphan resources, accidental artifacts, unsupported claims, or unrelated changes.
- The result is reviewable. A commit, push, hosted CI run, or publication is required only if part of the authorized task.

## Dependency changes

Read the targeted API/source for relevant changes; pin existing public shapes with characterization tests. Bump and fix only observed or documented incompatibilities. Tests may stay green when a major preserves the used API; do not manufacture expected failures. Choose the package version from actual public compatibility changes and repository policy.

## Preserve work across handoffs

Record current state, chosen contracts, evidence locations, completed checks, and open risks once. The implementer uses that record rather than repeating discovery. If agents work in parallel, define shared interfaces and disjoint ownership first, serialize shared infrastructure, then reconcile the complete change.
