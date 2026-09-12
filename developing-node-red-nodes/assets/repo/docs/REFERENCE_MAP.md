# Reference map

| File                             | Owns                                                                              |
| -------------------------------- | --------------------------------------------------------------------------------- |
| `nodes/acme-server.js` / `.html` | config node: connection lifecycle, status fan-out, credentials                    |
| `nodes/acme-out.js` / `.html`    | send node: msg contract, deadline, done semantics                                 |
| `lib/client.js`                  | the only place that talks to the client library                                   |
| `lib/lifecycle.js`               | cancellation/deadline settlement; clears timers/listeners                         |
| `lib/errors.js`                  | closed set of error codes (mirrored in TROUBLESHOOTING.md)                        |
| `lib/status.js`                  | status vocabulary and change-only renderer                                        |
| `test/helpers/node-red.js`       | real Node-RED harness (deploy, inject, comms waiters)                             |
| `test/runtime/*.test.js`         | behaviour through real Node-RED                                                   |
| `test/e2e/*.spec.js`             | editor dialogs, both themes, persistence, overflow                                |
| `test/package-contract.test.js`  | tarball manifest, offline extraction/registration smoke test, repository metadata |
| `scripts/check-*.mjs`            | package sanity and advisory editor/wait heuristics                                |
| `examples/*.json`                | one flow per node, tested by round-trip                                           |

## Connection ownership

| Node type     | Key             | Shared?                        | Shutdown path                  |
| ------------- | --------------- | ------------------------------ | ------------------------------ |
| `acme-server` | own id          | owner                          | bounded close, forced fallback |
| `acme-out`    | `config.server` | shared via register/deregister | deregister, abort in-flight    |

## Read order by task

- Runtime change: RULES.md, ARCHITECTURE.md, the node file, its runtime test.
- Editor change: NODE_GUIDE.md, the `.html`, `scripts/check-editor-contract.mjs`, the e2e spec.
- Release: RELEASE.md.
