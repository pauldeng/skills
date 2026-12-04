# Lessons Log

Append-only. One entry per verified lesson from real work. Promote to a reference or checker when a lesson recurs or has high blast radius (see SKILL.md, Evolve this skill). Package classes: queue, sidecar, serialization, kv-store, messaging, other. Status: `logged`, `promoted`, `retired`.

## Contents
- [Entry format](#entry-format)
- [Entries](#entries)
- [Promotion checklist](#promotion-checklist)

## Entry format

```
### YYYY-MM-DD <class> <one-line symptom>
- Root cause:
- Rule:
- Evidence: <test file, commit subject, or probe>
- Owner reference: <which reference or checker should carry it>
- Status: logged | promoted | retired
```

## Entries

### 2026-09-12 all Initial distillation from five packages
- Root cause: five packages were built and hardened with the same lessons rediscovered each time (async style, event waits, config-node ownership, editor drift, late requirements, publish mechanics).
- Rule: the references, checkers, and templates of this skill; every row in known-mistakes.md carries its origin.
- Evidence: transcripts and commit histories of the five packages (2026-05 to 2026-09); mature community packages (core MQTT, modbus, home-assistant-websocket, dashboard, opcua, postgresql, influxdb); Node-RED 5.0.7 source.
- Owner reference: all
- Status: promoted

### 2026-09-12 other Test flow node id equal to a type name breaks Catch routing
- Root cause: Node-RED treats a node property value equal to another node's id as a config-node reference; `id: "catch"` on a catch node produced `Circular config node dependency detected: catch` and the Catch node silently never fired.
- Rule: test and example flow ids never equal a node type or property value (`catch1`, `dbg1`).
- Evidence: harness probe against Node-RED 5.0.7 (`assets/test/runtime/acme-out.test.js`).
- Owner reference: testing.md, known-mistakes.md
- Status: promoted

### 2026-09-12 other Independent template and workflow review correction
- Root cause: source-text gates and passing smoke tests were treated as broader evidence; publication/connection workflows were prescribed for local/stateless tasks.
- Rule: scope workflows by task, pass compact contracts/evidence between designer and implementer, label source checks advisory, and verify templates through failure injection and real-runtime/browser execution.
- Evidence: this revision's lifecycle unit tests, real-runtime Catch/validation tests, checker fixtures, and isolated prefix-node forward evaluation. Earlier claims of comprehensive rule coverage are superseded by the stated validation limits.
- Owner reference: SKILL.md, runtime-and-lifecycle.md, testing.md, evals/scenarios.md
- Status: promoted

### 2026-09-13 connection-backed Harness deploy helper hangs on a modified-node redeploy
- Root cause: `assets/test/helpers/node-red.js` waited for `Started flows`, but Node-RED logs `Started modified nodes` / `Started modified flows` for `nodes`/`flows` deployment types (`@node-red/runtime/lib/flows/index.js`, locale keys `started-modified-*`); two independent agents hit the 30 s timeout in one session and each wrote a local workaround.
- Rule: the deploy helper waits for `Started (flows|modified flows|modified nodes)`; a modified deploy that changes nothing logs neither, so a test must change something or deploy `full`.
- Evidence: node-red-contrib-centrifuge `test/runtime/centrifuge-in.test.js` and `centrifuge-out.test.js` modified-node cases pass with `nr.deploy(flows, "nodes")` after the template fix.
- Owner reference: testing.md (Real Node-RED harness), assets/test/helpers/node-red.js
- Status: promoted

### 2026-09-13 shared connection: partial-deploy test restarted its own configuration
- Symptom: a supposedly unchanged subscription reconnected during a modified-node deployment; observing an unrelated client hid it.
- Root cause: the test resent plaintext credentials with the entire fixture, causing Node-RED to mark the configuration as changed.
- Rule: construct partial-deploy tests from the runtime's exported flow, change only the intended node, and verify the package client's identity or subscription continuity.
- Evidence: real-runtime regression tests compare server presence client IDs before and after subscriber/output renames; a clean tarball smoke test exercises actual package nodes.
- Status: logged

### 2026-09-13 connection-backed nodes: an incorrect diagnostic label survived status tests
- Symptom: a forced server disconnect was labelled as a permission failure.
- Root cause: an incomplete hand-written label table was not checked against the server's documented event-code domain.
- Rule: verify known status labels against the protocol documentation and pinned SDK local codes; retain the numeric code for unknown reasons.
- Evidence: table-driven regressions distinguish force disconnect, permission denied, and the SDK's message-size disconnect; the real-runtime suite passes.
- Status: logged

### 2026-09-13 Docker-backed tests: proxy preservation assertion passed when the query was dropped
- Symptom: a green round-trip test claimed query preservation even after the proxy was changed to discard it.
- Root cause: the destination ignored arbitrary query parameters, so successful publishing could not discriminate preservation from loss.
- Rule: make the receiving side validate the forwarded value, then prove the test fails when the proxy strips it.
- Evidence: the original proxy test passed with query stripping; an upstream request check makes the same mutation fail while the normal round trip passes.
- Status: logged

### 2026-09-14 Release verification: child startup failure reported success
- Symptom: a package-install smoke check exited zero when its runtime child exited nonzero before readiness.
- Root cause: the verifier ignored child exit and unreferenced its only deadline, allowing implicit successful process termination.
- Rule: reject premature child exit, keep the verification deadline active through readiness and HTTP checks, and await child cleanup before returning.
- Evidence: the original verifier returned zero for a synthetic startup exit; regression checks now reject both zero/nonzero premature exits, missing readiness and stalled HTTP, while an actual clean tarball install passes.
- Status: logged

### 2026-09-20 Package skeletons: a deferred release check skipped the active CI contract
- Symptom: deleting the minimum Node CI entry did not fail the package contract while publication was deferred.
- Root cause: one test returned early for a missing release workflow before asserting the required CI matrix.
- Rule: keep unconditional repository contracts in separate tests from optional milestone-specific checks.
- Evidence: removing only the floor matrix entry now fails the focused contract while the release workflow remains absent; the normal package/runtime suite passes on the declared floor.
- Status: logged

### 2026-09-20 Transform nodes: completion removed before an output failure
- Symptom: a read-only rejection field escaped an async input handler, and a throwing send left done uncalled.
- Root cause: the settle guard removed its record before invoking an output callback that could throw.
- Rule: preflight rejection writes and keep a guarded done callback available to sanitize and settle output callback failures exactly once.
- Evidence: operation-handler regressions reproduce both failures before the fix; completion and late-close cases pass after the fix, alongside real-runtime Catch integration.
- Status: logged

### 2026-09-20 Transform nodes: Function sandbox objects fail plain-object validation
- Symptom: a normal Function node feeding a JSON object into a crypto transform fails INVALID_CLAIMS; sandbox-created destination containers also reject.
- Root cause: comparing prototypes by identity assumes the Function sandbox and package runtime share a JavaScript realm.
- Rule: accept ordinary Object prototypes across realms while rejecting class instances; include a real Function-node round trip rather than only Inject fixtures.
- Evidence: Function-to-encrypt/decrypt integration and vm-based claims/output tests fail before the fix and pass after; class and non-object cases still reject.
- Status: logged

### 2026-09-20 Transform nodes: aliased outputs disclose data on failure
- Symptom: a second output write fails after the first attaches decoded data, exposing it on the Catch route.
- Root cause: string-based path disjointness and independent preflight miss two properties referencing the same container.
- Rule: preflight multiple writes together, checking object-identity overlap along destination paths before mutating any output.
- Evidence: real-handler and Function-node/Catch regressions leave decoded claims on output failure before the fix and keep both destinations unchanged afterwards.
- Transfer check: a fresh agent using only runtime guidance built an independent native-Node fixture; naive preflight passed 3/8 cases, corrected preflight 8/8 (aliases, ancestor overlap, cycles, descriptor/array controls). Bounded check, not a benchmark or repository qualification.
- Status: promoted (runtime-and-lifecycle.md, known-mistakes.md; confidentiality impact)

### 2026-09-20 Remote verification nodes: key-import faults labelled as transport failures
- Symptom: a reachable service returning unusable key material produces a fetch-failure diagnostic, obscuring the configuration fault.
- Root cause: a catch around a combined fetch/import resolver assumes every non-library exception is a network failure.
- Rule: classify transport exceptions at the transport boundary, then map key parsing/import failures separately; retain the library's timeout and cache ownership.
- Evidence: a real HTTP endpoint serving a public key with incompatible usages reproduces the incorrect code; focused and real-runtime Catch regressions distinguish transport, malformed-key and both timeout phases after the fix.
- Status: logged

### 2026-09-20 Transform nodes: output-path normalization differs at commit
- Symptom: a failed second output left decoded data on the Catch message despite preflight.
- Root cause: validation retained a leading `msg.` while the message-property setter removed it.
- Rule: canonicalize exactly once before overlap/writability checks, and use an object-property writer with no subsequent normalization.
- Evidence: mixed prefixed/unprefixed crypto output regressions failed before the fix; real-runtime Catch checks and repeated-prefix success controls pass. The shared test harness also needed per-run admin authentication because loopback is not an OS-user boundary.
- Status: promoted to runtime-and-lifecycle and known-mistakes; existing generic syntax checkers cannot prove semantic equivalence between validation and commit.
- Transfer check: a fresh agent using only runtime guidance passed 7 standalone normalization/disjointness/alias cases against installed Node-RED utilities; wording now explicitly says path string, not a segment array.

### 2026-09-20 Public packages: local release gates miss remote readiness
- Symptom: a locally qualified tarball is ready to install, but its public help/reporting links and provenance publication cannot work yet.
- Root cause: metadata contains plausible GitHub URLs while the remote repository is still private and empty; no hosted CI has run.
- Rule: final release review must check actual repository visibility, published source and CI evidence, and distinguish local qualification from external release readiness.
- Evidence: authenticated GitHub repository/branch/run queries exposed the gap; the release guide records maintainer actions and executable workflow guards reject private repositories, branches and mismatched tags.
- Status: logged (existing docs-and-release guidance already owns this rule).

## 2026-09-26 — Connection-backed request hosts: absolute deadlines after awaits

- Symptom: a slow state read starts a flow after its allowed work window; an early reply grants a commit more time than shutdown can drain.
- Root cause: relative timeouts are recomputed without checking the original deadline or capping the commit reserve.
- Rule: recheck the absolute deadline and closing state after each pre-commit await, and bound commits by both remaining request time and the drain reserve.
- Evidence: controlled-clock and deferred-read unit regressions failed before the fix and passed afterward; exception cleanup also rejects late reply settlement.
- Status: logged.

## 2026-09-26 — Connection-backed nodes: errors must survive Catch

- Symptom: remote error detail exists on an outbound request but disappears before a Function downstream of Catch can inspect it.
- Root cause: arbitrary custom properties on Error are not copied into Node-RED 5's Catch message; code, stack and cause are preserved.
- Rule: put bounded structured remote diagnostics in Error.cause and prove they reach a real Catch node, while retaining the package's stable top-level error code.
- Evidence: a real-runtime conflict-diagnostic regression failed without cause and passed with it; the shipped flow also needs its complete-reply node in Catch scope for proposal validation failures.
- Status: logged.

## 2026-09-26 — Public packages: moving files does not establish a publication boundary

- Symptom: material relocated beneath a local documentation directory still appears in npm's package manifest; relocated tests cannot resolve their fixtures.
- Root cause: the package allowlists the parent docs directory, and relative imports retain their old depth.
- Rule: test the actual npm pack selection with a nested local-only sentinel, exclude local material from Git and npm independently, and execute moved tests from their new paths.
- Evidence: both boundary regressions failed before exclusions; the fresh manifest excludes local files and the relocated unit, runtime and integration tests pass.
- Status: logged.

## Promotion checklist

- The lesson is generalisable beyond one library or repository.
- The rule is one sentence an agent can act on; the "why" fits in a clause.
- A checker can detect it mechanically (extend `scripts/check-*.mjs`) or a template can prevent it (update `assets/`).
- The owning reference gained at most one or two lines; nothing was duplicated across references.
- `node scripts/validate-skill.mjs` passes.

## 2026-09-26 — Connection-backed nodes: deferred routing leaves an unregister gap

- Symptom: a request during redeploy receives a permanent not-found response instead of a retryable response.
- Root cause: unregister removes the live handler immediately, but removal tracking updates on a later coalesced activation.
- Rule: test requests between unregister and activation, and keep previously installed routes retryable throughout that interval.
- Evidence: an HTTP regression using the real registration table failed with 404 before the fix and passed with 503 afterward; a strengthened shutdown test also fails when its commit wait is removed.
- Status: logged.

## 2026-09-26 — Public packages: restored handoff bypasses earlier exclusions

- Symptom: a local design handoff restored under the published docs directory appears in the npm manifest.
- Root cause: exclusions for the former location do not follow a moved file; an untracked file can still ship.
- Rule: recheck Git and npm selection after moving local material, including when restoring historical plans; preserve the document without publishing it.
- Evidence: npm pack --dry-run selected the restored handoff before a nested exclusion; afterward its path alone disappeared and all 88 public paths remained. This repeats the earlier publication-boundary lesson; existing docs-and-release guidance applies.
- Status: logged.

## 2026-09-26 — State-management nodes: presence checks must govern destructive flags

- Symptom: a reply proposes deletion from an inherited flag even though no own delete field exists.
- Root cause: validation checks Object.hasOwn but the later decision reads the inherited value unconditionally.
- Rule: derive destructive-operation values from the same own-property presence check used for validation; test inherited true separately from explicit false and absent values.
- Evidence: the proposal regression failed with an unexpected delete before the fix and passed afterward; save/delete deadline tests also now prove the flow ran before expiry rather than passing on an already-expired invocation.
- Owner reference: runtime-and-lifecycle.md input/presence contracts.
- Status: logged.

## 2026-09-27 — Traced request handlers: span parentage does not establish active context

- Symptom: explicitly parented spans form the expected tree, but asynchronous reads and commits still execute in an unrelated ambient request context.
- Root cause: the server context wraps only flow emission; explicit child-span parents conceal the gap in ancestry-only tests.
- Rule: scope the entire asynchronous handler to its extracted server context and test active context after awaits as well as exported parent IDs. Keep periodic readiness results bound to the registration generation that requested them.
- Evidence: the active-context regression failed with ambient span IDs before the handler wrapper fix; metadata lifecycle tests also reject delayed results after remove/re-add, health failure, or close.
- Owner reference: runtime-and-lifecycle.md async ownership and late-completion rules.
- Status: logged.

## 2026-09-27 — Connection-backed tests: teardown waits hide fixture cost

- Symptom: redeploy-cancellation tests wait for a caller timeout after cancellation is already proved; propagation tests repeatedly wait for an unreachable exporter at shutdown.
- Root cause: test-owned HTTP callers outlive removed response nodes, and unrelated tests all reuse the exporter-outage setup.
- Rule: cancel test-owned callers only after observing downstream cancellation, and provide a live local exporter receiver outside the dedicated outage case.
- Evidence: an abort-signal regression failed before helper support and passed after; focused real-runtime cancellation and propagation tests retained their assertions with shorter teardown.
- Owner reference: testing.md resource ownership and event-driven waits.
- Status: logged.

## 2026-09-27 — Container test hosts: a free-port probe races other processes

- Symptom: a real integration test times out during startup because another process claims its editor port after the probe.
- Root cause: a per-process allocated-port set cannot reserve a socket across processes or the container startup interval.
- Rule: where supported, let the application bind port zero and discover its actual bound port; retain explicit allocation only for endpoints that peers need before startup.
- Evidence: a port-discovery readiness assertion failed before the helper change and passed after; the previously failing broker test then passed with the OS-assigned editor port.
- Owner reference: testing.md fixture isolation.
- Status: logged.

## 2026-09-27 — HTTP-backed nodes: cancelling admission must cancel body collection

- Symptom: shutdown settles a request but a partial upload retains chunks and an open socket during the listener's redeploy grace.
- Root cause: the request deadline and admission slot are released while the body reader still owns uncancelled listeners.
- Rule: propagate cancellation into body collection, release buffered chunks, and close unfinished uploads after flushing the response. Prove request admission through a protocol event before triggering shutdown.
- Evidence: a raw HTTP partial-upload regression observed `100 Continue`, then failed waiting for socket closure before the fix and received a retryable response plus closure afterward; the grace timeout exceeded the assertion deadline.
- Owner reference: runtime-and-lifecycle.md resource ownership and cancellation.
- Status: logged.

## 2026-09-28 — Container-backed tests: process diagnostics cross credential boundaries

- Symptom: a failed container command repeats environment-variable values in test logs; local fixtures also publish unauthenticated services on every interface.
- Root cause: credentials are passed as argv and copied from the child-process error; outbound loopback URLs are mistaken for server bind restrictions.
- Rule: pass secret values through the child environment, omit argv-bearing error causes, and explicitly restrict each local listener and published port. Treat subprocess stderr as potentially sensitive diagnostic output.
- Evidence: a synthetic password appeared in the failing-command regression before the fix; an actual sidecar socket was wildcard-bound before explicit bind flags and loopback-bound afterward. Both regressions passed after the fixes.
- Owner reference: testing.md integration fixture isolation and cloud-credential rules.
- Status: logged.
