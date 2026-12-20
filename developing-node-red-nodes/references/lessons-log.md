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

Entries before 2026-12 are in [lessons-archive.md](lessons-archive.md), unchanged.

## 2026-12-04 — Multi-package monorepos: Node-RED loads the workspace packages in every repo run
- Status: promoted to testing.md (Package and repository gates), known-mistakes.md.

## 2026-12-04 — Cloud SDK service nodes: SDK errors have no code for Catch
- Status: promoted to runtime-and-lifecycle.md (Input and values), known-mistakes.md.

## 2026-12-04 — New packages: a generic node type name is already registered
- Status: promoted to requirements-and-design.md (Decide before the first commit), known-mistakes.md.

## 2026-12-04 — Process: the orchestrator wrote the code and did not delegate
- Status: promoted to ai-working-agreement.md (Orchestration).

## 2026-12-04 — Process: parallel sub-agents shared the lockfile
- Status: promoted to ai-working-agreement.md (Orchestration).

## 2026-12-04 — Process: work started before the tracer bullet passed
- Status: promoted to ai-working-agreement.md (Orchestration).

## 2026-12-04 — Process: a public API changed without the owner
- Status: promoted to ai-working-agreement.md (Orchestration).

## 2026-12-15 queue — A failed assertion on a live client stopped the agent session
- Root cause: a failed `assert.equal` on a live BullMQ job. No memory limit was set. Evidence: the systemd-oomd entry in the user journal of 2026-12-12 reported about 20 GB for the session scope. In the queue package, `test/async-style.test.js` now rejects live-object asserts.
- Status: promoted to testing.md, known-mistakes.md, and the general skill.

## 2026-12-15 queue — A rename and deploy turned TLS verification off
- Root cause: the dialog read an absent `tlsRejectUnauthorized` as false, and the runtime read it as true. Evidence: a Playwright regression test for a flow without the property.
- Status: promoted to editor-ui.md, known-mistakes.md.

## 2026-12-15 queue — Tab selection from copied validators did not converge
- Root cause: the dialog copied Node-RED validation to open the tab with an invalid field. Five review rounds found new cases. Evidence: the design changed to tab marks from `.input-error`.
- Status: promoted to editor-ui.md, known-mistakes.md.

## 2026-12-15 queue — A hand-written pool checkout for a schema check hung and crashed
- Root cause: the node checked out a `pg` client by hand. Evidence: four review rounds, then `pool.query()` with timeouts.
- Status: promoted to runtime-and-lifecycle.md and the general skill.

## 2026-12-15 queue — Unit tests replaced by live tests
- Root cause: in-process tests used fakes of code that the package owns. Evidence: 47 tests moved to live tests, and a live test failed for 103 of 104 deliberate breaks.
- Status: promoted to testing.md and the general skill.

## 2026-12-18 serialization — A file watcher that starts after the load loses a change
- Root cause: the reload loaded the schema and then opened the watchers again. A save between the two steps was lost (about 1 in 60 fast saves). Evidence: the profile script found it; two tests that write the file in the last log call fail on the old order.
- Fix: open the watchers first, then load, and repeat if the load finds other files.
- Status: logged.

## 2026-12-19 service — Test flow nodes without a position were config nodes
- Root cause: the runtime test flows had no `x` and `y`. A property value `toString` then stopped the flow. The agent first reported a Node-RED defect. Evidence: the same node with `x` and `y` started. The harness now adds the positions.
- Status: promoted to testing.md and known-mistakes.md.

## 2026-12-19 service — Two upstream defects reported that were not defects
- Root cause: an empty 403 for a cross-origin admin write is the CSRF check of Node-RED 5.0.12. The other failure came from the test flow. A changelog review missed both effects of the update. The tests found them. Evidence: `checkOrigin` in the installed `@node-red/editor-api`.
- Status: promoted to the general skill.

## 2026-12-19 service — Dialog text changes broke the narrow layout
- Root cause: a longer hint overflowed the 500 px tray. The overflow assertion found it. The tray clipped a long placeholder. Only the screenshot showed it.
- Status: promoted to editor-ui.md.

## 2026-12-20 messaging — A message burst before a lazy open sent one setup request for each message
- Root cause: each input awaited its own open of the bucket. 5,000 queued writes sent about 15,000 setup requests. A Big-O audit found it. The tests did not.
- Evidence: a burst test of 200 messages sees one request to create a stream.
- Status: promoted to runtime-and-lifecycle.md (Resource ownership and startup), known-mistakes.md.

## 2026-12-20 messaging — A history limit returned the oldest entries
- Root cause: the loop kept the first `limit` entries. The tests used a limit larger than the history. A Big-O audit found it.
- Status: promoted to the general skill (complexity audit).

## 2026-12-20 messaging — A validator crashed when the dialog opened a flow from the earlier major version
- Root cause: the validator read a property that only the new version saves. The same project also had the known blank-select defect again. The legacy dialog test found both.
- Status: promoted to known-mistakes.md.

## 2026-12-20 messaging — Ack on receipt lost messages
- Root cause: the node acknowledged a message before the flow used it. Node-RED gives no signal when the downstream flow is complete. The Complete node reports the completion of one node. It does not confirm a downstream ack.
- Status: promoted to known-mistakes.md.

## 2026-12-20 messaging — A library option stalled with the call pattern of the node
- Root cause: a pinned-client priority needs one pull that stays active. The node starts one pull for each input. The second pull got no message until a server timeout.
- Rule: see the probe rule of the general skill. Probe with the call pattern of the node.
- Status: logged. The option was removed.

## 2026-12-20 messaging — A consumer logged an error on the first deploy of an example
- Root cause: the consumer started before the publisher in the same flow made the stream. The consumer recovers on its first input.
- Status: logged. Open: show a status that says that the stream is not available, not an error.

## 2026-12-20 editor tests — Review screenshots and tab clicks
- Root cause: Playwright empties its output folder at the start of each run, and a later run deleted 504 review screenshots. A Node-RED dialog tab changes on mouse-up, so a DOM `click()` did not change it.
- Status: promoted to testing.md (Editor tests).

## 2026-12-20 release — The release environment did not exist on release day
- Root cause: the environment was in the plan but was not made. The rule in docs-and-release.md found it before the first run. The registry showed the earlier version for about one minute after the publish. The owner wanted the tarball on the GitHub Release.
- Status: promoted to docs-and-release.md.

## 2026-12-20 process — A review verdict was lost
- Root cause: the last review round wrote its verdict only to a terminal. After the context was compacted, the verdict could not be cited, so the round ran again.
- Status: promoted to the general skill.

## Promotion checklist

- The lesson is generalisable beyond one library or repository.
- The rule is one sentence an agent can act on; the "why" fits in a clause.
- A checker can detect it mechanically (extend `scripts/check-*.mjs`) or a template can prevent it (update `assets/`).
- The owning reference gained at most one or two lines; nothing was duplicated across references.
- `node scripts/validate-skill.mjs` passes.
