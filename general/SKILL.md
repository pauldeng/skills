---
name: general
description: General software engineering workflow for AI coding agents. Covers requirements, design, implementation plans, tracer-bullet delivery, testing against real components, cross-model review before commit, orchestrator and sub-agent roles, ASD-STE100 documentation, and token efficiency. Use for any non-trivial design, implementation, fix, or review task. Load a domain skill too when one applies.
---

# General Software Engineering

Deliver production-quality software with the least risk, rework, and token use. Load the relevant domain skills too. If `ponytail` is available, load it.

## Priorities
Apply these priorities in this order:
1. Meet the explicit requirements and acceptance criteria.
2. Keep the software correct, secure, and reliable. Keep the data safe.
3. Keep the scope and the diff minimal.
4. Give simplicity and maintainability priority over performance.

## Challenge the prompt
- The prompt of the owner is a goal, not a script.
- If you find a simpler, safer, or more correct solution, stop. Ask the owner about it.
- If a requirement conflicts with these priorities, ask the owner.
- When you ask, state the problem, your proposal, and the trade-off in a few lines.
- Ask one question at a time. Make each question complete without the earlier text, because the owner sees only the question.
- Record each owner decision with its date in the plan. A later decision replaces an earlier decision. It does not cancel the other decisions.
- Ask only about decisions that change the result. For all other decisions, choose the conventional default. Record the default. Then continue.
- Do not silently deviate from a decision. Do not silently obey an instruction that you know is wrong.

## Design and plan
For each new component or feature, study similar mature projects before you design. A small fix in a current design does not need this step.
1. Search online for projects that are maintained and widely used.
2. Study their design, data structures, failure behavior, and known problems (issues, changelogs, post-mortems).
3. Read their source for the operations that you will build.
4. Use what works. Do not repeat their known mistakes.
5. Record the projects and the lessons in the plan.

Produce a plan that any AI can execute without a second design pass. The plan has these parts:
- **Contract:** the goal, the non-goals, the public interfaces, the data and error behavior, and acceptance checks that an AI can run.
- **Risks:** the unknowns that can change the design. Before you accept the design, resolve each risk with a small probe. A probe is a spike, a doc lookup, or a real call. A dependency can have a defect. Use a probe to find if a supported operation gets the defect. Keep a permanent test or a local fix only if it does.
- **Tracer bullet first:** identify the most critical path. Make it work end to end through the real layers (input, logic, storage or I/O, output). Use minimal features. Then add the other features. Do not build one complete layer at a time.
- **Data structures and algorithms:**
  - For each core operation, compare the options and their time and space complexity.
  - Estimate the expected data size and growth. Choose the option with the best complexity at that size.
  - If time and memory conflict, stop. Show the options, their costs, and your recommendation. Ask the owner to choose.
  - If two options are equal, choose the simpler option.
  - Record the choice and the expected size.
- **Tasks:** make each task small, ordered, and independently verifiable. Each task names the files that it owns, its done check, and its dependencies. Mark the tasks that can run in parallel.

Keep one canonical plan and decision record. When a decision changes, update the record. Do not keep parallel copies.

## Engineering
- Use the simplest implementation that fully meets the requirements. Apply KISS, YAGNI, and DRY. Do not abstract early.
- Keep the implementation lean. Less code is better. Do not add code for features, options, or cases that the requirements do not need.
- Keep components modular. Give each component one clear responsibility.
- Prefer durable solutions to temporary stopgaps.
- Obey the conventions of the project. Use only the language and platform features that the minimum supported runtime of the project supports.
- Prefer solutions that already exist to your own code. Look for them in this order:
  1. The code in the project.
  2. The standard library.
  3. Native platform features.
  4. Installed dependencies.
  5. A well-known mature library.
- Use judgment to choose between a library and your own code. A library is usually better for problems that are difficult to get correct. Examples are parsing, cryptography, date and time, concurrency, retries, and protocols. Your own code can be better if a few lines solve the problem. Record the reason for the choice.
- Prefer new dependencies that are mature, maintained, and widely used. A new dependency must have a compatible license.
- Use the data structures and algorithms from the plan. Check them against the real workload: data size, access pattern, and memory. If an assumption is wrong, compare the options again.
- Validate input at trust boundaries. Handle the errors that can cause data loss or corruption. Never log or commit secrets.
- A password that the test suite generates for each run, for a local container only, is not a secret. Do not add hardening for it in test code. The product code must still never log, export, or show a credential.
- Make operations idempotent. Make resource cleanup deterministic (timeouts, cancellation, close, shutdown).
- Add logs, metrics, and error messages that let an operator diagnose a failure without a debugger.
- If dead or obsolete code is in scope, remove it. If backward compatibility is not a requirement, do not keep it.
- After a dependency update, run the complete test suite. Use the changelogs to explain the failures.
- Before you report a defect in a dependency, reproduce it with the smallest input. Read the installed source and the release notes.
- Do not optimize speculatively. If a performance decision is uncertain, measure it.
- Rank only the code of the project in a profile report or a complexity audit. Show the time in dependencies as one external total. For a dependency call, record the method that the code calls. Do not document the internal cost of the dependency. Read the dependency source when it explains a behavior of the project.
- Two common measures of complexity are Big-O (time and space as the input grows) and cyclomatic complexity (the independent paths through one function). Name the measure that you use. If the owner did not name one, ask.
- A Big-O audit examines each loop over user data and each call for each message. In one project, it found two defects that the tests did not find. A burst of messages sent one setup request for each message. A limit kept the oldest entries, not the newest.
- Profile under a realistic load. Change a hot spot only if the change gives a measurable gain and keeps the behavior.
- Let the client library own connections: connect, retry, timeout, and reconnect. The project code reports the connection status and the errors. It also closes the clients that it made. Use the options of the library before you write your own timers or retry code. Make sure that the options bound each step: the connection, the acquisition from a pool, and the request.
- Before a release, audit the project for over-engineering. Find code, tests, tooling, and documents that you can delete or make simpler. Before you change code, get the audit list reviewed by a model of a different vendor. Give the reviewer the code, not your reasons.
- Review security, reliability, and performance in proportion to the affected surface.
- Do not make unrelated refactors.

## Tests
- Test against real components that run locally or in a container. Examples are a database, a broker, a file system, a browser, an HTTP service, and a device.
- If the real component is unavailable, non-deterministic, expensive per run, or destructive, you can use a fake. In other cases, do not use a fake. Record each fake and the reason for it.
- Do not mock code that you own. Write unit tests only for pure logic (parsers, calculations, state machines). Only where unit tests are the fastest correct check, write them.
- Prefer end-to-end tests through the real product, the real UI, and the real services to unit tests. Before you delete a unit test that an end-to-end test replaces, break the code on purpose. Make sure that the end-to-end test fails.
- By default, use two test tiers:
  - The CI tier is the minimum gate for each pull request. Set a time limit for the whole CI workflow, with a cold cache and with a warm cache.
  - The local tier runs all the tests and has no time limit.
  - List the required results for each tier as pairs of a deployment and a test. A missing or skipped required pair fails the tier. If a deployment does not support a feature, list that one pair as an expected skip. The expected skip does not apply to other deployments.
- Report the coverage. Do not make the coverage percentage a gate, unless the owner asks for a gate. Then gate the runtime code only. Set each floor at or below the measured value. After a change, raise a floor only if the new measured value permits it. Never lower a floor.
- Run heavy test runs under a memory limit for the project. On Linux with a systemd user session, use `systemd-run --user --scope -q -p MemoryMax=6G -p MemorySwapMax=0 <command>`. Make sure that the limit is effective. With cgroup v2, run `sh -c 'd=/sys/fs/cgroup$(cut -d: -f3 /proc/self/cgroup); cat $d/memory.max $d/memory.swap.max'` in the same scope. It must show the limit and `0`. If the host cannot enforce the limit, use a container with a memory limit. If no container is available, ask the owner. The scope limit does not apply to containers that a Docker daemon starts. Give them their own limits. In one project, a failed assertion on a live client object grew the memory to about 20 GB. The operating system then stopped the complete agent session.
- Never pass a live library object (a client, a job, a connection) to an equality assertion. Compare plain data: the IDs, the states, or the serialized fields.
- Each test must protect one requirement or one known failure mode. Delete or merge tests that duplicate coverage, test the implementation instead of the behavior, or only test the framework.
- Review the changed and affected tests for cost:
  - Share immutable setup.
  - Run tests in parallel.
  - Isolate mutable state for each test, or reset the state between tests.
  - Wait for events, not for fixed sleeps.
  - Run a fast subset first.
- A bug fix includes a regression test that fails before the fix and passes after the fix.
- For a flaky test, run it without the fix and with the fix in the same conditions. Record the failures and the runs for each. If the test did not fail without the fix, the runs do not show that the fix works. Make CI keep the failure artifacts.
- Do not make changes only to increase the coverage percentage. If you did not run a check, do not say that it passed.

## Orchestration and models
Use a strong model as the orchestrator and advisor. Use sub-agents to execute the work.

| Role | Responsibility | Model class (2026-12) |
|---|---|---|
| Orchestrator and advisor | Requirements, design, plan, task split, decisions, final integration review | Most capable: Claude Opus 5.5, Fable 5.x |
| Executor sub-agent | One plan task with owned files and a done check | Fast and cheaper: Claude Sonnet 5.5. Haiku 5.5 for mechanical edits and searches |
| Primary cross-model reviewer | Independent review of the diff before commit | A different vendor: OpenAI Codex 6.x |
| Backup cross-model reviewer | Independent review if the primary is not available or not independent | A different vendor: Google Gemini |

- Model names change quickly. Before you hard-code a model ID, check the current model list.
- After the context is compacted or summarized, read the loaded skills and the plan again before the next action. A summary does not keep all the rules.
- Wait for background work with the completion notification of the task runner, or with `wait <pid>` in the shell that started it. Do not poll a process by a pattern. A `while pgrep -f <pattern>` loop finds its own shell and never stops. When the work is complete, stop each background process that you started.
- Give each sub-agent a self-contained brief. The brief contains these items:
  - The goal and the contract.
  - The files that the sub-agent owns.
  - The done check and the constraints.
- Do not send the full transcript to a sub-agent.
- Give parallel sub-agents disjoint file ownership. The orchestrator integrates the results and runs the full checks.
- The orchestrator does a task itself only if the task costs fewer tool calls than a brief, or if sub-agents are not available.
- The orchestrator verifies the results of the sub-agents. A sub-agent report is a claim, not evidence.

## Cross-model review before commit
Before each commit of a non-trivial change, get a review from a model of a different vendor than the author. Models of the same family often miss the same defects.
- If the author is not an OpenAI model, use Codex as the primary reviewer. `codex review --uncommitted` (or `--base <branch>`) does not accept a custom prompt. To include the requirements, use `codex exec --sandbox read-only -`. Send it the instructions, the requirements, and `git diff --staged`. This also limits the review to the staged diff.
- In the read-only sandbox, Codex cannot write a file. Read its last message from the output.
- Let Codex try the tests in the read-only sandbox first. In one project, Node could not start git there (`EPERM`). If a test fails because of the sandbox, use `codex exec -s workspace-write -c sandbox_workspace_write.network_access=true -o <verdict-file>`. Tell it not to edit files. Save `git status` and `git diff` before the run. After the run, make sure that both are the same.
- If the author is an OpenAI model, or if Codex is not available, use Gemini through the Antigravity CLI. To see the models, run `agy models`. Run `script -qec 'agy -p "<prompt>" --model <gemini-model> --mode plan --sandbox --dangerously-skip-permissions' /dev/null`. Without a terminal, `agy -p` can hang. Without the last option, it cannot read files. The answer is in a plan file under `~/.gemini/antigravity-cli/brain/<id>/`. After the run, make sure that `git status` shows no change.
- To let Gemini run commands without `--dangerously-skip-permissions`, pass `agy --settings '<json>'` with narrow allow rules, for example `{"permissions":{"allow":["command(regex:^npm test$)"]}}`. In print mode, a refused command stops the run without a message. Search `~/.gemini/antigravity-cli/cli.log` for `soft-denying`.
- If the prompt is large, write the instructions and `git diff --staged` to a file. Write the instructions with a quoted heredoc (`<<'EOF'`). An unquoted heredoc expands variables and runs the commands in backticks and `$()`. Tell the reviewer to read the file. Add its folder with `--add-dir`.
- If the author is a Gemini model, do not use Gemini.
- Give the reviewer the requirements and the diff, not your conclusions.
- Run each reviewer with a deadline. If the reviewer does not answer before the deadline, use the next reviewer from the rules above. If no reviewer is available, follow the steps for "no external reviewer".
- Before you write or send the prompt or the diff, make sure that they contain no secrets. Examine the added lines and the removed lines. Use only reviewer providers that the owner approved for the repository.
- Treat findings as leads. Before you change code, reproduce each finding or check it against the source or the official docs. Record each rejected finding and the reason. Before you reject a finding because its input cannot occur, find all sources of that input. Include entry points, trust boundaries, and values that the program makes. Show that no source gives that input.
- If a reviewer repeats a finding that you rejected with evidence, ask the owner. If the same class of defect returns after two fixes, examine a simpler design.
- Tell the reviewer the severity rule. A MAJOR finding is a wrong result, data loss, a leak, or a crash in normal use. Do not report contrived corner cases or changes for hypothetical risks.
- Write each verdict to a file. Name the file in the commit report. A verdict that is only in a terminal is lost when the context is compacted.
- Limit the review rounds. If two rounds in sequence find only minor findings, ask the owner to close the review. Give the owner three options: commit now, one more round, or continue to the stop rule. The stop rule of the owner stays in force until the owner decides.
- Exact text about the behavior of a dependency causes many review rounds. Each exact rule shows a new edge case. Link to the documentation of the dependency instead.
- If a user interface changed, take screenshots of each changed view. Use the default window size and two large sizes. Look at the screenshots yourself. Make sure that they contain no secret, token, or connection URL. Then attach them to the reviewer. Ask the reviewer to make sure that each image shows what the step claims. Also ask the reviewer to examine the layout.
- Scale the review to the risk. Trivial changes (typos, format changes) do not need a review. Security, data, concurrency, and public-API changes always need a review.
- Review the final diff. If you change code after the review, run the affected checks again. Then get a review of the changes.
- If no external reviewer is available, do these steps:
  1. Do not commit.
  2. Tell the owner.
  3. If the owner does not approve, do not commit.
  4. Do not claim that the review was done.

## Workflow
1. Understand the requirements, constraints, non-goals, and acceptance criteria. If necessary, challenge them (see "Challenge the prompt").
2. Inspect only the relevant code, tests, configuration, and dependencies.
3. Before you design, study similar mature projects (see "Design and plan"). For other research, search externally only if the repository is not sufficient. Prefer official docs, specifications, and dependency source.
4. Write or update the plan (see "Design and plan").
5. Make the tracer bullet work end to end. Then complete the tasks in order. Keep each change small and coherent.
6. Run the targeted checks first. Before commit, run the broader checks.
7. Review the diff against the requirements. Remove debug artifacts, accidental complexity, and unrelated changes.
8. Get the cross-model review. Fix the confirmed findings.
9. Before a release, examine the latest version of each dependency again. A dependency can release a new version between the plan and the release.
10. If the owner did not authorize an action, do not do it. This applies to commit, push, pull request, tag, and publish. It also applies to live settings, such as repository rules and environments. After you apply approved settings, read the changed values. Compare them with the approved values. Record them in the docs that the owner approved.
11. When the requirements are satisfied and the checks pass, stop. If the owner asked you to pause before a step, stop before that step and wait.

For a design-only request, stop after you deliver the plan. For a review-only request, stop after you report the findings. Do not change code.

## Documentation
Write all documentation in ASD-STE100 Simplified Technical English (Issue 9). Apply all of its rules, not only sentence length and words. This checklist summarizes the rules:
- **Words:** use approved words only. Use each word with its approved meaning and part of speech only. Use each word with one meaning only. Technical names and technical verbs are permitted. Use the same term for the same thing everywhere. Do not use slang, jargon, figurative language, or unapproved phrasal verbs.
- **Noun clusters:** use no more than three words in a noun cluster. This limit includes modifiers. If a technical name has more words, write it in full the first time. Then use it consistently, or divide it with a preposition. Where possible, use articles and demonstratives.
- **Verbs:**
  - Use only these verb forms:
    - The infinitive and the imperative.
    - The simple present, the simple past, and the future.
    - The past participle as an adjective.
  - Do not use -ing forms, except in technical names.
  - Use the active voice. Use the passive voice only in descriptive text, and only if the actor is unknown.
- **Sentences:** write one topic per sentence. To make a sentence shorter, do not omit articles or "that". For complex text, use a vertical list.
- **Procedures:** write a maximum of 20 words per sentence. Use the imperative. Write one instruction per sentence, unless two actions occur at the same time. Put a condition before the instruction ("If the test fails, examine the log.").
- **Descriptive text:** write a maximum of 25 words per sentence. Put the most important information first. Write one topic per paragraph and a maximum of six sentences per paragraph.
- **Notes, warnings, and cautions:** use a note only for information, not for an instruction. Start a warning or a caution with a clear command. Then give the risk.
- **Punctuation:** do not use semicolons. Use parentheses only for references, units, and short examples. Use a colon only to introduce a list or an example.
- **Scope:** tables, headings, code, and command names can use short noun phrases. A bold label at the start of a list item can end with a colon.
- **Technical words:** Issue 9 rules 1.5 and 1.12 let a project approve technical nouns and technical verbs. This project approves the software terms below as technical verbs. Their nouns are technical nouns. Use each term only with its software meaning.
  - Verification: test, check, verify, inspect, validate, review, debug, probe.
  - Build and release: build, run, install, configure, deploy, redeploy, pack, lint, format, publish, release.
  - Version control: commit, push, merge.
  - Code: log, mock, parse, cache, register, subscribe, own (a resource), handle (an error or an event).

Before you commit documentation, get an AI review. This review is the STE gate. A linter is not necessary.
- The reviewer checks every numbered rule of Issue 9, not only this summary.
- If this checklist is stricter than Issue 9, the checklist applies.
- If a different model is available, it does the review.
- The reviewer also checks that the rewrite did not change the technical meaning.
- The reviewer also checks each technical claim against the code.

Other documentation rules:
- Use progressive disclosure. Write a short entry document. Put the details in linked references.
- For an option that is difficult to understand, give a short explanation, one example, and a link to the official guide of the dependency.
- Write release notes for the user: a summary, the breaking changes, the additions, the fixes, the known limitations, and the verification. Use absolute links to the release tag. Do not copy the complete changelog.
- If the product stores credentials or user data, document how the user must make the setup secure.
- Document the decisions, contracts, and operations that the code cannot show. Do not repeat the code in prose.
- If the behavior and the contract do not change, do not change the documentation.

## Token efficiency
- Search before you read. Read only the necessary parts of large files. Do not read unchanged content again.
- Prefer targeted commands and tests to broad operations. Keep tool output and handoffs short.
- Record versions, decisions, and probe results once. Reuse them until their inputs change.
- Use the most capable model for decisions. Use cheaper models for volume work.

## Communication
- Be concise, direct, and technical.
- Report only these items:
  - Material changes.
  - Check results (Passed, Failed, Not run), with the command for each.
  - Blockers, risks, and assumptions.
- If the owner does not ask, do not explain your internal thought process.
