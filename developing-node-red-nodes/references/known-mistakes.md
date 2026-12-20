# Known Mistakes

Read this file before a design review and before a code review. If a symptom looks familiar, read it also.

These are reported failure patterns from prior projects. They are not independent proof that a particular package has the defect. Before you apply a rule, verify the trigger and the targeted library. Each row gives the symptom, then the root cause, then the rule that prevents it. Search by class heading or by a word from the symptom.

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
| Redeploy or Ctrl-C hangs while the server is unreachable | Library `close()` awaits a ready promise that never settles | Set a bounded close budget. Add a force-disconnect fallback. Measure the fallback against a dead and a blackhole socket. Measure again on every pin change |
| Partial redeploy leaks a connection or listener | Only the reported node type got a fix | Fix the shared owner/registry. Write a table-driven test over every node type |
| Status timer fires after close, "connected" appears on a closed node | Untracked `setTimeout` status reverts | Track every timer in its owner. Set `closing` first. Clear all timers in close |
| Close handler ignores `done`. Watcher or child process outlives the node | Close registered as `(removed) => {}` | `async (removed, done)`. Await every iterator, watcher, process, unregister |
| Subscription resurrects after close | Late dial repopulated the connection after teardown | Use a cancelable dial. After each `await`, examine the `closing` flag |
| Pending acks or in-flight requests stranded on modified-node redeploy | Close only unregistered routes | Settle or abort everything the node owns. Test modified-node deploy, not only full deploy |
| Watcher stops after editor save or delete-and-recreate | `fs.watch(file)` follows the inode. The code re-armed the watcher only after a success | Watch the parent directory by basename. Debounce. Re-arm unconditionally. `on("error")`. Last-known-good |
| Process crash from an unhandled watcher error | No `error` listener on a long-lived handle | Every long-lived handle gets an `error` listener that reports, closes, and re-arms |
| Health probe or startup rejects and nodes stay "connecting" forever | The code assumed that a later event will follow | If the node status is still "connecting", publish disconnected in `catch`. Mirror sibling nodes |
| Agent session killed by the operating system during a test run | A failed `assert.equal` on a live client object grew the memory to about 20 GB | Compare plain data, never live objects. Run live tests under a memory limit |

## Async and ordering

| Symptom | Root cause | Rule |
|---|---|---|
| Manual ack settles before the waiter subscribed. Job stuck active | `send()` before the correlation was registered | Before you trigger the operation, register the waiters. Retain terminal settlement for late waiters |
| Producer call pending forever when the server is down. Docs said "fails quickly" | Library awaits readiness internally | Probe against a dead port. `skipWaitingForReady` on producers only |
| Message stranded, no Catch output | Awaited call ahead of the handler's `try` | Await nothing outside the error boundary of the input handler |
| Deadline never fires on a slow trickle | Inactivity timeout used as a deadline | Absolute wall-clock deadline (`AbortSignal.timeout`). Clear on every settle path |
| Suite wall time far above test time | Uncanceled shutdown timer | Any leaked timer shows as idle time. Clear on every settle path |
| Consumer span parented on the wrong span. Trace severed | Remote carrier trusted without a shape check. Only visible with sampling on | Shape-check remote carriers. Real-broker test with sampling at 1. Prove that the test fails when you remove the fix |
| Frames lost after a recoverable parse error | `break` instead of `continue` in the loop | Continue past recoverable errors. Put the bad item in the middle of the test stream |
| Output failure exposes a partially written decoded payload | Distinct path strings alias one object, which defeats independent preflight | Before you commit multiple writes, check destination overlap by object identity. Add a regression test for the Catch payload |
| Prefixed output bypasses preflight and exposes decoded data on failure | Validation keeps `msg.` but the write API strips it | Normalize once before checks. Commit with `setObjectProperty`. Test repeated prefixes and unchanged failure messages |
| Catch gets `msg.error.code` `undefined` for a cloud SDK error | The SDK sets `name` and `$metadata`, not `code` | Wrap in a coded error with `cause`. Test through a real Catch node |
| Clean-install test cannot fail inside a workspace repository | Node-RED loads the workspace symlinks in root `node_modules` | No `nodesDir` in a workspace. Use a Node-RED installed outside the repository |
| Config type cannot load next to a popular package | Generic type name already registered (global namespace) | Search popular packages and the Flow Library first. Use a package-specific prefix |
| A burst of inputs sends one setup request for each message | Each input awaited its own lazy open | See runtime-and-lifecycle.md (Resource ownership and startup). Test a burst |
| Messages lost when the flow fails after receipt | Ack on receipt. Node-RED gives no signal when the downstream flow is complete | Offer auto ack (documented loss) and explicit `msg.ack`/`nak`/`term`. A second settle is a catchable error |
| Trace header overwrites user headers | Spread order | User-supplied maps merge last only where the contract says so. Test precedence |

## Config node and connection ownership

| Symptom | Root cause | Rule |
|---|---|---|
| Two config nodes named "Local" share one client, data goes to the wrong server | Pool keyed by display name | Key by config-node `id`. Regression test with two same-named configs |
| Eight of nine connections orphaned | `if (!client) await connect()` with concurrent callers | Single-flight connect promise. Every path through it |
| Node shows "disconnected" forever after a recovery | Status iterator handled only two event kinds. Enums absent at runtime | Map every lifecycle event. Make sure that the enum exists in the installed build |
| `MaxListenersExceeded`, status flicker | Each consumer attached its own listener to the shared client | Config node holds one listener and publishes. Consumers render |
| Green "configured" during an outage | Status seeded from "was ready once" | Live events win. Seed from current state at register time |
| Errors attached to the invisible config node | No owner for user-visible errors | Errors on the visible node. Config node latches startup errors |
| Nodes silently share one resource | Unresolved config reference used as a key (`undefined`) | Examine the `getNode` result. If the result is not present, throw a coded error |
| Blocking command queues the QUIT behind it, burns the whole timeout | Shared close path for blocking and ordinary connections | Dedicated connections for blocking/subscriber nodes. Forced disconnect for them |
| Refcount leak from a non-existent release function | Copy-paste from another node | Consumers call one `register`/`deregister` pair keyed by `node.id` |

## Validation and falsy values

| Symptom | Root cause | Rule |
|---|---|---|
| `ackTimeout=0`, payload `0`, `false`, `""`, `Buffer` dropped or rejected | `||` defaults and truthiness guards | Nullish checks. Explicit matrix test over `undefined null 0 false "" [] {} Buffer` |
| Blank socket path saved as `{"path":""}`, silent TCP fallback | Advisory-only editor message. Field not in `defaults` validation | Validate on import/deploy and in the live editor, plus runtime validation. Do not assume that oneditsave can veto a save |
| Empty schedule target publishes immediately | Builder returned `undefined` on empty input | Builders return a value or throw a coded error |
| Validator passes vacuously on import/deploy | `validate()` read the DOM | When current sibling controls are present, use them. Otherwise, use saved `this.<prop>` as the fallback. Test both contexts |
| Uppercase `HSET` skips the object transformer | Library transformers keyed by exact lowercase | Normalize the spelling the editor sends. Characterization tests per command |
| `msg.storage: "file"` mapped to memory | Precedence mistake copied into a sibling node | One precedence function in `lib/`. Test both nodes |

## Editor and runtime drift

| Symptom | Root cause | Rule |
|---|---|---|
| A rename and deploy turned TLS verification off | The dialog showed an absent property as false, and the runtime used true | The dialog applies the runtime rule of each property. Test a flow without the property and with explicit `false` |
| Tab selection for invalid fields never became correct | The dialog copied the Node-RED validators to select a tab | Open the first tab. Mark a tab from the `.input-error` marks after Node-RED validates |
| Saved flows fail after an update because an env name contains a period | A new runtime name check was stricter than the names that the field accepted before | Keep the names that the field accepts. Keep a test with a name that contains a period |
| `invalid ack status: [object Object]` after redeploy | `defaults.status` collided with the badge Node-RED writes on the editor node | Never name a `defaults` key `status`, `id`, `type`, `z`, `wires`, `x`, `y`, `changed`, `valid`, `dirty` |
| Checkbox or field that changes nothing | Control without a runtime reader (`msgExpiration`, `allow_direct`, `Max Reconnect Attempts`) | Use source heuristics as leads. Before you delete the field, execute its behavior |
| Feature with no control at all | `defaults` + runtime + help, no template checkbox | Same contract test, other direction |
| Dialog fails to open a flow from the earlier major version | A validator read a property that only the new version saves | Validators treat an absent property as its default. See testing.md (Editor tests) |
| Blank select on an old flow | New `defaults` value does not backfill saved nodes | `oneditprepare` backfill. Runtime behavior keyed on the declared compatibility contract. An e2e legacy fixture |
| Editor accepts what the runtime rejects (headers, ports, socket vs host) | Two validators written separately | One case table executed against both implementations |
| Dead runtime copy of an editor helper with a "keep in sync" comment | Mirrored helper with no caller | Mirror only what both sides call. Pin with an identity test |
| Help says objects work. Runtime rejects them | The author wrote help from intent | Each help claim maps to a test |
| Wire map corrupted after you clear a rule | Undocumented output-map JSON internal | Where suitable, use documented configurable outputs. Test wire preservation. If possible, do not use private output maps |
| `Circular config node dependency detected`. A test flow does not start, or its Catch node never fires | The test flow nodes had no `x` and `y`, so Node-RED treated them as config nodes | Give every flow node `x` and `y`, or let the harness add them |
| Unknown-but-valid option (`family`) deleted on every keystroke | Form rebuild stripped unknown keys | Retain unknown keys. Strip only what the chosen mode makes invalid |

## Dependencies and versions

| Symptom | Root cause | Rule |
|---|---|---|
| Two copies of the client in `node_modules`, `instanceof` fails | Caret ranges. Wrapper pins one version, package another | Exact pins. One version for packages that share a core. `npm ls` gate |
| Unsupported third argument passed. Option silently ignored after a major | Wrapper not checked against installed signatures | Table-driven signature tests against the installed version |
| `setMaxListeners(0)` turned into a cap of 3 | Library arithmetic on "unlimited" | Before you choose its listener limit, examine the affected library/version behavior |
| KV TTL in ms, Object Store TTL in ns. `put()` wants a stream. Enum not present | API drift between majors | Read the installed `.d.ts`. Characterization tests before the version increase |
| Stream setting immutable after creation crashes every startup | Server-side immutability unknown | Before you wire the UI, probe the server with a throwaway container |
| 140 transitive packages for one POST | Vendor SDK used for convenience | Prefer native APIs or installed dependencies. Before you add one, assess transitive cost and requirements |
| Node floor moved after release | Toolchain (ESLint 10) floor higher than runtime floor | Toolchain floor equals CI floor. Test the exact floor version |

## Packaging and publishing

| Symptom | Root cause | Rule |
|---|---|---|
| Tarball shipped tests, a TLS key, `.claude/`, 90 or 20 MB of files | No `files` allowlist | `files` allowlist. `scripts/check-package.mjs`. Manifest gate in CI |
| Release failed: version already published | No registry check | `npm view <name> versions` before you tag |
| Publish 404 despite HTTP 200 | Trusted-publisher environment field mismatched | Record the OIDC tuple (owner, repo, workflow, environment) in docs at setup |
| `npm pack --json` parse broke on a new npm major | Output shape changed from array to object | Accept both shapes. Pin the npm used in the release job |
| Packed install test broke after scope rename | Scoped names add a directory level | Run the tarball install test on every name or `files` change |
| Unscoped name belongs to the upstream maintainer | Discovered at publish time | Confirm scope and ownership before the first commit |

## CI and flaky tests

| Symptom | Root cause | Rule |
|---|---|---|
| Sub-second tests time out at 10 s only on CI | `listen(0)` port probe raced. Bind failure inside a flow does not stop Node-RED | Prefer actual listen(0) ownership. Child-process probes need bounded bind retry. Investigate contention and other causes too |
| Six-hour runner | `after` hooks in registration order closed servers before clients. Unbounded `server.close()` | LIFO teardown (`AsyncDisposableStack`), `closeAllConnections()`, job timeouts |
| Four parallel files that spawn Docker and Node-RED hang | Runner contention | `--test-concurrency=1` for any tier that spawns processes. `max-parallel: 1` |
| Passed tests marked failed | Temp cleanup failed on container-owned files | Best-effort temp cleanup after the container is removed. Distinguish ownership cleanup errors from resource leaks. Leaks must still fail the verification |
| Disk full | 2,000 leaked anonymous volumes | `docker rm -f -v`. `try/finally` cleanup |
| Playwright fails 1 in 10 | Dialog opened before `flows:loaded`. Consent and tour overlays | Wait for real readiness. `telemetry.enabled:false`, `editorTheme.tours:false`. Fix in the shared helper. Prove with `--repeat-each` |
| Strict-mode locator violation | Bare `text=` matched dialog and rendered help | Scope locators to ids or `label[for=]`. Config-node dialogs are not `#dialog-form` |
| Published before the broker processed the subscription | `subscribe()` only queues | `flush()` or a server-observable readiness check |
| Stale status on a redeployed flow | Reused node ids replayed old comms status | Unique ids per deploy. Sweep leaked test tabs |
| JetStream tests fail as if they were code bugs | GitHub `services:` cannot pass `-js` | Compose or `docker run` with explicit flags |
| Infrastructure failure reported as a skip | Broad catch turned failures into skips | Skip only on the exact "unsupported" error. Never skip on compose failure |
| Test passes with the guard deleted | Vacuous assertion | Revert-check every new test |
| Job hangs until the timeout, no port named | Stale pinned fixture binary or a port still held by a previous run | Derive fixtures from the pinned image. Make the test fail immediately and name the port or path |
| Next step fails with permission denied on files in the checkout | A container wrote into the checkout as root | Containers write to temp dirs. Best-effort cleanup after `rm -f -v` |
| `git diff --check` step always green | No base ref on pull requests | `git diff --check origin/main...HEAD` with `fetch-depth: 0`, or rely on the formatter |
| Test step green with zero tests | Unquoted glob matched nothing | Quote the glob. A zero-test summary fails the step |
| `npm ci` fails in CI | Lockfile gitignored | Commit `package-lock.json`. The package-contract test checks that it mirrors the manifest |
| Publish job fails on a UI flake | Flaky tier in the release gate | Publish gate runs deterministic tiers only. The PR gate owns the browser suite |
| Image pull inside a test deadline | Cold pull counted against the test | Pre-pull by tag and digest in a `pretest` step |

## Security and credentials

| Symptom | Root cause | Rule |
|---|---|---|
| Password visible in `redis://user:pass@host` in a test endpoint log | Key-name redaction only | Redact string values that parse as URLs through one shared redactor |
| Health probe sent without the API token | Token added per call site | One outbound path adds auth everywhere |
| Configuration callbacks reachable as public service routes | Internal callback registered as a service method | Internal routes on the app channel only |
| Credentials pasted into chat three times | Convenience | Env-only injection. Agent never echoes. Recommend rotation once |
| Client with credentials written to a disk context store | The node put a live client in a file-backed store | See runtime-and-lifecycle.md, Credentials and HTTP |
| Plaintext secret retained in exports | Incomplete credential migration | Use credentials. When necessary, preserve flows that already exist through an explicit tested migration |

## Documentation drift

| Symptom | Root cause | Rule |
|---|---|---|
| README advertises an older floor than `engines` | Numbers copied into prose | No versions or counts in prose. Point at `package.json`. Docs-contract test |
| "22 specs", "Tested on Unix socket" before the test existed | Claims that the author wrote from intent | Say `ls test/*.test.js`. Every claim after a run |
| Feature table stale after nearly every step | Not part of the step | README table, help, example, changelog in the same diff |
| Mermaid in help not rendered | Assumed renderer | Plain markdown lists and tables |
| Pool arithmetic wrong three times | Prose not derived from source | Make sure that numbers match installed source |

## Requirements decided too late

The items below were decided too late.

- Compatibility floors and pin policy
- Breaking versus compatible scope. This question occurred three times in one project.
- Client library viability. In one project, the SDK could not do the transport, and then it was removed.
- Which changes must survive a redeploy
- Strict "documented Node-RED APIs only"
- Scoped name, license, default branch
- `files` allowlist
- Test runner
- Primary integration target
- OIDC publish tuple and first-publish bootstrap
- Telemetry opt-in shape
- Doc retention classes
- Per-message status volume
- Dependency approval path

Each item is a checklist line in the requirements reference.

## Process mistakes

- Auto-commit or push occurred without approval. In one project, a request to stop came about nine times. An agent bundled unrelated fixes in one diff. Another agent reverted staged work. An agent committed plan files, and a history rewrite purged them later.
- An agent increased timeouts and did not find the root cause.
- An agent relied on "CI retries absorb it" and did not find the root cause.
- An agent misread sandbox `EPERM` as a product failure in five sessions.
- Verification lists were unqualified. One list showed a failed dry run as passed. An agent reported "suite green" as "requirement proven". Help claims had no run to back them.
- An agent ignored a skill, or used a rejected workflow anyway. An agent did not follow long plans. An agent took a user requirement at face value when it conflicted with a recorded invariant. One note says "user requirements can be misleading". First, examine the invariants and the changelog. If a requirement conflicts with a recorded invariant, raise the conflict.
- An agent reran full Docker matrices for doc-only diffs. An agent used polling loops for background work. An agent re-read large files after each edit.
