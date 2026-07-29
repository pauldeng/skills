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
3. Write the smallest evidence-producing check that would fail if the lesson is wrong. Prefer parsing editor HTML, loading a real Node-RED runtime, installing a packed tarball, or inspecting a screenshot over source-text guesses.
4. Validate after edits with the repository's own commands first, then with any broader checks needed by the changed surface. Report substitutions and skipped checks plainly.

## Authoritative References

Check current versions when compatibility, packaging, editor behavior, or public claims matter:

- Node-RED creating nodes: https://nodered.org/docs/creating-nodes/
- Runtime JavaScript file: https://nodered.org/docs/creating-nodes/node-js
- Editor HTML file: https://nodered.org/docs/creating-nodes/node-html
- Node properties: https://nodered.org/docs/creating-nodes/properties
- Credentials: https://nodered.org/docs/creating-nodes/credentials
- Configuration nodes: https://nodered.org/docs/creating-nodes/config-nodes
- Node status: https://nodered.org/docs/creating-nodes/status
- Help style guide: https://nodered.org/docs/creating-nodes/help-style-guide
- Adding examples: https://nodered.org/docs/creating-nodes/examples
- Packaging and npm metadata: https://nodered.org/docs/creating-nodes/packaging
- Node-RED releases and newly introduced features: https://nodered.org/blog/
- Node-RED source and editor patterns: https://github.com/node-red/node-red
- npm package manifest and publish behavior: https://docs.npmjs.com/cli/v11/configuring-npm/package-json
- Agent skill format and progressive disclosure: https://learn.chatgpt.com/docs/build-skills and https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices

## Work Evidence-First

1. Read applicable repository instructions, `package.json`, the smallest relevant source and tests, and recent related changes.
2. Read the editor `defaults` block (values, `required`, credentials) before reasoning about a property's runtime value. Defaults and required flags live in the editor template, not the runtime file, and shape which real-world inputs exist.
3. Check current official Node-RED documentation when runtime, editor, packaging, security, accessibility, or compatibility behavior may have changed. Pin external catalogs and upstream references to the installed or targeted release tag; a documentation repository's default branch is not authoritative for a versioned claim.
4. If historical-context research is authorized and available, restrict it to the repository or topic in scope. Treat conversation claims as leads, then verify them against code, tests, commits, installed dependency source, and current documentation. Verify a suspicious upstream claim before rejecting it as fabricated; a review that dismisses real features on instinct is as wrong as one that accepts fake ones.
5. Classify findings as reproduced defect, documented limitation, environment failure, compatibility risk, or speculation. Do not promote one category into another.
6. Reproduce a reported bug on the real path before editing. Verify a suspected defect exists before planning its fix — platform defaults may already handle it. Trace all callers and sibling paths; the same defect commonly survives for years in a sibling node's copy of the code. Fix the shared root cause.
7. Confirm hooks, formatters, and CI steps actually execute what documentation claims; configuration files can exist without being wired in.
8. For CI-only failures, reproduce the exact command, supported Node.js version, worker concurrency, and relevant host/container boundary. A local pass on a different version, UID, or resource profile is not equivalent evidence.
9. For CI-only timeouts in suites that start real Node-RED child processes, browsers, or containers, check test-file concurrency before changing product code. Serialize the constrained CI path first when contention explains the symptoms, and offer an explicit parallel script only for local hosts with enough headroom.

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

1. State historical behavior and the compatibility decision, including missing-property behavior and meaningful zero values in existing flows. For input-coercion or dispatch changes, build the complete value-by-value old/new matrix (`undefined`, `null`, `0`, `false`, `""`, `[]`, `{}`, arrays, non-empty objects, absent) by tracing the code, and pin current behavior with characterization tests before rewriting so every change is chosen, not inherited from whatever the rewrite happens to do.
2. When two new semantics are both defensible, choose the one that preserves current behavior for everything that is not the bug. "Cleaner" semantics that silently change working values are the wrong choice. Before generalizing a fix across a whole dispatch path, check whether any other case sharing that path relies on the *current* behavior being preserved — a fix aimed at one command can silently change another; an existing test with a comment explaining an odd-looking expectation is often that guardrail.
3. Decide failure atomicity before coding: whether partial output is allowed, what state survives failure, and which errors are recoverable.
4. Split work by risk profile: a small runtime bug fix bundled with independent editor or refactoring churn should be separate changes, runtime fix first.
5. Add one focused test that fails for the intended reason; record the expected failure message. Characterization tests that pass before and after are the right kind for behavior being deliberately preserved — do not write them as failing tests.
6. Implement the minimum root-cause fix using Node-RED and Node.js native APIs or existing dependencies. Where correctness rests on a non-obvious invariant (a parse position, an ordering between a flag and a disconnect), state that invariant in a code comment — it is the entire correctness argument.
7. Synchronize every affected surface from the map. Write acceptance criteria and docs against the authoritative source or a live command, never a point-in-time count — snapshot numbers go stale within the same change. Order documentation updates last so counts and behavior are written once against the final state. When a one-time manual audit or diff produces the acceptance criteria, prefer turning the audit's own method into a standing test that re-queries the live source on every run, so future drift is caught automatically instead of re-trusting a stale snapshot.
8. Run the narrow check first, then all required broader checks.
9. Review the final diff for accidental artifacts, stale documentation, unsupported claims, and changes to historical records. Do not label any artifact approved; plans and specs are drafts until a human says otherwise.

## Preserve Runtime Contracts

- Call `RED.nodes.createNode(this, config)` before using node features.
- Receive with `(msg, send, done)`. Preserve incoming message properties. Use the supplied `send`; use the established compatibility fallback only when supported versions require it.
- Establish an async waiter/correlation before `send`, or retain terminal settlement for late waiters. Downstream Node-RED nodes may execute synchronously before `send` returns.
- When emitting independently mutable messages, clone the incoming message for each output and preserve ordering deliberately.
- Await every asynchronous operation started in an input handler inside that handler's try/catch. A fire-and-forget call turns failures into unhandled rejections that no Catch node can see — an error users cannot catch does not exist to them. `done()` means the side effect actually happened. Test both the `done(error)` path and the absence of unhandled rejections.
- Call `done()` exactly once after completion. On failure call `done(error)` when available; otherwise use `node.error(error, msg)`. Keep warn/drop behavior distinct from catchable errors.
- "Value present" on a message field means `!== undefined && !== null`, never truthiness — a truthiness check silently drops `0`, `false`, and `""`, and truthy-but-empty shapes like `[]` and `{}` both enter the branch and suppress any fallback. In `typeof`-style dispatch, handle every type or add an explicit default; a switch with only `string` and `object` cases silently ignores numbers and booleans.
- Evaluate dynamic configuration (environment variables, expressions, typed values) at use time, not at node construction — construction-time evaluation freezes values that are supposed to be resolved per use and breaks environment-sourced settings.
- Put preprocessing, normalization, conversion, validation, and construction inside the same guarded error boundary. For partial parsing, continue only after proving progress and preserving valid trailing input.
- Preserve valid falsy configuration values such as `0`; use presence/nullish checks instead of `value || default` when zero has meaning. Validate related optional fields as one unit.
- Keep diagnostics bounded on hot or attacker-controlled paths. Avoid serializing entire payloads, schemas, or remote responses into warnings.
- Treat status changes as observable runtime events. Avoid redundant updates on busy paths.

## Own Shared State and Lifecycle

- Use a configuration node for genuinely shared connections or state. Keep instance state isolated unless sharing is intentional.
- A raw config property that references a configuration node is only an id string; resolve it with `RED.nodes.getNode(...)` and fail fast with a clear thrown error when the reference is dangling. An unresolved reference used as an object dereferences to `undefined`, and `undefined` is a valid JS object key — a broken pool key fails silently by sharing one resource across unrelated nodes.
- Key shared resources by the immutable configuration-node id, never a user-editable display name — two configs with the same (often default) name pointing at different servers will silently share one client. Capture the key once and use the identical value for acquire and release. Keep dedicated, per-node resources for blocking and subscriber-style consumers; connection-identity changes break pub/sub, blocking loops, close handlers, and status tests.
- A long-lived consumer loop's only legitimate exit is the close handler. Retry every error with capped, jittered, never-zero backoff (an instantly rejecting call becomes a busy loop), surface a visible "retrying" status and warning, cancel any pending backoff sleep in close so redeploys stay prompt, and flip the stop flag before tearing down the transport so the loop's error path can distinguish shutdown from failure.
- Anything you loaded into an external service (scripts, functions, consumer groups) can vanish out-of-band. Reload it on every reconnect/ready event and also recover in-band at call time on the specific "missing" error. Before adding recovery, confirm the client library does not already provide it (many auto-resubscribe or auto-retry) — duplicate supervision is its own bug.
- Drive `node.status` from the client's lifecycle events, never from hope: map ready/error/reconnecting/end to statuses, seed the initial status from the client's current state at attach time (a shared client's events already fired), and register a cleanup that removes those listeners on close or they leak across redeploys of shared clients.
- Define one owner for every timer, watcher, socket, listener, correlation, retry, cached value, and visible status. Avoid duplicate listeners and reports; fan shared state out deliberately.
- Track long-lived owners with their backing resources. On partial redeploy remove the complete owned set. Close independent sets concurrently while preserving required owner-before-transport ordering; bound shutdown and use a safe forced-disconnect fallback when graceful close can hang.
- Choose shutdown per connection kind. A graceful protocol close with a bounded timeout suits ordinary connections; a connection blocked in a command or held in subscriber mode cannot process a polite close — it queues behind the never-returning command and burns the whole timeout on every shutdown — so force-disconnect it immediately after flipping the stop flag. Skip the polite close entirely when the client is not in a ready state. Make close handlers async and await teardown before calling `done()`.
- Register `close` handling that cancels pending work, removes listeners/routes, closes resources, and settles outstanding operations promptly. Prevent callbacks from mutating a closed node.
- Make startup transactional. After acquiring the first resource, register its cleanup immediately; if any later readiness or setup step fails, unwind everything already acquired before rethrowing.
- Use absolute wall-clock deadlines for requests and shutdown. Socket inactivity timeouts can be defeated by slow trickles; clear deadline timers on every resolve/reject path and handle response abort/error events.
- Keep dependent teardown in one explicit LIFO cleanup path. Stop clients and child processes before the servers or transports they use, make cleanup idempotent, and bound every wait.
- Preserve last-known-good shared state during failed reload or reconnect attempts. Publish fully validated state atomically and replace references when consumers cache by identity.
- When watching replaceable files, watch the stable containing directory, tolerate duplicate/rename/delete-recreate events and missing filenames, rebuild dependency watches after successful reload, retain last-good state on failure, and close every watcher/timer on shutdown.

## Keep the Editor UI Compatible

- Register the same node type in runtime and editor files.
- Runtime and editor files share no code path, so any predicate needed in both (secret extraction, option normalization, validation, reserved-name lists) is a mirrored copy. Duplication is acceptable and often unavoidable; silent divergence is the defect, and no linter can see it — none of them reads across that boundary. Find the mirrors mechanically instead of by inspection, and enumerate rather than sample: list every `validate:` in the editor's `defaults` and name the runtime function each one mirrors. A literal sweep (strings and regexes present in both trees) is a fast first pass but an incomplete one — it finds mirrors that share distinctive text and silently misses those agreeing only on numbers, such as bound checks on ports, sizes, and timeouts. Enumerating found roughly four times as many pairs as the sweep did on a package where the sweep had already looked thorough. Then pin each pair with **one** case table driven through **both** sides. "Test both sides" is not enough on its own: two suites that each cover one side can both be green while the pair disagrees, and that pattern reads as coverage. Extract and *execute* the editor's copy — a sandboxed evaluation of the extracted function — rather than regex-matching its source, which proves the text exists, not that it classifies input identically. Assert the expected classification for each case, not merely that the two sides agree, or an edit applied to both copies keeps the test green while both are wrong. Include the boundary neighbours of any numeric or pattern range, because a table containing only in-range values cannot detect a widened pattern. Extracting an editor validator for execution usually means pulling the helper functions declared beside it in the same script block too, since validators commonly call a shared blank/normalize helper.
- Divergence between an editor validator and its runtime check has a safe direction and a dangerous one, and only one of them is a defect. An editor **stricter** than the runtime causes friction: a value the runtime would accept shows as invalid. An editor **looser** is the bug — the node looks valid, deploys, and then fails on every message, and the failure surfaces far from the field that caused it. So assert `exact` agreement where the editor's verdict is a claim about what the runtime will do, and at minimum assert "never accepts what the runtime rejects" everywhere else; deliberate strictness then stays legal without hiding the dangerous case. Watch particularly for a validator whose runtime counterpart delegates to a platform API the editor cannot reach — header-name and header-value checks, URL parsing, codec lookups. The editor has to restate that grammar by hand, so it is where the looser direction is most likely and least visible; write the table against the real runtime rather than against your reading of the specification.
- Add every editable property to `defaults` and provide a matching `node-input-<property>` control; use `node-config-input-<property>` for configuration nodes.
- Element ids, `defaults` property names, and typedInput hidden-type fields are public API — tests, library integration, and saved flows depend on them. When replacing a widget, keep the id. Keep generated ids free of dots; jQuery parses `#node-input-x.y` as id-plus-class and the selector silently matches nothing.
- Configuration-node references in `defaults` are required by the editor by default (`required: false` is the opt-out) — do not add redundant "required" validation for them; fix the runtime null-dereference instead.
- Store secrets in Node-RED credentials, never ordinary properties exported with a flow. If a secret historically lived inside an ordinary property, strip it in `oneditsave`, merge it back in `oneditprepare` and the runtime constructor, and keep the legacy location working as a migrate-on-resave path. The test for "secret not in flow" is fetching the flow via the admin API.
- For an open-ended vocabulary (command names, event types), prefer an editable input with a `<datalist>` of suggestions over a closed `<select>` — closed enumerations rot against the upstream catalog. Derive the suggestion list from the authoritative source at implementation time.
- Programmatic value-setting (library import `set` handlers, `.val()` calls) does not fire change events — re-run dependent visibility and validation updates explicitly. Library-integration fields for checkboxes and selects need explicit `get`/`set` handlers, and `get` must return strings, not booleans, because the library layer string-processes every value; reading a checkbox needs `.is(":checked")`, not `.val()`.
- Dispose editor components deliberately: code editors and their models must be destroyed in both `oneditsave` and `oneditcancel`; deleting the reference leaks one instance per dialog open.
- When one control toggles between input modes, preserve each mode's value in its own buffer — otherwise switching modes clobbers the value the user typed in the other mode.
- Editor code runs on the host's bundled jQuery, icon fonts, and widgets. When raising the supported Node-RED range, audit for APIs the newer bundles removed (deprecated jQuery methods, retired icon classes) — they break silently.
- Remember that editor defaults initialize new nodes; they do not migrate old or hand-written flow JSON. Backfill missing properties in edit hooks to the historical runtime default and test reopening a legacy flow.
- If a placeholder represents absence, normalize only known semantically empty legacy sentinels such as an empty object in `oneditprepare`; a saved non-empty value must remain untouched.
- Persist both value and type for TypedInput controls; evaluate stored string values with Node-RED utilities where appropriate.
- Initialize conditional rows from stored configuration in `oneditprepare`, then keep them synchronized through control events. Validate both visible and hidden states.
- Use native Node-RED controls, classes, labels, and CSS variables. Use numeric inputs with `min`, `max`, and `step` where applicable, and put units outside the field. Preserve keyboard access, focus behavior, contrast, and meaningful labels.
- Give every `<input type="password">` an explicit `autocomplete` token. A credential field in a node dialog is a secret being set, not a site login: without a token the browser's password manager offers to save it and can autofill a stored website password into it. `autocomplete="off"` is valid HTML, but most modern browsers and password managers ignore it for password fields, so it does not achieve that. Use `new-password` for a credential being set, which browsers honor as "do not fill an existing credential here"; reserve `current-password` for a field that really is an existing login password. Some opinionated linters additionally flag `off` on password inputs — treat that as a tool preference, not an HTML-validity error. Node-RED core omits `autocomplete` on its own credential inputs, so follow the standard rather than the surrounding code.
- Treat editor templates as content injected into a host application. Inspect computed styles when Node-RED CSS or measured inline widths win; scope overrides to the dialog and use `!important` only to override a confirmed host rule. Check manually narrowed, standard, and enlarged trays, including nested configuration dialogs, for overflow and professional responsive composition; an expanded editor should still look intentional, balanced, and easy to scan.
- Static analysis cannot see a node's editor content by default, because a node `.html` file is a container of `<script>` blocks rather than a document: the dialog template and help panel live inside `text/html` blocks, and the registration code inside a `text/javascript` block. HTML validators treat script content as opaque and JavaScript linters skip `.html` entirely, so a tool pointed at the file reports success while inspecting only the `<script>` tags — measure the ratio of in-block to out-of-block lines before trusting a clean result. To validate the markup, supply the validator a transformer that yields each `text/html` block as its own source with the block's starting line and column, so findings point at real file positions instead of an extracted copy. Expect to disable purely stylistic rules (inline styles, void-element style) that fight the host application's own conventions; keep the rules that encode a real contract, such as required form-control attributes. Do not gate on a tool whose every remaining finding is a deliberate project decision — it trains reviewers to ignore it. Before adopting a processor that lints embedded JavaScript, confirm it works with the linter's current major: such processors hook linter internals and break across major versions.
- Keep help synchronized with actual inputs, outputs, properties, defaults, errors, and examples. Follow the supported help script type and indentation rules for the declared Node-RED range. Use only markup the editor renders by default; replace unsupported diagram syntaxes with semantic HTML unless the package deliberately supplies a renderer.
- Exercise real edit dialogs with Playwright. Wait for Node-RED's actual loader/readiness condition, not an arbitrary delay; disable telemetry, tours, or other first-run overlays through supported ephemeral test settings.
- Replace fixed Playwright waits with observable editor state when possible: palette entries visible after load, target menus/help fields visible after clicks, and tray slide animations settled via browser animation state. After changing waits, run the full e2e suite once; faster waits that only pass one focused case can still destabilize another dialog path.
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
- A client library's convenience features (argument/reply transforms, command-specific coercion) are often keyed by an exact, case-sensitive spelling internally, independent of the wire protocol's own case-insensitivity. If a generic dispatch path forwards a user- or editor-supplied command spelling verbatim, a transform can silently stop firing for one casing while the command itself still "works" at the protocol level. Reproduce the exact spelling your UI actually produces, not just a spelling you tested by hand.
- When enumerating a runtime's full supported surface (for a suggestion list, compatibility matrix, or coverage check), prefer the runtime's own live introspection/reflection call over reading its source-controlled definition files — pluggable or loadable extensions (bundled modules, plugins, add-ons) commonly ship outside the core source tree and are invisible to a static file scan. Re-verify any such enumeration directly against the live target after any shell pipeline or text transformation; a dropped or duplicated entry is easy to miss silently.
- When deciding which parts of an enumerated surface are unsafe to expose (administrative, destructive, internal-only), prefer the platform's own capability-tagging metadata (permission scopes, ACL categories, danger flags) over ad hoc judgment. It is reproducible, auditable, and catches inconsistencies — including in another reviewer's own suggestions — that manual judgment misses.
- Cover public dispatch surfaces with compact table-driven tests plus focused serialization and error-path cases. Test observable delegation contracts rather than fake internals.
- Prefer a dependency's native complete operation over reimplementing its batching, retries, cleanup, or scheduling. Add a wrapper only when the public Node-RED contract requires different behavior.
- For updates, inspect the resolved tree, duplicate runtime copies, peer/engine constraints, and upstream defaults. Do not claim an upstream fix applies when it requires an option the package does not enable.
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

Prefer event-driven completion, unique temporary directories, guarded cleanup, and timeouts that fail with useful diagnostics. Avoid shared fixed `/tmp` names and sleeps used as proof that asynchronous work finished. For native focused tests, invoke the runner on the file directly; appending a filename to an npm script that already contains a glob may still run the whole suite.

A fixed wait is not always the "sleep as completion proof" antipattern: waiting on the real, observable signal is still the primary proof, but a brief bounded settle *after* that signal, specifically to prove a negative (no error, no stray rejection, nothing else fired), is legitimate — the signal ends the wait; the settle only gives a would-be side effect room to appear before asserting its absence. For a component with no output and no failure path to observe in the tested scenario (e.g. a zero-output node's success case), poll the actual side effect it is supposed to produce rather than guessing a delay, and reuse the project's existing poll-until-condition helper if one exists instead of inventing a second one.

When a test intentionally waits for a configurable timeout, use the smallest valid configured value that proves the contract instead of a comfortable round number. Keep it above the implementation's documented minimum, update elapsed-time assertions to the new bounded window, and verify the real runtime or integration path that owns the timer.

A test that regex-matches or otherwise pattern-matches raw source text (rather than parsing or evaluating it) is coupled to incidental formatting — quote style, trailing commas, indentation — not just to semantics. A formatter run is a distinct hazard class from a behavior change: it can break such tests with zero effect on runtime behavior. Write these patterns tolerant of either quote style and optional trailing commas up front, and always re-run them immediately after any formatting pass; passing before formatting is not evidence they still pass after.

Know the test helper's actual failure semantics: when a node constructor throws, `helper.load(...)` still succeeds and the node is simply absent from `getNode(...)` — assert on node presence and on logged errors inside the proper test lifecycle, not on load rejection.

Techniques that make lifecycle behavior testable:

- Inject transient faults by monkey-patching the client prototype with a one-shot rejecter; restore the original on every exit path. Assert recovery by observable outcome (the message that arrives after recovery), not by inspecting timer values — timing assertions are brittle.
- Prove shared-versus-dedicated resource semantics from the external service's viewpoint when it offers one (named connections counted server-side beat internal registry inspection). Prove routing behaviorally — write through one node, read where the data should have landed — rather than inspecting pool internals.
- Test shutdown contracts explicitly: spy on the client's graceful-close and force-disconnect methods and assert which kind each node type uses.
- Gate version- or topology-specific tests to the deployment that supports them (or behind capability checks); an ungated test fails the whole matrix on older topologies. Client options can also differ by topology (cluster clients may reject options standalone accepts).
- Keep infrastructure-independent specs (static editor parses, pure-logic specs) runnable without the Docker matrix, so a blocked environment can still validate something — and report the blocked portion as Not run, never as covered.

Treat test infrastructure as production code:

- Make fake services reject unknown routes instead of returning generic success.
- Do not assert HTML attribute order. Parse the markup or assert attributes independently.
- A free-port probe has a close-before-bind race; prefer binding port `0` and retaining the listener, or document the residual race.
- For a causal integration claim such as redeploy or restart behavior, temporarily bypass the action and confirm the test fails.
- State bounded observations as bounded. A timeout proves "not observed within the window," not "never."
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

This skill is allowed to improve itself, but only from verified, reusable lessons.

Trigger a skill update review after any substantial Node-RED custom-node incident, release, repeated review finding, or lesson from adjacent runtime work that changes how Node-RED nodes should be built, tested, packaged, or operated. If the lesson belongs to another domain such as Erlang/OTP, update that domain skill instead; copy it here only when it changes Node-RED node practice.

1. Gather authorized, scope-limited conversation history and repository artifacts.
2. Reproduce important claims; note where documentation, tests, tools, or prior agents were wrong.
3. Add guidance only for a repeated, non-obvious, high-impact failure class. Put project-specific commands, credentials, package names, topology, and facts in repository instructions instead.
4. Generalize names and examples. Replace stale guidance rather than appending exceptions.
5. Keep the file provider-neutral: no Claude-only, Codex-only, repository-only, or workspace-only assumptions unless they describe the portable skill format itself.
6. Review past lessons before adding a new one; merge duplicates and delete guidance that no longer reflects current Node-RED, Node.js, npm, browser, or dependency behavior.
7. Re-run realistic trigger and non-trigger scenarios across intended AI providers when practical.
8. Validate frontmatter, links, Markdown, and line count. Keep the body below 500 lines; move long reference material to a `references/` file only when it is worth loading conditionally.

## Common Mistakes

| Mistake | Correction |
|---|---|
| Sending before an async waiter can observe settlement | Register first or retain terminal settlement for late waiters |
| Fire-and-forget async call in an input handler | Await inside try/catch so failures reach `done(err)` and Catch nodes |
| Keying shared resources by a display name | Key by the immutable configuration-node id |
| Using a raw config-reference property as an object | Resolve with `RED.nodes.getNode(...)`; fail fast when missing |
| Stopping a consumer loop on its first error | Retry with capped, jittered, never-zero backoff; exit only on close |
| Graceful protocol close on a blocked/subscriber connection | Flip the stop flag, then force-disconnect; polite close only on ready ordinary connections |
| Truthiness test for an explicit message value | `!== undefined && !== null`; enumerate `0`, `false`, `""`, `[]`, `{}` in tests |
| Rewriting coercion logic without pinning current behavior | Characterization tests first; document the full old/new value matrix |
| Fixing cleanup for only the reported node type | Trace sibling owners and fix the shared ownership boundary |
| Hard-coding point-in-time counts in criteria or docs | Reference the authoritative source or a live command |
| Expecting `helper.load` to fail when a constructor throws | Assert node presence and logged errors instead |
| Expecting change events after a programmatic value set | Re-run dependent visibility/validation updates explicitly |
| Leaking editor components across dialog opens | Destroy editors/models in both `oneditsave` and `oneditcancel` |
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
| Assuming a client library's case-insensitive protocol means its convenience transforms are too | Reproduce the exact spelling the UI/dispatch path actually sends; transform registries are often exact-match |
| Enumerating a pluginable/module surface from source-controlled definition files | Query the runtime's own live introspection call; loadable extensions often live outside that source tree |
| Reformatting a file and assuming behavior-preserving tests still pass unchanged | Re-run text/regex-matching tests immediately after any formatter run |
| Applying a fix's new semantics to every command on a shared dispatch path | Check whether another command on that path depends on the exact current behavior first |
| Trusting a clean lint/validate run over a node's `.html` file | Confirm the tool sees inside `text/html` script blocks; supply a transformer, or it validated only the `<script>` tags |
| Covering a runtime/editor mirrored predicate with a test per side | Drive one shared table through both and pin the expected value; per-side suites go green while the pair disagrees |
| Hunting mirrored runtime/editor logic by reading files | Enumerate every editor `validate:` against its runtime counterpart; a literal sweep is a fast first pass that misses pairs agreeing only on numbers |
| Treating any editor/runtime validator disagreement as equivalent | Editor stricter is friction; editor looser is the bug — the node deploys valid and then fails every message |
| Restating a platform API's grammar in an editor validator from the spec | Write the case table against the real runtime; the editor cannot call the API, so this is where drift hides |
| A case table holding only in-range values | Add the boundary neighbours, then mutate the predicate to prove the table constrains it |
| Omitting `autocomplete` on a credential input, or setting it to `off` | Set `new-password`; `off` is valid HTML but ignored for password fields, so a manager still saves the secret and can autofill a stored one |

## Example: Add a User-Facing Option

For an option that changes one output message into several:

1. Pin historical behavior when the property is absent or explicitly zero.
2. Test output count, ordering, message-property preservation, independent clones, malformed middle items, synchronous downstream completion, and completion callbacks.
3. Add runtime handling, editor default/control/backfill, conditional-row behavior, help, and real UI persistence coverage.
4. Update public docs or examples when users need the option to discover or understand the behavior.
5. Run focused runtime and UI checks, inspect the dialog visually, run full required suites, and test the packed artifact when published behavior changed.
