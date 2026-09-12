# Editor UI, Help, and Examples

Read when writing or changing a node `.html` file, edit dialog, defaults, validation, TypedInput, credentials UI, help text, icons, or example flows. Targets the Node-RED >= 5 editor (ships light and dark themes, jQuery 3.7, Font Awesome 4.7, Monaco).

## Contents
- Registration contract
- Edit dialog layout rules (what the maintainer rejected in screenshots)
- Dialog behaviour: prepare, save, cancel, resize
- Theme and icons
- Help text
- Examples
- Verifying the dialog

## Registration contract

- Same type string in `RED.nodes.registerType` (editor) and `RED.nodes.registerType` (runtime). Prefix every type with the package short name (`acme-server`, `acme-out`) so N01 uniqueness holds.
- Every editable control maps to a `defaults` entry and a `node-input-<prop>` id (`node-config-input-<prop>` in config nodes). Each field must have an intentional consumer: runtime behavior, editor labels/layout, or composite-widget serialization. Saved composite data and editor-only properties need not have a one-to-one input/runtime reader. The static checker is a heuristic; verify behavior in the editor and runtime.
- `defaults: { prop: { value, required, validate, type } }`. `validate(v, opt)` must work both with and without a dialog. During editing `this.<other>` can still hold the saved value: read the current sibling control when it exists, falling back to `this.<other>` on import/deploy. Use two declared parameters when returning error strings; a one-argument validator should return a boolean. Test saved state and changed-but-unsaved sibling values. Built-ins: `RED.validators.number()`, `RED.validators.regex(re)`, `RED.validators.typedInput("propType")`.
- A config-node reference (`type: "acme-server"`) is required by default; opt out with `required: false`. Do not add a second "required" check in the runtime; handle the missing node with a status and a coded error.
- Reserved property names: `id`, `type`, `wires`, `inputs`, `outputs` (unless the node has a configurable output count), single characters, and anything Node-RED writes on the editor node object: `status`, `z`, `x`, `y`, `changed`, `valid`, `dirty`, `info`, `g`. A `defaults.status` key was overwritten by the status badge on redeploy in a real bug.
- Secrets: `credentials: { password: { type: "password" }, token: { type: "password" } }` in both the editor definition and the runtime `registerType` third argument. Never a secret in `defaults`. Give password inputs `autocomplete="new-password"`.
- Optional object/JSON fields default to `""` (blank), not `{}`; the runtime omits the field when blank. Normalise a saved legacy `{}` to blank in `oneditprepare` or the placeholder never shows.

## Edit dialog layout rules (what the maintainer rejected in screenshots)

- Standard rows only: `<div class="form-row"><label for="node-input-x"><i class="fa fa-tag"></i> Label</label><input id="node-input-x" .../></div>`. Native Node-RED classes and widgets before custom markup.
- Numeric fields: `<input type="number" min="0" step="1" placeholder="30">` plus a `validate`. Placeholder is the default value only, never the unit.
- Units and ranges go after the input, in one consistent format across the package: `Timeout [ 30 ] seconds (1–300)`.
- Checkbox rows: checkbox, then its short label in one aligned flex row; the explanation is one line. Anything longer belongs in the help.
- `.form-tips` is capped at `max-width: 450px` by the host stylesheet. Scope any override to a per-node wrapper class (`.acme-dialog .form-tips { max-width: none }`) and verify at narrow width too; a wide fix overflowed a 800x600 tray in a real bug.
- Show only rows relevant to the selected mode/command/backend: initialise from the saved config in `oneditprepare`, bind one `change` handler, call it once immediately. Hidden rows must not invalidate the node; cross-field validators resolve the active mode from the open control or saved state as above.
- Never clobber what the user typed when switching modes: keep a per-mode buffer inside the dialog (swapping a default port 6379/5432 is fine only while the field still holds the default).
- Open-ended vocabularies (command names, event types) use `<input list="acme-commands">` + `<datalist>` so unknown or new values still work; closed `<select>` lists rot against the upstream catalogue.
- TypedInput for anything that can come from the message or context: persist both `prop` and `propType` (`defaults: { key: { value: "payload" }, keyType: { value: "msg" } }`), then `$("#node-input-key").typedInput({ default: "msg", typeField: "#node-input-keyType", types: ["msg", "flow", "global", "str", "num", "env", "jsonata"] })`. Evaluate at use time in the runtime (see runtime reference).
- Ids contain no dots (`#node-input-a.b` is parsed as id plus class) and are unique across the file; config-node and node templates in one file must not reuse ids.
- Use a node-body button only when its action belongs in the flow workspace. Dialog backend actions (Test connection) use a protected admin endpoint and show a redacted result with `RED.notify`.

## Dialog behaviour: prepare, save, cancel, resize

- `oneditprepare`: seed conditional rows, TypedInputs, editable lists, and `RED.editor.createEditor` (Monaco) instances from the saved values; clean legacy sentinels; nothing else.
- `oneditsave`: copy composite widget state into `this.<prop>` fields; strip whitespace; remove empty optional entries. Use defaults validators for persisted values and live widget validation for composites. Do not rely on returning false from oneditsave to veto saving.
- `oneditcancel` and `oneditsave` both call `.destroy()` on every Monaco editor/model; deleting the reference leaks one editor per dialog open.
- `oneditresize(size)`: size code editors and editable lists from the passed `size`, not from window measurements.
- Wrap `oneditprepare` work that can throw (parsing saved JSON, optional libraries) so one bad node never greys out the whole editor for every user; a thrown error in registered editor code disables the entire palette.
- Programmatic `.val()` changes do not fire `change`; re-run the dependent visibility function explicitly after setting values (library import `set` handlers included).
- Editor JavaScript follows the same async rule as the runtime: `try { const r = await $.getJSON(url) } catch (e) {...}` around admin calls, not `.done().fail().always()` chains.
- A plain `<select>` beats a TypedInput when the choice is binary and one branch carries no value (fixed status versus `msg.<field>`).

- Evolving saved shapes: when a property's meaning changes, add a `version` default seeded from a runtime-exported setting and an ordered migration list applied in `oneditprepare` (the Home Assistant package pattern); mark the flow dirty and tell the user. Avoid it entirely by getting the contract right in the design.
- Internationalisation is optional: `data-i18n` attributes plus `locales/<lang>/<file>.json` only when the audience needs it; the editor renders plain English labels fine.
- Scope every CSS rule under a per-node wrapper class; unscoped `.red-ui-*` overrides broke the Node-RED 5 header for another package.

## Theme and icons

- Colours in `.html` come only from `--red-ui-*` custom properties (`var(--red-ui-secondary-text-color)`, `var(--red-ui-text-color-error)`, `var(--red-ui-form-tips-background)`); the sole literal hex allowed is the palette `color:` in `registerType`. Hard-coded `#888` or white panels were unreadable in the dark theme in two real packages.
- Icons: Font Awesome 4.7 names only (`icon: "font-awesome/fa-database"`); FA 5+ names render blank. Custom SVG icons: white on transparent, 2:3 ratio, at least 40x60, in an `icons/` folder next to the `.js`, unique filenames per package.
- `paletteLabel` short, `label()` dynamic from config (never from credentials), `align: "right"` for end-of-flow nodes, muted palette colour close to the Node-RED defaults, one `category` per package, `inputLabels`/`outputLabels` for every port.
- The editor caches the `/nodes` bundle across refreshes and container restarts; verify UI changes after a hard reload (`Ctrl+Shift+R`) or in a fresh browser context, not after F5.

## Help text

```html
<script type="text/markdown" data-help-name="acme-out">
Sends `msg.payload` to an Acme queue.

### Inputs
: payload (string | Buffer | object) : Body to send. Objects are JSON-encoded.
: topic (string) : Overrides the configured queue name.

### Outputs
: payload (object) : Broker acknowledgement.

### Details
`msg.topic` takes precedence over the configured queue. A timeout of `0` waits forever.

> [!WARNING]
> Messages sent while disconnected fail with `NOT_CONNECTED`; they are not queued.

### References
- [Acme queue docs](https://example.invalid/docs) - options and limits
</script>
```

- `text/markdown` help is rendered natively; GitHub-style `[!NOTE] [!TIP] [!WARNING] [!IMPORTANT] [!CAUTION]` alerts are styled by the editor. Mermaid and other client-side renderers are not; use lists and tables.
- Order: one to three line intro (first paragraph becomes the palette tooltip), Inputs, Outputs, Details, References. Use `msg.` property definition lists; `code` for property names; no bold or italics in body text; write for a non-developer.
- Every claim in help maps to a passing test: defaults, overrides, meaningful zero, error codes, what survives redeploy. Link authoritative external references (vendor docs pinned to the version, IANA registries) instead of paraphrasing catalogues that go stale.
- Keep the one-line dialog hint and the help in sync; grep all user-facing labels across `README`, `docs/`, help, and examples when renaming.

## Examples

- `examples/NN-<what it shows>.json`, one flow per node or feature; the filename (without `.json`) is the import-menu label. Flow Library rule N02 checks that each node type appears in some example.
- Each example carries a `comment` node explaining prerequisites and expected output; no third-party nodes; no credentials or private endpoints; use explicit demonstration hosts where needed; relative resource paths that resolve inside the installed package.
- Round-trip every example in a test: parse, confirm only package and core node types, deploy in the runtime harness, and assert the inject payload produces the documented output.

## Verifying the dialog

- Optional static preflight: `scripts/check-editor-contract.mjs` flags likely missing controls/reads, duplicate ids, colors, and help. It is source-text lint, not proof: composite widgets, dynamic registrations, and editor-only properties require judgment and behavior tests.
- Playwright against a real editor after any `.html` change: open the dialog, set values, save, reopen, assert persistence; run at standard, enlarged (drag the tray wider), and narrow (800x600) sizes in light and dark themes; assert `scrollWidth <= clientWidth` on the dialog form; look at the screenshots. Config-node dialogs render in a different container than `#dialog-form`: scope locators to `label[for="node-config-input-x"]` or ids, never bare `text=`.
- Load a flow JSON with new properties absent and reopen the dialog: `defaults` initialise new nodes only; saved flows keep old shapes.

Validator contract: [official Node-RED property validation](https://nodered.org/docs/creating-nodes/properties). Check the installed editor for version-specific behavior.
