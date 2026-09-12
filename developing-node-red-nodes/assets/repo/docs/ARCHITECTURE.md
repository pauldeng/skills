# Architecture

## Registered types

- `acme-server` (config): owns the client, status, lifecycle events.
- `acme-out`: sends `msg.payload` to a topic; `msg.topic`, `msg.timeout` override config.

## Module layout

`nodes/*.js` are thin wrappers; shared logic lives in `lib/` and is unit-tested there (coverage targets apply to `lib/`).

## Connection model

Single-flight connect; consumers register with the config node and receive status pushes; a real adapter owns protocol reconnects (the stub has none); the bundled adapter is loopback-only; real transport behavior must be verified.

## Status model

`connecting` (yellow ring), `connected` (green dot), `disconnected` (red ring), `missing server` (red ring). Set on transitions only.

## Shutdown model

`closing` flag first, in-flight requests aborted, graceful close raced against a budget (5 s), status cleared, `done()`.

## Error codes

`MISSING_SERVER`, `NOT_CONNECTED`, `INVALID_MESSAGE`, `TIMEOUT`, `CLOSING` (see TROUBLESHOOTING.md).

## Decision log

| Date | Decision | Why | Evidence |
| ---- | -------- | --- | -------- |
