---
name: developing-node-red-nodes
description: Designs, implements, tests, reviews, and maintains Node-RED custom nodes and packages for Node-RED 5+ on Node.js 24+, including runtime JavaScript, editor HTML, configuration nodes, shared connections, help, examples, tests, and packaging. Use for a new node-red-contrib package or any change to an existing Node-RED node package; load release guidance only when publishing is in scope.
---

# Developing Node-RED Nodes

Treat runtime, editor, help, examples, and packaging as one public contract. Optimize total work to a correct, verified result: reuse proven APIs and tests, decide consequential contracts once, and avoid speculative architecture or repeated research. A short answer or a green static checker alone does not establish correctness.

## Start with the task

Read the request, applicable repository instructions, package metadata, and the smallest owning source/tests. Target Node-RED 5 or newer on Node.js 24 or newer. Do not add or keep compatibility for Node-RED 4 or Node.js 22 (Node-RED 5 itself needs 22.9; the package floor is 24). Preserve an existing package's other conventions.

- **Design:** read [requirements-and-design.md](references/requirements-and-design.md). Produce the smallest implementation-ready contract, resolve consequential unknowns with focused probes, and hand it off once. Do not scaffold an implementation for a design-only request.
- **Implement an accepted design:** reuse its decisions and evidence; read only references for affected surfaces below. Reopen a decision only when requirements or evidence change. A stateless node needs no connection/config-node architecture.
- **Fix or review:** trace the real path and sibling callers, reproduce the suspected defect, then use the matching section of [known-mistakes.md](references/known-mistakes.md). Preserve behavior outside the bug. Add a causal regression check when implementing a fix; keep reviews within their authorized read-only scope.
- **Multi-step work or handoff:** use [implementation-plan.md](references/implementation-plan.md) only when a compact task list or decision handoff helps. Continue authorized work; local completion does not require a commit, hosted CI, or a release.

## References by affected surface

| Surface | Read |
|---|---|
| Runtime, input errors, async work, shared connections, close/redeploy | [runtime-and-lifecycle.md](references/runtime-and-lifecycle.md) |
| Editor, validators, credentials UI, help, examples, themes | [editor-ui.md](references/editor-ui.md) |
| Runtime harness, browser tests, integration, CI, packaging checks | [testing.md](references/testing.md) |
| Repository documentation, package metadata, CI/release setup, publishing | [docs-and-release.md](references/docs-and-release.md) |
| Cross-review, authorization, evidence reporting, multiple agents | [ai-working-agreement.md](references/ai-working-agreement.md) |
| Skill maintenance after a verified reusable lesson | [lessons-log.md](references/lessons-log.md) |

Read the relevant section, not every reference. Keep one canonical decision/evidence record; the implementation AI should receive decisions, public contracts, ownership, acceptance checks, and unresolved risks, not the designer's entire transcript.

## Core contracts

1. Call `RED.nodes.createNode(this, config)` first; keep runtime/editor registered types identical.
2. Preserve message properties; use `(msg, send, done)` on supported modern runtimes. Guard validation and awaited work together; complete each input exactly once with `done()` or `done(error)`. Catch receives the code at `msg.error.code`.
3. Decide absence, valid falsy values, override precedence, and invalid-input behavior explicitly. Editor validation is not runtime validation: imported flows and messages bypass it.
4. Give every resource and pending operation one owner. Bound startup/requests/close; cancel on shutdown, guard late completion, remove listeners, and test partial redeploy when resources are involved.
5. Prefer native APIs and existing dependencies; a config node only for truly shared state. `async`/`await` only: no `.then` chains and no `new Promise` in runtime or test code (wrap callback APIs with `promisify`, events with `once`/`for await`); waits are event-driven, timers only for deadlines, backoff, debounce. `scripts/check-async-style.mjs` enforces it; a justified exception carries an inline `// allow-promise:` or `// allow-timer:` reason. Syntax does not prove rejection handling: still await inside the error boundary.
9. Documented Node-RED APIs only: `RED.nodes.*`, `RED.util.*`, `RED.httpAdmin` with `RED.auth.needsPermission`, `RED.settings`, `RED.log`, `RED.validators`, `RED.editor.createEditor`, `RED.library`, `RED.notify`. Editor internals such as the output-map JSON are not a contract; use one static output plus a routing field instead of dynamic per-rule outputs.
6. Use Node-RED credentials for secrets. Protect admin routes, validate external input, bound/redact diagnostics, and preserve accessibility.
7. Pair consequential behavior changes with the smallest test that distinguishes correct from broken behavior; prove a regression test fails with the fix absent where practical. Run broader checks only when required or justified by the changed surface.
8. Verify uncertain/version-sensitive APIs against official docs and the targeted installed source. Record version and evidence once; recheck when the version or relevant contract changes.

## Reusable assets and checks

For a connection-backed node, adapt only the needed parts of `assets/node/`, `assets/test/`, and `assets/repo/`. The client is an explicit loopback stub: replace it and test the real transport before claiming network behavior. A simple transform can start with just package.json, runtime JS, editor HTML, and one focused test. Copy only scripts wired into the project; `validate-skill.mjs` belongs to this skill, not generated packages.

- `node scripts/check-package.mjs [dir]`: local metadata, registration, and packed-file sanity checks; `--release` adds publication metadata requirements. It is not the official Flow Library scorecard or a clean-install test.
- `node scripts/check-editor-contract.mjs [dir]`: advisory source heuristics for conventional static registrations. Warnings need investigation; runtime reads, composite widgets, and validator semantics require execution tests.
- `node scripts/check-async-style.mjs <paths>`: enforced gate (part of `npm run check`) for promise chains and constructors in runtime and test code and for sleeps or polling in tests; exceptions need an inline `allow-*:` reason.
- `node scripts/validate-skill.mjs`: structure/links only; does not prove technical guidance, templates, or behavior.

The real Node-RED harness observes deployed flows through admin APIs and comms. Reuse it for runtime integration; use smaller checks for pure logic. Check template CI and lint after adaptation, not merely `npm run check`.

## Evidence and improvement

Report **Passed**, **Failed**, **Not run**, or **Substituted**, with commands and practical limits. Do not claim visual quality from DOM assertions, compatibility from one version, release success from a dry run, or token savings from file size.

For a substantial skill change, use [evals/scenarios.md](evals/scenarios.md): independently complete realistic tasks, record defects/rework and total tokens/time, and compare under the same conditions. Change guidance only when evidence supports it.

## Evolve this skill

1. After a release, a hardening pass, or a review round that found a real defect, append one entry to [lessons-log.md](references/lessons-log.md): date, package class (not name), symptom, root cause, rule, evidence (test or commit), status `logged`.
2. Promote a lesson when it recurs or has high blast radius (data loss, crash, leaked secret, broken release): one or two lines in the owning reference, a row in `known-mistakes.md` if it is a defect class, a rule in a checker script if it is mechanically detectable; mark the entry `promoted`.
3. Generalise names; repository specifics stay in the repository. Replace stale guidance instead of appending exceptions; append dated amendments to history, never rewrite it.
4. Keep `SKILL.md` under 200 lines and each reference under 250; run `node scripts/validate-skill.mjs` and `node scripts/test-checkers.mjs` after every edit.
5. When a rule changes, re-run the evals with a fresh agent; a rule the fresh agent misses is misplaced or too abstract.

Authoritative starting points: [Node-RED creating nodes](https://nodered.org/docs/creating-nodes/), [Node-RED releases](https://github.com/node-red/node-red/releases), [Flow Library submission](https://flows.nodered.org/add/node), [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/). Use release-tagged source for version-specific claims.
