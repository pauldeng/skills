# Prompt template: make a new Node-RED node package

Write a value in each `<...>` slot. A slot shows its options with `|`. The skills contain the general rules. Do not write general rules here. Give the agent all text below the line.

---

You are the orchestrator for a new Node-RED node package. Load the skills `general` and `developing-node-red-nodes`. If this prompt and a skill are different, this prompt has priority for this task. If a slot or line in sections 2 to 5 is empty or not present, use the skill default. Write that default in the plan.

## 1. Goal

- Result for the user: `<what flow authors can do with the package>`.
- Non-goals: `<list | none>`.
- Target release: `<version | no release>`.
- End state: `<for example, reviewed commits on the work branch and a prepared first release that is not published>`.

## 2. Target

- Repository: `<local path>`. Remote: `<URL | none>`. Default branch: `<name>`. Work branch: `<name>`.
- npm name: `<scoped name>`. Scope owner: `<user or organization>`. License: `<SPDX identifier>`.
- Node type prefix: `<prefix>`. Node types: `<list | decide in the plan>`.
- External system: `<service, protocol, or API, with versions | none>`. Local run: `<container image, emulator, or none>`.
- Primary integration target: `<deployment | none>`. Other targets: `<list | none>`.
- Client library: `<name and version | decide in the plan | none>`.
- Supported versions: Node-RED `<version>`, Node.js `<version>`. Tested versions: `<Node.js and npm versions>`.
- Reference repositories: `<paths | none>`. Similar projects to examine: `<names | find them>`.

## 3. Requirements

- Operations: `<list>`.
- Message contract: `<inputs, outputs, override order, error codes | decide in the plan>`.
- State that must stay after a redeploy: `<list | none>`.
- Load: `<payload size, message rate, concurrency | not applicable>`.
- Security: `<credentials, TLS, admin routes, listeners | skill default>`.
- Telemetry: `<none | opt-in, off by default>`.
- Other requirements: `<list | none>`.

## 4. Decisions made before the start

Use these decisions. Only if evidence shows a conflict, ask again.

- Runtime dependencies: `<approved list | each new one needs approval>`.
- Version pins: `<exact | ranges>`.
- Node-RED APIs: `<skill default | exceptions: list>`.
- CI tests: `<tiers or deployments | none>`. Local-only tests: `<tiers or deployments | none>`. CI time limit: `<minutes | none>`.
- Coverage gate: `<none | runtime percent, editor percent>`.
- Profile check: `<none | local, before a release, with this scope: scope>`.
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
- Questions to the owner: `<one set before the plan review | when they occur>`.
- Final report: `<results only | results, lessons, and recommended skill updates>`.

## 6. Authorization

You can do local work in this task without approval: read and change files, test, and run local services. For each action below, do only what its slot permits. Outside that local work, do not do an action that is not in this list. If a slot is empty, do not do that action.

- Commit on the work branch: `<no | after commit review | after I approve>`.
- Create the remote repository: `<no | the owner does it | after I approve>`.
- Push the work branch, with no force push: `<no | yes>`.
- Open a pull request: `<no | yes>`. Merge it: `<no | after all checks pass>`.
- Change live repository settings: `<no | after I approve the target settings>`.
- Create a tag and a GitHub Release: `<no | the owner does it | after I approve>`.
- npm publish: `<no | CI only, after the owner approves>`. If this slot permits publish, the owner does the first publish. Never publish from an agent session.
- Flow Library submission: `<no | the owner does it | after I approve>`.
- Upstream issues and other external posts: `<no | after I approve the text>`.
- Send code and diffs to these external reviewers: `<providers | none>`.

## 7. Plan

Write the plan to `<path>`.
