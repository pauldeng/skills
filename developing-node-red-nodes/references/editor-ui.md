# Editor UI, Help, and Examples

If you do one of these actions, read this file:

- Write or change a node `.html` file.
- Write or change an edit dialog, defaults, validation, TypedInput, or credentials UI.
- Write or change help text, icons, or example flows.

 This file targets the Node-RED >= 5 editor. That editor ships light and dark themes, jQuery 3.7, Font Awesome 4.7, and Monaco.

## Contents
- Registration contract
- Edit dialog layout rules (what the maintainer rejected in screenshots)
- Dialog behavior: prepare, save, cancel, resize
- Theme and icons
- Help text
- Examples
- Verifying the dialog

## Registration contract

- Use the same type string in `RED.nodes.registerType` (editor) and `RED.nodes.registerType` (runtime). Prefix every type with the package short name (`acme-server`, `acme-out`), so N01 uniqueness holds.
- Every editable control maps to a `defaults` entry and a `node-input-<prop>` id (`node-config-input-<prop>` in config nodes). Each field must have an intentional consumer: runtime behavior, editor labels/layout, or composite-widget serialization. Saved composite data and editor-only properties do not need a one-to-one input/runtime reader. The static checker is a heuristic. Examine the behavior in the editor and runtime.
- `defaults: { prop: { value, required, validate, type } }`. `validate(v, opt)` must work both with and without a dialog.
  - When you edit a node, `this.<other>` can still hold the saved value.
  - If the current sibling control exists, read it. If no current control exists on import/deploy, use the saved value `this.<other>`.
  - When the validator returns error strings, use two declared parameters. For a one-argument validator, a Boolean return value is recommended.
  - Test saved state and changed-but-unsaved sibling values.
  - Built-ins: `RED.validators.number()`, `RED.validators.regex(re)`, `RED.validators.typedInput("propType")`.
- A config-node reference (`type: "acme-server"`) is required by default. To make the reference optional, use `required: false`. Do not add a second "required" check in the runtime. Handle a node that is not present with a status and a coded error.
- Reserved property names are:
  - `id`, `type`, `wires`, and `inputs`.
  - `outputs`, unless the node has a configurable output count.
  - Single characters.
  - Anything Node-RED writes on the editor node object: `status`, `z`, `x`, `y`, `changed`, `valid`, `dirty`, `info`, `g`.

  In a real bug, the status badge overwrote a `defaults.status` key on redeploy.
- Secrets use `credentials: { password: { type: "password" }, token: { type: "password" } }` in both the editor definition and the runtime `registerType` third argument. Never put a secret in `defaults`. Give password inputs `autocomplete="new-password"`.
- The dialog must show each saved value as the runtime reads it. Apply the runtime rule of each property in the dialog, including the absent value, `null`, `""`, and `false`. In one package, the runtime verified TLS when the property was absent, but the dialog showed the check box clear. A rename and a deploy then turned verification off. Test a flow without the property and a flow with explicit `false`. Save and deploy without an edit to that field.
- Optional object/JSON fields default to `""` (blank), not `{}`. The runtime omits the field when it is blank. Normalize a saved legacy `{}` to blank in `oneditprepare`, or the placeholder never shows.

## Edit dialog layout rules (what the maintainer rejected in screenshots)

- Use standard rows only: `<div class="form-row"><label for="node-input-x"><i class="fa fa-tag"></i> Label</label><input id="node-input-x" .../></div>`. Use native Node-RED classes and widgets before custom markup.
- For numeric fields, use `<input type="number" min="0" step="1" placeholder="30">` plus a `validate`. The placeholder is the default value only, never the unit. Use a number input only if the field accepts only literal numbers. If the field also accepts a `${ENV}` reference, use a text input or a compatible TypedInput. When the dialog saves, keep the reference text. Validate the resolved value against the numeric contract. The browser clears text from a number input, and the save then stores an empty value. Add a browser test with these steps:
  1. Open the edit dialog of a saved node that has a reference in the field.
  2. Save the dialog.
  3. Make sure that the saved node has the reference.
- Put units and ranges after the input, in one consistent format across the package: `Timeout [ 30 ] seconds (1–300)`.
- In checkbox rows, put the checkbox, then its short label, in one aligned flex row. The explanation is one line. Put anything longer in the help.
- The host stylesheet caps `.form-tips` at `max-width: 450px`. Scope any override to a per-node wrapper class (`.acme-dialog .form-tips { max-width: none }`). Test at narrow width too. In a real bug, a wide fix overflowed an 800x600 tray.
- If a dialog has many fields, divide it into tabs. Put the necessary fields on the first tab and the advanced fields on a later tab. Always open the first tab.
  - `RED.tabs.create` and the `.input-error` class are not in the documented editor API. The core MQTT broker node calls `RED.tabs.create`. The editor sets `.input-error` on invalid fields. If you use them, record the exception. Test it against the installed Node-RED version.
  - A field on an inactive tab still validates. Only a row that does not apply to the selected mode must not invalidate the node.
  - To show an invalid field on a hidden tab, read the `.input-error` marks after Node-RED validates the dialog. Mark the tab label. Make sure that the mark appears and clears.
  - Do not copy the Node-RED validators to select a tab. The copy does not stay equal to Node-RED.
- Show only the rows that are relevant to the selected mode/command/backend. In `oneditprepare`, initialize from the saved config. Bind one `change` handler. Call it once immediately. Rows that do not apply to the selected mode must not invalidate the node. Cross-field validators resolve the active mode from the open control or saved state, as above.
- When the user switches modes, never overwrite what the user typed. Keep a per-mode buffer inside the dialog. If the field still holds the default, you can swap a default port 6379/5432. Otherwise, do not swap it.
- For open-ended vocabularies (command names, event types), use `<input list="acme-commands">` + `<datalist>`, so unknown or new values still work. Closed `<select>` lists can become out of date against the upstream catalog.
- Use TypedInput for anything that can come from the message or context. Persist both `prop` and `propType` (`defaults: { key: { value: "payload" }, keyType: { value: "msg" } }`). Then use `$("#node-input-key").typedInput({ default: "msg", typeField: "#node-input-keyType", types: ["msg", "flow", "global", "str", "num", "env", "jsonata"] })`. Evaluate at use time in the runtime (see runtime reference).
- Do not put dots in ids. The parser reads `#node-input-a.b` as id plus class. Ids are unique across the file. Config-node and node templates in one file must not reuse ids.
- Only when an action belongs in the flow workspace, use a node-body button.
- For a dialog backend action, such as Test connection, use a protected admin endpoint. Show a redacted result with `RED.notify`.

## Dialog behavior: prepare, save, cancel, resize

- `oneditprepare`: seed conditional rows, TypedInputs, editable lists, and `RED.editor.createEditor` (Monaco) instances from the saved values. Clean legacy sentinels. Do nothing else.
- `oneditsave`: copy composite widget state into `this.<prop>` fields. Strip whitespace. Remove empty optional entries. Use defaults validators for persisted values and live widget validation for composites. Do not rely on a false return from oneditsave to veto a save.
- `oneditcancel` and `oneditsave` both call `.destroy()` on every Monaco editor/model. If you delete the reference without a `.destroy()` call, one editor leaks per dialog open.
- `oneditresize(size)`: size code editors and editable lists from the passed `size`, not from window measurements.
- Wrap `oneditprepare` work that can throw, such as a parse of saved JSON or a load of optional libraries. Then one bad node cannot disable the whole editor for every user. A thrown error in registered editor code disables the entire palette.
- Changes that code makes with `.val()` do not fire `change`. After you set values, re-run the dependent visibility function explicitly. This includes `set` handlers for library imports.
- Editor JavaScript follows the same async rule as the runtime. Around admin calls, use `try { const r = await $.getJSON(url) } catch (e) {...}`, not `.done().fail().always()` chains.
- A plain `<select>` is better than a TypedInput when the choice is binary and one branch carries no value (fixed status versus `msg.<field>`).

- When a property's meaning changes, evolve the saved shape:
  - Add a `version` default seeded from a runtime-exported setting.
  - Add an ordered migration list that `oneditprepare` applies (the Home Assistant package pattern).
  - Mark the flow dirty.
  - Tell the user about the change.

  To prevent this, get the contract correct in the design.
- Internationalization is optional. If the audience needs it, you can use `data-i18n` attributes plus `locales/<lang>/<file>.json`. Otherwise, omit them. The editor renders plain English labels fine.
- Scope every CSS rule under a per-node wrapper class. Unscoped `.red-ui-*` overrides broke the Node-RED 5 header for another package.

## Theme and icons

- In `.html`, take colors only from `--red-ui-*` custom properties (`var(--red-ui-secondary-text-color)`, `var(--red-ui-text-color-error)`, `var(--red-ui-form-tips-background)`). The only literal hex allowed is the palette `color:` in `registerType`. In two real packages, hard-coded `#888` or white panels were unreadable in the dark theme.
- Icons: use Font Awesome 4.7 names only (`icon: "font-awesome/fa-database"`). FA 5+ names render blank. For custom SVG icons, use white on transparent, a 2:3 ratio, and at least 40x60. Put them in an `icons/` folder next to the `.js`. Use unique filenames per package.
- Use a short `paletteLabel`. Make `label()` dynamic from config (never from credentials). Use `align: "right"` for end-of-flow nodes. Use a muted palette color close to the Node-RED defaults. Use one `category` per package. Use `inputLabels`/`outputLabels` for every port.
- The editor caches the `/nodes` bundle across refreshes and container restarts. Test UI changes after a hard reload (`Ctrl+Shift+R`) or in a fresh browser context, not after F5.

## Help text

```html
<script type="text/markdown" data-help-name="acme-out">
Sends `msg.payload` to an Acme queue.

### Inputs
: payload (string | Buffer | object) : Body to send. The node encodes objects as JSON.
: topic (string) : Overrides the configured queue name.

### Outputs
: payload (object) : Broker acknowledgement.

### Details
`msg.topic` takes precedence over the configured queue. A timeout of `0` waits forever.

> [!WARNING]
> If the node is disconnected, messages fail with `NOT_CONNECTED`. The node does not queue them.

### References
- [Acme queue docs](https://example.invalid/docs) - options and limits
</script>
```

- `text/markdown` help renders natively in the editor. The editor styles GitHub-style `[!NOTE] [!TIP] [!WARNING] [!IMPORTANT] [!CAUTION]` alerts. The editor does not render Mermaid and other client-side renderers. Use lists and tables.
- Write the top-level property lines of Markdown help with no indent. Start each line with a colon at column 0: `: name (type) : text`. Put an empty line between the list and a paragraph before it. Node-RED shows an indented top-level line as a paragraph or as code. Prettier can indent the block. If the project uses Prettier, put `<!-- prettier-ignore -->` on the line before the script tag. In the editor, make sure that the help shows a property list.
- Use this order: an intro of one to three lines, Inputs, Outputs, Details, References. The first intro paragraph becomes the palette tooltip. Use `msg.` property definition lists. Use `code` for property names. Do not use bold or italics in body text. Write for a non-developer.
- Every claim in help maps to a test that passes: defaults, overrides, meaningful zero, error codes, what survives redeploy. Link authoritative external references (vendor docs pinned to the version, IANA registries). Do not paraphrase catalogs that become out of date.
- Explain each option that is difficult to understand. Examples are a cron pattern, retries and backoff, concurrency limits, and a migration.
  - Give one short explanation.
  - Give one `msg` example. If the option has no `msg` input, give a configuration example.
  - Link to the official guide of the library. A link to an API reference only does not explain the option.
- Keep the one-line dialog hint and the help in sync. When you rename, grep all user-facing labels across `README`, `docs/`, help, and examples.

## Examples

- Name examples `examples/NN-<what it shows>.json`, one flow per node or feature. The filename without `.json` is the import-menu label. Flow Library rule N02 checks that each node type appears in some example.
- Each example carries a `comment` node that explains prerequisites and expected output. Do not use third-party nodes. Do not use credentials or private endpoints. Where needed, use explicit demonstration hosts. Use relative resource paths that resolve inside the installed package.
- Lay out each example on the 20 px grid, from left to right, with one path on each row. Put the Catch and Status paths below. Do not let nodes touch or wires cross. Refer to [Flow structure](https://nodered.org/docs/developing-flows/flow-structure).
- Round-trip every example in a test. Parse it. Confirm that it has only package and core node types. Deploy it in the runtime harness. Assert that the inject payload produces the documented output.

## Verifying the dialog

- Optional static preflight: `scripts/check-editor-contract.mjs` flags controls or reads that are likely not present, duplicate ids, colors, and help. It is source-text lint, not proof. Composite widgets, dynamic registrations, and editor-only properties need judgment and behavior tests.
- After any `.html` change, run Playwright against a real editor:
  - Open the dialog. Set the values. Save. Reopen the dialog. Assert that the saved values persist.
  - Run with browser viewports of 1440x900 and 800x600 in light and dark themes. Also drag the tray wider. This list is the canonical size list for dialog tests.
  - Assert `scrollWidth <= clientWidth` on the dialog form. At the narrow size, also look for clipped hints and placeholders.
  - Look at the screenshots. Also take a screenshot of each dialog and its help with a browser viewport of 1920x1080 and of 2560x1440. At these sizes, examine the label alignment, the inputs that grow, clipped text, and long code lines in the help.
  - Use synthetic values in credential fields. Mask password inputs. Before you attach a screenshot to a reviewer, make sure that it shows no secret, token, or connection URL.
  - Do these screenshot steps if the diff against the base branch changes one of these items:
    - The editor HTML, the Playwright specs, or the icons.
    - The `node-red` or Playwright version.
  - Config-node dialogs render in a different container than `#dialog-form`. Scope locators to `label[for="node-config-input-x"]` or ids, never bare `text=`.
- Load a flow JSON with new properties absent. Then reopen the dialog. `defaults` initialize new nodes only. Saved flows keep old shapes.

Validator contract: [official Node-RED property validation](https://nodered.org/docs/creating-nodes/properties). Examine the installed editor for version-specific behavior.
