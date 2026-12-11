# UI and Toolkit

Read this file before you design a view, a dialog, or a toolkit upgrade. The goal for every toolkit: apply each update as one consistent change. Keep the identity of each row and control stable. The examples use GPUI and gpui-kit. Notes name hooks in other toolkits.

## Contents
- Toolkit choice
- Rendering without flicker
- Focus and keyboard
- Dialogs, sheets, and menus
- Panels and layout
- Themes and color
- Text, JSON, and large payloads
- Platform differences
- Toolkit upgrades

## Toolkit choice

- Choose by the hardest view of the app, not by the demo. For a large live list, check virtual lists, text shaping cost, and redraw control.
- Use the components of the kit. Do not use a webview for a native app.
- Do not invent APIs. Read the pinned source or the component docs of the pinned version.
- Pin the toolkit version. Read the release notes of every version that you skip.
- Use stable ids from domain data (for example a topic id) as element ids, not list indexes. Anchor scroll position and keyboard selection on these ids.

## Rendering without flicker

- Publish a consistent snapshot of the rows before each paint. Do not change visible rows between two frames, because that makes a partial frame. GPUI example: synchronize the rows in `render`.
- Wake the UI from a background thread with the update path of the toolkit. Check each hook against the version you pin:
  - GPUI (gpui-kit 0.13.0, as this project checked it): run the work on the background executor with owned data. A foreground task awaits the result. Then it updates the entity on the app context and calls `notify`. Keep, await, or detach each task. A dropped task handle cancels the task.
  - egui (version 0.38.0): call `Context::request_repaint`. The integration (for example `eframe`) supplies the wake callback.
  - Iced (version 0.14.0): return a `Task<Message>` from the update path. The task awaits the result and maps it to an update message. Use a subscription for a source that never ends.
  - Slint (version 1.19.1): call `slint::invoke_from_event_loop`.
- Show a color change as color only. Do not change the font weight or size, because the layout moves.
- When rows insert above the view, keep the top visible row in place (a scroll anchor). At the top of the list, show the new row at the top.
- Do not reorder rows in these cases:
  - The pointer button is down.
  - The user scrolls or types.
  - The last input was less than about 1 s ago.
  Apply the new order when the hold ends.
- Limit automatic reorders (for example live sort by recency) to about 4 steps each second. This limit does not apply to ordinary animation or input feedback.
- If a rebuild takes longer than one frame, keep the old rows on screen. Replace them when the new rows are complete. Do not show an empty tree while a filter runs.
- When the user pauses the app, freeze a copy of the visible state. Let the data continue in the store.
- If the toolkit has cached views (GPUI does), make a part with state a separate entity. Notify it only when its inputs change. This also cuts frame time.

## Focus and keyboard

- Write a focus contract for each surface:
  - Choose the initial focus by the purpose of the dialog. A form gets its first field. A confirmation gets its default action. A picker gets its list.
  - After close, return focus to the control that opened it, if that control is still alive.
  - If that control is gone, move focus to the open sheet, then to the window.
- When one dialog closes and another opens, cancel the focus fallback that waits for the first. The toolkit can restore focus after the second dialog took it.
- Test back-to-back dialogs and the Reduce Motion setting.
- Check a command again when it runs, not only when the palette or menu shows it. The state can change between the two.
- Make each control reachable with Tab. Show the focus ring for keyboard focus. Keep the full focus ring visible.
- Put each keyboard shortcut in one table. Test the shortcuts in one GUI test.

## Dialogs, sheets, and menus

- Wait until an animated sheet or dialog has stopped before a test clicks in it. A click during the slide-in can land outside the window.
- If an alert can open on top of a dialog, close each one by its id.
- Read slow values (renderer name, version) once at window open, not each time a menu opens. A menu that changes its size after it opens jumps.

## Panels and layout

- One app hid a fixed-size details pane at start, inside a resizable group, on gpui-kit 0.13.0. The kit never measured the pane and shrank it to its minimum. That app adds the pane to the layout only while it is visible. Check your own layout again on each newer version.
- Save panel widths after each drag. Save a width also when the user drags a divider while a side panel is closed. Restore them in the next session.
- Fit the panels to the window after a window resize and after a drag of the other panel.
- Count borders and padding in measured heights. Test each layout at 100 % and 150 % zoom, and in a small window.

## Themes and color

- Use only theme tokens. Derive a state color (for example "fresh" green) from the theme for each row state: normal, selected with focus, selected without focus.
- Check a contrast of at least 4.5:1 for text. Check that the state color differs from the normal text color.
- Check every new color in at least one dark and one light theme, with screenshots.

## Text, JSON, and large payloads

- Decode and format a large payload in the background. Show a "Formatting" state. A new selection cancels the old job. New data on the same selection does not (see [architecture.md](architecture.md)).
- Keep the user selection in a text view when the new content is the same.
- Apply the text and its language to the editor together. A frame with new text and an old language shows wrong colors.
- Limit the cost of syntax highlight. Use a measured size cap, and show plain text above it. Or use incremental work with a bounded cost per frame.
- Show only the start of a payload over the display limit. Tell the user about the cut.
- Use the words of the protocol specification in the UI.

## Platform differences

- **Windows:**
  - With a custom title bar, every title-bar control must stop the mouse press. If it does not, the OS starts its move loop and takes the release. The free area must still drag the window.
  - A console child process (for example an archive tool) needs `CREATE_NO_WINDOW`, or a console window flashes.
  - In a small window, a menu can move by some rows one frame after it opens. Test menus in a small window.
- **Linux:**
  - On Wayland, set the application id to the basename of the desktop entry. Set a resolvable `Icon` key in that entry. The icon name does not need to equal the application id.
  - Software rendering (Mesa lavapipe or llvmpipe) works for tests. It is much slower than a real GPU.
  - On some platforms, some toolkits redraw at each vsync even when idle. Measure idle wake-ups. Do not patch the toolkit to stop them.
- **macOS:**
  - Choose the deployment target from the OS requirements of the app and of its dependencies. To ship both architectures, build a universal binary (`lipo` is one way).

## Toolkit upgrades

1. Read the release notes for each version since the pinned one. List each breaking change and behavior change that affects your code. Examples: async window open, panel size, focus rings, font load, highlight engine.
2. Keep the upgrade separate from feature work when you can. Fix the compile errors first.
3. Run all GUI tests. Then check every panel, dialog, and menu in a real window in dark and light themes. Behavior changes often compile without an error.
4. Measure the startup time and the frame time before and after.
5. Record the follow-up fixes in the changelog.
6. gpui-kit note: call `gpui_kit::init` before you open a window. Keep the task of an async window open alive until it finishes.
