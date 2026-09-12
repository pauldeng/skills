#!/usr/bin/env node
// Behavioral checks for the checkers: local metadata, inline/composite editor state, packed omissions.
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const scripts = dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "nr-checker-test-"));
const pkg = {
  name: "local-prefix",
  version: "0.0.0",
  private: true,
  keywords: ["node-red"],
  "node-red": { version: ">=5", nodes: { bundle: "nodes/prefix.js" } },
  files: ["nodes/"],
};
const savePackage = () => writeFileSync(join(dir, "package.json"), JSON.stringify(pkg));
const run = (name, args = []) => spawnSync(process.execPath, [join(scripts, name), dir, ...args], { encoding: "utf8" });
try {
  mkdirSync(join(dir, "nodes"));
  writeFileSync(
    join(dir, "nodes/prefix.js"),
    'module.exports = RED => { RED.nodes.registerType("local-prefix", function(config) { RED.nodes.createNode(this, config); this.prefix = config.prefix; }); };',
  );
  writeFileSync(
    join(dir, "nodes/prefix.html"),
    `<script type="text/javascript">RED.nodes.registerType("local-prefix", { defaults: { prefix: { value: "" }, parts: {value: []} }, oneditsave: function() { this.parts = []; } });</script>
<script type="text/html" data-template-name="local-prefix"><input id="node-input-prefix"></script>
<script type="text/markdown" data-help-name="local-prefix">Prefix a string.</script>`,
  );
  savePackage();
  let result = run("check-package.mjs");
  assert.equal(result.status, 0, result.stdout + result.stderr);
  result = run("check-editor-contract.mjs");
  assert.equal(result.status, 0, result.stdout + result.stderr);
  result = run("check-package.mjs", ["--release"]);
  assert.equal(result.status, 1, "a private package without publication metadata must fail release checks");
  pkg.files = ["examples/"];
  savePackage();
  result = run("check-package.mjs");
  assert.equal(result.status, 1, "excluding runtime entries from pack must fail");
  assert.match(result.stdout, /prefix.js.*not packed/);
  console.log("PASS: local metadata, inline/composite defaults, release boundary, required packed entries");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
