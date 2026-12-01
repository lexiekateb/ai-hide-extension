# AI Hide

A Chrome extension (Manifest V3) for hiding AI-generated content on web pages.

## Structure

```
manifest.json                    Extension manifest
src/background/service-worker.js Background service worker
src/content/content.js           Content script injected into pages
src/content/content.css          Styles injected into pages
src/popup/                       Toolbar popup (HTML/CSS/JS)
```

## Load it in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick this folder.
4. After editing files, click the reload icon on the extension's card.

## Next steps

- Add CSS selectors for the content to hide to `SELECTORS` in `src/content/content.js`.
- Narrow `content_scripts.matches` in `manifest.json` to the sites you target.
- Add icons (16/48/128 px PNGs) under `icons/` and reference them in `manifest.json`.
