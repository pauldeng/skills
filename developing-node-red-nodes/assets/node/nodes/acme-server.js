"use strict";
const { connect } = require("../lib/client");
const { coded } = require("../lib/errors");
const { STATUS } = require("../lib/status");
const { runBounded } = require("../lib/lifecycle");

module.exports = function (RED) {
  function AcmeServerNode(config) {
    RED.nodes.createNode(this, config);
    const node = this;
    const lifetime = new AbortController();
    const users = new Map();
    let detach = () => {};
    node.closing = false;
    node.client = null;
    node.connectPromise = null;
    node.lastStatus = STATUS.disconnected;

    node.publishStatus = (status) => {
      if (node.closing) return;
      node.lastStatus = status;
      for (const { onStatus } of users.values()) onStatus(status);
    };
    node.register = (user, onStatus) => {
      users.set(user.id, { user, onStatus });
      onStatus(node.lastStatus);
    };
    node.deregister = (user) => {
      users.delete(user.id);
    };

    node.getConnection = async () => {
      if (node.closing) throw coded("CLOSING");
      if (node.client) return node.client;
      if (!node.connectPromise) {
        node.connectPromise = (async () => {
          node.publishStatus(STATUS.connecting);
          try {
            return await runBounded(
              async (signal) => {
                const client = await connect({ ...buildOptions(config, node.credentials), signal });
                // A late dial must never resurrect a closed or timed-out owner.
                if (signal.aborted) {
                  client.disconnect();
                  signal.throwIfAborted();
                }
                const onStatus = (state) => node.publishStatus(STATUS[state] ?? STATUS.disconnected);
                const onError = () => {
                  node.publishStatus(STATUS.disconnected);
                  for (const { user } of users.values()) user.error(coded("NOT_CONNECTED"));
                };
                client.on("status", onStatus);
                client.on("error", onError);
                detach = () => {
                  client.off("status", onStatus);
                  client.off("error", onError);
                };
                node.client = client;
                node.publishStatus(STATUS.connected);
                return client;
              },
              { signal: lifetime.signal, timeout: 10_000 },
            );
          } catch (err) {
            node.publishStatus(STATUS.disconnected);
            throw ["TIMEOUT", "CLOSING", "INVALID_MESSAGE"].includes(err.code) ? err : coded("NOT_CONNECTED");
          } finally {
            node.connectPromise = null;
          }
        })();
      }
      return node.connectPromise;
    };

    node.on("close", async (_removed, done) => {
      node.closing = true;
      lifetime.abort(coded("CLOSING"));
      try {
        // Cancellation settles callers even if an adapter fails to finish its dial.
        if (node.connectPromise) await Promise.allSettled([node.connectPromise]);
        if (node.client) await runBounded(() => node.client.close(), { timeout: 5_000 });
      } catch {
        node.warn("connection close failed or exceeded its deadline");
      } finally {
        // Adapter disconnect is synchronous, idempotent, non-throwing, and removes its I/O listeners.
        node.client?.disconnect();
        detach();
        node.client = null;
        users.clear();
        done();
      }
    });
  }

  RED.nodes.registerType("acme-server", AcmeServerNode, {
    credentials: { password: { type: "password" } },
  });
};

function buildOptions(config, credentials) {
  const port = Number(config.port ?? 5000);
  if (typeof config.host !== "string" || !config.host.trim() || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw coded("INVALID_MESSAGE", "host and port must identify a valid server");
  }
  return {
    host: config.host,
    port,
    tls: config.tls === true,
    username: config.username || undefined,
    password: credentials?.password || undefined,
  };
}
