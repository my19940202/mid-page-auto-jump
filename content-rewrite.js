(function () {
  "use strict";

  const REDIRECT_MAP = {
    "link.juejin.cn": "target",
    "link.csdn.net": "target",
    "l.facebook.com": "u",
    "l.threads.com": "u",
  };

  const MARKER = "data-mpaj-rewritten";

  function extractRealUrl(href) {
    let parsed;
    try {
      parsed = new URL(href);
    } catch (_) {
      return null;
    }

    const param = REDIRECT_MAP[parsed.hostname];
    if (param) {
      const real = parsed.searchParams.get(param);
      if (real) {
        try {
          new URL(real);
          return real;
        } catch (_) {}
      }
    }

    if (parsed.hostname === "t.co") {
      return null;
    }

    return null;
  }

  function tryExtractUrlFromText(text) {
    if (!text) return null;
    const trimmed = text.trim();
    if (/^https?:\/\//.test(trimmed)) {
      try {
        new URL(trimmed);
        return trimmed;
      } catch (_) {}
    }
    const withProto = "https://" + trimmed;
    if (/^[a-zA-Z0-9][-a-zA-Z0-9.]*\.[a-zA-Z]{2,}(\/\S*)?$/.test(trimmed)) {
      try {
        new URL(withProto);
        return withProto;
      } catch (_) {}
    }
    return null;
  }

  function hasTruncatedUrlText(text) {
    return typeof text === "string" && (text.includes("...") || text.includes("…"));
  }

  function isRedirectHost(hostname) {
    return hostname in REDIRECT_MAP || hostname === "t.co";
  }

  function isSameBaseDomain(hostname) {
    const current = location.hostname;
    if (hostname === current) return true;
    const curParts = current.split(".");
    const tgtParts = hostname.split(".");
    const curBase = curParts.slice(-2).join(".");
    const tgtBase = tgtParts.slice(-2).join(".");
    return curBase === tgtBase;
  }

  function incrementCount() {
    chrome.storage.local.get({ autoJumpCount: 0 }, function (data) {
      chrome.storage.local.set({ autoJumpCount: (data.autoJumpCount || 0) + 1 });
    });
  }

  function rewriteLink(anchor) {
    if (anchor.hasAttribute(MARKER)) return;

    const href = anchor.href;
    if (!href || !/^https?:\/\//.test(href)) return;

    let targetHostname;
    try {
      targetHostname = new URL(href).hostname;
    } catch (_) {
      return;
    }

    if (isSameBaseDomain(targetHostname) && !isRedirectHost(targetHostname)) return;

    // X/Twitter may shorten the visible destination text. Do not rewrite or
    // intercept these links because the displayed URL is incomplete.
    if (targetHostname === "t.co" && hasTruncatedUrlText(anchor.textContent)) {
      return;
    }

    let realUrl = extractRealUrl(href);

    if (!realUrl && targetHostname === "t.co") {
      realUrl = tryExtractUrlFromText(anchor.textContent);
    }

    if (realUrl) {
      anchor.href = realUrl;
      console.log("[免跳直达] rewrite:", href, "->", realUrl);
    }

    anchor.setAttribute(MARKER, "1");

    anchor.addEventListener(
      "click",
      function (e) {
        e.stopImmediatePropagation();
        incrementCount();
        const finalUrl = anchor.href;
        console.log("[免跳直达] direct jump ->", finalUrl);
      },
      true
    );
  }

  function scanAll() {
    const anchors = document.querySelectorAll("a[href]");
    anchors.forEach(rewriteLink);
  }

  scanAll();

  const observer = new MutationObserver(function (mutations) {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.tagName === "A" && node.href) {
          rewriteLink(node);
        }
        const nested = node.querySelectorAll
          ? node.querySelectorAll("a[href]")
          : [];
        nested.forEach(rewriteLink);
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  console.log("[免跳直达] content-rewrite active on", location.hostname);
})();
