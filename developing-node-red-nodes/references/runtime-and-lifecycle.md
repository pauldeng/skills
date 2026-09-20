# Runtime and Lifecycle

Read the sections relevant to runtime JavaScript, async work, shared resources, or routes. Targets Node-RED 5+ on Node.js 24+ only; no Node-RED 4 or Node 22 compatibility code. The connection template is unnecessary for a stateless transform.

## Input and values

- Call `RED.nodes.createNode(this, config)` first. For modern Node-RED receive `(msg, send, done)`, preserve incoming properties, and use the supplied `send`.
- Put preprocessing, validation, dynamic evaluation, readiness, and side effects inside one error boundary. Await the work the message contract promises; call `done()` or `done(error)` once. Do not also call `node.error(error, msg)` for the same failure.
- Catchable errors belong to the visible node. Give public error classes stable codes where useful; Node-RED 5 exposes `err.code` at `msg.error.code`, not `msg.error.source.code`. A warn/drop contract is a separate deliberate choice.
- Explicitly define absent/null, valid falsy values (`0`, `false`, `""`), accepted types, and override precedence. Do not use truthiness where valid falsy values exist. Preserve behavior outside the intended change.
- Validate runtime inputs even if the editor validates them: imported flows and message overrides bypass the UI. Check units, finite ranges, integers where required, and related options together. Do not silently convert invalid timeouts to unlimited waits.
- Evaluate dynamic values when their contract requires: e.g. `promisify(RED.util.evaluateNodeProperty)(value, type, node, msg)` at input time for TypedInput context/JSONata. Ordinary configuration/environment values may be resolved at deploy time by Node-RED; do not invent per-message semantics.
- Register correlations/waits before triggering output; clone with `RED.util.cloneMessage` for independently mutable outputs. Decide ordering and failure atomicity before introducing concurrency. For multiple message-property writes, preflight all destinations before mutation and detect overlap through shared object identities, not only path strings. Canonicalize an optional leading `msg.` once before validation/preflight, and commit the canonical path string with `RED.util.setObjectProperty`; `setMessageProperty` strips another prefix and can invalidate the checks.

## Async and load

`async`/`await` only, in runtime and test code (the rule the maintainer repeated most). No `.then()/.catch()/.finally()` chains and no `new Promise(...)`: wrap callback APIs with `util.promisify`, consume events with `await once(emitter, "event", { signal })` or `for await (const m of iterator)`, and use `Promise.all/allSettled/race/any/withResolvers` only where they express concurrency. `scripts/check-async-style.mjs` enforces this; a justified exception (a settle guard on a shared promise, a callback-only API with no promise form) carries an inline `// allow-promise: <reason>`. Syntax does not prove rejections are handled: await inside the error boundary and handle event-emitter `error` events separately.

Waiting means waiting for a signal: the promise the library returns, an emitted event, a stream end, a process `exit`, or a server-side observable. Timers are for time semantics only: deadlines, retry backoff, debounce, rate limits, and bounded negative assertions; keep those, do not convert them to events. A successful sleep is never evidence that work finished. An abort signal only cancels I/O when the called API honors it; racing a promise alone does not stop an operation or free its resources.

For load-sensitive nodes, choose and test maximum payload/body size, in-flight concurrency or queue bound, and overload behavior from requirements. Avoid unbounded accumulation and blocking CPU work on the event loop. Benchmark a representative path before adding workers, caches, batching, or pools. Keep diagnostics and status changes bounded.

## Resource ownership and startup

- Use a configuration node only for genuinely shared state. Resolve its id with `RED.nodes.getNode`; report missing configuration clearly, and return catchable errors for subsequent inputs rather than silently dropping them.
- Key sharing by immutable config-node id, never display name. Use one owner and one acquisition path; concurrent requests share one connection promise. Add refcount-based release only if the lifecycle requires it; otherwise the config node owns the resource until it closes.
- Dedicate connections where the protocol requires blocking/subscriber isolation. Reuse library supervision; verify reconnect/resubscribe and producer offline-queue behavior in the targeted version before adding retries.
- Startup is transactional. Attach error handling before I/O, register cleanup as resources are acquired, and unwind on failure or cancellation. After an awaited dial, check cancellation before publishing/using the client; close any late-acquired client.
- Bound initial connect and first operation. An input deadline must include dynamic evaluation and readiness, not just the final send. One consumer timing out must not cancel a shared dial needed by siblings.
- Seed status from current client state; deduplicate transitions. Remove owned listeners on release, and prevent callbacks from updating closed nodes.

## Close and partial redeploy

Set closing state first, cancel timers/retries/dials/requests, settle pending callers, then close owned resources and invoke the close callback. Guard after awaits so late completion cannot send messages or restore a closed client. Keep dependent teardown in order, idempotent, and bounded below the configured Node-RED close timeout (15 s by default).

Graceful close needs an actual forced-disconnect fallback when it fails or times out. Clear deadline timers/listeners on every settlement. Blocking/subscriber connections may require immediate force-close; verify the client API rather than generalizing from one protocol. A forced disconnect adapter must release I/O even with the server unavailable.

Test modified-node redeploy: close only that consumer's operations/listeners/subscriptions; siblings keep working. `removed` distinguishes removal/disable from restart; delete durable server-side resources only if the product contract calls for it. Core MQTT is a useful reference, but its `deregister(node, done, autoDisconnect)` signature and ownership policy are not a universal API.

## Recovery and files

Retry transient failures only where the client does not already do so, with capped, jittered, nonzero, cancellable backoff. Distinguish terminal auth/configuration/validation failures. Do not retry non-idempotent side effects without an explicit delivery contract.

Preserve last-known-good shared state on reload failure; validate then publish atomically. Recover service-side scripts/subscriptions on reconnect and specific missing-state errors when needed. For replaceable files watch the stable parent directory, handle rename/missing filenames and watcher errors, retain working state, and close watchers/debounce timers.

## Credentials and HTTP

Secrets live in Node-RED credentials, not exported defaults, status, examples, or logs. Test `/flows` to verify export behavior. Do not expose unredacted client exception messages or URLs with embedded passwords.

Protect `RED.httpAdmin` actions with the appropriate `RED.auth.needsPermission`, validate input, bound/redact responses, and cancel request-owned work on disconnect. Use `RED.httpNode` or a dedicated listener for service routes according to the deployment/security contract; neither is universally required.

## Templates and evidence

`assets/node/` contains a shared connection demonstration. Its loopback `lib/client.js` implements no network/reconnect/TLS/auth; adapt and test the real client before making those claims. `lib/lifecycle.js` owns cancellable waits/deadlines; the adapter still owns underlying I/O cleanup. Use the supplied unit lifecycle checks plus real-runtime tests, then add real-service cases for the chosen transport.

References: [node runtime contract](https://nodered.org/docs/creating-nodes/node-js), [config nodes](https://nodered.org/docs/creating-nodes/config-nodes), and targeted installed `@node-red/runtime/lib/flows/Flow.js` / `@node-red/nodes/core/network/10-mqtt.js`. Recheck relevant source when versions change.
