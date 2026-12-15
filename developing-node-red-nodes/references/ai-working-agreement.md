# Working Agreement Additions

If you commit, report evidence, run an evaluation, or an environment failure occurs, read this file. The `general` skill owns authorization, cross-model review, orchestration, handoffs, and token efficiency. This file adds only what `general` does not cover.

## Working tree

- Examine the working tree. Also examine staged and untracked changes. Preserve other work. Stage only in-scope files.
- Keep related root-cause fixes together. If that helps review, separate independent changes. Do not force a separate commit for each finding.
- Follow repository retention rules for plans and reports. Append corrections to historical release records.
- Skills that the user asked for by name apply to every sub-agent too. Skills that the user rejected stay off.
- Never echo credentials that the user pastes. Read them from the environment. Recommend credential rotation once. Keep them out of reports, commits, examples, and transcripts.

## Orchestration

- At each phase change (design to implementation, start of each plan task), read the role and workflow rules of the loaded skills again. Before the first code edit of a task, decide "delegate" or "do it myself". Do it yourself only if it costs fewer tool calls than a brief. Run lint and format on your own files before a handoff.
- Generated shared state (lockfile, `node_modules`, build output, local registries) has one owner: the orchestrator. Each parallel brief says "do not run install; send a request". After parallel work, verify the lockfile and `npm ls`.
- A task that depends on the tracer task does not start until its done check passes and the orchestrator runs it again. A brief contains one plan task, or tasks with no dependency between them. Keep deferred work outside the active tree.
- Put the test and process rules of the `general` skill in each executor brief. Add the `check-async-style.mjs` gate.
- An addition or change to a public contract (exports, type names, message shape, error codes) is an owner decision. Ask first, with the problem, the proposal, and the trade-off.

## Evidence

- Distinguish the reproduced defect, the documented limitation, the environment failure, the compatibility risk, and the speculation. Undocumented Node-RED internals are current behavior, not a supported contract.
- Include severity, location, trigger, consequence, and the smallest correction in each finding.
- If a different check replaced the necessary check, report **Substituted** in addition to Passed, Failed, and Not run. State what remains unverified.
- A characterization test that preserves intended behavior passes before and after the change. Do not demand artificial tests that fail for prose or format changes.
- If the sandbox denies an action (loopback `EPERM`, no Docker socket, browser sandbox), the denial is an environment failure. Say so. Run the check again in an environment where you have permission. Do not change product behavior to hide the denial.
- Serialize shared service and container mutations across agents. Then reconcile all connections affected by those changes.
- For an independent evaluation, use an isolated workspace. Give the evaluator the raw task, the skill, and the minimum artifacts. Do not give a suggested answer.
