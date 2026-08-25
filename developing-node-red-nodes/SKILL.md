---
name: developing-node-red-nodes
description: Develop, modify, debug, test, review, document, package, and release Node-RED custom nodes. Use for Node-RED runtime JavaScript, editor HTML, configuration nodes, credentials, lifecycle resources, admin endpoints, example flows, dependency adapters, test infrastructure, npm packaging, compatibility checks, and release verification. Apply when a task touches a Node-RED node package or its runtime/editor contract.
---

# Developing Node-RED Nodes

Treat each node as one contract spanning runtime behavior, editor UI, lifecycle, help, tests, examples, dependencies, and npm packaging. Give runtime JavaScript and editor HTML equal weight. Make the smallest complete change and support claims with reproduced behavior or authoritative evidence.

Keep project-specific commands, versions, credentials, topology, and release gates in repository instructions rather than this skill.

## Provider Portability

Keep the core skill portable across capable coding agents and hosts. Do not depend on provider-specific model names, orchestration primitives, tool names, hidden system features, or conversation products.

- Express operations by capability: inspect/search files, edit code, run commands/tests, inspect diffs, and consult current documentation when available. Adapt those operations to the host's tools.
- Treat provider-specific metadata as optional integration only; it must not be required to understand or execute `SKILL.md` or its references.
- Keep paths relative to the skill directory and keep all conditional guidance directly reachable from `SKILL.md`.
- If a host lacks a capability needed for a verification step, use the closest safe evidence available and report the limitation rather than inventing success.

## Workflow

1. Read applicable repository instructions, `package.json`, and the smallest relevant source and tests.
2. Read the editor `defaults` and credentials definitions before reasoning about runtime configuration values.
3. Identify affected surfaces and load only the matching reference files below.
4. Reproduce or verify the behavior before editing. Treat historical claims as leads, not evidence.
5. Decide compatibility and failure semantics before implementation. Follow the task/repository compatibility policy; do not add compatibility machinery unless required.
6. Add the smallest causal regression or characterization test that proves the intended behavior.
7. Implement the minimum root-cause fix using Node-RED/Node.js APIs or existing dependencies where practical.
8. Synchronize every affected surface: runtime, editor, help, examples, tests, package metadata, and callers.
9. Run the narrowest useful validation first, then broader checks justified by the changed surface.
10. Review the final diff for stale claims, accidental artifacts, unsupported behavior changes, and incomplete cleanup.

## Load References on Demand

- **Runtime, async work, configuration nodes, shared resources, reconnect, shutdown, or status:** read [references/runtime-lifecycle.md](references/runtime-lifecycle.md).
- **Editor HTML, defaults, validation, TypedInput, credentials, help, accessibility, Playwright UI, or admin endpoints:** read [references/editor-security.md](references/editor-security.md).
- **Tests, CI-only failures, event waits, timeouts, fakes, ports, Docker, or coverage:** read [references/testing-ci.md](references/testing-ci.md).
- **Dependencies, adapters, npm packaging, compatibility matrices, examples, publishing, or release verification:** read [references/dependencies-release.md](references/dependencies-release.md).
- **Uncertain/current Node-RED contracts, research, documentation claims, or skill maintenance:** read [references/research-docs.md](references/research-docs.md).

Do not load every reference by default.

## Core Node-RED Contracts

- Call `RED.nodes.createNode(this, config)` before using node features.
- Keep the runtime and editor registration type identical.
- Preserve incoming message properties unless the node contract explicitly replaces them.
- Use the `send` and `done` contract supported by the package's declared Node-RED range; report async failures through Node-RED rather than unhandled rejections.
- Treat configured/message values as present when they are not `undefined`/`null`; do not accidentally reject valid falsy values such as `0`, `false`, or `""`.
- Evaluate dynamic values at the point their contract requires, not automatically at node construction.
- Give every timer, listener, watcher, socket, child process, correlation, retry, and shared resource one clear owner and clean it up on `close`.
- Use configuration nodes for genuinely shared connections/state and resolve them with `RED.nodes.getNode(...)`.
- Store secrets in Node-RED credentials, not exported flow properties.
- Protect admin endpoints with the narrow required permission, validate inputs at the boundary, and bound/redact returned errors.
- Prefer observable completion over sleeps or polling. Register waits before triggering work and bound operations that can hang.
- Test behavior through parsing, execution, real Node-RED loading, HTTP, browser behavior, or packed artifacts. Do not use raw source-text matching as a proxy for semantic behavior.
- Verify dependency behavior against the installed/resolved version, not memory or an unrelated upstream branch.
- Test the packed tarball when package layout, dependencies, examples, or publish behavior changes.

## Change-Surface Guide

| Surface | Inspect when relevant |
|---|---|
| Runtime | constructor, input handler, message shape, async handoff, errors, status, resources, close |
| Editor | registration, defaults, credentials, controls, edit hooks, validation, help, accessibility |
| Shared state | config-node ownership, consumers, reconnect/redeploy, teardown |
| HTTP | permissions, validation, response bounds, disconnect cleanup |
| Dependencies | installed API, defaults, resolved versions, engines/peers |
| Public usage | README, node help, examples, migration notes, troubleshooting |
| Package/release | `node-red.nodes`, runtime dependencies, engines, packed files, CI, registry |
| Verification | focused tests, editor tests, integration, package install, compatibility, coverage |

Search all user-facing labels, property names, and options before changing them. A change is incomplete when runtime, editor, help, examples, tests, or saved flows disagree unintentionally.

## Verification Reporting

Report verification precisely:

- **Passed:** exact command/check and meaningful result.
- **Failed:** exact command/check, failure, and whether it is product or environment related.
- **Not run:** reason and what remains unverified.
- **Substituted:** what ran instead, what it proves, and what it does not prove.

Never claim visual quality from DOM assertions alone, compatibility from one version, or release success from local tests alone.
