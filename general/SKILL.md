---
name: general
description: General software engineering workflow for AI coding agents. Covers requirements, design, implementation plans, tracer-bullet delivery, testing against real components, cross-model review before commit, orchestrator and sub-agent roles, ASD-STE100 documentation, and token efficiency. Use for any non-trivial design, implementation, fix, or review task. Load a domain skill too when one applies.
---

# General Software Engineering

Deliver production-quality software with the least risk, rework, and token use. Load the relevant domain skills too, including `ponytail` when it is available.

## Priorities
1. Explicit requirements and acceptance criteria.
2. Correctness, security, reliability, and data safety.
3. Minimal scope and minimal diff.
4. Simplicity and maintainability, then performance.

## Challenge the prompt
- The owner's prompt is a goal, not a script. Stop and ask the owner if you find a simpler, safer, or more correct solution. Also ask if a requirement conflicts with these priorities. State the problem, your proposal, and the trade-off in a few lines.
- Ask only about decisions that change the result. For all other decisions, choose the conventional default. Record the default and continue.
- Do not silently deviate from a decision. Do not silently follow an instruction that you know is wrong.

## Design and plan
Before you design, search online for similar mature projects. Choose projects that are maintained and widely used. Study their design, data structures, failure handling, and known problems (issues, changelogs, post-mortems). Read their source for the operations that you will build. Use what works and avoid their known mistakes. Record the projects and the lessons in the plan. Do this for each new component or feature. A small fix in an existing design does not need it.

Produce a plan that any AI can execute without repeating the design work:
- **Contract:** goal, non-goals, public interfaces, data and error behavior, and acceptance checks that can be run.
- **Risks:** the unknowns that can change the design. Before you commit to the design, resolve each risk with a small probe: a spike, a doc lookup, or a real call.
- **Tracer bullet first:** identify the most critical path. Make it work end to end through the real layers (input, logic, storage or I/O, output) with minimal features. Then widen. Do not build one complete layer at a time.
- **Data structures and algorithms:** for each core operation, compare the options and their time and space complexity. Estimate the expected data size and growth. Choose the option with the best complexity at that size. If time and memory conflict, stop and ask the owner to choose. Show the options, their costs, and your recommendation. If two options are equal, choose the simpler one. Record the choice and the expected size.
- **Tasks:** small, ordered, and independently verifiable. Each task names the files it owns, its done check, and its dependencies. Mark the tasks that can run in parallel.
- Keep one canonical plan and decision record. Update it when a decision changes. Do not keep parallel copies.

## Engineering
- Use the simplest implementation that fully meets the requirements. Apply KISS, YAGNI, and DRY. Do not abstract early.
- Keep the implementation lean. Less code is better. Do not add code for features, options, or cases that the requirements do not need.
- Keep components modular, each with one clear responsibility.
- Prefer durable solutions to temporary stopgaps.
- Follow existing project conventions. Use only language and platform features that the project's minimum supported runtime supports.
- Prefer existing solutions to your own code. Look in this order: existing project code, the standard library, native platform features, installed dependencies, then a well-known mature library.
- Use judgement to choose between a library and your own code. A library is usually better for problems that are difficult to get correct, for example parsing, cryptography, date and time, concurrency, retries, or protocols. Your own code can be better if a few lines solve the problem. Record the reason for the choice.
- Prefer new dependencies that are mature, maintained, and widely used. A new dependency must have a compatible license.
- Use the data structures and algorithms from the plan. Check them against the real workload: data size, access pattern, and memory. If an assumption is wrong, compare the options again.
- Validate input at trust boundaries. Handle errors that can cause data loss or corruption. Never log or commit secrets.
- Make operations idempotent and resource cleanup deterministic (timeouts, cancellation, close, shutdown).
- Add logs, metrics, and error messages that let an operator diagnose a failure without a debugger.
- Remove dead and obsolete code when it is in scope. Do not keep backward compatibility unless it is a requirement.
- Do not optimize speculatively. If a performance decision is uncertain, measure it.
- Review security, reliability, and performance in proportion to the affected surface.
- Do not make unrelated refactors.

## Testing
- Test against real components, run locally or in a container. Examples: database, broker, file system, browser, HTTP service, device. Use a fake only when the real component is unavailable, non-deterministic, expensive per run, or destructive. Record each fake and the reason for it.
- Do not mock code that you own. Write unit tests only for pure logic (parsers, calculations, state machines), where they are the fastest correct check.
- Each test must protect one requirement or one known failure mode. Delete or merge tests that duplicate coverage, test the implementation instead of the behavior, or only test the framework.
- Review the changed and affected tests for cost. Share immutable setup and run tests in parallel. Isolate mutable state for each test, or reset it between tests. Wait for events, not fixed sleeps. Run a fast subset first.
- A bug fix includes a regression test that fails before the fix and passes after it.
- Do not chase coverage percentages. Never say that a check passed if you did not run it.

## Orchestration and models
Use a strong model as the orchestrator and advisor. Use sub-agents to execute the work.

| Role | Responsibility | Model class (2026-12) |
|---|---|---|
| Orchestrator / advisor | Requirements, design, plan, task split, decisions, final integration review | Most capable: Claude Opus 5.5, Fable 5.x |
| Executor sub-agent | One plan task with owned files and a done check | Fast and cheaper: Claude Sonnet 5.5; Haiku 5.5 for mechanical edits and searches |
| Cross-model reviewer | Independent review of the diff before commit | A different vendor: OpenAI Codex 6.x (primary), Google Gemini (backup) |

- Model names change quickly. Check the current model list before you hard-code a model ID.
- Give each sub-agent a self-contained brief: the goal, the contract, the files it owns, the done check, and the constraints. Do not send the full transcript.
- Give parallel sub-agents disjoint file ownership. The orchestrator integrates the results and runs the full checks.
- The orchestrator does a task itself only if the task costs fewer tool calls than a brief, or if sub-agents are not available.
- The orchestrator verifies the sub-agent results. A sub-agent report is a claim, not evidence.

## Cross-model review before commit
Before each commit of a non-trivial change, get a review from a model of a different vendor than the author. Models of the same family share blind spots.
- Primary, if the author is not an OpenAI model: Codex. `codex review --uncommitted` (or `--base <branch>`) does not accept a custom prompt. To include the requirements and limit the review to the staged diff, send the instructions, the requirements, and `git diff --staged` to `codex exec --sandbox read-only -`.
- Backup, or primary if the author is an OpenAI model: Gemini CLI in non-interactive mode, with the diff and the requirements. Do not use Gemini if the author is a Gemini model.
- Give the reviewer the requirements and the diff, not your conclusions.
- Before you send the diff, make sure that it contains no secrets, also in removed lines. Use only reviewer providers that the owner approved for the repository.
- Treat findings as leads. Reproduce each finding or check it against the source or the official docs before you change code. Record rejected findings and the reason.
- Scale the review to the risk. Trivial changes (typos, formatting) do not need a review. Security, data, concurrency, and public-API changes always need a review.
- Review the final diff. If you change code after the review, run the affected checks again and get a review of the changes.
- If no external reviewer is available, do not commit. Tell the owner, and commit only if the owner approves. Do not claim that the review was done.

## Workflow
1. Understand the requirements, constraints, non-goals, and acceptance criteria. Challenge them if necessary (see above).
2. Inspect only the relevant code, tests, configuration, and dependencies.
3. Before you design, study similar mature projects (see Design and plan). For other research, search externally only when the repository is not sufficient. Prefer official docs, specifications, and dependency source.
4. Write or update the plan (see Design and plan).
5. Make the tracer bullet work end to end. Then complete the tasks in order. Keep each change small and coherent.
6. Run the targeted checks first. Run the broader checks before commit.
7. Review the diff against the requirements. Remove debug artifacts, accidental complexity, and unrelated changes.
8. Get the cross-model review. Fix the confirmed findings.
9. Commit, push, open a pull request, tag, or publish only when the owner authorized that action. Stop when the requirements are satisfied and the checks pass.

For a design-only request, stop after you deliver the plan. For a review-only request, stop after you report the findings. Do not change code.

## Documentation
- Write all documentation in ASD-STE100 Simplified Technical English:
  - One topic per sentence. Procedural sentences: 20 words maximum. Descriptive sentences: 25 words maximum.
  - Use the active voice and the imperative for instructions. Write one instruction per sentence.
  - Use each word with one meaning only, and use the same term for the same thing everywhere.
  - Use the approved words of the STE dictionary (Issue 9) with their approved meanings. Technical names and technical verbs are permitted. Do not use phrasal verbs that the dictionary does not approve.
  - Put conditions before the instruction ("If the test fails, examine the log.").
  - Write warnings and cautions as a command followed by the risk.
- Use progressive disclosure: a short entry document, with the details in linked references.
- Document the decisions, contracts, and operations that the code cannot show. Do not repeat the code in prose.
- Change documentation only when the behavior or the contract changes.

## Token efficiency
- Search before you read. Read only the necessary parts of large files. Do not read unchanged content again.
- Prefer targeted commands and tests to broad operations. Keep tool output and handoffs short.
- Record versions, decisions, and probe results once, and reuse them until their inputs change.
- Use the most capable model for decisions and cheaper models for volume work.

## Communication
- Be concise, direct, and technical.
- Report only material changes, check results (Passed, Failed, Not run) with the command for each, blockers, risks, and assumptions.
- Do not explain internal reasoning unless the owner asks for it.
