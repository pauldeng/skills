# Testing

If you add or change tests, read this file. If you choose what evidence a change needs, read this file. If you debug a flaky or CI-only failure or configure test infrastructure, read this file.

The policy is to use Node-RED 5+ on Node 24+ and native `node:test`. Do not use `node-red-node-test-helper`. Reuse the repository test stack. Use a real Node-RED runtime for integration contracts. Use Playwright for editor behavior.

Small unit tests can isolate pure logic or inject transport faults. Do not use them instead of runtime or service evidence.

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
| Runtime behavior | a focused test that proves the changed behavior. If the contract depends on Node-RED, use the real harness |
| Editor structure (defaults, ids, help) | `scripts/check-editor-contract.mjs` as advisory preflight. Execute changed validator/widget behavior |
| Editor behavior or layout | Playwright: persist, reopen, both themes, and the sizes in "Verifying the dialog" of [editor-ui.md](editor-ui.md). Look at the screenshots |
| Lifecycle (close, redeploy, reconnect) | runtime test for full deploy and modified-node deploy. Dead-port and blackhole-socket probes for close budgets. If the change affects owned resources, do the deploy that can show a leak many times. After each deploy is ready, compare the owned resources (connections, listeners, timers, routes) with those of the first deploy. Remove the flow. Then compare them with the empty-flow baseline |
| Message contract | table-driven falsy matrix, and msg override precedence |
| Dependency change | characterization tests on the old version first. Then the difference |
| Package, files, examples | `scripts/check-package.mjs`, pack manifest test, examples round-trip in the harness |
| Release | full gate on the tagged tree, `npm pack --dry-run`, clean tarball install. Actual OIDC stays unverified until an authorized publication |
| Compatibility claim | CI runs the declared floor |

## The pyramid and its wall-time budget

| Tier | Runner | Needs | Budget |
|---|---|---|---|
| unit (`test/unit`): pure `lib/` logic, table-driven matrices | `node --test` | nothing | < 10 s |
| contracts: editor, package, async style, repository gates | scripts + `node --test` | nothing | in unit |
| runtime (`test/runtime`): real Node-RED child, fake or loopback service | `node --test --test-concurrency=1` | `node-red` devDependency | < 60 s |
| integration (`test/integration`): real service in Docker | `--test-concurrency=1` | Docker | < 3 min |
| e2e (`test/e2e`): Playwright against the real editor | `playwright test` | Chromium | < 90 s |
| release-only: tarball install into clean Node-RED, compose topology matrix, cloud tier | scripts | Docker, env | outside the PR gate |

Make the runtime, integration, and e2e tiers carry most of the evidence: a real Node-RED, the real editor in a browser, and the real service. The `general` skill gives the unit-test rule and the tier split.

For a Node-RED package, the plan names the deployments of each tier before the work starts. The CI tier usually has one deployment for each backend. The local tier has the topology matrix. The CI tier also runs one Playwright smoke test. The local tier runs all the live tests and the full Playwright suite. The release-only tier in the table above stays outside the pull-request gate. Add a script for each tier to `package.json`, because the template has none. Record each required result as a pair of a deployment and a test name. If a required pair is missing or skipped, the tier fails. A pass on one backend then cannot hide a missing run on another. Record each expected capability skip as a pair too. The exception applies only to that pair.

Set budgets from the project and CI resources. These budgets are initial targets, not mandatory tiers. Run each applicable tier once. Keep the necessary evidence. Remove duplicate work, fixed sleeps, and avoidable contention. Do not move a necessary PR gate out only to meet an arbitrary budget.

## Real Node-RED harness

The helper `assets/test/helpers/node-red.js` is verified against Node-RED 5.0.7 on Node 26. It does these things:

- It spawns `node-red/red.js` with a temp `userDir`. The `settings.js` file contains `nodesDir: [packageDir]`, `credentialSecret`, `telemetry.enabled: false`, and `editorTheme.tours: false`.
- It sets `uiPort: 0`. Then the actual Node-RED listener owns an OS-assigned port. It reads the bound address from the startup log. It uses no probe-then-bind window and no custom port allocator.
- It finds readiness from the `Started flows` log line, never from a sleep. If readiness fails, the start is transactional. It kills the child and removes the directory.
- `deploy(flows, type)` posts to `/flows`. It waits for a `Started flows` line that Node-RED prints after the request.
- `inject(id)` posts to `/inject/<id>`.
- `waitForDebug(pred)` and `waitForStatus(nodeId, pred)` subscribe on the `/comms` websocket that the editor uses. The harness decodes debug payloads with format `Object`. Comms has no replay buffer, so register the waiter before the action.
- `stop()` is idempotent. It closes comms, settles pending waits, and sends SIGTERM. It escalates after 10 s, awaits exit, and removes temporary storage. A startup failure (for example, a websocket setup failure) runs the same cleanup.

Flow JSON rules for tests:

- Give every flow node an `x` and a `y`. Without them, Node-RED treats the node as a config node. This can cause a false `Circular config node dependency detected`, for example with a property value `toString`. A harness `deploy` can add the positions.
- Never give a node an id that equals a type name or any property value. The id `id: "catch"` produced `Circular config node dependency detected`, and the Catch node silently never fired.
- Give every non-config node a `z` with the id of a `tab` node in the same array.
- Do not give config nodes a `z`.
- A debug node with `complete: "true"` returns the whole message.

Run the live tiers and deliberate-break runs under the memory limit of the `general` skill.

## Waiting without sleeping

- If you own the emitter, use `await once(emitter, "event", { signal: AbortSignal.timeout(ms) })`. For several events, use `for await (const [m] of on(emitter, "event", { signal }))`.
- If you own the double or capture, keep a `seen` array and a waiter set. Examine `seen` first, because the event often arrives before the test awaits. Notify on arrival. Clear the timer on every settle.
- If the protocol offers no event, use a server-side observable: `PUBSUB NUMSUB`, `CLIENT LIST`, `flush()`, or `pg_isready`. Poll at 25 to 200 ms with a deadline. Write the reason in a comment.
- If a process or service has no completion event, bounded polling of a semantic readiness check is appropriate. If possible, do not use arbitrary sleeps.
- You can use a bounded settle after the real signal. Use it only to prove a negative (no second message, no error). Write the reason next to it.
- Count occurrences before the action. Wait for the count to grow. An old match must never satisfy a new wait.
- For tests of an intentional timeout, use the smallest configured value that the contract supports.
- To make sure that a warning did not occur, wait for a signal that the check is complete. Then examine the absence of the warning. If the signal is a `node.debug()` line, set the log level of the test runtime to `debug`. Match only the lines after the action. A bounded settle can pass before the check runs.

## Causal tests

- Keep the observed failure text of the regression test for the commit body.
- If the test came after the fix, and if practical, revert-check it. To revert-check, do these steps:
  1. Remove the fix.
  2. Observe the intended failure.
  3. Restore the fix.
- Tests that passed with the fix deleted shipped more than once.
- Assert the value that discriminates (status text, error code, payload). Do not rely only on presence in a list that grows.
- For open dispatch catalogs, compare supported behavior with the authoritative versioned source. Do not use regex matches of source branches as proof of behavior.
- For fakes, return 404 on unknown routes. Use an event-driven `waitForRequest`. Add a drift guard. The drift guard checks that every faked behavior has one real-service counterpart test. Before you write tests on a fake, examine it against the pinned upstream source. One fake modeled the wrong wire format and cost two review rounds.
- Before you increase a dependency version, write whole-object `deepEqual` characterization tests around it. Compare plain-data snapshots, not live client objects.

## Editor tests

Use `scripts/check-editor-contract.mjs` for static checks without a browser. It checks defaults, ids, runtime reads, duplicates, hex, help, and validators that read the DOM. Execute validators against representative cases in both saved state and an open dialog. Until you save, current sibling controls can differ from `this`. A DOM fallback is legitimate. Unconditional reliance on the DOM is not.

Playwright (`assets/test/e2e`):
- The supplied fixture starts one isolated Node-RED for each test. One worker limits contention. Only if isolation and cleanup stay proven, reuse a Node-RED for each worker.
- Set the theme through `localStorage["view-dark-theme"]` before navigation. Find readiness from `window.RED?.workspaces?.active()` and a hidden loading overlay.
- Open dialogs programmatically (`RED.editor.edit(RED.nodes.node(id))`, `RED.editor.editConfig("", type, "_ADD_")`) to prevent canvas double-click races. Wait for tray animations to finish. In the helper that opens a tray, do these steps:
  - After a tray opens, Node-RED can move the focus to a target in the tray body. The delay is approximately 150 ms. By default, the target is the first focusable element. A tray can set a different target, or no target.
  - If the focus moves while Playwright fills a field, the field can keep its old value.
  - If the tray has a target, wait until the tray setup is complete. Then wait until the target has the focus.
  - After you fill a field, make sure that the field has the new value. This check also finds the failure if the focus wait cannot find it.
- Config-node trays use `#node-config-dialog-ok`. Node trays use `#node-dialog-ok`. Scope locators to ids or `label[for=]`. Never use bare `text=`.
- After you fill, save, and reopen the dialog, assert that values persist. After you seed valid values, assert zero `.input-error`. Assert `scrollWidth <= clientWidth` on the tray body at each size in "Verifying the dialog" of [editor-ui.md](editor-ui.md). Save screenshots. Look at them.
- Use `expect(async () => ...).toPass()` only around gestures that the editor can ignore. Use `trace: "retain-on-failure"`. Prove a flake fix with `--repeat-each 10`. If the flake fails only in CI, follow the flaky-test rule of the general skill.
- Load a legacy flow fixture that lacks the new properties. Reopen its dialog.
- Use the Playwright `locator.click()`, not a DOM `click()`. A Node-RED dialog tab changes on mouse-up.
- Playwright empties its output folder at the start of each run. Write review screenshots to a separate folder that git ignores.

## Integration with a real service

- Use one container for each test file. Run `docker run -d --name nrtest-<pid>-<port> -p 127.0.0.1:<port>:<svc>` from a digest-pinned image.
- Do not use `--rm`. This keeps the crash logs.
- Find readiness with a real client operation.
- For teardown, run `stop --time 5`. Then run `rm -f -v`.
- Stop Node-RED before the service that it talks to. Use one `t.after` hook to do both in that order, because hooks run in registration order.
- Add a capability gate for each feature. Probe the connected server (`COMMAND INFO`, or a trial call that returns the exact "unsupported" error). If the probe shows that the feature is unsupported, run `t.skip(reason); return`. Never turn a compose or Docker failure into a skip.
- Use compose matrices only for real topology axes (auth, TLS, cluster, sentinel, Unix socket). Use one `compose.yml` for each deployment. Run `down -v --remove-orphans` before and after.
- Use semantic readiness, for example cluster ok or replica promotable. For PostgreSQL, run `pg_isready` twice, because the entrypoint restarts during initdb.
- Log the resolved server version for each stage. Identify images by tag and digest. Pre-pull images outside test clocks.
- Cloud tiers skip themselves without env. They never read credentials from files in the repo.

## Package and repository gates

The test `assets/test/package-contract.test.js` checks these items:

- In a workspace, do not set `nodesDir`: the root `node_modules` symlinks load every package. Run clean-install, install-order, and missing-dependency tests with a Node-RED installed outside the repository.
- The tarball manifest matches an allowlist. npm 12 returns an object from `pack --json`. Older npm returns an array.
- The tarball contains every declared node file.
- The packed tarball extracts.
- The runtime registrations match the paired editor types.
- The lockfile mirrors `name`, `version`, `license`, and `engines`.
- The CI matrix contains the `engines.node` floor.
- The release workflow has `id-token: write` and no token secret.
- `keywords` has `node-red`.
- `publishConfig.access` is `public`.

A real `npm install <tgz>` into a clean Node-RED is additional evidence. When you publish, add it to the adapted release workflow.

## node:test specifics

- For a focused run, use `node --test path/to/file.test.js`. `npm test -- file` still expands the glob.
- Follow `t.skip(reason)` with `return`.
- A test body that takes `(done)` alone runs synchronously. Use `(t, done)` or `async`.
- Use `--test-concurrency=1` for any tier that shares a server, spawns processes, or restarts containers. The `after` hooks run in registration order. Use a single hook that does teardown in LIFO order. Where it helps, use `AsyncDisposableStack`.
- Never use `--test-force-exit`. If a file hangs after its tests pass, an open handle (keep-alive agent, timer, websocket) is the bug.
- If coverage thresholds help, measure the modules that carry behavior. For the connection template, you can select `lib/` (`--experimental-test-coverage --test-coverage-include='lib/**'`). Do not exclude substantial runtime logic only to raise coverage.

## CI layout

`assets/repo/.github/workflows/ci.yml` runs lint, format checks, and unit/package/runtime tests once on Node 24 and 26. It runs editor tests on Node 24 with one worker. These are the template's selected majors. They do not claim to test every patch or every supported future release. To claim patch-level compatibility, pin an exact lower bound. Add real-service jobs and topology matrices only for implemented contracts.

The package-contract test asserts the Node floor with a regex on the matrix line. If the workflow grows beyond that, add a YAML parser as a dev dependency. Then assert the parsed structure. Set a time limit on each job. Before you raise timeouts or add retries, diagnose failures.

### Diagnosing a CI-only failure

Every step below came from a real failed CI run that people first misdiagnosed.

1. Before you touch product code, reproduce the exact CI command, Node version, test-file concurrency, and container boundary. A local pass on another Node version, UID, or core count is not equivalent evidence.
2. Compare per-test durations in the CI log. If one test times out at exactly its deadline while its neighbors take under a second, the runner is not slow. The cause is a missed event, a leaked timer, or a port race. A port race occurs when another listener takes the port that a `listen(0)` probe found, before the intended listener binds it.
3. If test bodies finish but the file hangs or fails later, look at teardown. Examine the `after` hook order. A server that closes before its clients can cause the hang. Check for an unbounded `server.close()`. Check for a temp directory that a container wrote as another UID. Check for an open keep-alive agent or websocket.
4. A job that reaches its timeout usually has one of two causes. A process waits on a port in use. Or it waits on a fixture that no longer exists. For example, a stale pinned server binary left a port unavailable. Make the test fail fast and name the port or path.
5. Timeouts, `retries`, and "CI absorbs it" are not fixes. The maintainer rejected each of them. Find the cause. Then keep the bound as a safety net.

### GitHub Actions lessons

- Commit `package-lock.json`. Without it, `npm ci` and dependency caching are impossible.
- Set job and step `timeout-minutes` to include cold start and teardown. Use about 15 minutes for a fast job and about 20 for a Docker job. A 6-hour default hang cost a full runner.
- Put the declared floor and the current LTS in the Node matrix. If an `EBADENGINE` install failure occurs on the floor job, a dev tool raised its own floor. Pin the tool, or raise the package floor deliberately. Never raise the package floor silently.
- Serialize anything that spawns processes or containers inside a job (`--test-concurrency=1`). Four parallel files that spawn Docker hung GitHub runners repeatedly. The maintainer chose `max-parallel: 1` on Docker-heavy matrices to limit concurrent pulls.
- Pre-pull images by tag and digest in a `pretest` step, outside test clocks. Make sure that the tag and the digest belong together.
- By default, GitHub skips a job if a job in its `needs` list fails. A skipped required check can count as a pass. If a required check merges the data of a matrix job (for example, coverage), give it `if: ${{ always() }}`. If `needs.<job>.result` is not `success`, make it fail. If the data of an expected shard is missing, make it fail.
- GitHub `services:` cannot pass command flags to the container. JetStream tests failed and looked like code bugs until the broker moved to `docker run` or compose.
- Containers that write into the checkout as root break the next step or the runner cleanup. Write into a temp dir. Clean on a best-effort basis after `docker rm -f -v`. Never fail a test on that cleanup.
- For Playwright, run `npx playwright install --with-deps chromium` in the workflow. Use one worker. Use `trace: retain-on-failure`. Upload traces as artifacts.
- Never gate the publish job on a tier that is known to flake. A tag push failed on a strict-mode locator.
- On a pull request, `git diff --check` without a base ref checks nothing. Give it `origin/main...HEAD` with `fetch-depth: 0`, or let the formatter check own whitespace.
- If a test step reports zero tests, make it fail. Quote the glob (`"test/**/*.test.js"`). Read the summary line. An unquoted `node --test test/` once ran nothing and still passed.
- Pre-commit hooks run format and lint only. A hook that ran the whole Docker matrix on every commit was removed.
- Before you pin, verify that every `actions/*@vN` major tag exists (`gh api repos/actions/checkout/git/ref/tags/v7`). Do not guess versions.
- In the release job, do these steps:
  - Assert that `v<package version>` equals the tag.
  - Run only deterministic tiers.
  - Publish with `--provenance`.
  - Verify from the registry (`npm view <name>@<version> dist`).
  - After a squash-merge, confirm that the released tree matches the tested tree.
- A successful workflow log is not a published package. One publish returned 200 and then returned 404 on read, because the trusted-publisher environment field was empty.


## Flaky patterns and their fixes

| Pattern | Fix |
|---|---|
| CI-only timeout on a sub-second test | investigate bind errors, contention, and missed events. Use actual OS-assigned listeners where possible |
| Hang at teardown | hook order, unbounded `server.close()`. Use `closeAllConnections()` and LIFO teardown |
| Passed tests marked failed | temp cleanup after a container wrote files as another UID. Best-effort cleanup after `rm -f -v` |
| 1-in-10 editor failure | dialog opened before readiness. Tours or telemetry consent overlay. Fix in the shared helper. Verify with `--repeat-each` |
| Strict-mode locator violation | `text=` matched dialog and help. Scope to ids |
| Published before subscribed | `flush()` or a server-observable readiness check |
| Stale status after redeploy | reused node ids replay old comms status. Use unique ids for each deploy |
| Disk full | `docker rm` without `-v`. Leaked anonymous volumes |
| JetStream tests fail as if code bugs | GitHub `services:` cannot pass server flags. Use `docker run` or compose |
| Test passes with the guard removed | vacuous assertion. Revert-check |
