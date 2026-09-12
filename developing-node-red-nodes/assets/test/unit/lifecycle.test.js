"use strict";
// Focused fault injection for template ownership; real Node-RED tests cover runtime integration.
const test = require("node:test");
const assert = require("node:assert/strict");
const { EventEmitter } = require("node:events");
const { promisify } = require("node:util");
const { setImmediate: turn } = require("node:timers/promises");
const { execFileSync } = require("node:child_process");
const { runBounded } = require("../../lib/lifecycle");

const close = (node) => promisify((cb) => node.emit("close", false, cb))(); // close handlers take a done callback

// The mock is only the Node registration shell; the actual constructors and lifecycle utility run.
function loadNodes(connect) {
  const constructors = {};
  const RED = {
    util: {
      evaluateNodeProperty(v, _type, _node, _msg, cb) {
        cb(null, v);
      },
    },
    nodes: {
      createNode(node, config) {
        Object.setPrototypeOf(node, EventEmitter.prototype);
        EventEmitter.call(node);
        node.id = config.id;
        node.status = () => {};
        node.errors = [];
        node.error = (e) => node.errors.push(e);
        node.warn = () => {};
      },
      registerType(type, ctor) {
        constructors[type] = ctor;
      },
      getNode() {
        return server;
      },
    },
  };
  const clientPath = require.resolve("../../lib/client");
  const original = require.cache[clientPath];
  require.cache[clientPath] = { id: clientPath, filename: clientPath, loaded: true, exports: { connect } };
  try {
    delete require.cache[require.resolve("../../nodes/acme-server")];
    require("../../nodes/acme-server")(RED);
  } finally {
    if (original) require.cache[clientPath] = original;
    else delete require.cache[clientPath];
  }
  require("../../nodes/acme-out")(RED);
  const server = new constructors["acme-server"]({ id: "srv", host: "localhost", port: 5000 });
  const out = new constructors["acme-out"]({ id: "out", server: "srv", topic: "x", topicType: "str", timeout: 0 });
  return { server, out };
}

test("close settles pending inputs and a late dial is disconnected, never restored or sent", async () => {
  const dial = Promise.withResolvers();
  let disconnects = 0,
    sends = 0,
    completions = 0;
  const client = new EventEmitter();
  client.disconnect = () => {
    disconnects++;
  };
  client.send = async () => {
    sends++;
    return {};
  };
  client.close = async () => {};
  const { server, out } = loadNodes(() => dial.promise);
  const handled = out.listeners("input")[0](
    { topic: "x", payload: "x" },
    () => {
      sends++;
    },
    (err) => {
      completions++;
      assert.equal(err.code, "CLOSING");
    },
  );
  await close(out);
  await close(server);
  assert.equal(completions, 1);
  dial.resolve(client);
  await handled;
  await turn();
  assert.equal(server.client, null);
  assert.equal(disconnects, 1);
  assert.equal(sends, 0);
});

test("single-flight connection, error handling, and forced cleanup have one owner", async () => {
  let connects = 0,
    disconnects = 0;
  const client = new EventEmitter();
  client.disconnect = () => {
    disconnects++;
    client.removeAllListeners();
  };
  client.close = async () => {
    throw new Error("graceful close failed");
  };
  const { server, out } = loadNodes(async () => {
    connects++;
    return client;
  });
  const pair = await Promise.all([server.getConnection(), server.getConnection()]);
  assert.equal(connects, 1);
  assert.equal(pair[0], pair[1]);
  assert.doesNotThrow(() => client.emit("error", new Error("transport failed")));
  assert.equal(out.errors[0].code, "NOT_CONNECTED");
  await close(out);
  await close(server);
  assert.equal(disconnects, 1);
  assert.equal(client.listenerCount("status"), 0);
  assert.equal(client.listenerCount("error"), 0);
});

test("deadline settles an uncooperative operation; fast success leaves no timeout handle", async () => {
  await assert.rejects(
    runBounded(() => new Promise(() => {}), { timeout: 10 }), // allow-promise: deliberately never settles to exercise the deadline
    { code: "TIMEOUT" },
  );
  const code = `const {runBounded}=require(${JSON.stringify(require.resolve("../../lib/lifecycle"))}); runBounded(async()=>42,{timeout:5000});`;
  execFileSync(process.execPath, ["-e", code], { timeout: 2000 });
});
