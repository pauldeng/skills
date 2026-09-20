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

## Promotion checklist

- The lesson is generalisable beyond one library or repository.
- The rule is one sentence an agent can act on; the "why" fits in a clause.
- A checker can detect it mechanically (extend `scripts/check-*.mjs`) or a template can prevent it (update `assets/`).
- The owning reference gained at most one or two lines; nothing was duplicated across references.
- `node scripts/validate-skill.mjs` passes.
