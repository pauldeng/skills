# Agent guide — Acme connection demonstration

Adapt this file to the actual package; omit unused templates and docs. Follow user instructions and existing authorization. Local completion does not require a commit or release.

Runtime/editor type names, persisted fields, message shapes, and error behavior are public contracts. Preserve them unless the intended change requires a compatible extension or an explicit breaking change.

## Commands

- `node --test test/unit/lifecycle.test.js` — focused ownership/deadline checks
- `npm run check` — package sanity, editor contract, and async-style gates
- `npm test` — checks, unit, package, and real-runtime tests once
- `npm run test:runtime` — focused real Node-RED tier
- `npm run test:e2e` — editor behavior; inspect screenshots for visual claims
- `npm run lint && npm run format:check`
- `npm run check:release` — publication metadata/pack sanity; does not publish

## Contracts

- Node-RED >= 5 on Node.js >= 24; no Node-RED 4 or Node 22 compatibility code. package.json records the declared range.
- The loopback client is a demonstration, not a network implementation. Verify the real adapter before claiming TLS/auth/reconnect behavior.
- Each input settles once; validation, dynamic evaluation, readiness, and I/O share an error/deadline boundary. Catch exposes codes at `msg.error.code`.
- The config node owns its shared connection until close; consumers own their pending inputs. Close cancels work, guards late completions, and releases resources.
- Secrets use credentials; imported configuration and message overrides need runtime validation.
- Reuse native APIs and existing dependencies. `async`/`await` only: no promise chains or `new Promise` in runtime or test code (`npm run check` enforces it; exceptions carry an inline `allow-promise:` reason).
- Documented Node-RED APIs only; editor internals are not a contract.
- Read only the source/docs relevant to the task; reuse accepted decisions and evidence. Report passed/failed/not-run checks precisely.
