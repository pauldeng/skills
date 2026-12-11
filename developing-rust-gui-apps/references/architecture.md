# Architecture

Read this file before you design a new app, background job, or data flow into the UI.

## Contents
- Boundaries
- Thread model
- Queues and back-pressure
- Store and data structures
- Timers
- Connections and jobs
- Errors and diagnostics
- Protocol library selection

## Boundaries

- Keep the logic and the store independent of the GUI. A small app can use one crate with separate modules. Split into a workspace when the app grows. Use a core crate without GUI dependency, an app crate, and small crates for separate concerns (for example the self-updater).
- Check the core boundary in CI. Run `cargo tree -p <core> -e normal` for each supported feature set and target. Fail if the GUI crate appears. Choose the dependency kinds that the boundary covers: add `-e build` or `-e dev` only if the boundary includes them. `--all-features` can select an unsupported combination.
- Use typed errors in library code. Use an error type with context in the app. The crates `thiserror` and `anyhow` are one common choice.
- Put every call into a third-party client library in one module. A library change then touches one module.
- The examples below use a network client and a local editor. Use the rules that match your app.

## Thread model

- The UI thread owns all views and all view state. It does not wait on any other thread.
- An app with network or device I/O needs a worker. One worker thread with a single-threaded async runtime is enough for one client. Example: a Tokio current-thread runtime with a `LocalSet`. It accepts `!Send` library types.
- Run CPU-heavy work (decode, format, highlight of a large payload) on a background executor. The result comes back as an event with the request id.
- A local file tool can use the same split: the UI thread shows state, a background task reads and parses.
- One exception to "no blocking I/O on the UI thread" is acceptable: a panic hook writes the crash file synchronously. The process often exits before a background write ends.

## Queues and back-pressure

Choose the overflow rule for each queue by the kind of message in it:

| Message kind | Overflow rule |
|---|---|
| Display data that the next message replaces or that the user can lose | Drop on a full queue. Count the drops. Show the count |
| Replaceable state (latest value wins) | Coalesce to the newest value |
| User commands and their results | Before you accept a command, get a non-blocking permit for its result slot (for example Tokio `try_reserve`, or `try_reserve_owned` when the command carries the permit to a `'static` worker). If you cannot get one, reject the command with a visible error. Or budget the result queue for the queued results plus the outstanding results of every producer. A free-slot check alone is not enough, because several commands can pass it |
| Cancel and disconnect | Use a separate path that works when the data queue is full |

- Send the UI one wake-up for each burst, not one for each message.
- Drain the queue in bounded batches inside one time slice. Keep headroom in the slice. Hold the first item that did not fit. Take it first in the next slice. This keeps the order correct.
- Publish a consistent snapshot of the rows before paint, through the update path of the toolkit.
- If work must continue when the window does not draw (hidden window, slow display), add a fallback timer. The fallback uses the same allocator as the frame callback. It stops when the queue is empty. Two independent paths can exceed the budget together.
- Under a flood, keep the drain pace. Reduce only redraws. Keep normal redraw limits separate from backlog mode. In backlog mode, the store stays current and the UI stays responsive.

## Store and data structures

- Use an arena with stable ids for trees. Keep a flat list of the visible rows. Use the virtual list of the toolkit and read counts at render time.
- Measure a toolkit tree component before you use it for large live data. Some rebuild or deep-clone subtrees on each change.
- Give the store a memory budget. Evict by age or count. Include every per-item overhead (shared property maps, history entries) in the budget arithmetic.
- Give eviction and interactive rebuilds (a filter) each a reserved share of every work round. A large eviction batch can starve a rebuild.
- Share immutable data with `Arc`.
- Store the order keys that a sort needs. Do not sort the full tree in each frame. For a "recently updated" order, reorder in steps at a fixed interval. Hold the order while the user works in the list.

## Timers

- A timer starts from an event. It stops when it finishes its work. Examples:
  - a fade timer for a row that fades
  - a one-shot redraw after a skipped frame
  - a reorder step that waits for traffic
- Use one process clock for all fades and ticks, so that rows that started together stay together.
- Do not add an app-owned wake-up that has no user need, such as a refresh loop. Protocol keep-alive and the timers of an active job are fine. Run an update check at start only if the update policy of the app calls for it.
- On Windows, the default timer tick is about 15.6 ms for some timer paths. Choose minimum intervals and merge waits that work with that tick. Measure the result on Windows.
- Measure intervals with a monotonic clock (`Instant`). Rust does not say if `Instant` counts time in suspend. If sleep matters for a feature, decide whether it counts and test the resume on each target. A calendar schedule (for example cron) must also check for wall-clock changes, suspend, and daylight-saving changes.

## Connections and jobs

- A supervisor in the worker owns reconnect, with backoff and jitter. The UI sends commands. It does not own sockets.
- Give each connection a generation number. Tag every event with it. The UI ignores an event from an older generation (late send results, late subscribe acknowledgements).
- A reset on the same connection (for example Clear) needs its own sequence boundary and a store revision. The boundary rejects queued data. The revision rejects stale callbacks. Ids can repeat after a reset. A connection generation does not separate them.
- Keep the user intent (subscriptions, filters) in the UI or the store. On reconnect, send the current intent. Do not replay a command that the user removed while offline.
- Cancel a job when the user changes the subject. For new input on the same subject, let the active job finish and keep the last complete result visible. Then process the newest input. If each arrival cancels the job, a busy source keeps the "Formatting..." state forever.
- Bound everything that is in flight: requests for each job, total in-flight messages, payload size.
- Test queued items and stale callbacks as separate cases.

## Errors and diagnostics

- Show each failure in plain words in the UI. Keep the technical cause available behind a "Copy diagnostics" action, without secrets.
- Add a metrics switch (an environment variable) that logs frame time percentiles, merge time, queue depth, drops, and memory. If `/proc` is not available, print `n/a`, not 0.
- Log a failed file operation as a failure. A log line that claims success after a failed rename hides a broken update.

## Protocol library selection

- Write the requirement list first: protocol versions, transports, TLS stack, deadline control, back-pressure, and behavior on hostile input.
- Audit the liveness of each candidate. Look for these defects:
  - a write stall that no deadline ends
  - a keep-alive that resets while the peer owes a reply
  - an unbounded internal queue
  - a large pre-allocation from a length field
- Run fault tests (stall, partial write, slow reader, server restart) against each candidate before you commit.
- Do not vendor and patch a library to meet a requirement that it does not support. The fork becomes your maintenance cost.
