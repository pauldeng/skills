# Testing and CI

Read this file when adding/changing tests, debugging CI-only failures, verifying lifecycle behavior, or working with Node-RED/browser/container test infrastructure.

## Choose the Right Evidence

| Change | Minimum evidence |
|---|---|
| Runtime behavior | focused real Node-RED regression, then broader runtime checks justified by scope |
| Editor structure | static parse/contract test of the editor template |
| Editor interaction/layout | real editor persistence/interaction; screenshot when visual quality matters |
| Legacy flow behavior | load representative saved flow JSON and reopen the real dialog when applicable |
| Async/shared lifecycle | settlement ordering, close/redeploy, failure recovery, cleanup, multi-consumer cases |
| Admin endpoint | permission, validation, bounded errors, abort cleanup, HTTP integration when server behavior matters |
| Dependency adapter | exact signatures/defaults, dispatch, serialization, errors against the resolved version |
| Package/examples | parse examples, inspect `npm pack`, install/test tarball when package behavior changes |
| Compatibility claim | declared minimum plus relevant locked/current allowed versions |
| Coverage claim | run the repository coverage command |

## Causal Tests

- Write the smallest test that fails when the claimed behavior is broken.
- For a regression, confirm the pre-fix failure is for the intended reason when practical.
- For indirect integration claims, temporarily bypass the action under test when practical to prove the assertion is causal.
- Use characterization tests for behavior intentionally preserved.
- Test public behavior through parsing, importing, executing, HTTP, real Node-RED, browser interaction, or observable outputs.
- Avoid raw source-text matching except for an explicitly textual policy with no semantic interface.
- Assert the discriminating value/state, not mere presence in an accumulating log/list.
- For repeated events, count occurrences before the action and wait for the count to increase; an old match must not satisfy the new wait.

## Waiting and Timeouts

- Prefer observable events/promises over `waitFor` polling and sleeps.
- Register event waits before triggering work; account for already-completed state.
- Bound every operation that can remain pending and clean up listeners/deadline resources on every exit path.
- Do not assume the test runner provides a default timeout; verify the runner/configuration used by the repository.
- State bounded observations honestly: a timeout proves "not observed within the window", not "never happens".
- Before publishing a limitation based on non-observation, reproduce with a stronger independent observation.

## Fakes and Integration Infrastructure

- Make fake services reject unknown routes instead of returning generic success.
- Pair behavior encoded in a fake with real-system evidence somewhere in the suite when the fake models an external contract.
- Use fakes for conditions difficult to force in the real system, not as sole proof of ordinary real behavior.
- Do not assert HTML attribute order; parse markup or assert attributes independently.
- Use unique temporary directories and guarded cleanup.
- Treat live processes, containers, sockets, and listeners as mandatory cleanup; nonessential deletion of already-disconnected temp files may be best-effort.

## Ports and Process Failures

- Avoid the "bind port 0, close it, then reuse that port elsewhere" pattern when another process must bind later; the port can be claimed after the probe closes.
- Prefer repository infrastructure that reserves/owns the listener until handoff, or a safe allocator designed for the environment. If no race-free handoff exists, retry bind failures explicitly.
- A failed bind inside a deployed Node-RED flow may be logged without terminating the runtime. Reproduce the actual failure path before assuming an early process exit.

## CI Diagnosis

- Reproduce the exact CI command, supported Node.js version, concurrency, and host/container boundary before changing product code for a CI-only failure.
- Compare per-test/file durations. One isolated timeout amid normal-duration tests often indicates a missed event or teardown issue rather than a uniformly slow runner.
- If test bodies finish but files hang/fail, inspect teardown hooks and open handles before changing assertions.
- Serialize container-heavy/browser-heavy suites on constrained CI unless measured capacity and isolated resources justify parallelism.
- Size CI timeouts to include cold startup, teardown, and diagnostics, but do not use larger timeouts as the primary fix for a hang.
- Run focused checks first. Run the full required gate after the local cause is addressed.
