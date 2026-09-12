"use strict";
// Runtime tests for the skeleton, against a real Node-RED. Each test proves one contract line from the help.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { startNodeRed } = require("../helpers/node-red");

const packageDir = path.resolve(__dirname, "../..");

const flow = (overrides = {}) => [
  { id: "srv", type: "acme-server", name: "local", host: "localhost", port: 5000, tls: false, username: "" },
  {
    id: "inj",
    type: "inject",
    z: "f1",
    props: [{ p: "payload" }, { p: "topic", vt: "str" }],
    payload: "hello",
    payloadType: "str",
    topic: "greetings",
    wires: [["out"]],
  },
  {
    id: "out",
    type: "acme-out",
    z: "f1",
    server: "srv",
    topic: "topic",
    topicType: "msg",
    timeout: 30,
    wires: [["dbg1"]],
    ...overrides,
  },
  {
    id: "dbg1",
    type: "debug",
    z: "f1",
    active: true,
    tosidebar: true,
    complete: "true",
    targetType: "full",
    wires: [],
  },
  { id: "catch1", type: "catch", z: "f1", scope: ["out"], uncaught: false, wires: [["dbgerr1"]] },
  {
    id: "dbgerr1",
    type: "debug",
    z: "f1",
    active: true,
    tosidebar: true,
    complete: "error",
    targetType: "msg",
    wires: [],
  },
  { id: "f1", type: "tab", label: "test" },
];

test("acme-out: sends, preserves msg, reports connected status, and fails via done(err) on invalid input", async (t) => {
  const nr = await startNodeRed({ packageDir });
  t.after(() => nr.stop());

  await nr.deploy(flow());

  // status: register the waiter before the action that produces it
  const connected = nr.waitForStatus("out", (s) => s.text === "connected");
  const result = nr.waitForDebug((d) => d.id === "dbg1");
  await nr.inject("inj");
  const msg = (await result).msg;
  assert.equal(msg.payload, "hello"); // incoming properties preserved
  assert.equal(msg.topic, "greetings"); // msg.topic wins over config
  assert.equal(msg.acme.topic, "greetings");
  assert.equal(msg.acme.bytes, 5);
  await connected;

  // falsy payload is valid: 0 must be sent, not dropped
  await nr.deploy(flow().map((n) => (n.id === "inj" ? { ...n, payload: "0", payloadType: "num" } : n)));
  const zero = nr.waitForDebug((d) => d.id === "dbg1");
  await nr.inject("inj");
  assert.equal((await zero).msg.payload, 0);

  // missing topic -> done(err) -> Catch node receives a coded error
  await nr.deploy(
    flow().map((n) =>
      n.id === "inj"
        ? { ...n, props: [{ p: "payload" }], topic: "" }
        : n.id === "out"
          ? { ...n, topic: "", topicType: "str" }
          : n,
    ),
  );
  const caught = nr.waitForDebug((d) => d.id === "dbgerr1");
  await nr.inject("inj");
  const err = (await caught).msg;
  assert.match(err.message, /topic is required/);
  assert.equal(err.source.id, "out");
  assert.equal(err.code, "INVALID_MESSAGE");
  assert.equal(err.source.code, undefined);
});

test("acme-out: missing server shows a red status and logs once; redeploy closes cleanly", async (t) => {
  const nr = await startNodeRed({ packageDir });
  t.after(() => nr.stop());
  const missing = nr.waitForStatus("out", (s) => s.text === "missing server");
  await nr.deploy(flow({ server: "" }).filter((n) => n.id !== "srv"));
  await missing;
  const caught = nr.waitForDebug((d) => d.id === "dbgerr1");
  await nr.inject("inj");
  assert.equal((await caught).msg.code, "MISSING_SERVER");
  const stopped = nr.waitForLog(/Stopped flows/, { after: nr.lines.length });
  await nr.deploy([{ id: "f1", type: "tab", label: "empty" }]);
  await stopped;
});

test("message overrides reject invalid timeout/topic and preserve Buffer bytes", async (t) => {
  const nr = await startNodeRed({ packageDir });
  t.after(() => nr.stop());
  for (const override of [{ timeout: "bad" }, { timeout: -1 }, { timeout: Infinity }, { topic: 7 }]) {
    const nodes = flow().map((n) =>
      n.id === "inj"
        ? {
            ...n,
            props: [
              { p: "payload" },
              { p: "topic", v: String(override.topic ?? "x"), vt: override.topic ? "num" : "str" },
              ...(override.timeout !== undefined ? [{ p: "timeout", v: String(override.timeout), vt: "str" }] : []),
            ],
          }
        : n,
    );
    await nr.deploy(nodes);
    const caught = nr.waitForDebug((d) => d.id === "dbgerr1");
    await nr.inject("inj");
    assert.equal((await caught).msg.code, "INVALID_MESSAGE");
  }
  await nr.deploy(flow().map((n) => (n.id === "inj" ? { ...n, payload: "[0,255]", payloadType: "bin" } : n)));
  const bytes = nr.waitForDebug((d) => d.id === "dbg1");
  await nr.inject("inj");
  assert.equal((await bytes).msg.acme.bytes, 2);
});
