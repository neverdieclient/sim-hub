// static (GitHub Pages) build for the X clone: loaded before app-static.js.
// No dependency on inline window.__XC_* flags: the page mode is derived from the file name
// (x-live.html -> following, explore.html -> top, everything else -> foryou).
(function () {
  var P = (window.__XC_PAGE || (location.pathname.split("/").pop() || "index.html")).split("?")[0] || "index.html";
  var PAGE_MODE = P === "x-live.html" ? "following" : (P === "explore.html" ? "top" : "foryou");
  window.__XC_PAGE = P;
  window.__XC_TAB_MODE = PAGE_MODE;
  if (!window.__xcTabMode) window.__xcTabMode = PAGE_MODE;
  window.__XC_STATIC_READY = true;

  var realFetch = window.fetch.bind(window);

  function feedFile(mode) {
    var m = mode || PAGE_MODE || "foryou";
    if (m === "following") return "api/feed_following.json";
    if (m === "top") return "api/feed_top.json";
    return "api/feed_foryou.json";
  }
  function emptyFeed(mode) {
    return { ok: true, items: [], hasMore: false, mode: mode || "foryou", tr: "ru", static: true };
  }
  function j(data) {
    return Promise.resolve({
      ok: true, status: 200,
      json: function () { return Promise.resolve(data); },
      text: function () { return Promise.resolve(JSON.stringify(data)); }
    });
  }

  // ---- /api/* on a static host ---------------------------------------------------------------
  window.fetch = function (url, opts) {
    if (typeof url === "string" && url.indexOf("/api/") === 0) url = url.slice(1);
    if (typeof url !== "string" || url.indexOf("api/") !== 0) return realFetch(url, opts);
    var u = url.split("?")[0];
    if (u === "api/feed") {
      var m = (url.match(/[?&]mode=([a-z]+)/) || [])[1] || PAGE_MODE || "foryou";
      var pg = parseInt((url.match(/[?&]page=(\d+)/) || [])[1] || "0", 10);
      if (pg > 0) return j(emptyFeed(m));
      return realFetch(feedFile(m)).then(function (r) { return r.ok ? r : j(emptyFeed(m)); });
    }
    if (u === "api/media") {
      var mm = url.match(/[?&]u=([^&]+)/);
      if (mm) {
        var target = decodeURIComponent(mm[1]);
        if (/^https:\/\/(pbs|video)\.twimg\.com\//.test(target)) {
          return realFetch(target, { mode: "cors" }).catch(function () { return realFetch(target); });
        }
      }
      return j({ ok: false, static: true });
    }
    if (u === "api/local") return j({ ok: true, static: true });
    return j({ ok: true, static: true });
  };

  // ---- rewrite snapshot links that only exist on the Python server (snapshot is static html) --
  var MAP = { "/home": "index.html", "/": "index.html", "/explore": "explore.html", "/notifications": "notifications.html",
              "/zyxteam1": "profile.html", "/login": "login.html", "/admin": "admin.html", "/i/admin": "admin.html",
              "/settings": "settings.html", "/i/settings": "settings.html", "/index.html": "index.html" };
  function fixLinks() {
    Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) {
      var h = a.getAttribute("href");
      if (!h || h.charAt(0) !== "/" || h.indexOf("//") === 0 || h.indexOf("assets/") === 0 || h.indexOf("/assets/") === 0 || h.indexOf("/status/") === 0 || h.indexOf("/i/article") === 0) return;
      var p = h, q = "", k = h.indexOf("?");
      if (k >= 0) { p = h.slice(0, k); q = h.slice(k); }
      if (MAP[p]) a.setAttribute("href", MAP[p] + q);
      else if (p.indexOf("/tab/") === 0) a.setAttribute("href", "tab.html" + q);
    });
    Array.prototype.forEach.call(document.querySelectorAll("form[action]"), function (f) {
      var h = f.getAttribute("action");
      if (MAP[h]) f.setAttribute("action", MAP[h]);
    });
  }
  window.__xcFixLinks = fixLinks;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fixLinks);
  else setTimeout(fixLinks, 30);
  setTimeout(fixLinks, 1200);
})();
