# Runtime and Lifecycle

Read the sections that apply to runtime JavaScript, async work, shared resources, or routes. This file targets Node-RED 5+ on Node.js 24+ only. Do not add or keep Node-RED 4 or Node 22 compatibility code. A stateless transform does not need the connection template.

## Input and values

- Call `RED.nodes.createNode(this, config)` first. For modern Node-RED, receive `(msg, send, done)`. Preserve input properties. Use the supplied `send`.
- Put preprocessing, validation, dynamic evaluation, readiness, and side effects inside one error boundary. Await the work that the message contract promises. Call `done()` or `done(error)` once. Do not also call `node.error(error, msg)` for the same failure.
- Report each failure one time. Node-RED does not log an error that a Catch node handles. If a flow needs that error in the runtime log, wire the Catch node to a Debug node. Set the output of the Debug node to `msg.error`, and turn on its system console output. Do not add a second `node.warn()` for the same error.
- Catchable errors belong to the visible node. Where useful, give public error classes stable codes. Node-RED 5 exposes `err.code` at `msg.error.code`, not `msg.error.source.code`. A warn/drop contract is a separate deliberate choice. Cloud SDK errors have no `code`: wrap them as `new CodedError(code, message, { cause: err })`. Take the code from `err.code`, then from `err.name` if `err.$metadata` exists. Test the code and cause through a real Catch node.
- Define absent/null, valid falsy values (`0`, `false`, `""`), accepted types, and override precedence explicitly. Where valid falsy values exist, do not use truthiness. Preserve behavior outside the intended change.
- Even if the editor validates runtime inputs, validate them in the runtime. Imported flows and message overrides bypass the UI. Check units, finite ranges, integers where necessary, and related options together. Do not silently convert invalid timeouts to unlimited waits.
- If the contract needs it, evaluate dynamic values. For example, at input time, use `promisify(RED.util.evaluateNodeProperty)(value, type, node, msg)` for TypedInput context/JSONata. Node-RED can resolve ordinary configuration/environment values at deploy time. Do not invent per-message semantics.
- Before you trigger output, register correlations/waits. For independently mutable outputs, clone with `RED.util.cloneMessage`. Before you introduce concurrency, decide ordering and failure atomicity.
- For multiple message-property writes, preflight all destinations before mutation. Detect overlap through shared object identities, not only path strings. Canonicalize an optional initial `msg.` once before validation/preflight. Commit the canonical path string with `RED.util.setObjectProperty`. `setMessageProperty` strips another prefix and can invalidate the checks.

## Async and load

Use `async`/`await` only, in runtime and test code. The maintainer repeated this rule most. Do not use `.then()/.catch()/.finally()` chains or `new Promise(...)`.

Wrap callback APIs with `util.promisify`. Consume events with `await once(emitter, "event", { signal })` or `for await (const m of iterator)`. Only where they express concurrency, use `Promise.all/allSettled/race/any/withResolvers`. `scripts/check-async-style.mjs` enforces this rule.

A justified exception carries an inline `// allow-promise: <reason>`. Two examples are a settle guard on a shared promise and a callback-only API with no promise form.

Syntax alone does not prove that runtime and test code handle rejections. Await inside the error boundary. Handle event-emitter `error` events separately.

To wait, wait for a signal. Signals are the promise the library returns, an emitted event, a stream end, a process `exit`, or a server-side observable. Use timers only for time semantics, such as deadlines, retry backoff, debounce, rate limits, and bounded negative assertions. Keep those timers. Do not convert them to events. A successful sleep is never evidence that work finished.

An abort signal cancels I/O only when the called API honors it. `Promise.race` alone does not stop an operation or free its resources.

For load-sensitive nodes, choose these items from requirements:

- Maximum payload/body size.
- In-flight concurrency or queue bound.
- Overload behavior.

Test each item. If possible, do not let data accumulate without a bound. If possible, do not block the event loop with CPU work. Before you add workers, caches, batching, or pools, benchmark a representative path. Keep diagnostics and status changes bounded.

## Resource ownership and startup

- Use a configuration node only for genuinely shared state. Resolve its id with `RED.nodes.getNode`. If the configuration is not present, report it clearly.
  - If the configuration node is not present, return a catchable error for each later input. Do not drop an input silently.
- Key shared resources by immutable configuration node id, never by display name. Use one owner and one acquisition path. Concurrent requests share one connection promise. This also applies to a resource that a node opens on its first input. Clear the promise if the open fails and when the node closes.
  - If the lifecycle needs it, add refcount-based release.
  - Otherwise, the configuration node owns the resource until it closes.
- The `general` skill makes the client library own the connection. For a pool, bound both steps: the acquisition of a client (for `pg`, `connectionTimeoutMillis`) and the query (`query_timeout`). Make sure that the sum is shorter than the startup deadline of the node. Use `pool.query()` for a single statement, for example a schema check. A transaction needs one checked-out client for all its statements. If the transaction fails, run `ROLLBACK`. If the rollback fails, release the client with an error (`client.release(err)`), so that the pool destroys it. Otherwise, release the client in `finally`.
- If the protocol needs blocking/subscriber isolation, dedicate connections. Reuse library supervision. Before you add retries, test reconnect/resubscribe and producer offline-queue behavior in the targeted version.
- Startup is transactional. Attach error handlers before I/O. Register cleanup as you acquire resources. If startup fails or is canceled, unwind. After an awaited dial, check cancellation before you publish or use the client. Close any late-acquired client.
- Bound the initial connect and the first operation. An input deadline must include dynamic evaluation and readiness, not only the final send. One consumer that times out must not cancel a shared dial that its siblings need.
- If the node finds a configuration that works but is old (for example, a database schema without the latest migrations), report it with `node.warn()`. The node still works, so the report is a warning, not an error. `node.error(err)` without a message writes an error log and does not reach Catch. `node.error(err, msg)` or `done(err)` reaches Catch. Write the warning once each time the config node starts its connection. Do not write it again when the library reconnects. Give the item, the current and expected versions, the effect, and the repair procedure.
- Seed status from the current client state. Deduplicate transitions. Remove owned listeners on release. Do not let callbacks update closed nodes.

## Close and partial redeploy

First, set the closing state. Then cancel timers/retries/dials/requests. Then settle pending callers. Then close owned resources. Then call the close callback.

Guard after awaits, so late completion cannot send messages or restore a closed client. Keep dependent teardown in order, idempotent, and bounded below the configured Node-RED close timeout. The default timeout is 15 s.

Graceful close needs an actual forced-disconnect fallback for when it fails or times out. Clear deadline timers/listeners on every settlement. Blocking/subscriber connections can need an immediate force-close. Examine the client API. Do not generalize from one protocol. A forced disconnect adapter must release I/O even when the server is unavailable.

Test redeploy of a modified node. Close only the operations/listeners/subscriptions of that consumer. Verify that the siblings continue to work. `removed` distinguishes removal/disable from restart. On removal, if the product contract specifies deletion, delete durable server-side resources. Otherwise, keep them.

Core MQTT is a useful reference. Its `deregister(node, done, autoDisconnect)` signature and ownership policy are not a universal API.

## Recovery and files

Only where the client does not already retry, retry transient failures.

- When you add retries, use capped, jittered, nonzero, cancelable backoff.
- Distinguish terminal auth/configuration/validation failures.
- Without an explicit delivery contract, do not retry non-idempotent side effects.

If a reload fails, preserve the last-known-good shared state. Validate the state. Then publish it atomically. When needed, recover service-side scripts/subscriptions after a reconnect. When needed, also recover after a specific state-not-found error.

For replaceable files, do these actions:

- Watch the stable parent directory.
- Handle renamed filenames, filenames that are not present, and watcher errors.
- Retain working state.
- Close watchers and debounce timers.

## Credentials and HTTP

Keep secrets in Node-RED credentials. Do not put them in exported defaults, status, examples, or logs. Test `/flows` to make sure that the export behavior is correct. Do not expose unredacted client exception messages or URLs with embedded passwords.

Protect `RED.httpAdmin` actions with the appropriate `RED.auth.needsPermission`. Validate input. Bound responses. Redact responses. Cancel request-owned work on disconnect.

If a node puts a live client that has credentials into context, find the effective store before each write. The store can come from a name in the configuration, from the default store, or from an unknown name that goes to the default store. Reject a store that you cannot verify as memory-only. Test a named persistent store, a persistent default store, and an unknown name. In each test, make sure that a control value is on disk. Then make sure that the files contain no client key and no test credential.

Use `RED.httpNode` or a dedicated listener for service routes, according to the deployment/security contract. Neither is necessary in every case.

## Templates and evidence

`assets/node/` contains a shared connection demonstration. Its loopback `lib/client.js` implements no network/reconnect/TLS/auth. Before you claim those features, adapt the real client. Then test it.

`lib/lifecycle.js` owns cancelable waits/deadlines. The adapter still owns lower-level I/O cleanup. Use the supplied unit lifecycle tests plus real-runtime tests. Then add real-service cases for the chosen transport.

References: [node runtime contract](https://nodered.org/docs/creating-nodes/node-js), [config nodes](https://nodered.org/docs/creating-nodes/config-nodes), and targeted installed `@node-red/runtime/lib/flows/Flow.js` / `@node-red/nodes/core/network/10-mqtt.js`. When versions change, recheck the relevant source.
