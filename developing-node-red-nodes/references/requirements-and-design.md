# Requirements and Design

Read for a new node or a consequential contract or dependency change. The `general` skill owns the design method. The method covers prior-art research, risks, contract, data structures, and the questions that you ask the owner. This file adds the Node-RED decisions. Skip irrelevant rows. A string transform has no transport, topology, or release-design requirement.

## Decision checklist

| Decision | Establish only what the task needs |
|---|---|
| Scope | User outcome, supported operations, and explicit non-goals. Check whether available core nodes already compose the requested behavior |
| Platform | Node-RED >= 5 on Node.js >= 24. Do no Node-RED 4 or Node 22 compatibility work. The toolchain minimum version equals the CI minimum version. In one project, the ESLint dependency raised the minimum Node.js version after release. CI runs the declared minimum version, or you state that it is untested |
| Node shape | Stateless single node first. Config node only for shared state. Multiple node types only for distinct user-facing capabilities |
| Message contract | Inputs/outputs, config and message override precedence, mutation/preservation, validation, error behavior, ordering/concurrency |
| External client, if needed | Verify necessary transport/APIs, auth, reconnect, cancellation, close semantics, transitive cost, and maintenance against targeted source/docs. Where suitable, prefer native APIs or installed dependencies |
| Resources, if any | Owner, shared-resource key, startup, failure/retry, partial redeploy, in-flight settlement, and bounded close. Include last-known-good state where relevant |
| Load, if relevant | Expected payload/rate/concurrency, queue and body limits, overload behavior. Before you add batching, pooling, caches, or workers, measure a realistic hot path |
| Security/UI | Credentials, trust-boundary validation, and route permissions. Native editor controls, labels, keyboard access, and theme behavior |
| Verification | Smallest observable acceptance checks. Real-runtime tests for Node-RED behavior, real-service tests for transport claims, and browser checks for editor behavior |
| Packaging/release, if in scope | Name/ownership, license, packed files, and install verification. Publishing provider/workflow only when requested |

For maintenance, use the dependency and test-runner conventions of the project. Zero or one runtime dependency is a preference. It is not a limit that justifies a new implementation of a protocol. Exact pins are the default for a new package, with a deliberate update policy. They are not a Node-RED requirement.

## Decide before the first commit

Each item below caused rework in at least one real project because the decision came late. Answer the items that the task needs. State the default for the rest. Decide these items:

- Scoped npm name and who owns it, license (SPDX), repository and bugs URLs, default branch name, and node type prefix. Type names share one global namespace. Before the contract uses a type name, search the installed source of popular packages in the same domain and the Flow Library for that name.
- Compatibility policy in writing. A fresh scoped package has no legacy property fallbacks and no old type names. You can break compatibility with a changelog entry. This question occurred three times in one project.
- Client library viability. Read its installed source. Check these items:
  - transport coverage (an SDK could not do Unix sockets)
  - reconnect and resubscribe supervision
  - `close()` behavior with the server down
  - transformer case sensitivity
  - transitive package count
- A new runtime dependency needs the approval of the maintainer.
- The changes that must survive a Node-RED redeploy while the external system remains untouched, and the effect of a modified-node redeploy on in-flight work.
- Message contract with the argument matrix (absent, null, `0`, `false`, `""`, `[]`, `{}`, `Buffer`), override precedence, and stable error codes.
- Security defaults: credentials only, tokens on every outbound call and on health probes, loopback listeners by default, admin route permissions, and URL-password redaction.
- Test strategy and primary integration target, test runner, and wall-time budget. In one project, a suite inverted toward the secondary broker had to be rebalanced.
- Telemetry shape: opt-in, default off, one switch on the config node.
- Status volume: transitions only, never per message.
- Release path when publication is in scope: trusted-publisher tuple (owner, repository, workflow file, environment), first-publish bootstrap, branch protection, `files` allowlist, and doc retention classes (public, maintainer, transient).

## Contract and handoff

Add these items to the `general` contract:

- supported Node-RED and Node.js versions
- node types and resource ownership
- the public contract during failure and redeploy (fields, types, defaults, precedence, outputs, errors)

For each variable input, choose the behavior for absent/null, meaningful falsy values, valid types, and invalid types. Test the equivalence classes that discriminate between these behaviors. Do not multiply a full JavaScript-value matrix across unrelated fields.

## Architecture choices

- Use the smallest native Node-RED interface that expresses the task. A plain control can be enough. TypedInput is useful when the interface needs to offer message, context, or expression selection.
- Use only documented Node-RED APIs. The maintainer decided on "strict api use", and the decision still applies. A configurable output count is documented. The JSON output-map remap that the core Switch node uses is an editor internal. Prefer one static output plus a routing field (`msg.<pkg>.ruleId`) over dynamic per-rule outputs. If outputs must vary, test wire preservation in the real editor.
- Choose `RED.httpNode` or a dedicated listener for inbound service routes according to deployment, auth, and isolation requirements. Do not force every webhook to create its own server. Admin actions use permission-protected `RED.httpAdmin` routes.
- Before you add automatic retries, define retry, idempotency, and delivery semantics. A terminal validation, auth, or configuration error can need a stop, not infinite retry.
- Probe the five highest-risk unknowns early: an unavailable server, canceled startup, partial redeploy, invalid input, and absent editor state. Do not build every topology that a library supports.
