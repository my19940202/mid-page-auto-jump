document.addEventListener("DOMContentLoaded", function () {
  const countEl = document.getElementById("count");
  chrome.storage.local.get({ autoJumpCount: 0 }, function (data) {
    countEl.textContent = data.autoJumpCount || 0;
  });
});
