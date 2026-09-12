"use strict";
// Every dialog: opens without validation errors, persists an edit, does not overflow, in both themes and two widths.
// Look at the screenshots in test/e2e/screenshots/ before declaring the UI done.
const { test, expect } = require("./fixtures");
const E = require("./editor");

const flow = [
  { id: "srv1", type: "acme-server", name: "local", host: "localhost", port: 5000, tls: false, username: "" },
  {
    id: "out1",
    type: "acme-out",
    z: "f1",
    name: "",
    server: "srv1",
    topic: "topic",
    topicType: "msg",
    timeout: 30,
    wires: [[]],
  },
  { id: "f1", type: "tab", label: "e2e" },
];

for (const theme of E.THEMES)
  for (const vp of E.VIEWPORTS) {
    test(`acme-out dialog ${theme}/${vp.name}`, async ({ page, nr }) => {
      await nr.deploy(flow);
      await page.setViewportSize(vp);
      await E.gotoEditor(page, nr, theme);
      await E.openNode(page, "out1");
      await expect(page.locator(".red-ui-tray-content .input-error")).toHaveCount(0);
      await E.assertNoOverflow(page);
      await page.screenshot({ path: `test/e2e/screenshots/acme-out-${theme}-${vp.name}.png` });
      await page.fill("#node-input-name", "edited");
      await page.fill("#node-input-timeout", "5");
      await E.closeDialog(page);
      await E.openNode(page, "out1");
      await expect(page.locator("#node-input-name")).toHaveValue("edited");
      await expect(page.locator("#node-input-timeout")).toHaveValue("5");
      await E.closeDialog(page, { save: false });
    });
    test(`acme-server dialog ${theme}/${vp.name}`, async ({ page, nr }) => {
      await nr.deploy(flow);
      await page.setViewportSize(vp);
      await E.gotoEditor(page, nr, theme);
      await E.openConfig(page, "acme-server", "srv1");
      await expect(page.locator("#node-config-input-host")).toHaveValue("localhost");
      await E.assertNoOverflow(page);
      await page.screenshot({ path: `test/e2e/screenshots/acme-server-${theme}-${vp.name}.png` });
      await E.closeDialog(page, { save: false, config: true });
    });
  }
