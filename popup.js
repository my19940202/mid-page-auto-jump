(function () {
  /** 与 manifest.json host_permissions 中的域名模式保持一致 */
  var SUPPORTED_HOST_PATTERNS = [
    "weixin110.qq.com",
    "link.csdn.net",
    "link.juejin.cn",
    "*.csdn.net",
    "*.juejin.cn",
    "x.com",
    "*.facebook.com",
    "*.threads.net",
    "*.threads.com",
  ];

  var MESSAGES = {
    zh: {
      labelStat: "累计自动跳转",
      unit: "次",
      footer: "省去手动点击，直达目标页面",
      expandShow: "展开支持的站点",
      expandHide: "收起",
      htmlLang: "zh-CN",
    },
    en: {
      labelStat: "Total auto-jumps",
      unit: "times",
      footer: "Skip middle pages; open the target URL directly",
      expandShow: "Show supported domains",
      expandHide: "Hide",
      htmlLang: "en",
    },
  };

  function pickLang() {
    var lang = (navigator.language || "en").toLowerCase();
    return lang.indexOf("zh") === 0 ? "zh" : "en";
  }

  function applyI18n() {
    var key = pickLang();
    var t = MESSAGES[key];
    document.documentElement.lang = t.htmlLang;
    document.getElementById("label-stat").textContent = t.labelStat;
    document.getElementById("unit-text").textContent = t.unit;
    document.getElementById("footer-text").textContent = t.footer;
    return t;
  }

  function setExpandButtonLabel(expanded) {
    var t = MESSAGES[pickLang()];
    var el = document.getElementById("expand-btn-text");
    if (el) el.textContent = expanded ? t.expandHide : t.expandShow;
  }

  function renderDomainList() {
    var ul = document.getElementById("domain-list");
    if (!ul) return;
    ul.textContent = "";
    SUPPORTED_HOST_PATTERNS.forEach(function (host) {
      var li = document.createElement("li");
      li.textContent = host;
      ul.appendChild(li);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyI18n();
    setExpandButtonLabel(false);

    var countEl = document.getElementById("count");
    chrome.storage.local.get({ autoJumpCount: 0 }, function (data) {
      countEl.textContent = data.autoJumpCount || 0;
    });

    renderDomainList();

    var toggleBtn = document.getElementById("toggle-domains");
    var panel = document.getElementById("domain-panel");
    if (toggleBtn && panel) {
      toggleBtn.addEventListener("click", function () {
        var open = panel.hasAttribute("hidden");
        if (open) {
          panel.removeAttribute("hidden");
          toggleBtn.setAttribute("aria-expanded", "true");
        } else {
          panel.setAttribute("hidden", "");
          toggleBtn.setAttribute("aria-expanded", "false");
        }
        setExpandButtonLabel(open);
      });
    }
  });
})();
