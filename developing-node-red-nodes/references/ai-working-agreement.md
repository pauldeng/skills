# Working Agreement and Review Evidence

Read when authorization, cross-review, handoff, or multiple agents are relevant. The user's current instructions and existing authorization take precedence over this skill; do not turn an already authorized action into a repeated approval request.

## Scope and authorization

- Inspect the working tree, including staged and untracked changes. Preserve other work and stage only in-scope files if committing is requested.
- Complete authorized local implementation and verification. Commit, push, PR, tag, and publish according to the user's authorization; a plan or a local milestone does not itself require any of them.
- Ask only when consequential missing information cannot be inferred, or the next action requires authorization that has not been given. Prepare a concrete reviewable result first.
- Keep related root-cause fixes together; separate independent changes when that helps review. Do not manufacture one commit per finding.
- Follow repository retention rules for plans and reports. Keep one canonical record; append corrections to historical release records.
- Skills or workflows the user asked for by name apply to every subagent too; ones the user rejected stay off even when available.
- Never echo credentials the user pastes; read them from the environment, advise rotation once, and keep them out of reports, commits, examples, and transcripts.

## Evidence and cross-review

- Treat another AI's claims as leads. Reproduce or check installed source/official documentation; neither agreement nor disagreement is evidence.
- Distinguish reproduced defect, documented limitation, environment failure, compatibility risk, and speculation. An installed implementation demonstrates current behavior; undocumented internals are not a supported public contract.
- Findings include severity, location, trigger, consequence, and the smallest correction. Report bounded observations as bounded.
- Prefer a causal regression check; a characterization test intended to preserve behavior should pass both before and after. Do not demand artificial failing tests for prose or formatting.
- Report checks as Passed, Failed, Not run, or Substituted, including what remains unverified. Do not change product behavior to hide an environment failure.
- Do not raise a timeout or add a retry to make a suite pass; a hang is a missed event, a leaked timer, teardown order, or contention. Sandbox denials (loopback `EPERM`, missing Docker socket, browser sandbox) are environment failures: say so and rerun where allowed.

## Avoid repeated work

- Load only the owning references/source; search callers before changing shared behavior. Record versions, decisions, and probe results once and reuse them until their inputs change.
- Hand off contracts, owned files, acceptance checks, unresolved questions, and evidence locations. Do not hand off full research transcripts or require the next AI to repeat design discovery.
- Run the narrow test first, then required broader checks. Wait for process completion; do not repeatedly request identical output.
- When independent evaluation is useful and authorized, use an isolated workspace and give the evaluator the raw task, skill, and minimum artifacts without a suggested answer.
- If using multiple agents, give them disjoint file ownership and an explicit shared interface; serialize shared service/container mutations and reconcile wiring afterward.
