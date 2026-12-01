// Background service worker (Manifest V3).
// Turns the udm=14 redirect ruleset on only in "web" mode.
// Modes: "web" (redirect to Web results), "hide" (content script hides the
// AI Overview box), "off".

const RULESET_ID = "udm14";
const DEFAULT_MODE = "web";

async function syncRuleset(mode) {
  await chrome.declarativeNetRequest.updateEnabledRulesets(
    mode === "web"
      ? { enableRulesetIds: [RULESET_ID] }
      : { disableRulesetIds: [RULESET_ID] }
  );
}

// Ruleset state resets to the manifest default on install/update, so re-apply
// the saved mode. Also migrates the old on/off `enabled` setting.
chrome.runtime.onInstalled.addListener(async () => {
  const { mode, enabled } = await chrome.storage.sync.get(["mode", "enabled"]);
  const resolved = mode ?? (enabled === false ? "off" : DEFAULT_MODE);
  await chrome.storage.sync.set({ mode: resolved });
  await chrome.storage.sync.remove("enabled");
  await syncRuleset(resolved);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && "mode" in changes) {
    syncRuleset(changes.mode.newValue);
  }
});
