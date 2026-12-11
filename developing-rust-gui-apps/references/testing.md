# Testing

Read this file before you add, move, or remove tests, and before you change CI.

## Contents
- Two tiers
- Real backends first
- GUI round-trip tests
- Visual checks
- Timers and flaky tests
- Feature gates and lints
- CI runners
- Coverage
- Records

## Two tiers

- **CI tier:** essential and fast. It runs on each pull request on Linux, Windows, and macOS. Target a total time of a few minutes.
- **Local tier:** comprehensive and can be slow. It runs on a developer machine and in a weekly workflow.
- Put a test in the local tier in these cases:
  - It takes more than about 5 s alone.
  - It needs a second backend product.
  - It measures performance on a real clock.
  - It repeats a transport or version twin of a CI case.
- In Rust, mark a local-tier test with `#[ignore = "local tier: <reason>"]`. Run the local tier with a full command that names the feature set, the broker setup, and the intentional skips. Example from MQTT Navigator (its `AGENTS.md`):

```bash
tests/broker/up.sh   # all brokers
cargo test --workspace -F navigator-core/broker-tests,navigator-app/broker-tests -- --include-ignored --skip soak_with_broker_restarts --skip ten_thousand_messages_per_second_through_net_and_store --skip long_run_two_million_messages
tests/broker/down.sh
```

- `--include-ignored` does not enable a test that a feature gate hides. Run each supported feature set. It can differ from `--all-features`.
- Keep toolkit test support in dev-dependencies.
- When you move a test to the local tier, check what CI loses. If CI loses the only check of a behavior, add a fast CI test for it. Use no real-clock margin.

## Real backends first

- Test against the real backend in a container (for example Mosquitto, EMQX, HiveMQ for MQTT). Run the containers on ports that do not collide with a local install.
- Give each test its own topics, client ids, and files. Then the tests can run in parallel. Use a lock for a test that restarts the backend.
- Use a fake backend for GUI faults that a real backend cannot make. Examples: a stalled connection, a partial write, a hostile length. `general` decides when to use a fake and when to use the real backend.
- A test that must show that nothing arrives can wait a short fixed time. Keep it, and keep it short.

## GUI round-trip tests

- Drive the real window with the test support of the toolkit and a real backend. Click controls by a selector and press real keys. Do not call view methods directly.
- If the toolkit supports selectors, give each control that a test clicks a stable debug selector. Put the selector on an element that keeps the layout. Example: the child of a tab, not a fixed-size wrapper. Compare screenshots before and after a selector change.
- Turn off the update check and every write to the install folder in test settings. A dedicated updater test is the exception. It uses isolated settings, install, and staging folders.
- Profile the suite wall time before you merge or split cases. The longest parallel test sets the wall time, and window start-up is a large cost of a GUI test. Merge cases that share a window only when the profile shows a gain.
- Add a GUI test for each new user flow: open, type, click, check the visible result.

## Visual checks

- On Linux, run the release build under a virtual X11 display (for example Xvfb) with a temporary settings folder. Drive it with `xdotool` (an X11 tool). Take screenshots with ImageMagick. Use the native tools on Windows and macOS.
- Take before and after screenshots of the exact states in dark and light themes. Look at them yourself before you merge.
- Give the screenshots to the reviewer as image attachments.
- For motion, record a short video (for example with `ffmpeg -f x11grab`). Hash the frames with a color-independent threshold to find the frames where the layout changes.
- Stop only the virtual display and the processes that you started.

## Timers and flaky tests

- A test may set short timers. Keep one test for each timer at its shipped value, in the local tier.
- A test that bounds time on a real clock fails on a busy runner. Prefer a test that starts its plan in the past. The deadline is then already over and the test needs no margin. A controlled clock tests the transitions between states. Keep short tests of timer cause and effect in CI. Move only tight performance bounds on a real clock to the local tier.
- Check that a new test fails when the behavior breaks. Disable the behavior, run the test, and restore it.
- Platform network stacks differ. For example, Windows grows a socket send buffer, so a write deadline starts later than on Linux. Bound such a test by the timer that the app really uses.
- Make a test fail, not hang, when the behavior breaks. Example: give a fake queue an end.

## Feature gates and lints

- Gate test helpers with the same features as the tests that use them. Otherwise the default build reports dead code.
- Run clippy for each supported feature set. `--all-features` can select an unsupported combination.
- Run `cargo deny check` before a push. A yanked crate or a new advisory fails the lint job.

## CI runners

- A job that waits about 15 minutes and then fails with no steps did not start. Confirm a runner allocation error in the job log. Then run the job again. That is not a test failure.
- Install the GUI system packages in every job that builds the app, also in the backend test job.
- Run the broker-backed GUI suite on the platforms where the runner can host the backend. Record the platforms that run only the default suite.
- Pin actions by commit hash. Let a dependency bot group the action updates.

## Coverage

- Measure with `cargo-llvm-cov` in its own target folder. Report the line and region coverage for each tier.
- Exclude the GUI test module and test crates from the report.
- Use coverage to find untested flows. Do not add tests only to raise the number.

## Records

- Record each check that you ran with its command and result. Record "not run" and the reason.
- Record the gaps that CI cannot cover: a real GPU, Windows hardware, the keyring, the OS certificate store.
