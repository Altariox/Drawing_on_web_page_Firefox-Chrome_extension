# Web Drawing Toolkit (Firefox)

A Firefox WebExtension that adds a sketch panel on the right side and lets you draw over the full page on any website.

## Features

- Floating `✏️ Brouillon` button.
- Right-side panel with drawing controls.
- On/Off switch to return to normal mouse mode.
- Brush color and size controls.
- Eraser mode and clear canvas action.
- Works as an overlay over the full document.

## Run in Firefox (developer mode)

1. Open `about:debugging`.
2. Click **This Firefox**.
3. Click **Load Temporary Add-on...**.
4. Select `manifest.json` in this project.
5. Open any `http` or `https` website and click `✏️ Brouillon`.

## Notes

- The extension does not run on restricted pages such as `about:*` and Firefox internal pages.
- If you update files, reload the extension from `about:debugging`.