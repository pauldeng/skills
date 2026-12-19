---
name: developing-node-red-nodes
description: Designs, implements, tests, reviews, and maintains Node-RED custom nodes and packages for Node-RED 5+ on Node.js 24+, including runtime JavaScript, editor HTML, configuration nodes, shared connections, help, examples, tests, and packaging. Use for a new node-red-contrib package or any change to an existing Node-RED node package. Load release guidance only when publishing is in scope.
---

# Developing Node-RED Nodes

Load the `general` skill first. It owns the workflow, planning, tracer bullet, testing policy, cross-model review, orchestration and model roles, documentation style, and reporting. This skill adds only Node-RED rules. For a Node-RED technical decision, the rule here wins over `general`. Scope, authorization, and owner instructions always follow `general`.

Treat runtime, editor, help, examples, and packaging as one public contract. A static checker that reports no errors does not prove correctness.

## Start with the task

Read the package metadata and the smallest source and tests that own the feature. Target Node-RED 5 or newer on Node.js 24 or newer. Do not add or keep compatibility for Node-RED 4 or Node.js 22. Node-RED 5 itself needs Node.js 22.9 or newer. The package minimum is Node.js 24. Preserve the other conventions of a package that already exists.

- **Design:** read [requirements-and-design.md](references/requirements-and-design.md) for the Node-RED decisions. A stateless node needs no connection or config-node architecture.
- **Implement:** read only the references for the affected surfaces below.
- **Fix or review:** reproduce the defect through the real path. If the code is shared (config node, message helper), trace every sibling caller. Then use the matching section of [known-mistakes.md](references/known-mistakes.md).
- **New package or dependency major:** use the milestone order in [implementation-plan.md](references/implementation-plan.md). Do not apply it to other changes in a package that already exists. Local completion does not need a commit, hosted CI, or a release.

## References by affected surface

| Surface | Read |
|---|---|
| Runtime, input errors, async work, shared connections, close/redeploy | [runtime-and-lifecycle.md](references/runtime-and-lifecycle.md) |
| Editor, validators, credentials UI, help, examples, themes | [editor-ui.md](references/editor-ui.md) |
| Runtime harness, browser tests, integration, CI, packaging checks | [testing.md](references/testing.md) |
| Repository documentation, package metadata, CI/release setup, publishing | [docs-and-release.md](references/docs-and-release.md) |
| Working-tree hygiene, evidence classes, sandbox failures, evaluation | [ai-working-agreement.md](references/ai-working-agreement.md) |
| Skill maintenance after a verified reusable lesson | [lessons-log.md](references/lessons-log.md), older entries in [lessons-archive.md](references/lessons-archive.md) |

Read the relevant section. Do not read every reference.

## Core contracts

1. Call `RED.nodes.createNode(this, config)` first. Keep the runtime and editor registered types identical.
2. Preserve message properties. Use `(msg, send, done)` on supported modern runtimes. Guard validation and awaited work together. Complete each input exactly once with `done()` or `done(error)`. Catch receives the code at `msg.error.code`.
3. Decide explicitly how the node handles absence, valid falsy values, override precedence, and invalid input. Editor validation is not runtime validation. Imported flows and messages bypass it.
4. Give every resource and pending operation one owner. Bound startup, requests, and close. Cancel on shutdown. Guard late completion. Remove listeners. If the node uses resources, test partial redeploy.
5. Use a config node only for truly shared state.
6. Use only `async`/`await`. Do not use `.then` chains or `new Promise` in runtime or test code.
   - Wrap callback APIs with `promisify`. Wrap events with `once`/`for await`.
   - Make waits event-driven. Use timers only for deadlines, backoff, and debounce.
   - `scripts/check-async-style.mjs` enforces this rule. A justified exception has an inline `// allow-promise:` or `// allow-timer:` reason.
   - Syntax does not prove that code handles rejections. Still await inside the error boundary.
7. Use only documented Node-RED APIs: `RED.nodes.*`, `RED.util.*`, `RED.httpAdmin` with `RED.auth.needsPermission`, `RED.settings`, `RED.log`, `RED.validators`, `RED.editor.createEditor`, `RED.library`, `RED.notify`. Editor internals, such as the output-map JSON, are not a contract. Use one static output plus a routing field instead of dynamic per-rule outputs.
8. Use Node-RED credentials for secrets. Protect admin routes with `RED.auth.needsPermission`. Bound diagnostics. Redact diagnostics. Preserve editor accessibility.
9. Verify version-sensitive Node-RED APIs against the installed `node-red` source, not only the docs.

## Reusable assets and checks

For a connection-backed node, adapt only the needed parts of `assets/node/`, `assets/test/`, and `assets/repo/`. The client is an explicit loopback stub. Before you claim network behavior, replace the stub. Before you claim network behavior, also test the real transport.

A simple transform can start with only package.json, runtime JS, editor HTML, and one focused test. Copy only scripts wired into the project. `validate-skill.mjs` belongs to this skill, not to generated packages.

- `node scripts/check-package.mjs [dir]` checks local metadata, registration, and packed files. The `--release` option adds publication metadata requirements. It is not the official Flow Library scorecard or a clean-install test.
- `node scripts/check-editor-contract.mjs [dir]` applies advisory source heuristics to conventional static registrations. Investigate warnings. Runtime reads, composite widgets, and validator semantics need execution tests.
- `node scripts/check-async-style.mjs <paths>` is an enforced gate. It is part of `npm run check`. It finds promise chains and constructors in runtime and test code. It also finds sleeps or polling in tests. Exceptions need an inline `allow-*:` reason.
- `node scripts/validate-skill.mjs` checks structure and links only. It does not prove technical guidance, templates, or behavior.

The real Node-RED harness observes deployed flows through admin APIs and comms. Reuse it for runtime integration. Use smaller checks for pure logic. After adaptation, check the template CI and lint, not only `npm run check`.

## Evidence and improvement

Do not claim visual quality from DOM assertions. Do not claim compatibility from one version. Do not claim release success from a dry run. Do not claim token savings from file size.

For a substantial skill change, use [evals/scenarios.md](evals/scenarios.md). Complete realistic tasks independently. Record defects, rework, and total tokens and time. Compare under the same conditions. Without evidence to support a change, do not change the guidance.

## Evolve this skill

1. After a release, a hardening pass, or a review round that found a real defect, append one entry to [lessons-log.md](references/lessons-log.md). The entry has these items: date, package class, symptom, root cause, rule, evidence, and status `logged`. Use the package class, not the package name. The evidence is a test or a commit.
2. If the lesson recurs or has high impact, promote it. Examples of high impact include data loss, crash, leaked secret, or broken release. To promote the lesson:
   - Write one or two lines in the reference that owns the topic.
   - If the lesson describes a defect class, add a row in `known-mistakes.md`.
   - If a tool can detect the defect mechanically, add a rule in a checker script.
   - Mark the entry `promoted`.
3. Generalize names. Keep repository specifics in the repository. Replace stale guidance. Do not append exceptions. Append dated amendments to history. Never rewrite history.
4. Keep `SKILL.md` under 200 lines and each reference under 250. After every edit, run `node scripts/validate-skill.mjs` and `node scripts/test-checkers.mjs`.
5. If a rule changes, run the evals again with a fresh agent. If the fresh agent misses a rule, the rule is misplaced or too abstract.

Authoritative sources to start with: [Node-RED creating nodes](https://nodered.org/docs/creating-nodes/), [Node-RED releases](https://github.com/node-red/node-red/releases), [Flow Library submission](https://flows.nodered.org/add/node), [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/). Use release-tagged source for version-specific claims.
