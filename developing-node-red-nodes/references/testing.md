# Testing

Read when adding or changing tests, choosing what evidence a change needs, debugging a flaky or CI-only failure, or setting up test infrastructure. Policy: Node-RED 5+ on Node 24+, native `node:test`, no `node-red-node-test-helper`. Reuse the repository test stack; use a real Node-RED runtime for integration contracts and Playwright for editor behavior. Small unit tests may isolate pure logic or inject transport faults, but do not substitute them for runtime/service evidence.

## Contents
- Evidence by change surface
- The pyramid and its wall-time budget
- Real Node-RED harness
- Waiting without sleeping
- Causal tests
- Editor tests
- Integration with a real service
- Package and repository gates
- node:test specifics
- CI layout
- Flaky patterns and their fixes

## Evidence by change surface

| Change | Minimum evidence |
|---|---|
| Runtime behaviour | a focused test proving the changed behavior; use the real harness when the contract depends on Node-RED |
| Editor structure (defaults, ids, help) | `scripts/check-editor-contract.mjs` as advisory preflight; execute changed validator/widget behavior |
| Editor behaviour or layout | Playwright: persist, reopen, both themes, wide and narrow; screenshots looked at |
| Lifecycle (close, redeploy, reconnect) | runtime test for full deploy and modified-node deploy; dead-port and blackhole-socket probes for close budgets |
| Message contract | table-driven falsy matrix; msg override precedence |
| Dependency change | characterization tests on the old version first; then the delta |
| Package, files, examples | `scripts/check-package.mjs`, pack manifest test, examples round-trip in the harness |
| Release | full gate on the tagged tree, `npm pack --dry-run`, clean tarball install; actual OIDC remains unverified until an authorized publication |
| Compatibility claim | the declared floor actually runs in CI |

## The pyramid and its wall-time budget

| Tier | Runner | Needs | Budget |
|---|---|---|---|
| unit (`test/unit`): pure `lib/` logic, table-driven matrices | `node --test` | nothing | < 10 s |
| contracts: editor, package, async style, repository gates | scripts + `node --test` | nothing | in unit |
| runtime (`test/runtime`): real Node-RED child, fake or loopback service | `node --test --test-concurrency=1` | `node-red` devDependency | < 60 s |
| integration (`test/integration`): real service in Docker | `--test-concurrency=1` | Docker | < 3 min |
| e2e (`test/e2e`): Playwright against the real editor | `playwright test` | Chromium | < 90 s |
| release-only: tarball install into clean Node-RED, compose topology matrix, cloud tier | scripts | Docker, env | outside the PR gate |

Set budgets from the project and CI resources; these are starting targets, not mandatory tiers. Run each applicable tier once. Keep required evidence while removing duplicate work, fixed sleeps, and avoidable contention; do not move a necessary PR gate out merely to meet an arbitrary budget.

## Real Node-RED harness

`assets/test/helpers/node-red.js` (verified against Node-RED 5.0.7 on Node 26):

- Spawns `node-red/red.js` with a temp `userDir`, `settings.js` carrying `nodesDir: [packageDir]`, `credentialSecret`, `telemetry.enabled: false`, `editorTheme.tours: false`.
- Set `uiPort: 0` so the actual Node-RED listener owns an OS-assigned port; read its bound address from the startup log. No probe-then-bind window or custom port allocator.
- Readiness by the `Started flows` log line, never a sleep; transactional start (kill child, remove dir) if readiness fails.
- `deploy(flows, type)` posts to `/flows` and waits for a `Started flows` line printed after the request.
- `inject(id)` posts `/inject/<id>`.
- `waitForDebug(pred)` and `waitForStatus(nodeId, pred)` subscribe on the `/comms` websocket the editor uses; debug payloads with format `Object` are decoded. Comms has no replay buffer: register the waiter before the action.
- `stop()` is idempotent: closes comms, settles pending waits, sends SIGTERM, escalates after 10 s, awaits exit, and removes temporary storage. Startup failure, including websocket setup, runs the same cleanup.

Flow JSON rules for tests: ids never equal a type name or any property value (`id: "catch"` produced `Circular config node dependency detected` and the Catch node silently never fired); every node carries `z` of a `tab` node in the same array; config nodes have no `z`; a debug node with `complete: "true"` returns the whole message.

## Waiting without sleeping

- Own the emitter: `await once(emitter, "event", { signal: AbortSignal.timeout(ms) })`; several events: `for await (const [m] of on(emitter, "event", { signal }))`.
- Own the double or capture: keep a `seen` array and a waiter set; check `seen` first (the event often lands before the test awaits), notify on arrival, clear the timer on every settle.
- Server-side observable when the protocol offers no event: `PUBSUB NUMSUB`, `CLIENT LIST`, `flush()`, `pg_isready`; poll at 25 to 200 ms with a deadline and say why in a comment.
- When a process/service has no completion event, bounded polling of a semantic readiness check is appropriate; avoid arbitrary sleeps.
- A bounded settle after the real signal is allowed only to prove a negative (no second message, no error); write the reason next to it.
- Count occurrences before the action and wait for the count to grow; an old match must never satisfy a new wait.
- Lower intentional-timeout tests to the smallest configured value the contract supports.

## Causal tests

- Write the failing test first and keep the failure message in the commit body.
- Revert-check consequential regression tests where practical: remove the fix, observe the intended failure, restore. Characterization tests may intentionally pass before and after. Tests that passed with the fix deleted shipped more than once.
- Assert the discriminating value (status text, error code, payload), not presence in a growing list.
- For open dispatch catalogs, compare supported behavior with the authoritative versioned source; do not use regex matches of source branches as proof of behavior.
- Fakes: 404 on unknown routes, event-driven `waitForRequest`, and a drift guard that every faked behaviour has one real-service counterpart test. Verify the fake against the pinned upstream source before writing tests on it (a fake modelled the wrong wire format and cost two review rounds).
- Whole-object `deepEqual` characterization tests around a dependency before bumping it.

## Editor tests

Static, no browser: `scripts/check-editor-contract.mjs` (defaults, ids, runtime reads, duplicates, hex, help, validators reading the DOM). Execute validators against representative cases in both saved state and an open dialog; current sibling controls can differ from `this` until saved. A DOM fallback is legitimate; unconditional DOM reliance is not.

Playwright (`assets/test/e2e`):
- The supplied fixture starts one isolated Node-RED per test; one worker limits contention. Reuse per worker only when isolation and cleanup remain proven.
- Theme through `localStorage["view-dark-theme"]` before navigation; readiness `window.RED?.workspaces?.active()` and the loading overlay hidden.
- Open dialogs programmatically (`RED.editor.edit(RED.nodes.node(id))`, `RED.editor.editConfig("", type, "_ADD_")`) to avoid canvas double-click races; wait for tray animations to finish.
- Config-node trays use `#node-config-dialog-ok`; node trays `#node-dialog-ok`; scope locators to ids or `label[for=]`, never bare `text=`.
- Assert persistence (fill, save, reopen), zero `.input-error` after seeding valid values, and `scrollWidth <= clientWidth` on the tray body at 1440x900 and 800x600 in light and dark; save screenshots and look at them.
- `expect(async () => ...).toPass()` only around gestures the editor can swallow; `trace: "retain-on-failure"`; prove a flake fix with `--repeat-each 10`.
- Load a legacy flow fixture (properties absent) and reopen its dialog.

## Integration with a real service

- One container per test file: `docker run -d --name nrtest-<pid>-<port> -p 127.0.0.1:<port>:<svc>` from a digest-pinned image, no `--rm` (keep crash logs), readiness by a real client operation, teardown `stop --time 5` then `rm -f -v`.
- Node-RED stops before the service it talks to; one `t.after` hook does both in that order (hooks run in registration order).
- Capability gate per feature: probe the connected server (`COMMAND INFO`, a trial call that returns the exact "unsupported" error) and `t.skip(reason); return`. Never turn a compose or Docker failure into a skip.
- Compose matrices only for real topology axes (auth, TLS, cluster, sentinel, Unix socket): one `compose.yml` per deployment, `down -v --remove-orphans` before and after, semantic readiness (cluster ok, replica promotable, `pg_isready` twice because the entrypoint restarts during initdb).
- Log the resolved server version per stage; images by tag and digest; pre-pull outside test clocks.
- Cloud tiers self-skip without env and never read credentials from files in the repo.

## Package and repository gates

`assets/test/package-contract.test.js`: tarball manifest against an allowlist (npm 12 returns an object from `pack --json`, older npm an array), every declared node file packed, packed tarball extracts and runtime registrations match the paired editor types, lockfile mirrors `name`, `version`, `license`, `engines`, CI matrix contains the `engines.node` floor, release workflow has `id-token: write` and no token secret, `keywords` has `node-red`, `publishConfig.access` is `public`. A real `npm install <tgz>` into a clean Node-RED is additional evidence; add it to the adapted release workflow when publishing.

## node:test specifics

- Focused run: `node --test path/to/file.test.js`; `npm test -- file` still expands the glob.
- `t.skip(reason)` must be followed by `return`.
- A test body taking `(done)` alone runs synchronously; use `(t, done)` or `async`.
- `--test-concurrency=1` for any tier that shares a server, spawns processes, or restarts containers; `after` hooks run in registration order, so a single hook tears down in LIFO (`AsyncDisposableStack` where it helps).
- Never `--test-force-exit`; if a file hangs after its tests pass, an open handle (keep-alive agent, timer, websocket) is the bug.
- If coverage thresholds are useful, measure the behavior-bearing modules; for the connection template `lib/` can be selected (`--experimental-test-coverage --test-coverage-include='lib/**'`). Do not exclude substantial runtime logic solely to raise coverage.

## CI layout

`assets/repo/.github/workflows/ci.yml` runs lint, formatting, unit/package/runtime tests once on Node 24 and 26, and editor tests on Node 24 with one worker. These are the template's selected majors, not a claim to test every patch or every supported future release. Pin an exact lower bound when claiming patch-level compatibility. Add real-service jobs and topology matrices only for implemented contracts. The package-contract test asserts the Node floor with a regex on the matrix line; if the workflow grows beyond that, add a YAML parser as a dev dependency and assert the parsed structure. Bound jobs; diagnose failures before raising timeouts or adding retries.

### Diagnosing a CI-only failure

Every step below came from a real red run that was first misdiagnosed.

1. Reproduce the exact CI command, Node version, test-file concurrency, and container boundary before touching product code. A local pass on another Node version, UID, or core count is not equivalent evidence.
2. Compare per-test durations in the CI log. One test timing out at exactly its deadline while its neighbours take under a second is a missed event, a leaked timer, or a port race (`listen(0)` re-used between probe and bind), not a slow runner.
3. If test bodies finish but the file hangs or is marked failed afterwards, look at teardown: `after` hook order (servers closed before clients), unbounded `server.close()`, a temp directory that a container wrote as another UID, an open keep-alive agent or websocket.
4. A job that runs until the job timeout usually means a process is waiting on a port already in use or on a fixture that no longer exists (a stale pinned server binary left a port unavailable). Make the test fail fast and name the port or path.
5. Timeouts, `retries`, and "CI absorbs it" are not fixes. The maintainer rejected each of them; find the cause, then keep the bound as a safety net.

### GitHub Actions lessons

- Commit `package-lock.json`; `npm ci` and dependency caching are impossible without it.
- Job and step `timeout-minutes` sized to include cold start and teardown: fast job about 15 minutes, Docker job about 20; a 6-hour default hang cost a full runner.
- Node matrix on the declared floor and the current LTS; an `EBADENGINE` install failure on the floor job means a dev tool raised its own floor, so pin the tool or raise the package floor deliberately, never silently.
- Serialize anything that spawns processes or containers inside a job (`--test-concurrency=1`); four parallel Docker-spawning files hung GitHub runners repeatedly. `max-parallel: 1` on Docker-heavy matrices was the maintainer's choice to limit concurrent pulls.
- Pre-pull images by tag and digest in a `pretest` step, outside test clocks; check that the tag and the digest belong together.
- GitHub `services:` cannot pass command flags to the container; JetStream tests failed looking like code bugs until the broker moved to `docker run` or compose.
- Containers that write into the checkout as root break the next step or the runner cleanup; write into a temp dir, clean best-effort after `docker rm -f -v`, never fail a test on that cleanup.
- Playwright: `npx playwright install --with-deps chromium` in the workflow, one worker, `trace: retain-on-failure`, traces uploaded as artifacts; never gate the publish job on a tier known to flake (a tag push failed on a strict-mode locator).
- `git diff --check` without a base ref checks nothing on a pull request; give it `origin/main...HEAD` with `fetch-depth: 0`, or let the formatter check own whitespace.
- A test step that reports zero tests must fail: quote the glob (`"test/**/*.test.js"`) and read the summary line; an unquoted `node --test test/` once ran nothing and stayed green.
- Pre-commit hooks run format and lint only; a hook that ran the whole Docker matrix on every commit was removed.
- Verify that every `actions/*@vN` major tag exists (`gh api repos/actions/checkout/git/ref/tags/v7`) before pinning; do not guess versions.
- Release job: assert `v<package version>` equals the tag, run only deterministic tiers, publish with `--provenance`, then verify from the registry (`npm view <name>@<version> dist`) and, after a squash-merge, confirm the released tree matches the tested tree. A green workflow log is not a published package (one publish returned 200 and 404ed on read because the trusted-publisher environment field was empty).


## Flaky patterns and their fixes

| Pattern | Fix |
|---|---|
| CI-only timeout on a sub-second test | investigate bind errors, contention, and missed events; use actual OS-assigned listeners where possible |
| Hang at teardown | hook order, unbounded `server.close()`; use `closeAllConnections()` and LIFO teardown |
| Passing tests marked failed | temp cleanup after a container wrote files as another UID; best-effort cleanup after `rm -f -v` |
| 1-in-10 editor failure | dialog opened before readiness; tours or telemetry consent overlay; fix in the shared helper, prove with `--repeat-each` |
| Strict-mode locator violation | `text=` matched dialog and help; scope to ids |
| Published before subscribed | `flush()` or a server-observable readiness check |
| Stale status after redeploy | reused node ids replay old comms status; unique ids per deploy |
| Disk full | `docker rm` without `-v`; leaked anonymous volumes |
| JetStream tests fail as if code bugs | GitHub `services:` cannot pass server flags; use `docker run` or compose |
| Test passes with the guard removed | vacuous assertion; revert-check |
