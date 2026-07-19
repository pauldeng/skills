---
name: developing-node-red-nodes
description: Use when creating, modifying, debugging, testing, documenting, packaging, reviewing, or releasing Node-RED custom nodes, including runtime .js files, editor .html files, configuration nodes, lifecycle resources, admin endpoints, example flows, and npm packages.
---

# Developing Node-RED Nodes

## Overview

Treat a Node-RED node as one synchronized contract across runtime behavior, editor UI, lifecycle, help, tests, examples, dependencies, and npm packaging. Give runtime JavaScript and editor HTML equal weight. Make the smallest complete change and support every claim with reproduced behavior or an authoritative source.

## Work Evidence-First

1. Read applicable repository instructions, `package.json`, the smallest relevant source and tests, and recent related changes.
2. Check current official Node-RED documentation when runtime, editor, packaging, security, accessibility, or compatibility behavior may have changed.
3. If historical-context research is authorized and available, restrict it to the repository or topic in scope. Treat conversation claims as leads, then verify them against code, tests, commits, installed dependency source, and current documentation.
4. Classify findings as reproduced defect, documented limitation, environment failure, compatibility risk, or speculation. Do not promote one category into another.
5. Reproduce a reported bug on the real path before editing. Trace all callers and sibling paths; fix the shared root cause.
6. For CI-only failures, reproduce the exact command, supported Node.js version, worker concurrency, and relevant host/container boundary. A local pass on a different version, UID, or resource profile is not equivalent evidence.

## Map the Change Surface

| Surface | Inspect when relevant |
|---|---|
| Runtime | Node constructor, input handler, message shape, async handoffs, errors, status, resources, close handler |
| Editor UI | Registered type, `defaults`, credentials, template controls, edit hooks, validation, conditional rows, help, accessibility |
| Shared state | Configuration-node ownership, consumers, listeners, reconnect/reload behavior, partial redeploy, teardown |
| HTTP | Admin or node routes, permissions, input validation, response bounds, disconnect cleanup |
| Dependencies | Installed API signatures and defaults, resolved versions, deduplication, supported version boundaries |
| Public usage | README, node help, examples, migration notes, troubleshooting, changelog |
| Package/release | Node-RED map, runtime dependencies, engines, packed files, CI/tag workflow, registry result |
| Verification | Focused runtime tests, real editor tests, integration, package install, compatibility, coverage |

Search for every user-facing label and option before changing it. A change is incomplete if runtime, editor UI, help, examples, tests, or old flows disagree.

## Follow the Change Workflow

1. State historical behavior and the compatibility decision, including missing-property behavior and meaningful zero values in existing flows.
2. Decide failure atomicity before coding: whether partial output is allowed, what state survives failure, and which errors are recoverable.
3. Add one focused test that fails for the intended reason.
4. Implement the minimum root-cause fix using Node-RED and Node.js native APIs or existing dependencies.
5. Synchronize every affected surface from the map.
6. Run the narrow check first, then all required broader checks.
7. Review the final diff for accidental artifacts, stale documentation, unsupported claims, and changes to historical records.

## Preserve Runtime Contracts

- Call `RED.nodes.createNode(this, config)` before using node features.
- Receive with `(msg, send, done)`. Preserve incoming message properties. Use the supplied `send`; use the established compatibility fallback only when supported versions require it.
- Establish an async waiter/correlation before `send`, or retain terminal settlement for late waiters. Downstream Node-RED nodes may execute synchronously before `send` returns.
- When emitting independently mutable messages, clone the incoming message for each output and preserve ordering deliberately.
- Call `done()` exactly once after completion. On failure call `done(error)` when available; otherwise use `node.error(error, msg)`. Keep warn/drop behavior distinct from catchable errors.
- Put preprocessing, normalization, conversion, validation, and construction inside the same guarded error boundary. For partial parsing, continue only after proving progress and preserving valid trailing input.
- Preserve valid falsy configuration values such as `0`; use presence/nullish checks instead of `value || default` when zero has meaning. Validate related optional fields as one unit.
- Keep diagnostics bounded on hot or attacker-controlled paths. Avoid serializing entire payloads, schemas, or remote responses into warnings.
- Treat status changes as observable runtime events. Avoid redundant updates on busy paths.

## Own Shared State and Lifecycle

- Use a configuration node for genuinely shared connections or state. Keep instance state isolated unless sharing is intentional.
- Define one owner for every timer, watcher, socket, listener, correlation, retry, cached value, and visible status. Avoid duplicate listeners and reports; fan shared state out deliberately.
- Track long-lived owners with their backing resources. On partial redeploy remove the complete owned set. Close independent sets concurrently while preserving required owner-before-transport ordering; bound shutdown and use a safe forced-disconnect fallback when graceful close can hang.
- Register `close` handling that cancels pending work, removes listeners/routes, closes resources, and settles outstanding operations promptly. Prevent callbacks from mutating a closed node.
- Make startup transactional. After acquiring the first resource, register its cleanup immediately; if any later readiness or setup step fails, unwind everything already acquired before rethrowing.
- Use absolute wall-clock deadlines for requests and shutdown. Socket inactivity timeouts can be defeated by slow trickles; clear deadline timers on every resolve/reject path and handle response abort/error events.
- Keep dependent teardown in one explicit LIFO cleanup path. Stop clients and child processes before the servers or transports they use, make cleanup idempotent, and bound every wait.
- Preserve last-known-good shared state during failed reload or reconnect attempts. Publish fully validated state atomically and replace references when consumers cache by identity.
- When watching replaceable files, watch the stable containing directory, tolerate duplicate/rename/delete-recreate events and missing filenames, rebuild dependency watches after successful reload, retain last-good state on failure, and close every watcher/timer on shutdown.

## Keep the Editor UI Compatible

- Register the same node type in runtime and editor files.
- Add every editable property to `defaults` and provide a matching `node-input-<property>` control; use `node-config-input-<property>` for configuration nodes.
- Store secrets in Node-RED credentials, never ordinary properties exported with a flow.
- Remember that editor defaults initialize new nodes; they do not migrate old or hand-written flow JSON. Backfill missing properties in edit hooks to the historical runtime default and test reopening a legacy flow.
- If a placeholder represents absence, normalize only known semantically empty legacy sentinels such as an empty object in `oneditprepare`; a saved non-empty value must remain untouched.
- Persist both value and type for TypedInput controls; evaluate stored string values with Node-RED utilities where appropriate.
- Initialize conditional rows from stored configuration in `oneditprepare`, then keep them synchronized through control events. Validate both visible and hidden states.
- Use native Node-RED controls, classes, labels, and CSS variables. Use numeric inputs with `min`, `max`, and `step` where applicable, and put units outside the field. Preserve keyboard access, focus behavior, contrast, and meaningful labels.
- Treat editor templates as content injected into a host application. Inspect computed styles when Node-RED CSS or measured inline widths win; scope overrides to the dialog and use `!important` only to override a confirmed host rule. Check both standard and manually enlarged trays, including nested configuration dialogs, for overflow.
- Keep help synchronized with actual inputs, outputs, properties, defaults, errors, and examples. Follow the supported help script type and indentation rules for the declared Node-RED range. Use only markup the editor renders by default; replace unsupported diagram syntaxes with semantic HTML unless the package deliberately supplies a renderer.
- Exercise real edit dialogs with Playwright. Wait for Node-RED's actual loader/readiness condition, not an arbitrary delay; disable telemetry, tours, or other first-run overlays through supported ephemeral test settings.
- Scope browser assertions to stable semantic elements within the relevant row or dialog. Reproduce suite-only failures in the full suite before calling them flaky.
- Inspect a screenshot for layout, spacing, clipping, conditional visibility, theme compatibility, and narrow viewports. DOM assertions alone do not prove visual quality.

## Secure Endpoints and External Data

- Apply the narrow Node-RED permission required by each admin endpoint.
- Validate and normalize request input at the boundary. Bound error strings and returned collections.
- Do not expose directory listings, credentials, tokens, certificates, authorization headers, or whole third-party error objects.
- Treat disconnect/abort signals as lifecycle events and release request-owned resources immediately.

## Verify Adapters and Dependencies

- Check wrapper calls against the installed dependency version's implementation or authoritative API, including argument order, defaults, return shapes, and error behavior.
- Cover public dispatch surfaces with compact table-driven tests plus focused serialization and error-path cases. Test observable delegation contracts rather than fake internals.
- Prefer a dependency's native complete operation over reimplementing its batching, retries, cleanup, or scheduling. Add a wrapper only when the public Node-RED contract requires different behavior.
- For updates, inspect the resolved tree, duplicate runtime copies, peer/engine constraints, and upstream defaults. Do not claim an upstream fix applies when it requires an option the package does not enable.
- Update maintained contracts and current documentation deliberately; do not rewrite historical changelogs, archived plans, or old release records merely to match the new version.

## Test the Right Layer

| Change | Minimum evidence |
|---|---|
| Runtime behavior | Focused real Node-RED regression using the repository's established helper or black-box harness, then full runtime suite and lint |
| Editor control/help/layout | Static contract where useful, real UI persistence, full UI suite, inspected screenshot |
| Legacy-flow compatibility | Load flow JSON with the property absent and reopen its real editor dialog |
| Async handoff/shared lifecycle | Synchronous settlement, close/redeploy, failure recovery, cleanup, and multiple-consumer tests |
| Admin endpoint | Permission, validation, failure bounds, abort cleanup, and real HTTP integration when server behavior matters |
| Dependency adapter | Public dispatch table, exact signatures/defaults, serialization, and errors against the locked version |
| Examples/package layout | Parse examples, inspect `npm pack`, install the tarball in a clean real Node-RED runtime |
| Compatibility claim | Declared minimum, locked version, and newest release allowed by dependency ranges |
| Coverage claim | Run the coverage command before calling coverage healthy |

Prefer event-driven completion, unique temporary directories, guarded cleanup, and timeouts that fail with useful diagnostics. Avoid shared fixed `/tmp` names and sleeps used as proof that asynchronous work finished. For native focused tests, invoke the runner on the file directly; appending a filename to an npm script that already contains a glob may still run the whole suite.

Treat test infrastructure as production code:

- Make fake services reject unknown routes instead of returning generic success.
- Do not assert HTML attribute order. Parse the markup or assert attributes independently.
- A free-port probe has a close-before-bind race; prefer binding port `0` and retaining the listener, or document the residual race.
- For a causal integration claim such as redeploy or restart behavior, temporarily bypass the action and confirm the test fails.
- State bounded observations as bounded. A timeout proves "not observed within the window," not "never."
- If test bodies finish at normal durations but files fail or hang, inspect teardown hooks and open handles before changing assertions. Nonessential deletion of already-disconnected, container-owned temp files may be best-effort; live processes, containers, sockets, and listeners may not.
- Serialize Docker-heavy test files on constrained CI unless measured capacity and isolated resources justify parallelism. Size CI timeouts to include cold startup, cleanup, and diagnostic emission, but do not use larger timeouts as a substitute for finding a hang.

## Verify the Published Product

- Confirm `package.json` exposes the intended runtime entrypoints under `node-red.nodes`, lists runtime modules in `dependencies`, and declares supported Node.js and Node-RED ranges.
- Inspect the packed file list for tests, local configuration, internal documents, certificates, private keys, and other unintended files. Test the tarball rather than relying only on the working tree.
- Exercise registration, a representative flow, example paths, and real admin HTTP behavior in a clean Node-RED installation when those surfaces change.
- Separate production dependency audit results from development-tool findings. Allowlist an unavoidable development advisory by exact identifier and rationale; do not exempt a whole dependency or severity class.
- Before a publish or publish dry run, use an unpublished version. A registry collision is a failed release check, not a passing packaging check.
- Do not infer release success from local tests. Confirm the hosted workflow, registry metadata, integrity/provenance when used, and the installed published artifact.

## Report Verification Precisely

Use these categories:

- **Passed:** exact command and meaningful result such as test count or coverage.
- **Failed:** exact command, failure, and whether it reflects product code or the environment.
- **Not run:** reason and required follow-up.
- **Substituted:** what ran instead, what it proves, and what remains unverified.

Never flatten an expected failure or substitute into an unqualified verification list. Never claim visual quality from DOM assertions alone, compatibility from one installed version, or release success from a local dry run.

## Maintain This Skill

After a substantial incident, review, or release:

1. Gather authorized, scope-limited conversation history and repository artifacts.
2. Reproduce important claims; note where documentation, tests, tools, or prior agents were wrong.
3. Add guidance only for a repeated, non-obvious, high-impact failure class. Put project-specific commands and facts in repository instructions instead.
4. Generalize names and examples. Replace stale guidance rather than appending exceptions.
5. Re-run realistic trigger and non-trigger scenarios across intended AI providers when practical.
6. Validate frontmatter and links, scan for provider/library-specific assumptions and placeholders, and keep the skill below 500 lines.

## Common Mistakes

| Mistake | Correction |
|---|---|
| Sending before an async waiter can observe settlement | Register first or retain terminal settlement for late waiters |
| Fixing cleanup for only the reported node type | Trace sibling owners and fix the shared ownership boundary |
| Adding an editor default only | Backfill and test old flow JSON in the real editor |
| Using `value || default` when zero is valid | Check presence/nullishness explicitly |
| Trusting dependency docs or a review's signature claim | Inspect the installed version and add a dispatch contract test |
| Treating a passed test body as a passed test file | Inspect hooks; cleanup failures can relabel completed tests and hide the final diagnostic |
| Parallelizing container integration by default | Start serialized; increase concurrency only with measured CI headroom and isolated resources |
| Fixing editor wrapping from markup alone | Inspect screenshots, overflow, and computed host styles at standard and enlarged widths |
| Claiming a permanent behavior from a bounded wait | Report the observed window and keep the cause unknown until reproduced or sourced |
| Retrying an editor flake with sleeps | Wait for real Node-RED readiness and remove supported first-run overlays |
| Testing the working tree only | Pack, inspect, install, and run the published shape |
| Calling an unavailable check “passed via fallback” | Report the fallback as substituted and keep the original check pending |

## Example: Add a User-Facing Option

For an option that changes one output message into several:

1. Pin historical behavior when the property is absent or explicitly zero.
2. Test output count, ordering, message-property preservation, independent clones, malformed middle items, synchronous downstream completion, and completion callbacks.
3. Add runtime handling, editor default/control/backfill, conditional-row behavior, help, and real UI persistence coverage.
4. Update public docs or examples when users need the option to discover or understand the behavior.
5. Run focused runtime and UI checks, inspect the dialog visually, run full required suites, and test the packed artifact when published behavior changed.
