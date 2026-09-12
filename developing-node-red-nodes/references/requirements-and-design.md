# Requirements and Design

Read for a new node or a consequential contract/dependency change. Answer from the request and repository first; state sensible defaults and ask only about decisions that would materially alter the result. Skip irrelevant rows: a string transform has no transport, topology, or release-design requirement.

## Decision checklist

| Decision | Establish only what the task needs |
|---|---|
| Scope | User outcome, supported operations, explicit non-goals; whether existing core nodes already compose the requested behavior |
| Platform | Node-RED >= 5 on Node.js >= 24; no Node-RED 4 or Node 22 compatibility work. The toolchain floor equals the CI floor (ESLint moved a floor after a release once); the declared floor actually runs in CI or is stated as untested |
| Node shape | Stateless single node first; config node only for shared state; multiple node types only for distinct user-facing capabilities |
| Message contract | Inputs/outputs, config and message override precedence, mutation/preservation, validation, error behavior, ordering/concurrency |
| External client, if needed | Verify required transport/APIs, auth, reconnect, cancellation, close semantics, transitive cost, and maintenance against targeted source/docs; prefer native APIs or existing dependencies where suitable |
| Resources, if any | Owner, sharing key, startup, failure/retry, partial redeploy, in-flight settlement, bounded close; last-known-good state where relevant |
| Load, if relevant | Expected payload/rate/concurrency, queue and body limits, overload behavior. Measure a realistic hot path before adding batching, pooling, caches, or workers |
| Security/UI | Credentials, trust-boundary validation, route permissions; native editor controls, labels, keyboard access, theme behavior |
| Verification | Smallest observable acceptance checks; real-runtime tests for Node-RED behavior, real-service tests for transport claims, browser checks for editor behavior |
| Packaging/release, if in scope | Name/ownership, license, packed files, install verification; publishing provider/workflow only when requested |

Use existing dependency and test-runner conventions for maintenance. Zero or one runtime dependency is a preference, not a limit that justifies reimplementing a protocol. Exact pins are the default for a new package, with a deliberate update policy; they are not a Node-RED requirement.

## Decide before the first commit

Each item below was decided late in at least one real project and forced rework. Answer the ones the task needs; state the default for the rest.

- Scoped npm name and who owns it; license (SPDX); repository and bugs URLs; default branch name; node type prefix.
- Compatibility policy in writing: fresh scoped package means no legacy property fallbacks and no old type names; breaking changes allowed with a changelog entry (asked three times in one project).
- Client library viability read from its installed source: transport coverage (an SDK could not do Unix sockets), reconnect and resubscribe supervision, `close()` behaviour with the server down, transformer case sensitivity, transitive package count; a new runtime dependency needs the maintainer's approval.
- Which changes must survive a Node-RED redeploy without touching the external system, and what a modified-node redeploy does to in-flight work.
- Message contract with the argument matrix (absent, null, `0`, `false`, `""`, `[]`, `{}`, `Buffer`) and override precedence; stable error codes.
- Security defaults: credentials only, tokens on every outbound call including health probes, loopback listeners by default, admin route permissions, URL-password redaction.
- Test strategy and primary integration target (a suite inverted toward the secondary broker had to be rebalanced); test runner; wall-time budget.
- Telemetry shape: opt-in, default off, one switch on the config node.
- Status volume: transitions only, never per message.
- Release path when publishing is in scope: trusted-publisher tuple (owner, repository, workflow file, environment), first-publish bootstrap, branch protection, `files` allowlist, doc retention classes (public, maintainer, transient).

## Contract and handoff

Use one compact decision record, in the requested output or a task file if useful:

- **Outcome and non-goals.**
- **Supported versions and architecture:** node types and resource ownership, only where applicable.
- **Public contract:** fields, types, defaults, precedence, outputs, errors, and behavior during failure/redeploy.
- **Acceptance checks:** observable outcomes and commands/fixtures needed.
- **Evidence and unknowns:** versioned sources or probes, and consequential unresolved questions.

For each variable input, choose behavior for absent/null, meaningful falsy values, valid types, and invalid types. Test discriminating equivalence classes; do not multiply a full JavaScript-value matrix across unrelated fields.

The implementation AI consumes this record plus the relevant implementation reference. It does not regenerate requirements, a second decision table, or a release plan. Reopen decisions only when new evidence or requirements invalidate them.

## Architecture choices

- Use the smallest native Node-RED interface that expresses the task. A plain control may suffice; TypedInput is useful when message/context/expression selection is needed.
- Documented Node-RED APIs only (the maintainer's standing decision: "strict api use"). A configurable output count is documented; the JSON output-map remap used by the core Switch node is an editor internal. Prefer one static output plus a routing field (`msg.<pkg>.ruleId`) over dynamic per-rule outputs; if outputs must vary, test wire preservation in the real editor.
- Choose `RED.httpNode` or a dedicated listener for inbound service routes according to deployment/auth/isolation requirements. Do not force every webhook to create its own server. Admin actions use permission-protected `RED.httpAdmin` routes.
- Define retry/idempotency and delivery semantics before adding automatic retries. Terminal validation/auth/configuration errors may require stopping, not infinite retry.
- Probe the highest-risk unknown early: unavailable server, cancelled startup, partial redeploy, invalid input, or missing editor state. Do not build every topology a library happens to support.
