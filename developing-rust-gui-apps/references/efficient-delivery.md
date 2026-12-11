# Efficient Delivery

Read only the sections that match the work. These are GUI-specific recommendations that saved time on earlier projects. They are not mandates. The `general` skill and the repository own the workflow, the review policy, and the branch rules.

## Contents
- Plan
- Design
- Implement
- Test
- Review evidence
- Document
- Release

## Plan

- Put the owner decisions into one question list at the start. Examples: look, UI text, defaults, limits, platforms. One round of questions costs less than a rework after a screenshot.
- Write the UI rules into the plan before the first line of code. Include the flicker check, the focus contract, the theme tokens, the frame budget, and the timer rules. Late rules caused the most rework.
- Divide a large feature into phases that each ship a visible result (for example: color only, then static sorts, then live sorts).

## Design

- Find the hardest view first (the largest live list, the largest payload). Prove the toolkit, the thread model, and the frame budget on it.
- Write a short spike for each risky toolkit behavior before you design around it. Examples: panel size, focus after close, virtual list cost. Read the pinned source, not only the docs.
- Choose libraries with a requirement table and a fault test. A wrong protocol library cost two rewrites.

## Implement

- Keep the logic crate free of GUI code. Most logic then gets fast unit tests and needs no window.
- Build the GUI test harness, the metrics switch, and the screenshot script early. Later phases reuse them.
- When you can, do a toolkit upgrade before a feature that depends on it. Then the feature work does not mix two causes.
- Fix the root cause in the shared code. A focus or layout fix in one view usually needs the same fix in its siblings.

## Test

- Run the targeted tests first, then the CI tier. Run the local tier before a release, not after each small change.
- Keep one script for visual checks. It starts the app under a virtual display, sets the theme, opens a state, and takes a screenshot.
- Profile the suite wall time before you merge GUI tests. The longest parallel test sets the wall time.
- Keep performance bounds on a real clock out of CI. Write tests with no margin for deadlines instead.
- When a test fails on one CI platform only, read the log and measure the cause first. A guessed fix often fails again and costs a full CI round.

## Review evidence

- Give the reviewer the requirements, the diff, and the screenshots. Do not give your conclusions.
- Attach before and after screenshots in dark and light themes. For keyboard work, attach a keyboard trace (the key sequence and where focus lands).

## Document

- Use the words of the protocol specification in the user guide and the UI text.
- Capture GUI evidence for each phase: screenshots, frame captures, and measured numbers with their environment. Record the checks that you did not run.

## Release

- Script the checks before publish. Use the checks of the release reference that fit your artifacts. Run the script for each release.
- Keep a list of the platform checks that only the owner can do. Give it to the owner with each release.
