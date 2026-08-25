# Research, Documentation, and Skill Maintenance

Read this file when a claim depends on current Node-RED/Node.js/npm behavior, when documentation changes, or when improving this skill after a real task.

## Evidence and Research

- Research only when repository evidence is insufficient or the contract is fragile/current: runtime/editor APIs, packaging, security, accessibility, compatibility, or dependency behavior.
- Prefer official Node-RED, Node.js, npm, browser, and dependency documentation; use installed/source code when documentation is incomplete.
- Pin version-sensitive claims to the targeted release/range. A default branch does not prove a versioned behavior.
- Verify conversation/history claims against scoped code, tests, commits, installed source, or current authoritative documentation.
- Classify findings as reproduced defect, documented limitation, environment failure, compatibility risk, or speculation. Do not promote one category into another.
- Confirm hooks, formatters, CI jobs, and static analyzers actually execute the checks documentation claims.

## Authoritative Starting Points

- Node-RED custom node guide: https://nodered.org/docs/creating-nodes/
- Node-RED runtime JavaScript contract: https://nodered.org/docs/creating-nodes/node-js
- Node-RED editor HTML contract: https://nodered.org/docs/creating-nodes/node-html
- Node-RED properties/editing: https://nodered.org/docs/creating-nodes/properties
- Node-RED packaging: https://nodered.org/docs/creating-nodes/packaging
- Node-RED project source: https://github.com/node-red/node-red
- Node.js APIs: https://nodejs.org/api/
- npm package metadata: https://docs.npmjs.com/cli/configuring-npm/package-json/

## Documentation

- Update help/docs after behavior stabilizes so prose follows verified behavior rather than driving it accidentally.
- Keep help aligned with real inputs, outputs, defaults, errors, examples, and compatibility policy.
- Write public claims against an authoritative source or live command, not stale counts or memory.
- Preserve historical provenance. Do not mechanically rewrite old release notes, archived plans, or historical source citations.
- After renaming/removing a documented concept, search the repository for stale references.
- Use progressive disclosure in agent/repository instructions: keep rules that apply to every task in the always-loaded file and move conditional reasoning behind direct links.
- Do not duplicate the same rule across root instructions, nested instructions, and code comments; keep one authoritative home and reference it.

## Improve This Skill from Real Work

After a substantial Node-RED task, consider updating this skill only when the task exposed a verified, reusable, non-obvious Node-RED lesson.

- Generalize the failure class rather than recording repository- or incident-specific details.
- Merge new guidance into the nearest existing rule and remove stale/duplicate guidance.
- Keep project commands, version pins, credentials, topology, and incident details in the repository.
- Keep `SKILL.md` as the compact control plane; place conditional domain detail in one-level-deep `references/` files.
- Recheck frontmatter, links, Markdown, trigger quality, and reference routing after edits.
