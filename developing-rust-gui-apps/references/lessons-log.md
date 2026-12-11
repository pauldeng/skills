# Lessons Log

Append only. Write one entry for each verified lesson from real work. Promote a lesson to a reference when it recurs or has high impact (see SKILL.md, "Evolve this skill"). App classes: network-client, editor, dashboard, other. Status: `logged`, `promoted`, `retired`.

## Entry format

```
### YYYY-MM-DD <class> <one-line symptom>
- Root cause:
- Rule:
- Evidence: <commit hash or test name>
- Owner reference: <the reference that carries it>
- Status: logged | promoted | retired
```

## Entries

### 2026-12-12 network-client Real-clock timing test failed on a busy macOS runner
- Root cause: the test bounded the 95th percentile of a real-clock overrun at 6 ms. The runner measured 6.04 ms.
- Rule: move real-clock performance tests to the local tier. Add a CI test that starts its plan in the past. Then it needs no margin.
- Evidence: commit 5ac55d2 moved the test to the local tier. Commit 5e9632c made two timing tests stable.
- Owner reference: testing.md
- Status: promoted

### 2026-12-12 network-client Toolkit upgrade collapsed a side panel
- Root cause: on gpui-kit 0.13.0, the kit never measured a fixed-size details pane. The app hid it at start inside a resizable group. It shrank the pane to its minimum.
- Rule: add that pane to the layout only while it is visible. Save widths also after a drag with the pane closed.
- Evidence: commit c0846a0 (open the pane at its own width). Commit a2de154 (save widths after a drag with the pane closed).
- Owner reference: ui-and-toolkit.md
- Status: promoted

### 2026-12-12 network-client Release notes need a manual changelog step
- Root cause: the release workflow makes the notes from the pull request list. The changelog section needs a manual step.
- Rule: replace the generated notes with the changelog section before publish.
- Evidence: the documented manual step in the project release guide (docs/release.md, steps 4 and 5). The project records no incident commit.
- Owner reference: release-and-update.md
- Status: promoted

### 2026-12-12 network-client AppImage build refused AppRun with mode 0764
- Root cause: the packager downloaded `AppRun` with mode 0764. `appimagetool` refuses a file that others cannot run.
- Rule: in the affected packager workflow, download the file first and set mode 0755.
- Evidence: commit 0544778.
- Owner reference: release-and-update.md
- Status: promoted

### 2026-12-12 network-client Eviction batch starved the filter rebuild
- Root cause: one large eviction batch used the whole work round, so the tree filter rebuild never ran.
- Rule: reserve progress for eviction and for interactive rebuilds in every work round.
- Evidence: commits 92a928a and cc36d98.
- Owner reference: architecture.md
- Status: promoted
