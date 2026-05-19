// Initialize storage and ruleset state
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["adBlockerEnabled", "blockedCount"], (result) => {
    let enabled = result.adBlockerEnabled !== false; // Default to true
    let count = result.blockedCount || 0;

    chrome.storage.local.set({ adBlockerEnabled: enabled, blockedCount: count });
    updateRulesetState(enabled);
  });
});

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "toggle") {
    const newState = request.enabled;
    chrome.storage.local.set({ adBlockerEnabled: newState });
    updateRulesetState(newState);
    sendResponse({ success: true });
  } else if (request.action === "getStats") {
    chrome.storage.local.get(["adBlockerEnabled", "blockedCount"], (result) => {
      sendResponse(result);
    });
    return true; // Indicates asynchronous response
  }
});

// Update the declarativeNetRequest ruleset state
async function updateRulesetState(enabled) {
  const rulesetId = "ruleset_1";
  
  if (enabled) {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      enableRulesetIds: [rulesetId],
      disableRulesetIds: []
    });
    // Set icon to active
    chrome.action.setBadgeText({ text: "ON" });
    chrome.action.setBadgeBackgroundColor({ color: "#4caf50" });
  } else {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      enableRulesetIds: [],
      disableRulesetIds: [rulesetId]
    });
    // Set icon to inactive
    chrome.action.setBadgeText({ text: "OFF" });
    chrome.action.setBadgeBackgroundColor({ color: "#f44336" });
  }
}

// Track blocked requests (Requires declarativeNetRequestFeedback permission)
// Note: This works best in unpacked extensions.
if (chrome.declarativeNetRequest.onRuleMatchedDebug) {
  chrome.declarativeNetRequest.onRuleMatchedDebug.addListener((info) => {
    chrome.storage.local.get(["blockedCount"], (result) => {
      const newCount = (result.blockedCount || 0) + 1;
      chrome.storage.local.set({ blockedCount: newCount });
      
      // Optionally notify the popup if it's open
      chrome.runtime.sendMessage({ action: "updateCount", count: newCount }).catch(() => {
        // Ignore error if popup is closed
      });
    });
  });
}
