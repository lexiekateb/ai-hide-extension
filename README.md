# AI Hide

A Chrome extension that hides AI Overviews on Google Search.

## Modes

Pick one in the toolbar popup:

- **Web results only** (default): every Google search is redirected to the same
  search with `udm=14` added, which opens Google's **Web** tab. That view never
  shows an AI Overview. It's the most reliable mode, but it also drops the other
  "All" tab panels (knowledge panels, image and video carousels, maps).
- **Hide the AI Overview box**: keeps the normal results page. A content script
  finds the "AI Overview" heading by its text and hides the box around it. It
  only recognizes English headings (add more to `HEADING_TEXTS` in
  `src/content/content.js`).
- **Off**: Google as normal.

## Load it in Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick this folder.
4. After editing files, click the reload icon on the extension's card.