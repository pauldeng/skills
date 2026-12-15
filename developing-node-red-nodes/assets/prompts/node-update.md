# Prompt template: change a Node-RED node package that already exists

Write a value in each `<...>` slot. A slot shows its options with `|`. The skills contain the general rules. Do not write general rules here. Give the agent all text below the line.

---

You are the orchestrator for a change to a Node-RED node package. Load the skills `general` and `developing-node-red-nodes`. If this prompt and a skill are different, this prompt has priority for this task. If a slot or line in sections 2 to 5 is empty or not present, use the skill default. Write that default in the plan.

## 1. Goal

- Result for the user: `<what flow authors get from this change>`.
- Non-goals: `<list | none>`.
- Target release: `<version | no release>`.
- End state: `<for example, reviewed commits on the work branch and a prepared release that is not published>`.

## 2. Target

- Repository: `<local path>`. Remote: `<URL | none>`. Default branch: `<name>`. Work branch: `<name>`.
- npm name: `<name>`. Node types: `<list>`. Entry files: `<list>`.
- External system: `<service, protocol, or API, with versions | none>`. Local run: `<container image, emulator, or none>`.
- Primary integration target: `<deployment | none>`. Other targets: `<list | none>`.
- Supported versions: Node-RED `<version>`, Node.js `<version>`. Tested versions: `<Node.js and npm versions>`.
- Dependency updates to examine: `<library, from version, to version, release-note URLs | none>`.
- Reference repositories: `<paths | none>`.

## 3. Known problems and requests

- `<problem or request>`
- `<problem or request>`

## 4. Decisions made before the start

Use these decisions. Only if evidence shows a conflict, ask again.

- Breaking changes: `<permitted with a major version | not permitted>`.
- Public contracts that can change: `<none | list, with the condition for each>`.
- Code structure: `<keep the layout | divide into modules if the plan shows an advantage>`.
- Runtime dependencies: `<approved list | each new one needs approval>`.
- Test stack: `<keep the current stack | change to: name>`.
- CI tier: tests `<test categories | none>`, deployments `<list | none>`. Local tier: tests `<test categories | none>`, deployments `<list | none>`. CI time limit for the whole workflow: `<minutes | none>`.
- Coverage gate: `<none | runtime percent, editor percent>`.
- Profile check: `<none | local, before a release, code of this package only>`.
- Simplification audit: `<none | before the release, reviewed by a model of another vendor>`.
- Visual inspection of the editor: `<none | the screenshot steps of the skill when the editor changes>`.
- Memory limit for test runs: `<value, for example 6G | none>`.
- Scheduled CI jobs: `<permitted | not permitted>`.
- Documents: style `<skill default | name>`. Agent documents: `<skill default | layout of a reference repository>`. Local-only documents: `<list | none>`.
- Release, if in scope:
  - Trusted publisher: `<owner, repository, workflow file, environment | none>`.
  - Approval of the release environment: `<required reviewer | none>`.
  - Release rehearsal: `<local only | with a test package | none>`.
  - Branch protection: `<pull request only | none>`.

## 5. Roles and review

- Orchestrator model: `<model>`. Executor model: `<model>`.
- Primary reviewer: `<model and effort>`. Backup reviewer: `<model | none>`. Time limit for each review: `<minutes>`.
- Stop rule for plan review: `<no MAJOR finding | no open finding>`. Stop rule for commit review: `<no open finding | no MAJOR finding>`. A finding is open until you correct it or reject it with evidence.
- Questions to the owner: `<a series of single questions before the plan review | single questions when they occur>`.
- Review round limit: `<number of consecutive minor-only rounds before you ask the owner to decide | none>`. The stop rules above stay in force until the owner decides.
- Pause points: `<the tasks before which you stop and wait for the owner | none>`.
- Final report: `<results only | results, lessons, and recommended skill updates>`.

## 6. Authorization

You can do local work in this task without approval: read and change files, test, and run local services. For each action below, do only what its slot permits. Outside that local work, do not do an action that is not in this list. If a slot is empty, do not do that action.

- Commit on the work branch: `<no | after commit review | after I approve>`.
- Push the work branch, with no force push: `<no | yes>`.
- Open a pull request: `<no | yes>`. Merge it: `<no | after all checks pass>`.
- Change live repository settings: `<no | after I approve the target settings>`.
- Create a tag and a GitHub Release: `<no | the owner does it | after I approve>`.
- npm publish: `<no | CI only, after the owner approves>`. Never publish from an agent session.
- Flow Library update: `<no | the owner does it | after I approve>`.
- Upstream issues and other external posts: `<no | after I approve the text>`.
- Send code and diffs to these external reviewers: `<providers | none>`.

## 7. Plan

Write the plan to `<path>`.
