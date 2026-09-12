# Rules

Hard constraints with the failure each prevents. Keep this list short; everything else is guidance in ARCHITECTURE.md.

| Rule                                                                                                     | Prevents                                                              |
| -------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Shared clients keyed by config-node id, single-flight connect                                            | two same-named configs sharing a client; N-1 leaked sockets at deploy |
| `closing` flag before teardown; close budget well under 15 s; forced disconnect for blocking connections | deploy hangs while the server is down                                 |
| `done(err)` only, never plus `node.error(err, msg)`                                                      | Catch nodes firing twice                                              |
| Nothing awaited before the input handler's `try`                                                         | stranded messages, unhandled rejections                               |
| Nullish checks for message and config values                                                             | `0`, `false`, `""` silently dropped                                   |
| Status on transitions only, deduplicated                                                                 | editor flooding under load                                            |
| Secrets in credentials only                                                                              | passwords in flow exports and logs                                    |
| Every persisted/editor field has an intentional consumer; test actual behavior                           | controls that lie                                                     |
| Prefer existing/native APIs; assess new dependencies against requirements                                | duplicate client copies, transitive bloat                             |
| Waits are event-driven; timers only for deadlines and backoff                                            | flaky suites, hidden hangs                                            |
| `async`/`await` only in runtime and test code; `check-async-style.mjs` is a gate                         | rejections that escape the error boundary and never reach Catch       |
| Documented Node-RED APIs only                                                                            | breakage on editor upgrades; private output-map corruption            |
