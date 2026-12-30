// Local clone runtime: scroll fix + route fallback for links that have no static page in this build.
(function () {
  function scrollFix() {
    try {
      var h = document.documentElement, b = document.body;
      if (!h || !h.style) return;
      // The X stylesheet sets `html, body, main { height: 100% }` and the html box has overflow:auto,
      // so html gets clamped to the viewport height and `window.scrollTo` does nothing.
      // Let the html box grow with its content and become a visible (non-scrolling) box instead.
      h.style.setProperty("height", "auto", "important");
      h.style.setProperty("overflow", "visible", "important");
      if (b && b.style) {
        b.style.setProperty("overflow", "visible", "important");
        b.style.setProperty("height", "auto", "important");
        b.style.setProperty("min-height", "0", "important");
      }
    } catch (e) {}
  }
  window.__xcScrollFix = scrollFix;

  // Snapshot links like /i/chat, /i/grok, /settings/account, /<handle>/status/<id> only exist on the
  // Python server. On GitHub Pages they 404 (or the host's SPA fallback shows a README page), so keep
  // the user inside the static build: known pages -> relative html, everything else -> home.
  var PAGES = { "/home": "index.html", "/": "index.html", "/explore": "explore.html", "/notifications": "notifications.html",
                "/zyxteam1": "profile.html", "/login": "login.html", "/admin": "admin.html", "/i/admin": "admin.html",
                "/settings": "settings.html", "/i/settings": "settings.html", "/index.html": "index.html" };
  // these sidebar entries are buttons in the build already (initNav handles them) - don't touch them
  var BUTTONS = { "/i/chat": 1, "/i/grok": 1, "/i/history": 1, "/i/calls": 1, "/i/premium_sign_up": 1, "/compose/articles": 1,
                  "/compose/post": 1, "/i/jf/creators/studio": 1, "/i/keyboard_shortcuts": 1, "/i/connect_people": 1 };
  function route(h) {
    if (!h) return null;
    var s = String(h);
    if (s.charAt(0) !== "/" || s.indexOf("//") === 0 || s.indexOf("/assets/") === 0 || s.indexOf("/sim-hub") === 0 || s.indexOf("/i/article") === 0) return null;
    var p = s.split("?")[0].split("#")[0];
    if (PAGES[p]) return PAGES[p] + s.slice(p.length);
    if (BUTTONS[p]) return null;
    // profile / status / other snapshot paths -> stay in the build (no static status pages)
    return "index.html";
  }
  window.__xcRoute = route;

  function fixLinks() {
    try {
      var n = 0;
      Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) {
        var h = a.getAttribute("href");
        if (!h || h.charAt(0) !== "/" || h.indexOf("//") === 0 || h.indexOf("/assets/") === 0) return;
        var r = route(h);
        if (r && r !== h) { a.setAttribute("href", r); n++; }
      });
      return n;
    } catch (e) { return 0; }
  }
  window.__xcFixLinks = fixLinks;

  function boot() {
    try {
      scrollFix();
      setTimeout(scrollFix, 300);
      setTimeout(scrollFix, 1200);
      setTimeout(scrollFix, 2500);
      window.addEventListener("load", function () { setTimeout(scrollFix, 200); });
      try {
        new MutationObserver(function () { scrollFix(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
      } catch (e) {}
    } catch (e) {}
    try {
      fixLinks();
      setTimeout(fixLinks, 100);
      setTimeout(fixLinks, 600);
      setTimeout(fixLinks, 1500);
      setTimeout(fixLinks, 3000);
      setTimeout(fixLinks, 6000);
    } catch (e) {}
    // last line of defence: a click on an absolute link that has no page here -> navigate inside the build
    try {
      document.addEventListener("click", function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
        if (!a) return;
        var h = a.getAttribute("href");
        if (!h || h.charAt(0) !== "/" || h.indexOf("//") === 0 || h.indexOf("/assets/") === 0) return;
        var p = h.split("?")[0].split("#")[0];
        if (BUTTONS[p]) return;
        var r = route(h);
        if (r && r !== h) { ev.preventDefault(); window.location.href = r; }
      }, true);
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
