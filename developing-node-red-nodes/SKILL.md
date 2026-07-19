---
name: developing-node-red-nodes
description: Use when creating, modifying, debugging, testing, documenting, packaging, reviewing, or releasing Node-RED custom nodes, including runtime .js files, editor .html files, configuration nodes, lifecycle resources, admin endpoints, example flows, and npm packages.
---

# Developing Node-RED Nodes

## Overview

Treat a Node-RED node as one synchronized contract across runtime behavior, editor configuration, lifecycle, help, tests, examples, and npm packaging. Make the smallest complete change and support every claim with reproduced behavior or an authoritative source.

## Work Evidence-First

1. Read applicable repository instructions, `package.json`, the smallest relevant source and tests, and recent related changes.
2. Check current official Node-RED documentation when runtime, editor, packaging, security, or compatibility behavior may have changed.
3. If the user authorizes historical-context research and the platform exposes it, restrict conversation queries to the repository or topic in scope. Treat conversation claims as leads, then verify them against code, tests, commits, and current documentation.
4. Classify findings as reproduced defect, documented limitation, environment failure, compatibility risk, or speculation. Do not promote one category into another.
5. Reproduce a reported bug on the real path before editing. Trace all callers and sibling paths; fix the shared root cause.

## Map the Change Surface

| Surface | Inspect when relevant |
|---|---|
| Runtime | Node constructor, input handler, message shape, errors, status, resources, close handler |
| Editor | Registered type, `defaults`, credentials, template controls, edit hooks, validation, help |
| Shared state | Configuration-node ownership, consumers, reconnect/reload behavior, teardown |
| HTTP | Admin or node routes, permissions, input validation, response bounds |
| Public usage | README, node help, examples, migration notes, troubleshooting, changelog |
| Package | `package.json` Node-RED map, dependencies, engines, published file set, license |
| Verification | Focused runtime tests, UI tests, integration, package install, compatibility, coverage |
| Release | CI/tag workflow, version, dry run, audits, release notes |

Search for every user-facing label and option before changing it. A runtime option is incomplete if old flows, the editor, help, and tests disagree.

## Follow the Change Workflow

1. State the historical behavior and compatibility decision, including missing-property behavior for existing flows.
2. Decide failure atomicity before coding: whether partial output is allowed, what state survives failure, and which errors are recoverable.
3. Add one focused test that fails for the intended reason.
4. Implement the minimum root-cause fix using Node-RED and Node.js native APIs or existing dependencies.
5. Synchronize every affected surface from the map.
6. Run the narrow check first, then all required broader checks.
7. Review the final diff for accidental artifacts, stale documentation, and unsupported claims.

## Preserve Runtime Contracts

- Call `RED.nodes.createNode(this, config)` before using node features.
- Receive with `(msg, send, done)`. Preserve incoming message properties. Use the supplied `send`; use the established compatibility fallback only when supported versions require it.
- When emitting multiple independently mutable messages, clone the incoming message for each output. Preserve ordering deliberately.
- Call `done()` exactly once after completion. On failure call `done(error)` when available; otherwise use `node.error(error, msg)`. Keep warn/drop behavior distinct from catchable errors.
- Put preprocessing, normalization, conversion, validation, and construction inside the same guarded error boundary so malformed input follows the configured policy.
- For framed or batched input, continue after a recoverable item error only when the parser has advanced safely. Never silently discard valid trailing items.
- Keep diagnostics bounded on hot or attacker-controlled paths. Avoid serializing entire schemas, payloads, or remote responses into warnings.
- Treat status changes as observable runtime events. Avoid redundant status updates on busy paths.

## Own Shared State and Lifecycle

- Use a configuration node for genuinely shared connections or state. Keep instance state isolated unless sharing is intentional.
- Define the owner of timers, watchers, sockets, listeners, correlations, retries, and cached state.
- Register `close` handling that cancels pending work, removes listeners/routes, closes resources, and settles outstanding operations promptly. Prevent callbacks from mutating a closed node.
- Preserve last-known-good shared state during failed reload or reconnect attempts. Publish new state only after complete validation succeeds.
- Replace state references atomically when consumers cache by identity.

For file watching:

- Watch every resolved dependency, not only the configured root file.
- Expect duplicate, missing-filename, `change`, and `rename` events. Account for delete-then-recreate and delayed replacement saves.
- Prefer watching the containing directory and filtering by basename when the watched pathname may be replaced.
- Debounce event bursts, but do not assume a short debounce bridges a missing-file gap.
- Keep watchers alive after a failed reload, report failure without reporting success, and retain the previous valid state.
- Handle watcher errors, close/drop failed handles, rebuild the watcher set after a successful dependency-graph change, and close all watchers and timers on node shutdown.

## Keep the Editor Compatible

- Register the same node type in runtime and editor files.
- Add every editable property to `defaults` and provide a matching `node-input-<property>` control; use `node-config-input-<property>` for configuration nodes.
- Store secrets in Node-RED credentials, never ordinary properties exported with a flow.
- Remember that editor defaults initialize new nodes; they do not migrate old or hand-written flow JSON. Backfill missing properties in edit hooks to the historical runtime default and test reopening a legacy flow.
- Persist both value and type for TypedInput controls; evaluate stored string values with Node-RED utilities where appropriate.
- Use native Node-RED controls, classes, labels, and CSS variables. Preserve keyboard access and meaningful labels.
- Keep help synchronized with actual inputs, outputs, properties, defaults, errors, and examples. For Markdown help, follow the supported help script type and indentation rules for the declared Node-RED range.
- Scope browser assertions to stable semantic elements within the relevant row or dialog. If a test fails only in the full suite, reproduce it in the full suite before dismissing it as flaky.

## Secure Endpoints and External Data

- Apply the narrow Node-RED permission required by each admin endpoint.
- Validate and normalize request input at the boundary. Bound error strings and returned collections.
- Do not expose directory enumeration, credentials, tokens, certificates, authorization headers, or whole third-party error objects.
- Reuse established hop-by-hop and sensitive-header filtering rather than maintaining divergent exclusion lists.
- Treat disconnect/abort signals as lifecycle events and release request-owned resources immediately.

## Test the Right Layer

| Change | Minimum evidence |
|---|---|
| Runtime behavior | Focused node-helper regression, then full runtime suite and lint |
| Editor defaults/control/help | UI persistence assertion; full UI suite; inspect a screenshot for layout changes |
| Legacy-flow compatibility | Load flow JSON with the new property absent and reopen the editor |
| Shared state/lifecycle | Close/redeploy, failure recovery, cleanup, and multiple-consumer tests |
| Admin endpoint | Permission, validation, failure bounds, and real HTTP integration when server behavior matters |
| Examples/package layout | Parse examples, inspect `npm pack`, install the tarball in a clean real Node-RED runtime |
| Compatibility claim | Declared minimum, locked version, and newest release allowed by dependency ranges |
| Coverage claim | Run the coverage command before calling coverage healthy |

Prefer event-driven completion, unique temporary directories, guarded cleanup, and timeouts that fail with useful diagnostics. Avoid shared fixed `/tmp` names and sleeps used as proof that asynchronous work finished.

## Verify the Published Product

- Confirm `package.json` exposes the intended runtime entrypoints under `node-red.nodes`, lists runtime modules in `dependencies`, and declares supported Node.js and Node-RED ranges.
- Inspect the packed file list. Test the produced tarball rather than relying only on the working tree.
- Exercise registration, a representative flow, example paths, and real admin HTTP behavior in a clean Node-RED installation when those surfaces change.
- Separate production dependency audit results from development-tool findings.
- Before a publish dry run, use a new unpublished version. If the registry rejects an already-published version, report that expected collision as a failure and rerun after the authorized version bump.
- Do not infer release success from local tests. Confirm the hosted release workflow and registry result when publication is requested.

## Report Verification Precisely

Use these categories:

- **Passed:** exact command and meaningful result such as test count or coverage.
- **Failed:** exact command, failure, and whether it reflects product code or the environment.
- **Not run:** reason and required follow-up.
- **Substituted:** what ran instead, what it proves, and what remains unverified.

Never flatten an expected failure or substitute into an unqualified verification list. Never claim a visual result from DOM assertions alone, a compatibility range from one installed version, or low adoption from download counts without migration and discovery evidence.

## Maintain This Skill

After a substantial incident, review, or release:

1. Gather authorized, scope-limited conversation history and repository artifacts.
2. Reproduce important claims; note where documentation, tests, tools, or prior agents were wrong.
3. Add guidance only for a repeated, non-obvious, high-impact failure class. Put project-specific commands and facts in repository instructions instead.
4. Generalize names and examples. Replace stale guidance rather than appending exceptions.
5. Re-run realistic trigger and non-trigger scenarios across intended AI providers when practical.
6. Validate frontmatter and links, scan for provider-specific assumptions and placeholders, and keep the skill below 500 lines.

## Common Mistakes

| Mistake | Correction |
|---|---|
| Trusting help text as behavioral evidence | Reproduce the behavior and correct both code and docs |
| Adding an editor default only | Backfill and test old flow JSON |
| Catching only the final conversion call | Guard the entire input preparation pipeline |
| Breaking after a recoverable framed-item error | Continue only when reader progress is proven |
| Watching a replaceable file inode | Watch its directory, filter events, and preserve last-good state |
| Passing a focused UI test | Re-run the full suite when suite order caused the failure |
| Testing the working tree only | Pack, install, and run the published shape |
| Calling an unavailable check “passed via fallback” | Report the fallback as substituted and keep the original check pending |

## Example: Add a User-Facing Option

For an option that changes one output message into several:

1. Pin historical behavior when the property is absent.
2. Test output count, ordering, message-property preservation, independent clones, malformed middle items, and completion callbacks.
3. Add runtime handling, editor default/control/backfill, help, and focused UI persistence coverage.
4. Update public docs or examples when users need the option to discover or understand the behavior.
5. Run focused runtime and UI checks, full required suites, coverage when claimed, and package integration if published behavior changed.
