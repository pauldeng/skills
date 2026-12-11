---
name: developing-rust-gui-apps
description: Develop and review native desktop apps in Rust. Use this skill for GPUI, gpui-kit, egui, Iced, or Slint. It covers UI behavior, performance, tests, and releases. Load the general skill too.
---

# Developing Rust GUI Applications

Load the `general` skill first. It owns the workflow, review policy, orchestration, documentation style, and reports. This skill adds only rules for desktop apps in Rust. Process questions follow `general`.

A desktop app runs for a long time on the machine of the user. The user sees each frame, each focus move, and each wake-up. Tests and reviews do not show what the user sees. Look at the real window.

## Start with the task

Read `AGENTS.md` and `ARCHITECTURE.md` if they exist. Read the ADRs that affect the feature. Then read the smallest source and tests that own the feature.

- **New app:** read [architecture.md](references/architecture.md). Decide the thread model, the queue rules, and the timer rules before the first window. Then build the smallest real user path through the logic and the store into one visible result.
- **New UI feature:** read [ui-and-toolkit.md](references/ui-and-toolkit.md). Write the flicker check and the focus contract into the plan.
- **Fix or review:** reproduce the defect in a real window or a GUI test. Trace every caller of the shared code. Then read [known-mistakes.md](references/known-mistakes.md).
- **Toolkit or dependency upgrade:** read the upgrade section of [ui-and-toolkit.md](references/ui-and-toolkit.md). Keep each major upgrade separate from feature work when you can.
- **Tests:** read [testing.md](references/testing.md).
- **Performance or startup time:** read [performance.md](references/performance.md). Measure before you change code.
- **Release, installers, self-update:** read [release-and-update.md](references/release-and-update.md).
- **Plan a feature, a phase, or a release:** read [efficient-delivery.md](references/efficient-delivery.md). It gives GUI recommendations. The repository and the owner decide the workflow.
- **Maintain this skill:** read [lessons-log.md](references/lessons-log.md).

Read the relevant section. Do not read every reference.

## Core contracts

1. **Two worlds.** Keep the domain logic and the store free of GUI dependencies. Forbid `unsafe` there. Keep each third-party client library in one module. Then you can replace it. Use a separate crate when the app is large.
2. **Never block the UI thread.** Do no file, keyring, DNS, certificate, or network I/O on it. Run that work in the background. Send the result back as an event.
3. **Never block a worker on the UI.** Bound every queue between threads. Choose an overflow rule for each queue (see [architecture.md](references/architecture.md)). Count each drop and show the count.
4. **Frame budget.** Keep each UI-thread task inside a fixed budget (for example 4 ms of merge work each frame). Drain a queue in bounded batches. Hold the first deferred item for the next batch.
5. **Event-driven.** An idle app does no work of its own. A timer starts from an event. It stops when it finishes its work. Do not add a periodic timer that runs while the app is idle.
6. **Own every deadline.** If the app does network I/O, set connect, read, write, and keep-alive deadlines in your code. Library defaults are often "no deadline".
7. **Stale events.** Give each connection or job a generation number. Ignore an event from an older generation.
8. **No flicker.** Show no partial or empty frame and no blank row. Do not shift the layout on a style change. Do not jump the scroll position when rows insert above the view. Do not reorder under the pointer or the keyboard. Limit automatic reorders to about 4 each second.
9. **Focus contract.** Write down where focus goes when each menu, dialog, sheet, or row closes or disappears. Test it from the first dialog.
10. **Theme tokens only.** Do not put raw colors in components. Check each new color and its contrast in dark and light themes.
11. **No panics on input.** Do not use `unwrap()` in production paths. Use `expect("reason")` only for real invariants. Fuzz every parser of external data.
12. **Secrets.** If the app stores secrets, keep them in the OS keyring. Never log payloads, passwords, or keys.

## Evidence

- A GUI test that passes does not prove what the user sees. Before you merge a UI change, take before and after screenshots of the exact states in dark and light themes. Look at them yourself. Give them to the reviewer.
- For motion (reorders, fades, scroll), record a short screen capture and examine the frames.
- A time value from a virtual display or a shared CI runner is not a value from real hardware. Say which one you measured.
- Measure the variance with repeated runs. A delta inside the variance is noise. See [performance.md](references/performance.md).
- A green CI on one platform does not prove the other platforms. Check platform-specific code on that platform. Record the checks that only the owner can run.

## Evolve this skill

1. After a release, an upgrade, or a review that found a real defect, add one entry to [lessons-log.md](references/lessons-log.md). Give the date, app class, symptom, root cause, rule, and status `logged`. Add the evidence: a commit hash or a test name.
2. If a lesson recurs or has high impact (data loss, crash, broken release, broken update), promote it. Write one or two lines in the reference that owns the topic. If it is a defect class, add a row to `known-mistakes.md`. Mark the entry `promoted`.
3. Generalize names. Keep repository specifics in the repository. Replace stale guidance. Do not add exceptions.
4. Keep `SKILL.md` under 200 lines and each reference under 250 lines. After each edit, run `node scripts/validate-skill.mjs`.

Use these sources: the [GPUI docs](https://www.gpui.rs), the [gpui-kit components](https://gpui-kit.com), and the [Rust API guidelines](https://rust-lang.github.io/api-guidelines/). Also read the release notes of each toolkit version that you use. For a claim about one version, read the pinned source.
