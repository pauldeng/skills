# Known Mistakes

Read this file before a design review and before a code review. These are failure patterns from earlier projects. They do not prove that your app has the defect. Check the trigger first. Each row gives the symptom, the root cause, and the rule.

## Contents
- Threads and queues
- Rendering and layout
- Focus and input
- Toolkit upgrades
- Tests and CI
- Dependencies
- Release and update
- Process

## Threads and queues

| Symptom | Root cause | Rule |
|---|---|---|
| UI freezes under a message flood | Unbounded queue, or one wake-up for each message | Bound every queue. Drain in bounded batches. Skip redraws, not merges |
| The app loses a user command or its result | One drop rule for every queue | Choose the overflow rule by message kind (see [architecture.md](architecture.md)) |
| Inspector stays on "Formatting..." on a busy source | Each arrival cancelled the active job | Cancel on a subject change only. Let the job finish for the same subject |
| A late result changes the state of a new connection | Event had no generation number | Tag events with a generation. Ignore old ones |
| A removed subscription comes back after reconnect | Reconnect replayed old commands | Send the current intent on reconnect |
| Write stall never ends | The library has no deadline by default | Set every deadline in your code |
| Memory grows past the budget | Per-item overhead not in the budget arithmetic | Count every shared or per-item structure |

## Rendering and layout

| Symptom | Root cause | Rule |
|---|---|---|
| Blank rows or an empty tree for one frame | Rows changed between frames, or a rebuild cleared the list | Publish rows as one snapshot before paint. Keep old rows until the new rows are complete |
| Rows jump when new items arrive | No scroll anchor | Keep the top visible row in place |
| List reorders under the pointer | Reorder at each message | Reorder in steps. Hold during input |
| Layout shifts when a row changes state | Weight or size change | Change color only |
| Side panel opens at its minimum width (one app hid a fixed-size details pane at start, in a resizable group on gpui-kit 0.13.0) | The kit never measured the hidden panel | Add the panel only while it is visible |
| Height wrong at 150 % zoom | The code did not count the border, or it measured at paint | Count borders. Test at 150 % |
| Menu jumps one frame after it opens | Slow value read at menu open, or small-window placement | Read slow values once. Test small windows |

## Focus and input

| Symptom | Root cause | Rule |
|---|---|---|
| Keyboard stops after a dialog closes | The focus owner is gone and no fallback exists | Write and test a focus contract |
| Palette runs a command that is no longer valid | The check ran only when the palette opened | Check again when the command runs |
| Windows title-bar button needs two clicks | The control did not stop the press. The OS move loop took the release | Stop the press on every title-bar control |
| Focus ring is not fully visible | A container clips it | Check focus rings in screenshots |

## Toolkit upgrades

| Symptom | Root cause | Rule |
|---|---|---|
| Upgrade compiles, but a panel or dialog acts differently | Behavior change in the release notes | Read every release note. Check every surface in a real window |
| Window open now needs a task | Async API change | Fix the compile errors first |

## Tests and CI

| Symptom | Root cause | Rule |
|---|---|---|
| A test with a tight performance bound on a real clock fails once on a busy CI runner | Real clock on a shared runner | Move that bound to the local tier. Add a CI test with no margin |
| GUI test click does nothing | The sheet still moves, and the click point is outside the window | Wait until the animation stops |
| Selector change moves the layout | Selector on a fixed-size wrapper | Put the selector on a child. Diff screenshots |
| Default build fails with dead code | Test helper gate differs from its test gate | Use the same feature gate |
| Lint job fails on an unchanged branch | Yanked crate or new advisory | Run `cargo deny check` before each push |
| macOS job fails after 15 min with no steps | Runner allocation error (confirm in the log) | Run the job again |
| Wait loop never ends | `pgrep -f pattern` matched its own command | Use a `[c]haracter` class pattern |

## Dependencies

| Symptom | Root cause | Rule |
|---|---|---|
| Patched fork of a protocol library needs constant work | Library did not meet a core requirement | Check versions, transports, and liveness before you choose |
| A static audit reports hundreds of errors | The scanner reads each file alone and misses test-only modules | Check each result against the code. Do not add waivers to raise a score |

## Release and update

See [Failures seen before](release-and-update.md#failures-seen-before) in the release reference.

## Process

| Symptom | Root cause | Rule |
|---|---|---|
| Fix guessed the cause and failed again on CI | No measurement of the real cause | Read the logs and measure before the second fix |
