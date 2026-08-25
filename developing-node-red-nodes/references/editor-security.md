# Editor UI and Security

Read this file when changing the node `.html`, edit dialog, defaults, validation, credentials, help, browser tests, or admin endpoints.

## Editor Contract

- Register the same node type in runtime and editor files.
- Define each editable property in `defaults` and provide the matching `node-input-<property>` control; configuration nodes use `node-config-input-<property>`.
- Treat property names, element ids, and TypedInput hidden-type fields as persisted/public integration contracts. Change them deliberately.
- Read `defaults`, `required`, `validate`, and credentials definitions before reasoning about valid runtime inputs.
- Keep runtime and editor validation aligned. Prefer one shared case table in tests that executes both implementations when code cannot be shared directly.
- Do not infer editor behavior from source text; parse/execute embedded `text/javascript` and `text/html` blocks where practical.
- Preserve each mode's value when one control switches between input modes.
- Persist both value and type for TypedInput controls and evaluate stored values with Node-RED utilities where appropriate.
- Programmatic value changes may not emit UI events; explicitly refresh dependent rows/state.
- Initialize conditional UI from stored configuration in `oneditprepare` and keep it synchronized through control events.
- Dispose editor components/models in both save and cancel paths when the component allocates resources.

## Compatibility and Saved Flows

- Follow the task/repository compatibility policy. If old flows must remain supported, test the property-absent case because editor defaults initialize new nodes but do not rewrite existing flow JSON.
- Normalize only known legacy sentinel values; never erase unknown non-empty saved values merely because they are unusual.
- When compatibility is intentionally removed, delete obsolete branches and update tests/help/examples instead of adding new fallback layers.

## UX, Help, and Accessibility

- Use native Node-RED controls, classes, labels, and CSS variables before custom UI.
- Keep labels meaningful, preserve keyboard/focus behavior, and use numeric `min`/`max`/`step` where the value has numeric bounds.
- Put units outside numeric fields unless the platform control expects otherwise.
- Give password inputs an explicit suitable `autocomplete` token; do not assume `autocomplete="off"` prevents password manager behavior.
- Scope CSS overrides to the dialog and inspect computed styles before using `!important`.
- Check narrow, normal, enlarged, and nested dialogs when layout can overflow.
- Keep help synchronized with real inputs, outputs, properties, defaults, errors, and examples. Use markup supported by the declared Node-RED range.
- Use editable inputs plus suggestions for open-ended upstream vocabularies rather than closed selects that will become stale.

## Credentials and Admin Endpoints

- Store secrets in Node-RED credentials rather than exported properties.
- Verify exported flows/admin responses do not expose credentials, tokens, certificates, authorization headers, or raw connection options.
- Route editor actions that need backend work through an admin endpoint rather than direct editor access to runtime state.
- Guard each admin endpoint with the narrow required `RED.auth.needsPermission(...)` permission.
- Validate and normalize request input at the boundary. Bound collections and error strings returned to the editor.
- Treat request disconnect/abort as a lifecycle event and release request-owned resources promptly.

## Browser Verification

- Exercise meaningful edit-dialog behavior in a real Node-RED editor when UI persistence or interaction changes.
- Wait for actual loader/readiness state and observable UI transitions rather than fixed delays.
- Scope browser assertions to stable semantic elements in the relevant row/dialog.
- Reproduce suite-only failures in the full suite before labelling them flaky.
- Inspect screenshots when visual quality matters; DOM assertions cannot prove spacing, clipping, theme compatibility, or visual polish.
