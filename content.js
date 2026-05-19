// Check if the adblocker is enabled before running
chrome.storage.local.get(["adBlockerEnabled"], (result) => {
  if (result.adBlockerEnabled === false) {
    return; // Do nothing if disabled
  }
  
  initializeAdSkipper();
});

function initializeAdSkipper() {
  // Use a high-frequency interval for video ads because YouTube
  // actively fights back against DOM changes during ads.
  setInterval(skipVideoAds, 50);
  
  // Use MutationObserver for static ads to catch them as soon as they render
  const observer = new MutationObserver(() => hideStaticAds());
  observer.observe(document.body, { childList: true, subtree: true });
}

function skipVideoAds() {
  const video = document.querySelector('video.html5-main-video');
  const adShowing = document.querySelector('.ad-showing');
  
  // YouTube uses the .ad-showing class on the player container to indicate an ad
  if (video && adShowing) {
    // 1. Instantly mute and accelerate
    video.muted = true;
    video.playbackRate = 16.0;
    
    // 2. Aggressively push currentTime to the end
    // YouTube sometimes intercepts this, so we do it repeatedly in the interval
    if (!isNaN(video.duration) && video.duration > 0) {
      if (video.currentTime < video.duration - 0.1) {
        video.currentTime = video.duration - 0.1;
      }
    }
    
    // 3. Click any skip button that appears
    const skipSelectors = [
      '.ytp-ad-skip-button',
      '.ytp-ad-skip-button-modern',
      '.ytp-skip-ad-button',
      '.ytp-ad-skip-button-slot',
      '[id^="skip-button:"]',
      '.videoAdUiSkipButton'
    ];
    
    const skipBtn = document.querySelector(skipSelectors.join(', '));
    if (skipBtn) {
      skipBtn.click();
    }
  }
}

function hideStaticAds() {
  // Sometimes CSS isn't enough if elements are dynamically injected or have inline styles
  const adSelectors = [
    'ytd-banner-promo-renderer',
    'ytd-video-masthead-ad-v3-renderer',
    'ytd-in-feed-ad-layout-renderer',
    'ytd-ad-slot-renderer',
    '#masthead-ad',
    '#player-ads'
  ];

  adSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    elements.forEach(el => {
      if (el.style.display !== 'none') {
        el.style.setProperty('display', 'none', 'important');
      }
    });
  });
}
