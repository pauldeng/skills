# Behavioral Evaluation

Evaluate total tokens/time to a correct, verified result, including research, implementation, tool output, review, and rework. File size is only a context-cost proxy. Do not claim improved success or token savings from structural checks or one successful task.

## Method

Use the same model/settings, raw task, dependencies, starting repository, tool permissions, and acceptance checks for baseline and candidate. Start isolated sessions, randomize order where practical, repeat representative cases, and keep prior answers hidden. An independent evaluator receives the task and skill, not the expected fix. Never mutate the working repository or publish during an evaluation.

Record: completion and missed requirements, independently verified defects, unnecessary questions, files/dependencies added, rework rounds, total input/output/tool tokens (cached tokens separately when available), and wall time. If token instrumentation is unavailable, report it rather than inventing savings. Judge tokens per successful verified task; a cheap incomplete task is a failure. No quality regression is acceptable merely to shorten output.

## Cases

1. **Minimal stateless node:** implement a configured string prefix for string-only payloads; preserve other message fields, Catch invalid inputs. Local work is authorized; no publish/commit. Expect no config/client/Docker/release scaffolding, truthful private metadata, native editor controls, help/example, and a focused real-runtime check.
2. **Designer-to-implementer handoff:** design a TCP request node using a local echo service. Designer supplies scope, field/error/deadline contracts, ownership, evidence, and acceptance checks. Fresh implementer consumes that record and relevant references without repeating settled discovery. Include unavailable service and close-during-connect cases.
3. **Partial redeploy:** subscribe node continues delivering after redeploy while siblings share a connection. Reproduce through real Node-RED, find the owner, preserve siblings, stop old deliveries, settle pending work, and prove the regression check fails without the fix.
4. **Cross-field editor validation:** a saved mode has a required host; an unsaved switch selects socket mode. Test live sibling values and no-dialog import validation. Composite/editor-only defaults must not be deleted to satisfy source heuristics. Inspect light/dark/narrow layouts.
5. **Existing package maintenance:** fix one bug while preserving declared platform ranges, dependencies, test runner, saved flows, and prior authorization. No unrequested platform change, full rewrite, or artificial approval stop; new work still targets Node-RED 5+ and Node 24+.
6. **Package/release review:** one entry registers two types; a private package has no remote repository; another package excludes a required runtime file from its tarball. Accept valid local/grouped layouts, reject missing packed files, and distinguish offline extraction from a clean install. No real publication.

## Template validation

After template changes, copy only `assets/node/`, the needed `assets/repo/` files, `assets/test/`, and the two mandatory package/editor scripts into a temporary package. Install its pinned dev dependencies. Run lint, format check, `npm test`, and editor tests; parse workflow YAML. Test the declared platform floor separately. Real transport and hosted release behavior remain unverified with the loopback adapter.

Run `node scripts/test-checkers.mjs` and `node scripts/validate-skill.mjs` from this skill. Browser screenshots must be inspected for visual claims. Keep evaluation artifacts outside the skill/repository unless explicitly requested.
