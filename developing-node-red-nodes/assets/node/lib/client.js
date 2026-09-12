"use strict";
// Loopback demonstration only: no network, TLS, authentication, or reconnect implementation.
// Replace with the chosen library. Adapter contract:
// connect({ signal, ...options }): owns startup errors, cancels/unwinds I/O on abort/failure.
// send(topic, payload, { signal }): cancels request I/O on abort; no producer offline queue.
// status/error events: lifecycle transitions, with error handling installed before startup.
// close(): graceful close. disconnect(): synchronous, non-throwing, idempotent forced cleanup.
const { EventEmitter } = require("node:events");
const { coded } = require("./errors");

async function connect(options) {
  options.signal?.throwIfAborted();
  const client = new EventEmitter();
  let closed = false;
  client.send = async (topic, payload, { signal } = {}) => {
    signal?.throwIfAborted();
    if (closed) throw coded("NOT_CONNECTED");
    let body;
    try {
      body = Buffer.isBuffer(payload) ? payload : typeof payload === "string" ? payload : JSON.stringify(payload);
    } catch {
      throw coded("INVALID_MESSAGE", "payload must be serializable");
    }
    return { topic, bytes: Buffer.byteLength(body) };
  };
  client.disconnect = () => {
    closed = true;
    client.removeAllListeners();
  };
  client.close = async () => {
    closed = true;
    client.emit("status", "disconnected");
  };
  return client;
}
module.exports = { connect };
