"use strict";
// One status vocabulary for the whole package. Config node computes it; consumers only render it.
const STATUS = Object.freeze({
  connecting: { fill: "yellow", shape: "ring", text: "connecting" },
  connected: { fill: "green", shape: "dot", text: "connected" },
  disconnected: { fill: "red", shape: "ring", text: "disconnected" },
  missingServer: { fill: "red", shape: "ring", text: "missing server" },
});

// Render only on change: identical consecutive statuses are dropped so hot paths never flood the editor.
function statusRenderer(node) {
  let last = "";
  return (status) => {
    const key = `${status.fill}|${status.shape}|${status.text}`;
    if (key === last) return;
    last = key;
    node.status(status);
  };
}

module.exports = { STATUS, statusRenderer };
