// runs in context of page

const HIDDEN_CLASS = "ai-hide--hidden";

// specific CSS selectors to hide; starts with just ai overviews but can be extended if desired
const SELECTORS = [".h7Tj7e.qIZtWc"];

let enabled = true;

function applyHiding() {
  if (SELECTORS.length === 0) return;
  for (const el of document.querySelectorAll(SELECTORS.join(","))) {
    el.classList.toggle(HIDDEN_CLASS, enabled);
  }
}

async function init() {
  ({ enabled } = await chrome.storage.sync.get({ enabled: true }));
  applyHiding();

  // dynamically reapply
  new MutationObserver(applyHiding).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  // react to popups
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && "enabled" in changes) {
      enabled = changes.enabled.newValue;
      applyHiding();
    }
  });
}

init();
