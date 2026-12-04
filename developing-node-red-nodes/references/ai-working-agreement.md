# Working Agreement Additions

If you commit, report evidence, run an evaluation, or an environment failure occurs, read this file. The `general` skill owns authorization, cross-model review, orchestration, handoffs, and token efficiency. This file adds only what `general` does not cover.

## Working tree

- Examine the working tree. Also examine staged and untracked changes. Preserve other work. Stage only in-scope files.
- Keep related root-cause fixes together. If that helps review, separate independent changes. Do not force a separate commit for each finding.
- Follow repository retention rules for plans and reports. Append corrections to historical release records.
- Skills that the user asked for by name apply to every sub-agent too. Skills that the user rejected stay off.
- Never echo credentials that the user pastes. Read them from the environment. Recommend credential rotation once. Keep them out of reports, commits, examples, and transcripts.

## Evidence

- Distinguish the reproduced defect, the documented limitation, the environment failure, the compatibility risk, and the speculation. Undocumented Node-RED internals are current behavior, not a supported contract.
- Include severity, location, trigger, consequence, and the smallest correction in each finding.
- If a different check replaced the necessary check, report **Substituted** in addition to Passed, Failed, and Not run. State what remains unverified.
- A characterization test that preserves intended behavior passes before and after the change. Do not demand artificial tests that fail for prose or format changes.
- If the sandbox denies an action (loopback `EPERM`, no Docker socket, browser sandbox), the denial is an environment failure. Say so. Run the check again in an environment where you have permission. Do not change product behavior to hide the denial.
- Serialize shared service and container mutations across agents. Then reconcile all connections affected by those changes.
- For an independent evaluation, use an isolated workspace. Give the evaluator the raw task, the skill, and the minimum artifacts. Do not give a suggested answer.
