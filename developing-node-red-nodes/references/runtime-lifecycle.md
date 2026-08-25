# Runtime and Lifecycle

Read this file when changing runtime JavaScript, async behavior, configuration nodes, shared resources, reconnect/reload behavior, or shutdown.

## Input and Error Contracts

- Register the node with `RED.nodes.createNode(this, config)` before using node features.
- Receive messages using the contract supported by the declared Node-RED range. Prefer `(msg, send, done)` when supported and use the supplied `send` for input-triggered output.
- Preserve the incoming message object/properties unless the public contract requires replacement. Clone when independently mutable messages must diverge across outputs.
- Keep preprocessing, normalization, conversion, validation, construction, and awaited side effects inside the same guarded error boundary when they can fail.
- Await asynchronous input-handler work. Route failures through `done(error)` or the repository's supported compatibility path; avoid unhandled promise rejections.
- Call completion exactly once and only after the operation covered by the node contract has settled.
- Distinguish recoverable warn/drop behavior from catchable errors.
- Treat a value as absent only when the contract says so. Check `undefined`/`null` separately from valid falsy values such as `0`, `false`, and `""`.
- Handle every dispatch type explicitly or provide a deliberate default/error case.
- Bound diagnostics on hot or attacker-controlled paths; do not stringify arbitrarily large payloads or remote responses.

## Async and Event Ordering

- Prefer `async`/`await` for promise control flow. Keep promise chains only at host/API boundaries where chaining itself is required.
- Establish correlation/waiters before triggering work that can settle synchronously.
- For concurrent observable events, register all waits before awaiting the first one.
- Prefer returned promises, callbacks, response completion, stream end, process exit, or state transitions over fixed sleeps/polling.
- Use timers for actual time semantics: deadlines, backoff, debounce, bounded shutdown, or short negative-assertion windows.
- Make waits race-safe and bounded: handle already-completed state, owner error/exit/close, listener cleanup, and deadline cleanup on every settlement path.
- Use absolute wall-clock deadlines for requests/shutdown when slow trickles could defeat inactivity timeouts.
- Keep event hot paths incremental. Return before formatting/cloning/history replay when there are no observers.

## Configuration Nodes and Shared State

- Use a configuration node only for genuinely shared connection/state ownership.
- Resolve ids with `RED.nodes.getNode(...)`; never use a raw id as the resource object or silently treat a dangling reference as valid.
- Distinguish "not deployed/missing" from "resolved but unusable" when reporting configuration failures.
- Key shared resources by immutable configuration-node id and use the same key for acquire/release.
- Define one owner for each shared resource, listener, timer, watcher, retry, cache, correlation, and visible status.
- Drive `node.status` from real lifecycle state, seed it from current state, and remove status listeners on close.
- Preserve last-known-good shared state across failed reload/reconnect attempts; publish replacement state only after full validation.
- Confirm whether the underlying client already supervises reconnect/retry before building another loop around it.
- Use capped, jittered, nonzero retry backoff where long-lived consumers must retry. Cancel backoff during close.

## Startup and Shutdown

- Treat startup as transactional. After acquiring each resource, register its cleanup so later setup failures can unwind safely.
- Register `close` handling for resources, listeners/routes, pending work, correlations, and callbacks that could mutate a closed node.
- Set stop/closed state before tearing down transports so callbacks cannot restart work during shutdown.
- Make cleanup idempotent and preserve dependency order; tear down dependents before the transports they use.
- Bound shutdown and await teardown before signalling close completion.
- For replaceable watched files, prefer watching the stable containing directory; tolerate rename/delete-recreate/duplicate events and rebuild watches after successful reload.
- On partial redeploy, remove the complete resource set owned by the affected node/configuration node and leave unrelated owners intact.
