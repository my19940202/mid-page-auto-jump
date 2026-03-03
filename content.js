(function () {
  "use strict";

  const URL_REGEX = /https?:\/\/[^\s<>"')\]]+/g;

  function findFirstExternalUrl() {
    const anchors = document.body.querySelectorAll('a[href]');
    for (const a of anchors) {
      const href = a.href;
      if (/^https?:\/\//.test(href) && !isSameHost(href)) {
        return href;
      }
    }

    const text = document.body.innerText;
    const matches = text.match(URL_REGEX);
    if (matches) {
      for (const m of matches) {
        if (!isSameHost(m)) {
          try {
            new URL(m);
            return m;
          } catch (_) {}
        }
      }
    }

    return null;
  }

  function isSameHost(url) {
    try {
      return new URL(url).hostname === location.hostname;
    } catch (_) {
      return false;
    }
  }

  function performJump(targetUrl) {
    chrome.storage.local.get({ autoJumpCount: 0 }, function (data) {
      const newCount = (data.autoJumpCount || 0) + 1;
      chrome.storage.local.set({ autoJumpCount: newCount }, function () {
        console.log(
          "[Mid Page Auto Jump] #" + newCount + " -> " + targetUrl
        );
        window.location.href = targetUrl;
      });
    });
  }

  const targetUrl = findFirstExternalUrl();
  if (targetUrl) {
    console.log("[Mid Page Auto Jump] detected target:", targetUrl);
    performJump(targetUrl);
  } else {
    console.log("[Mid Page Auto Jump] no external URL found on this page");
  }
})();
