# Working Agreement Additions

Read when committing, reporting evidence, hitting an environment failure, or running an evaluation. The `general` skill owns authorization, cross-model review, orchestration, handoffs, and token efficiency; this file adds only what it does not cover.

## Working tree

- Inspect the working tree, including staged and untracked changes. Preserve other work and stage only in-scope files.
- Keep related root-cause fixes together; separate independent changes when that helps review. Do not manufacture one commit per finding.
- Follow repository retention rules for plans and reports; append corrections to historical release records.
- Skills the user asked for by name apply to every sub-agent too; skills the user rejected stay off.
- Never echo credentials the user pastes; read them from the environment, advise rotation once, and keep them out of reports, commits, examples, and transcripts.

## Evidence

- Distinguish reproduced defect, documented limitation, environment failure, compatibility risk, and speculation. Undocumented Node-RED internals are current behavior, not a supported contract.
- Findings include severity, location, trigger, consequence, and the smallest correction.
- Report **Substituted** in addition to Passed, Failed, and Not run when a different check stood in for the required one, and say what remains unverified.
- A characterization test that preserves intended behavior passes before and after the change. Do not demand artificial failing tests for prose or formatting.
- Sandbox denials (loopback `EPERM`, missing Docker socket, browser sandbox) are environment failures: say so and rerun where allowed. Do not change product behavior to hide them.
- Serialize shared service and container mutations across agents; reconcile wiring afterward.
- For an independent evaluation, use an isolated workspace and give the evaluator the raw task, the skill, and the minimum artifacts, without a suggested answer.
