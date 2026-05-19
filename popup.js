document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('power-toggle');
  const countDisplay = document.getElementById('blocked-count');
  const statusText = document.getElementById('status-text');
  const statusIndicator = document.querySelector('.status-indicator');

  // Fetch initial state from background script
  chrome.runtime.sendMessage({ action: "getStats" }, (response) => {
    if (response) {
      updateUI(response.adBlockerEnabled, response.blockedCount || 0);
    }
  });

  // Listen for real-time count updates
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "updateCount") {
      countDisplay.textContent = request.count;
    }
  });

  // Handle toggle change
  toggle.addEventListener('change', (e) => {
    const isEnabled = e.target.checked;
    
    // Optimistic UI update
    updateUI(isEnabled, parseInt(countDisplay.textContent) || 0);
    
    // Send to background to update rulesets and storage
    chrome.runtime.sendMessage({ action: "toggle", enabled: isEnabled });
  });

  function updateUI(isEnabled, count) {
    toggle.checked = isEnabled;
    countDisplay.textContent = count;
    
    if (isEnabled) {
      statusText.textContent = "Protection Active";
      statusIndicator.classList.remove("disabled");
    } else {
      statusText.textContent = "Protection Paused";
      statusIndicator.classList.add("disabled");
    }
  }
});
