# Performance

Read this file before you change code for speed, memory, or startup time.

## Contents
- Method
- Frame time
- Floods
- Idle wake-ups
- Startup time
- Release profile

## Method

1. Define the load: message rate, payload size, number of topics, open panels.
2. Measure the base and the change back to back on the same machine and the same load. Do not run two heavy builds at the same time, because they skew the numbers.
3. Use the metrics switch of the app. Report CPU per frame, frame rate, offered and admitted load, queue age, and drop causes over the same interval. Use `perf` for a profile.
4. Say if the numbers come from a virtual display, a software renderer, or real hardware.
5. Measure the variance with repeated runs. A delta inside the variance is noise. Typical noise is 1 to 2 %.
6. Treat a repeatable regression of about 10 % as the trigger for a cause hunt. A measured gain counts when it repeats and meets the product budget.
7. Verify each gain that a sub-agent reports. Load noise often looks like a gain.
8. Record the rejected ideas and their numbers, so that nobody tries them again without new evidence.

## Frame time

- Keep the merge work in each frame under the budget. Drain in bounded batches.
- Find the parts that render each frame without a change. If the toolkit has cached views, make them separate entities. Notify them only on input changes.
- Build only the rows near the viewport (virtual lists, lazy property rows).
- Cut shaped text runs per row only with owner approval, because the look changes.

## Floods

- Keep the store merge at full pace. Skip redraws (for example at about 15 Hz) and use a one-shot follow-up redraw.
- Do not slow the merge interval to save CPU. The backlog then grows.
- Reserve progress for both eviction and interactive rebuilds. A large eviction batch can starve a filter rebuild.
- Count the drops. Show them.

## Idle wake-ups

- Record the idle baseline. Separate app work from toolkit wake-ups.
- An idle app must not wake for its own reasons. Check with a tool that counts wake-ups (for example `perf trace` or `powertop`).
- Some toolkits redraw at each vsync on some platforms. Record it. Check again on each toolkit upgrade. Do not fork the toolkit for it unless the owner decides so.

## Startup time

- Measure the time to the first frame with a timestamp in `main()` and in the first frame callback. Take the median of 10 runs.
- Split the time: process load, platform start, GPU or renderer start, font scan, first frame, app code.
- Do no I/O before the first frame that the first frame does not need. Load settings, keyring entries, and update checks in the background.
- Measure a cold start after a reboot too. The OS loads fonts and libraries from disk.
- If the toolkit takes most of the time, record the results for the toolkit project. Do not patch the toolkit.

## Release profile

- Choose `opt-level` by measurement. Example from one app (Linux, software renderer, same frame rate in both builds): `opt-level = 3` with fat LTO gave 6 to 11 % less UI CPU per frame than a size profile. The stripped binary grew 33 %.
- Decide with the owner between speed and size. Record the choice in an ADR.
