# Node guide

## acme-out

- Purpose: send `msg.payload` to a topic.
- Inputs: `payload` (required; `0`, `false`, `""` valid), `topic` (overrides config), `timeout` integer seconds 0..2147483 (overrides config; `0` = no input deadline).
- Output: original message plus `msg.acme = { topic, bytes }`.
- Precedence: `msg.*` over config over default.
- Falsy table: `undefined` payload -> `INVALID_MESSAGE`; `null` payload -> `INVALID_MESSAGE`; `""` topic -> `INVALID_MESSAGE`.
- Safe changes: new optional fields with a control, a default, help, and a runtime test.
- Be careful with: the deadline signal (`AbortSignal.any`), close aborting in-flight requests.
- Tests to read first: `test/runtime/acme-out.test.js`.

## acme-server

- Purpose: shared connection settings and lifecycle.
- Fields: host, port (number), TLS, username, password (credential).
- Be careful with: single-flight connect, status seeding on register, close budget.
