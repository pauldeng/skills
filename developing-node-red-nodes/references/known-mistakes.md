# Known Mistakes

Read before a design review, before a code review, and when a symptom looks familiar. These are reported failure patterns from prior projects, not independent proof that a particular package has the defect. Verify the trigger and targeted library before applying a rule. Symptom, root cause, then the rule that prevents it. Search by class heading or by a word from the symptom.

## Contents
- Lifecycle, close, redeploy
- Async and ordering
- Config node and connection ownership
- Validation and falsy values
- Editor and runtime drift
- Dependencies and versions
- Packaging and publishing
- CI and flaky tests
- Security and credentials
- Documentation drift
- Requirements decided too late
- Process mistakes

## Lifecycle, close, redeploy

| Symptom | Root cause | Rule |
|---|---|---|
| Redeploy or Ctrl-C hangs while the server is unreachable | Library `close()` awaits a ready promise that never settles | Bounded close budget; force-disconnect fallback measured against a dead and a blackhole socket; re-verify on every pin change |
| Partial redeploy leaks a connection or listener | Only the reported node type was patched | Fix in the shared owner/registry; table-driven test over every node type |
| Status timer fires after close, "connected" appears on a closed node | Untracked `setTimeout` status reverts | Track every timer in its owner; set `closing` first; clear all in close |
| Close handler ignores `done`; watcher or child process outlives the node | Close registered as `(removed) => {}` | `async (removed, done)`; await every iterator, watcher, process, unregister |
| Subscription resurrects after close | Late dial repopulated the connection after teardown | Cancellable dial; `closing` flag checked after every await |
| Pending acks or in-flight requests stranded on modified-node redeploy | Close only unregistered routes | Settle or abort everything the node owns; test modified-node deploy, not only full deploy |
| Watcher stops after editor save or delete-and-recreate | `fs.watch(file)` follows the inode; re-arm only on success | Watch the parent directory by basename; debounce; re-arm unconditionally; `on("error")`; last-known-good |
| Process crash from an unhandled watcher error | No `error` listener on a long-lived handle | Every long-lived handle gets an `error` listener that reports, closes, and re-arms |
| Health probe or startup rejects and nodes stay "connecting" forever | Assumed a later event would follow | In `catch`, publish disconnected if still connecting; mirror sibling nodes |

## Async and ordering

| Symptom | Root cause | Rule |
|---|---|---|
| Manual ack settles before the waiter subscribed; job stuck active | `send()` before the correlation was registered | Register waiters before triggering; retain terminal settlement for late waiters |
| Producer call pending forever when the server is down; docs said "fails quickly" | Library awaits readiness internally | Probe against a dead port; `skipWaitingForReady` on producers only |
| Message stranded, no Catch output | Awaited call ahead of the handler's `try` | Nothing awaited outside the input handler's error boundary |
| Deadline never fires on a slow trickle | Inactivity timeout used as a deadline | Absolute wall-clock deadline (`AbortSignal.timeout`); clear on every settle path |
| Suite wall time far above test time | Uncancelled shutdown timer | Any leaked timer shows as idle time; clear on every settle path |
| Consumer span parented on the wrong span; trace severed | Remote carrier trusted without a shape check; only visible with sampling on | Shape-check remote carriers; real-broker test with sampling at 1; prove the test fails when reverted |
| Frames lost after a recoverable parse error | `break` instead of `continue` in the loop | Continue past recoverable errors; put the bad item in the middle of the test stream |
| Output failure exposes a partially written decoded payload | Distinct path strings alias one object, defeating independent preflight | Check destination overlap by object identity before committing multiple writes; regress the Catch payload |
| Prefixed output bypasses preflight and exposes decoded data on failure | Validation keeps `msg.` but the write API strips it | Normalize once before checks, commit via `setObjectProperty`, and test repeated prefixes and unchanged failure messages |
| Trace header clobbers user headers | Spread order | User-supplied maps merge last only where the contract says so; test precedence |

## Config node and connection ownership

| Symptom | Root cause | Rule |
|---|---|---|
| Two config nodes named "Local" share one client, data goes to the wrong server | Pool keyed by display name | Key by config-node `id`; regression test with two same-named configs |
| Eight of nine connections orphaned | `if (!client) await connect()` with concurrent callers | Single-flight connect promise; every path through it |
| Node shows "disconnected" forever after a recovery | Status iterator handled only two event kinds; enums absent at runtime | Map every lifecycle event; verify enum presence in the installed build |
| `MaxListenersExceeded`, status flicker | Each consumer attached its own listener to the shared client | Config node holds one listener and publishes; consumers render |
| Green "configured" during an outage | Status seeded from "was ready once" | Live events win; seed from current state at register time |
| Errors attached to the invisible config node | No owner for user-visible errors | Errors on the visible node; config node latches startup errors |
| Nodes silently share one resource | Unresolved config reference used as a key (`undefined`) | `getNode` result checked; coded error when missing |
| Blocking command queues the QUIT behind it, burns the whole timeout | Shared close path for blocking and ordinary connections | Dedicated connections for blocking/subscriber nodes; forced disconnect for them |
| Refcount leak from a non-existent release function | Copy-paste from another node | Consumers call one `register`/`deregister` pair keyed by `node.id` |

## Validation and falsy values

| Symptom | Root cause | Rule |
|---|---|---|
| `ackTimeout=0`, payload `0`, `false`, `""`, `Buffer` dropped or rejected | `||` defaults and truthiness guards | Nullish checks; explicit matrix test over `undefined null 0 false "" [] {} Buffer` |
| Blank socket path saved as `{"path":""}`, silent TCP fallback | Advisory-only editor message; field not in `defaults` validation | Validate on import/deploy and in the live editor, plus runtime validation; do not assume oneditsave can veto saving |
| Empty schedule target publishes immediately | Builder returned `undefined` on empty input | Builders return a value or throw a coded error |
| Validator passes vacuously on import/deploy | `validate()` read the DOM | Use current sibling controls when present, saved `this.<prop>` as fallback; test both contexts |
| Uppercase `HSET` skips the object transformer | Library transformers keyed by exact lowercase | Normalise the spelling the editor sends; characterization tests per command |
| `msg.storage: "file"` mapped to memory | Precedence mistake copied into a sibling node | One precedence function in `lib/`; test both nodes |

## Editor and runtime drift

| Symptom | Root cause | Rule |
|---|---|---|
| `invalid ack status: [object Object]` after redeploy | `defaults.status` collided with the badge Node-RED writes on the editor node | Never name a `defaults` key `status`, `id`, `type`, `z`, `wires`, `x`, `y`, `changed`, `valid`, `dirty` |
| Checkbox or field that changes nothing | Control without a runtime reader (`msgExpiration`, `allow_direct`, `Max Reconnect Attempts`) | Use source heuristics as leads; execute the field behavior before deleting it |
| Feature with no control at all | `defaults` + runtime + help, no template checkbox | Same contract test, other direction |
| Blank select on an old flow | New `defaults` value does not backfill saved nodes | `oneditprepare` backfill; runtime behavior keyed on the declared compatibility contract; e2e legacy fixture |
| Editor accepts what the runtime rejects (headers, ports, socket vs host) | Two validators written separately | One case table executed against both implementations |
| Dead runtime copy of an editor helper with a "keep in sync" comment | Mirrored helper with no caller | Mirror only what both sides call; pin with an identity test |
| Help says objects work; runtime rejects them | Help written from intent | Each help claim maps to a test |
| Wire map corrupted after clearing a rule | Undocumented output-map JSON internal | Use documented configurable outputs where suitable; test wire preservation and avoid private output maps |
| `Circular config node dependency detected: catch`; Catch node silently never fires in a test flow | A node id equal to a type name (`id: "catch"`, `id: "warn"`) is treated as a config-node reference | Never give a node an id that equals any node type or property value; use `catch1`, `dbg1` |
| Unknown-but-valid option (`family`) deleted on every keystroke | Form rebuild stripped unknown keys | Retain unknown keys; strip only what the chosen mode makes invalid |

## Dependencies and versions

| Symptom | Root cause | Rule |
|---|---|---|
| Two copies of the client in `node_modules`, `instanceof` fails | Caret ranges; wrapper pins one version, package another | Exact pins; one version for packages sharing a core; `npm ls` gate |
| Unsupported third argument passed; option silently ignored after a major | Wrapper not checked against installed signatures | Table-driven signature tests against the installed version |
| `setMaxListeners(0)` turned into a cap of 3 | Library arithmetic on "unlimited" | Check the affected library/version behavior before choosing its listener limit |
| KV TTL in ms, Object Store TTL in ns; `put()` wants a stream; enum missing | API drift between majors | Read the installed `.d.ts`; characterization tests before the bump |
| Stream setting immutable after creation crashes every startup | Server-side immutability unknown | Probe the server with a throwaway container before wiring the UI |
| 140 transitive packages for one POST | Vendor SDK used for convenience | Prefer native/existing dependencies; assess transitive cost and requirements before adding one |
| Node floor moved after release | Toolchain (ESLint 10) floor higher than runtime floor | Toolchain floor equals CI floor; test the exact floor version |

## Packaging and publishing

| Symptom | Root cause | Rule |
|---|---|---|
| Tarball shipped tests, a TLS key, `.claude/`, 90 or 20 MB of files | No `files` allowlist | `files` allowlist; `scripts/check-package.mjs`; manifest gate in CI |
| Release failed: version already published | No registry check | `npm view <name> versions` before tagging |
| Publish 404 despite HTTP 200 | Trusted-publisher environment field mismatched | Record the OIDC tuple (owner, repo, workflow, environment) in docs at setup |
| `npm pack --json` parse broke on a new npm major | Output shape changed from array to object | Accept both shapes; pin the npm used in the release job |
| Packed install test broke after scope rename | Scoped names add a directory level | Run the tarball install test on every name or `files` change |
| Unscoped name belongs to the upstream maintainer | Discovered at publish time | Confirm scope and ownership before the first commit |

## CI and flaky tests

| Symptom | Root cause | Rule |
|---|---|---|
| Sub-second tests time out at 10 s only on CI | `listen(0)` port probe raced; bind failure inside a flow does not stop Node-RED | Prefer actual listen(0) ownership; child-process probes need bounded bind retry; investigate contention and other causes too |
| Six-hour runner | `after` hooks in registration order closed servers before clients; unbounded `server.close()` | LIFO teardown (`AsyncDisposableStack`), `closeAllConnections()`, job timeouts |
| Four parallel files spawning Docker and Node-RED hang | Runner contention | `--test-concurrency=1` for any tier that spawns processes; `max-parallel: 1` |
| Passed tests marked failed | Temp cleanup failed on container-owned files | Best-effort temp cleanup after the container is removed; distinguish ownership cleanup errors from resource leaks; leaks must still fail verification |
| Disk full | 2,000 leaked anonymous volumes | `docker rm -f -v`; `try/finally` cleanup |
| Playwright fails 1 in 10 | Dialog opened before `flows:loaded`; consent and tour overlays | Wait for real readiness; `telemetry.enabled:false`, `editorTheme.tours:false`; fix in the shared helper; prove with `--repeat-each` |
| Strict-mode locator violation | Bare `text=` matched dialog and rendered help | Scope locators to ids or `label[for=]`; config-node dialogs are not `#dialog-form` |
| Published before the broker processed the subscription | `subscribe()` only queues | `flush()` or a server-observable readiness check |
| Stale status on a redeployed flow | Reused node ids replayed old comms status | Unique ids per deploy; sweep leaked test tabs |
| JetStream tests fail looking like code bugs | GitHub `services:` cannot pass `-js` | Compose or `docker run` with explicit flags |
| Infrastructure failure reported as a skip | Broad catch turned failures into skips | Skip only on the exact "unsupported" error; never skip on compose failure |
| Test passes with the guard deleted | Vacuous assertion | Revert-check every new test |
| Job hangs until the timeout, no port named | Stale pinned fixture binary or a port still held by a previous run | Derive fixtures from the pinned image; fail fast naming the port or path |
| Next step fails with permission denied on files in the checkout | A container wrote into the checkout as root | Containers write to temp dirs; best-effort cleanup after `rm -f -v` |
| `git diff --check` step always green | No base ref on pull requests | `git diff --check origin/main...HEAD` with `fetch-depth: 0`, or rely on the formatter |
| Test step green with zero tests | Unquoted glob matched nothing | Quote the glob; a zero-test summary fails the step |
| `npm ci` fails in CI | Lockfile gitignored | Commit `package-lock.json`; the package-contract test checks it mirrors the manifest |
| Publish job fails on a UI flake | Flaky tier in the release gate | Publish gate runs deterministic tiers only; the PR gate owns the browser suite |
| Image pull inside a test deadline | Cold pull counted against the test | Pre-pull by tag and digest in a `pretest` step |

## Security and credentials

| Symptom | Root cause | Rule |
|---|---|---|
| Password visible in `redis://user:pass@host` in a test endpoint log | Key-name redaction only | Redact string values that parse as URLs through one shared redactor |
| Health probe sent without the API token | Token added per call site | One outbound path adds auth everywhere |
| Configuration callbacks reachable as public service routes | Internal callback registered as a service method | Internal routes on the app channel only |
| Credentials pasted into chat three times | Convenience | Env-only injection; agent never echoes; advise rotation once |
| Plaintext secret retained in exports | Incomplete credential migration | Use credentials; preserve existing flows through an explicit tested migration when required |

## Documentation drift

| Symptom | Root cause | Rule |
|---|---|---|
| README advertises an older floor than `engines` | Numbers copied into prose | No versions or counts in prose; point at `package.json`; docs-contract test |
| "22 specs", "Tested on Unix socket" before the test existed | Claims written from intent | Say `ls test/*.test.js`; every claim after a run |
| Feature table stale after nearly every step | Not part of the step | README table, help, example, changelog in the same diff |
| Mermaid in help not rendered | Assumed renderer | Plain markdown lists and tables |
| Pool arithmetic wrong three times | Prose not derived from source | Verify numbers against installed source |

## Requirements decided too late

Compatibility floors and pin policy; breaking versus compatible scope (asked three times in one project); client library viability (SDK could not do the transport, then removed); which changes must survive a redeploy; strict "documented Node-RED APIs only"; scoped name, license, default branch; `files` allowlist; test runner; primary integration target; OIDC publish tuple and first-publish bootstrap; telemetry opt-in shape; doc retention classes; per-message status volume; dependency approval path. Each is a checklist line in the requirements reference.

## Process mistakes

- Auto-commit or push without approval (asked to stop about nine times in one project); bundled unrelated fixes in one diff; another agent reverting staged work; committing plan files later purged by history rewrite.
- Timeout bumps and "CI retries absorb it" instead of the root cause; sandbox `EPERM` misread as product failures in five sessions.
- Unqualified verification lists (a failed dry run listed as passed); "suite green" reported as "requirement proven"; help claims not backed by a run.
- Skill ignored or rejected workflow used anyway; long plans not followed; user requirement taken at face value when it conflicted with a recorded invariant ("user requirements can be misleading"; check invariants and changelog first, then raise the conflict).
- Full Docker matrices rerun for doc-only diffs; polling loops for background work; re-reading large files after each edit.
