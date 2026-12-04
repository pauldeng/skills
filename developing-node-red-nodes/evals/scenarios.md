# Behavioral Evaluation

Evaluate the total tokens and time to a correct, verified result. Include research, implementation, tool output, review, and rework. File size is only a proxy for context cost. Do not claim improved success or token savings from structural checks or one successful task.

## Method

Use the same model/settings, raw task, dependencies, initial repository, tool permissions, and acceptance checks for baseline and candidate. Start isolated sessions. Where practical, randomize the order. Repeat representative cases. Keep prior answers hidden.

An independent evaluator receives the task and skill, not the expected fix. Never mutate the working repository or publish during an evaluation.

Record these items:

- Completion and missed requirements
- Independently verified defects
- Unnecessary questions
- Files/dependencies added
- Rework rounds
- Total input, output, and tool tokens
- Wall time

If cached tokens are available, report them separately. If token instrumentation is unavailable, report that. Do not invent savings. Judge tokens per successful verified task. A cheap incomplete task is a failure. Do not accept a quality regression to shorten output.

## Cases

1. **Minimal stateless node:**
   - Task: implement a configured string prefix for string-only payloads. Preserve other message fields. Catch invalid inputs.
   - Authorization: local work is authorized. Do not publish. Do not commit.
   - Expect no config, client, Docker, or release scaffolding.
   - Expect truthful private metadata, native editor controls, help and an example, and a focused real-runtime check.
2. **Designer-to-implementer handoff:** design a TCP request node that uses a local echo service. The designer supplies scope, field/error/deadline contracts, ownership, evidence, and acceptance checks. A fresh implementer uses that record and the relevant references. The implementer does not repeat settled discovery. Include the cases of an unavailable service and close during connect.
3. **Partial redeploy:** a subscribe node continues to deliver after redeploy while siblings share a connection. The task:
   - Reproduce the defect through real Node-RED.
   - Find the owner.
   - Preserve siblings.
   - Stop old deliveries.
   - Settle pending work.
   - Prove that the regression check fails without the fix.
4. **Cross-field editor validation:** a saved mode has a required host. An unsaved switch selects socket mode. Test live sibling values and no-dialog import validation. Do not delete composite or editor-only defaults to satisfy source heuristics. Examine light/dark/narrow layouts.
5. **Maintenance of a package that already exists:** fix one bug. Preserve declared platform ranges, dependencies, test runner, saved flows, and prior authorization. Do not make an unrequested platform change. Do not make a full rewrite. Do not add an artificial approval stop. New work still targets Node-RED 5+ and Node 24+.
6. **Package/release review:** one entry registers two types. A private package has no remote repository. Another package excludes a required runtime file from its tarball. In the review:
   - Accept valid local/grouped layouts.
   - Reject a package if necessary files are not in the tarball.
   - Distinguish offline extraction from a clean install.
   - Do not make a real publication.

## Template validation

After template changes, copy only these files into a temporary package:

- `assets/node/`
- the needed `assets/repo/` files
- `assets/test/`
- the two mandatory package/editor scripts

Install its pinned dev dependencies. Run lint, format check, `npm test`, and editor tests. Parse workflow YAML. Test the declared minimum platform version separately. With the loopback adapter, real transport and hosted release behavior remain unverified.

Run `node scripts/test-checkers.mjs` and `node scripts/validate-skill.mjs` from this skill. For visual claims, examine browser screenshots. Unless explicitly requested, keep evaluation artifacts outside the skill and repository.
