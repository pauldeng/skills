---
name: developing-node-red-nodes
description: Use when creating, modifying, debugging, testing, documenting, packaging, reviewing, or releasing Node-RED custom nodes, including runtime .js files, editor .html files, configuration nodes, lifecycle resources, admin endpoints, example flows, and npm packages.
---

# Developing Node-RED Nodes

## Overview

Treat a Node-RED node as one synchronized contract across runtime behavior, editor UI, lifecycle, help, tests, examples, dependencies, and npm packaging. Give runtime JavaScript and editor HTML equal weight. Make the smallest complete change and support every claim with reproduced behavior or an authoritative source.

Keep this skill AI-provider neutral. Do not mention one agent, vendor, host command, or conversation product as the intended reader. Write for any capable coding agent that can read files, run commands, browse current docs when allowed, and edit a repository. Put project-specific facts, credentials, command lists, dependency pins, and release gates in the target repository's own instructions, not here.

## Research and Validate

1. Research before changing fragile or time-sensitive behavior. Use official Node-RED, Node.js, npm, browser, and dependency documentation first; use source code or installed package code when documentation is incomplete.
2. Think from the real contract outward: runtime behavior, editor persistence, existing flows, package installation, and user documentation. A change that only passes a pure helper test can still be wrong in Node-RED.
3. Write the smallest causal check that fails when the claimed behavior is broken. Prefer parsing or executing editor HTML, loading a real Node-RED runtime, installing a packed tarball, or inspecting a screenshot. Do not substitute source-text presence or a nearby proxy for behavior.
4. Validate after edits with the repository's own commands first, then with any broader checks needed by the changed surface. Report substitutions and skipped checks plainly.

## Challenge the Requirement

A requirement is a hypothesis about what will help, formed before the code was read. It can be wrong, and implementing it faithfully anyway produces working code that solves the wrong problem — the most expensive outcome available, because it passes review.

- Read the requirement against the code before accepting it. When the codebase already solves the problem, already solves a superset of it, or shows why the proposed approach cannot work, say so before building.
- When you disagree, say it once, plainly, with evidence: what was asked, what the code shows, what you recommend instead, and what the alternative costs. Then follow the decision. Re-arguing a settled point wastes the reviewer's attention; staying silent the first time wastes their week.
- Separate "this requirement is wrong" from "this requirement is unfamiliar". Verify before dissenting — an odd-looking constraint is often a scar from a real incident, and the comment explaining it may be the only record.
- A request that would delete tests, weaken a check, or skip verification needs confirmation rather than compliance. State precisely what coverage is lost, then let the human decide.
- Apply the same scepticism to your own earlier findings. A review item that does not survive re-measurement should be withdrawn out loud, not quietly implemented because it was already promised.
- Ask when the answer changes what you build and you cannot derive it. Do not ask in order to hand back a decision you are equipped to make.

## Design Simply, and Reuse What Exists

- Prefer the simplest construction that satisfies the requirement and its stated failure modes. Complexity must be paid for by a requirement — not by symmetry, anticipated need, or the shape of a familiar pattern.
- Do not add an abstraction with one implementation, configuration for a value that never varies, or indirection that only forwards. Each charges every future reader and returns nothing until a second case exists.
- Reach for the platform first: the standard library, then a dependency already present, then existing code in this repository, and only then something new. Re-implementing a primitive the runtime already ships is a defect carrying permanent maintenance cost, not a neutral style choice.
- Before designing anything non-trivial, look at how mature, widely-used projects in the same ecosystem solved it, and adopt their shape unless you can state why it does not fit. Conventional structure is cheaper to review, cheaper to hand over, and has already absorbed failure modes you have not met.
- Deduplicate by the rule in the change workflow below: merge identical copies that must move together, not code that merely rhymes.
- Deleting code is a legitimate and preferred outcome. Prefer removing a special case to generalizing it.

## Work Economically

Context is a budget, and spending it badly is a common way a capable agent produces a worse result than it could have.

- Answer a yes/no question with the cheapest command that yields it. `grep -c`, `diff -q`, `wc -l`, and a targeted `sed -n` range settle most questions without pulling a file into context. Read a whole file when you must reason about it, not to check whether something is present.
- Measure before asserting. Claims about duplication, size, dead code, or "nothing uses this" are cheap to verify and expensive to get wrong; a review built on recollection will contain findings that do not survive a `diff`.
- Commit each verified checkpoint. Uncommitted work is the only work that cannot be recovered — from a revert, a crash, or a lost session — and re-deriving it is the most expensive failure available. Commit when a coherent unit passes its checks, not when the whole task ends.
- Run the narrowest check that can fail first; run the full gate once, at the end. A full-suite run to learn what one test file would have told you is pure cost.
- Do not re-read a file to confirm an edit landed. An edit tool reports its own failure.
- Prefer one command that answers several questions to several that each answer one.

## Document in Layers

Instruction files an agent loads unprompted — `AGENTS.md`, its vendor-specific equivalents, and their nested per-package variants — are a per-request tax: every token is paid on every task, relevant or not. Models follow on the order of a couple of hundred instructions reliably, so a file that buries twenty rules in prose gets worse compliance than one that states them plainly and links the rest.

- Keep the rule where it always loads; move the reasoning to a linked file read on demand. A rule an agent has not loaded is a rule it will break, so compress the justification, never the instruction. One imperative line each, plus a pointer to the file explaining what each prevents.
- Before moving content out, confirm the destination actually receives it. Reasoning that exists in only one place is knowledge, not duplication — relocating it is a move, and deleting it because it "should already be" in the architecture document loses it silently.
- Do not inventory the file system. Paths drift, and a stale path is worse than none. State the convention that governs where code goes and why it matters; let the reader list the directory.
- Prefer role-based links to a table of contents: name what each document answers, so a reader can decide whether to open it without opening it.
- Say things once. Guidance repeated in a root file, a nested file, and a code comment drifts into three versions that disagree. Keep one home and reference it.
- After renaming or removing a heading, search the whole repository — documents, source comments, tests — for the old name. A cross-reference to a section that no longer exists teaches an agent to distrust the map.
- Apply to prose the test you would apply to code: is this needed on every visit, or only when touching one surface? The second belongs behind a link.

## Authoritative References

Check current versions when compatibility, packaging, editor behavior, or public claims matter:

- Node-RED creating nodes index and linked runtime/editor contracts: https://nodered.org/docs/creating-nodes/
- Node-RED packaging: https://nodered.org/docs/creating-nodes/packaging
- Node-RED releases and newly introduced features: https://nodered.org/blog/
- Node-RED source and editor patterns: https://github.com/node-red/node-red
- Node.js events and native test runner: https://nodejs.org/api/events.html and https://nodejs.org/api/test.html
- npm package manifest and publish behavior: https://docs.npmjs.com/files/package.json/
- Agent skill format and progressive disclosure: https://learn.chatgpt.com/docs/build-skills and https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices

## Work Evidence-First

1. Read applicable repository instructions, `package.json`, the smallest relevant source and tests, and recent related changes.
2. Read the editor `defaults` block (values, `required`, credentials) before reasoning about a property's runtime value. Defaults and required flags live in the editor template, not the runtime file, and shape which real-world inputs exist.
3. Check current official contracts when runtime, editor, packaging, security, accessibility, or compatibility may have changed. Pin upstream references to the targeted release; a default branch does not prove a versioned claim.
4. Treat conversation and historical claims as leads. Verify them against scoped code, tests, commits, installed source, and current documentation before accepting or rejecting them.
5. Classify findings as reproduced defect, documented limitation, environment failure, compatibility risk, or speculation. Do not promote one category into another.
6. Reproduce the bug on the real path before editing; platform defaults may already handle it. Trace all callers and sibling paths, then fix the shared root cause.
7. Confirm hooks, formatters, and CI steps actually execute what documentation claims; configuration files can exist without being wired in.
8. For CI-only failures, reproduce the exact command, supported Node.js version, concurrency, and host/container boundary; a different local environment is not equivalent evidence.
9. For CI-only timeouts involving Node-RED processes, browsers, or containers, check contention before product code. Serialize constrained CI paths unless measured capacity and isolated resources justify parallelism.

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

1. State historical behavior and the compatibility decision, including absent properties and meaningful falsy values. For coercion or dispatch changes, trace and characterize `undefined`, `null`, `0`, `false`, `""`, `[]`, `{}`, and representative valid values before rewriting.
2. When semantics are ambiguous, preserve every behavior outside the reproduced bug. Check sibling cases on the same dispatch path; an odd-looking expectation may be a deliberate compatibility guardrail.
3. Decide failure atomicity before coding: whether partial output is allowed, what state survives failure, and which errors are recoverable.
4. Split work by risk profile: a small runtime bug fix bundled with independent editor or refactoring churn should be separate changes, runtime fix first.
5. Add one focused test that fails for the intended reason; record the expected failure message and, for an indirect or integration check, temporarily bypass the action to prove causality. Characterization tests that pass before and after are appropriate for behavior deliberately preserved.
6. Implement the minimum root-cause fix using Node-RED and Node.js native APIs or existing dependencies. Where correctness rests on a non-obvious invariant (a parse position, an ordering between a flag and a disconnect), state that invariant in a code comment — it is the entire correctness argument.
7. Synchronize every affected surface from the map. Write acceptance criteria and docs against the authoritative source or a live command, not a stale count. When a manual audit discovers drift, turn its method into a standing semantic check when practical. Update docs last, then sweep comments, examples, and source citations for claims invalidated by the change; preserve historical provenance rather than mechanically bumping it.
8. Run the narrow check first, then all required broader checks.
9. Review the final diff for accidental artifacts, stale documentation, unsupported claims, and changes to historical records. Do not label any artifact approved; plans and specs are drafts until a human says otherwise.

Duplication is a judgement, not a count. Before proposing that repeated code be merged:

- Diff the candidates. Byte-identical copies that must change together are a defect: the divergence is invisible to every linter, and the copies drift silently until one behaves differently under a case no test covers. Blocks that merely look similar but are independently tailored to their call sites are not that defect, and merging them behind a union-of-all-options parameter list makes the shared thing harder to read than the copies were.
- When you do merge, diff the **defaults and signatures**, not just the bodies. Two helpers with identical logic and different default timeouts, intervals, or limits will silently change the behavior of every call site that relied on the old default.
- When the platform forbids sharing — editor scripts that cannot import, generated files, a manifest that must restate a value — keep the copies and add a test asserting they are identical. That converts "must remember to edit all of them" into a failing check, at a fraction of the cost and risk of forced deduplication.

## Preserve Runtime Contracts

- Call `RED.nodes.createNode(this, config)` before using node features.
- Receive with `(msg, send, done)`. Preserve incoming message properties. Use the supplied `send`; use the established compatibility fallback only when supported versions require it.
- Establish an async waiter/correlation before `send`, or retain terminal settlement for late waiters. Downstream Node-RED nodes may execute synchronously before `send` returns.
- When emitting independently mutable messages, clone the incoming message for each output and preserve ordering deliberately.
- Await asynchronous input-handler work inside its try/catch. Fire-and-forget failures bypass Catch nodes. Call `done()` only when the side effect completed; test `done(error)` and the absence of unhandled rejections.
- Check the awaits that sit *before* the try block, not only the ones inside it. A readiness or precondition await placed at the top of a handler is the easiest one to leave uncovered, and a rejection there produces the worst outcome available: an unhandled rejection no Catch node sees, with `done()` never called, so the message is silently stranded rather than failed. Either bring it inside the try, or make the awaited helper itself incapable of rejecting and say so where it is defined.
- Call `done()` exactly once after completion. On failure call `done(error)` when available; otherwise use `node.error(error, msg)`. Keep warn/drop behavior distinct from catchable errors.
- Treat a message value as present when it is neither `undefined` nor `null`, not when truthy. Test `0`, `false`, `""`, `[]`, and `{}`. In type dispatch, handle every type or add an explicit default.
- Evaluate dynamic configuration (environment variables, expressions, typed values) at use time, not at node construction — construction-time evaluation freezes values that are supposed to be resolved per use and breaks environment-sourced settings.
- Put preprocessing, normalization, conversion, validation, and construction inside the same guarded error boundary. For partial parsing, continue only after proving progress and preserving valid trailing input.
- Preserve valid falsy configuration values such as `0`; use presence/nullish checks instead of `value || default` when zero has meaning. Validate related optional fields as one unit.
- Keep diagnostics bounded on hot or attacker-controlled paths. Avoid serializing entire payloads, schemas, or remote responses into warnings.
- Treat status changes as observable runtime events. Avoid redundant updates on busy paths.

## Prefer Async/Await and Observable Events

- Use `async`/`await` for all promise-based control flow. Do not write or retain a touched `.then()`, `.catch()`, or `.finally()` chain unless a host boundary cannot await the promise or the chained API carries behavior that `await` would hide or change. Keep the exception at that boundary, state the reason briefly, and route rejection into the host's error contract.
- Drive runtime and test completion from an observable event, callback, response, stream end, process exit, state transition, or returned promise. Do not use `waitFor` polling, `setTimeout`, or sleeps as proof of completion when such a signal exists.
- Use timers only when time is the behavior: deadlines, bounded shutdown, retry backoff, debounce, or a short negative-assertion settle window after the primary signal. Poll only when the external system exposes no usable signal. In either case, state why, use the smallest meaningful interval, impose one absolute deadline, and emit useful timeout diagnostics.
- Make every event wait race-safe and bounded: register before triggering, account for an already-completed state, reject on owner error/exit/close, and remove listeners and deadline resources on every settlement path. Register concurrent waits before awaiting any of them; sequential `events.once()` calls can miss synchronously emitted events.
- Do not assume an outer test runner supplies a deadline. Confirm every caller: native `node:test` defaults to no timeout. Prefer a test-level timeout or an `AbortSignal` shared by the wait and its owner.
- Keep event hot paths incremental. When there are no observers, return before formatting, joining, cloning, or replaying accumulated history. State the time and space complexity of non-trivial callbacks and benchmark suspicious growth; reprocessing all prior data per event is quadratic.
- During diff review, search changed JavaScript for promise chains, timers, sleeps, and poll helpers. Resolve each occurrence or record its concrete exception; do not rely on memory.

## Own Shared State and Lifecycle

- Use a configuration node for genuinely shared connections or state. Keep instance state isolated unless sharing is intentional.
- Resolve configuration-node ids with `RED.nodes.getNode(...)` and fail fast when dangling. Never use the raw id as the object or a missing resolution as a resource key. Distinguish the failure modes rather than collapsing them: a dangling reference is "not deployed", a resolved node whose own configuration failed to validate is "deployed but unusable", and callers — especially admin endpoints — should report those differently.
- A configuration node's constructor runs asynchronously with respect to the deploy that creates it. `RED.nodes.getNode(id)` returns null for a short window after a deploy call returns, so anything keyed on a deployed node — an admin endpoint, a test asserting registration — must wait for an observable signal that the node actually constructed, not assume the deploy response implies it.
- Key shared resources by immutable configuration-node id, using the same key for acquire and release. Keep blocking and subscriber-style consumers dedicated when connection identity affects behavior.
- Let long-lived consumers exit only on close. Retry failures with capped, jittered, nonzero backoff; expose retry status, cancel backoff during close, and set the stop flag before transport teardown.
- External state can disappear. Recover on reconnect and on the specific missing-state error, but first confirm the client does not already supervise it.
- Drive `node.status` from lifecycle events, seed it from current state, and remove status listeners on close.
- Define one owner for every timer, watcher, socket, listener, correlation, retry, cached value, and visible status. Avoid duplicate listeners and reports; fan shared state out deliberately.
- Track owners with their resources and remove the complete set on partial redeploy. Close independent sets concurrently while preserving owner-before-transport ordering; bound shutdown.
- Use bounded graceful close for ready ordinary connections. Force-disconnect blocked, subscriber, or unready connections after setting the stop flag. Await teardown before `done()`.
- Register `close` handling that cancels pending work, removes listeners/routes, closes resources, and settles outstanding operations promptly. Prevent callbacks from mutating a closed node.
- Make startup transactional. After acquiring the first resource, register its cleanup immediately; if any later readiness or setup step fails, unwind everything already acquired before rethrowing.
- Use absolute wall-clock deadlines for requests and shutdown. Socket inactivity timeouts can be defeated by slow trickles; clear deadline timers on every resolve/reject path and handle response abort/error events.
- Keep dependent teardown in one explicit LIFO cleanup path. Stop clients and child processes before the servers or transports they use, make cleanup idempotent, and bound every wait.
- Preserve last-known-good shared state during failed reload or reconnect attempts. Publish fully validated state atomically and replace references when consumers cache by identity.
- When watching replaceable files, watch the stable containing directory, tolerate duplicate/rename/delete-recreate events and missing filenames, rebuild dependency watches after successful reload, retain last-good state on failure, and close every watcher/timer on shutdown.

## Keep the Editor UI Compatible

- Register the same node type in runtime and editor files.
- Runtime and editor files share no code path, so mirrored normalization and validation can silently diverge. Enumerate every editor `validate:` and its runtime counterpart; literal searches miss numeric rules. Execute both sides from one case table with expected results and boundary neighbours. Do not regex-match function source. Require exact agreement when the editor claims runtime validity; otherwise at least prove the editor never accepts a value the runtime rejects.
- Add every editable property to `defaults` and provide a matching `node-input-<property>` control; use `node-config-input-<property>` for configuration nodes.
- Element ids, `defaults` property names, and typedInput hidden-type fields are public API — tests, library integration, and saved flows depend on them. When replacing a widget, keep the id. Keep generated ids free of dots; jQuery parses `#node-input-x.y` as id-plus-class and the selector silently matches nothing.
- Configuration-node references in `defaults` are required by the editor by default (`required: false` is the opt-out) — do not add redundant "required" validation for them; fix the runtime null-dereference instead.
- Store secrets in Node-RED credentials, not exported properties. For legacy secrets, migrate on resave while preserving old flows, and verify through the admin API that exported flows contain no secret.
- For an open-ended vocabulary (command names, event types), prefer an editable input with a `<datalist>` of suggestions over a closed `<select>` — closed enumerations rot against the upstream catalog. Derive the suggestion list from the authoritative source at implementation time.
- Programmatic value-setting does not fire change events; rerun dependent UI updates. Give library-integrated checkboxes/selects explicit string-returning `get`/`set` handlers, and read checkboxes with `.is(":checked")`.
- Dispose editor components deliberately: code editors and their models must be destroyed in both `oneditsave` and `oneditcancel`; deleting the reference leaks one instance per dialog open.
- When one control toggles between input modes, preserve each mode's value in its own buffer — otherwise switching modes clobbers the value the user typed in the other mode.
- Editor code runs on the host's bundled jQuery, icon fonts, and widgets. When raising the supported Node-RED range, audit for APIs the newer bundles removed (deprecated jQuery methods, retired icon classes) — they break silently.
- Remember that editor defaults initialize new nodes; they do not migrate old or hand-written flow JSON. Backfill missing properties in edit hooks to the historical runtime default and test reopening a legacy flow.
- If a placeholder represents absence, normalize only known semantically empty legacy sentinels such as an empty object in `oneditprepare`; a saved non-empty value must remain untouched.
- Persist both value and type for TypedInput controls; evaluate stored string values with Node-RED utilities where appropriate.
- Initialize conditional rows from stored configuration in `oneditprepare`, then keep them synchronized through control events. Validate both visible and hidden states.
- Use native Node-RED controls, classes, labels, and CSS variables. Use numeric inputs with `min`, `max`, and `step` where applicable, and put units outside the field. Preserve keyboard access, focus behavior, contrast, and meaningful labels.
- Give password inputs an explicit `autocomplete` token: normally `new-password` for a node credential being set, and `current-password` only for an actual existing login password. Do not rely on `off`; browsers commonly ignore it for password fields.
- Treat editor templates as host-injected content. Inspect computed styles, scope overrides to the dialog, and use `!important` only against a confirmed host rule. Check narrow, standard, enlarged, and nested dialogs for overflow and composition.
- Confirm static tools inspect content inside the editor file's `text/html` and `text/javascript` script blocks; a clean result on only the wrapper tags proves little. Parse or extract blocks with original locations. Keep contract rules, disable style rules that conflict with Node-RED conventions, and verify embedded-code processors against the current linter major.
- Keep help synchronized with actual inputs, outputs, properties, defaults, errors, and examples. Follow the supported help script type and indentation rules for the declared Node-RED range. Use only markup the editor renders by default; replace unsupported diagram syntaxes with semantic HTML unless the package deliberately supplies a renderer.
- Exercise real edit dialogs with Playwright. Wait for Node-RED's actual loader/readiness condition, not an arbitrary delay; disable telemetry, tours, or other first-run overlays through supported ephemeral test settings.
- Replace fixed Playwright waits with observable editor state, including animation completion. After changing waits, run the full e2e suite; a focused pass can hide another dialog race.
- Scope browser assertions to stable semantic elements within the relevant row or dialog. Reproduce suite-only failures in the full suite before calling them flaky.
- Inspect screenshots across smaller and larger editor sizes for layout, spacing, clipping, conditional visibility, theme compatibility, and visual polish. DOM assertions alone do not prove visual quality.

## Secure Endpoints and External Data

- Route editor buttons that need backend work (test-connection, lookups) through an admin endpoint guarded by `RED.auth.needsPermission(...)`; never wire editor JavaScript directly to runtime state.
- Apply the narrow Node-RED permission required by each admin endpoint. Redact secrets and connection options from error payloads the endpoint returns to the editor.
- Validate and normalize request input at the boundary. Bound error strings and returned collections.
- Do not expose directory listings, credentials, tokens, certificates, authorization headers, or whole third-party error objects.
- Treat disconnect/abort signals as lifecycle events and release request-owned resources immediately.

## Verify Adapters and Dependencies

- Check wrapper calls against the installed dependency version's implementation or authoritative API, including argument order, defaults, return shapes, and error behavior.
- Reproduce the exact values the UI sends. A wire protocol may be case-insensitive while a client's transform registry is exact-match.
- Prefer a runtime's live introspection over static catalogs for pluggable surfaces, and re-check transformed output against the live target. Use platform capability metadata, not ad hoc judgment, to exclude unsafe operations.
- Cover public dispatch surfaces with compact table-driven tests plus focused serialization and error-path cases. Test observable delegation contracts rather than fake internals.
- Prefer a dependency's native complete operation over reimplementing its batching, retries, cleanup, or scheduling. Add a wrapper only when the public Node-RED contract requires different behavior.
- For updates, inspect the resolved tree, duplicate runtime copies, peer/engine constraints, and upstream defaults. Do not claim an upstream fix applies when it requires an option the package does not enable.
- Treat a published artifact reference as one compound identity: name, version or tag, digest or integrity, and compatibility settings. Derive it from one source where possible, validate the complete value rather than one substring, and execute or install the exact referenced artifact before publishing the example.
- Treat a major bump of the underlying client library as a semver-major of the node package when connection options or message shapes are user-facing. Do not downgrade dependencies just to satisfy an audit tool's suggested remediation.
- Update maintained contracts and current documentation deliberately; do not rewrite historical changelogs, archived plans, or old release records merely to match the new version. When a historical plan's own assumption goes stale during execution (an environment limitation lifts, a deferred scope item gets approved), append a dated amendment section rather than editing the original text — match whatever append-only convention the project's own prior documents already use instead of inventing a new one.

## Test the Right Layer

| Change | Minimum evidence |
|---|---|
| Runtime behavior | Focused real Node-RED regression using the repository's established helper or black-box harness, then full runtime suite and lint |
| Editor structure (`defaults`, ids, wiring) | Static parse of the editor template in a unit spec — no browser, no backing service — as the cheap regression tier under the browser suite |
| Editor control/help/layout | Static contract where useful, real UI persistence, full UI suite, inspected screenshot |
| Legacy-flow compatibility | Load flow JSON with the property absent and reopen its real editor dialog |
| Async handoff/shared lifecycle | Synchronous settlement, close/redeploy, failure recovery, cleanup, and multiple-consumer tests |
| Admin endpoint | Permission, validation, failure bounds, abort cleanup, and real HTTP integration when server behavior matters |
| Dependency adapter | Public dispatch table, exact signatures/defaults, serialization, and errors against the locked version |
| Examples/package layout | Parse examples, inspect `npm pack`, install the tarball in a clean real Node-RED runtime |
| Compatibility claim | Declared minimum, locked version, and newest release allowed by dependency ranges |
| Coverage claim | Run the coverage command before calling coverage healthy |

Use unique temporary directories, guarded cleanup, observable completion, and diagnostic deadlines. Avoid shared fixed `/tmp` names. For a focused native test, invoke the runner on the file directly; appending a file to an npm script that already contains a glob may still run the full suite.

Do not test behavior by matching raw source text. Parse, import, execute, or observe the public result. Source-text gates are acceptable only for an explicitly textual policy with no semantic interface; keep that exception narrow and prove it survives formatting.

Know the test helper's actual failure semantics: when a node constructor throws, `helper.load(...)` still succeeds and the node is simply absent from `getNode(...)` — assert on node presence and on logged errors inside the proper test lifecycle, not on load rejection.

Techniques that make lifecycle behavior testable:

- Inject one-shot transient faults and restore the original on every exit path. Assert recovery by observable outcome, not timer internals.
- Prove shared resources and routing from observable external behavior, not pool internals.
- Test shutdown contracts explicitly: spy on the client's graceful-close and force-disconnect methods and assert which kind each node type uses.
- Gate version/topology-specific tests by capability. Keep pure and static checks runnable without infrastructure, and report blocked integration checks as Not run.

Treat test infrastructure as production code:

- Make fake services reject unknown routes instead of returning generic success.
- Do not assert HTML attribute order. Parse the markup or assert attributes independently.
- Never source a test port from `listen(0)`. It returns one from the OS ephemeral range — the same range the OS hands out spontaneously to outbound sockets — so the port can be taken in the window between the probe closing and the real listener binding. Retaining the probe's own listener does not close this: the port usually has to be bound by a child process or a deployed flow, which is precisely why it was probed. Draw from below the ephemeral floor instead (`/proc/sys/net/ipv4/ip_local_port_range` on Linux), remember what has been handed out, and retry — nothing is assigned there spontaneously, so the only possible claimant is another caller in the same process. Documenting the residual race is not a mitigation; the comment describing it is itself likely to be wrong.
- A failed bind inside a deployed flow does not stop the runtime. Node-RED logs `EADDRINUSE` and keeps serving, so the symptom is never the port: it is an unrelated waiter timing out much later with a message that never names it. Distrust any claim that such a failure "surfaces as an early process exit" until it has been reproduced. Reproduce it cheaply by deliberately holding the port before the flow deploys, and confirm the failure text matches the one being explained.
- Local-green plus CI-red is a race until proven otherwise, and per-test durations say which. A test that runs in under a second locally but exceeds a ten-second budget on CI did not get eleven times slower — something is not happening at all. A slower runner raises every duration together; if a long-running sibling passes and another test is *faster* on CI, the runner is not the variable. Reach for the timing comparison before reaching for a larger timeout.
- For a causal integration claim such as redeploy or restart behavior, temporarily bypass the action and confirm the test fails.
- Audit every caller of a new wait helper. A helper that can remain pending is still unbounded when one caller forgets the outer deadline.
- State bounded observations as bounded. A timeout proves "not observed within the window," not "never." A bounded non-observation must never be written into user-facing output — release notes, node help, README, an upstream issue — as a limitation of the system under test. Promoting "I did not see it in 15 seconds" into "this does not work" ships a false claim about someone else's software, and the correction costs more than the wait would have. Before publishing any such claim, reproduce it deliberately with a far longer bound and an independent observation of the underlying state.
- An accumulating buffer cannot prove a *second* occurrence. Log text, a `received` array, and a request list all still match the first occurrence, so "wait until the log contains X" returns instantly after a restart that has not yet re-logged X. Count occurrences before the action and wait for the count to increase, or observe something that resets.
- Assert on the value that discriminates, not on mere presence. `find(r => r.key)` matches an earlier, stale entry in an accumulating collection; `find(r => r.key === expected)` is what the test meant.
- Every behavior a fake reproduces should have a real-system counterpart proven somewhere, and a standing test should enforce that pairing. Fakes justify themselves by producing what the real system cannot be commanded to produce — a specific error status, a truncated body, a response that never ends — but that same freedom lets a fake encode a belief about the real system that is simply wrong. Assumed error codes and status semantics are where this bites.
- If test bodies finish at normal durations but files fail or hang, inspect teardown hooks and open handles before changing assertions. Nonessential deletion of already-disconnected, container-owned temp files may be best-effort; live processes, containers, sockets, and listeners may not.
- Serialize Docker-heavy test files on constrained CI unless measured capacity and isolated resources justify parallelism. Size CI timeouts to include cold startup, cleanup, and diagnostic emission, but do not use larger timeouts as a substitute for finding a hang.
- If a CI fix and an editor/runtime fix are independent, commit them separately by the failing job or behavioral purpose. Do not push committed work unless the user explicitly approves the push.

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

Run a brief skill review after every substantial Node-RED task; do not wait for the user to request one.

1. Ask whether a verified mistake, repeated review finding, or unexpectedly expensive step reveals a reusable Node-RED lesson.
2. Update this skill in the same task when its source is inside the authorized writable scope; otherwise propose the exact portable change. Never let the skill update replace or delay product verification.
3. Add only non-obvious, high-impact guidance. Keep project commands, pins, credentials, topology, and incident details in the repository.
4. Generalize the failure class, merge it into the nearest rule, and delete stale or duplicate guidance. Do not append a diary or name a provider, repository, or conversation.
5. Recheck current official contracts, realistic trigger/non-trigger behavior when practical, frontmatter, links, Markdown, and size. Keep `SKILL.md` below 500 lines and 5,000 words; move genuinely conditional detail to one-level-deep references.
