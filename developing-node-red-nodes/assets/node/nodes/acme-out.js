"use strict";
const { promisify } = require("node:util");
const { coded } = require("../lib/errors");
const { STATUS, statusRenderer } = require("../lib/status");
const { runBounded } = require("../lib/lifecycle");

module.exports = function (RED) {
  const evaluate = promisify(RED.util.evaluateNodeProperty);

  function AcmeOutNode(config) {
    RED.nodes.createNode(this, config);
    const node = this;
    const render = statusRenderer(node);
    const server = RED.nodes.getNode(config.server);
    const inflight = new Map();
    let closing = false;
    if (server) server.register(node, render);
    else {
      render(STATUS.missingServer);
      node.error(coded("MISSING_SERVER"));
    }

    node.on("input", async (msg, send, done) => {
      const ac = new AbortController();
      const finished = Promise.withResolvers();
      inflight.set(ac, finished.promise);
      try {
        if (closing) throw coded("CLOSING");
        if (!server) throw coded("MISSING_SERVER");
        const seconds = msg.timeout ?? config.timeout ?? 30;
        if (
          !["number", "string"].includes(typeof seconds) ||
          String(seconds).trim() === "" ||
          !Number.isInteger(Number(seconds)) ||
          Number(seconds) < 0 ||
          Number(seconds) > 2147483
        ) {
          throw coded("INVALID_MESSAGE", "timeout must be an integer from 0 to 2147483 seconds");
        }
        const result = await runBounded(
          async (signal) => {
            const topic = msg.topic ?? (await evaluate(config.topic, config.topicType, node, msg));
            signal.throwIfAborted();
            if (typeof topic !== "string" || topic === "")
              throw coded("INVALID_MESSAGE", "topic is required and must be a string");
            if (msg.payload == null || !["string", "number", "boolean", "object"].includes(typeof msg.payload))
              throw coded("INVALID_MESSAGE", "payload is required and must be serializable");
            const client = await server.getConnection();
            signal.throwIfAborted();
            return client.send(topic, msg.payload, { signal });
          },
          { signal: ac.signal, timeout: Number(seconds) * 1000 },
        );
        msg.acme = { ...msg.acme, ...result }; // the send completed: report it, even if close began meanwhile
        send(msg);
        done();
      } catch (err) {
        done(err);
      } finally {
        inflight.delete(ac);
        finished.resolve();
      }
    });

    node.on("close", async (_removed, done) => {
      closing = true;
      for (const ac of inflight.keys()) ac.abort(coded("CLOSING"));
      await Promise.allSettled(inflight.values());
      server?.deregister(node);
      node.status({});
      done();
    });
  }
  RED.nodes.registerType("acme-out", AcmeOutNode);
};
