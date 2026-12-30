// Local clone runtime: scroll fix + route safety net.
// Snapshot links like /i/chat, /i/grok, /<handle>/status/<id> only exist on the Python server.
// On GitHub Pages they 404 (or the host's SPA fallback shows a README page in /i/), so every
// absolute path that has no static page in this build is mapped back into the build.
// Capture phase + document level = runs before the app's own handlers; links the app really
// implements (chat, grok, premium...) cancel the event themselves, so we only act when nobody did.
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

  var PAGES = { "/home": "index.html", "/": "index.html", "/explore": "explore.html", "/notifications": "notifications.html",
                "/zyxteam1": "profile.html", "/login": "login.html", "/admin": "admin.html", "/i/admin": "admin.html",
                "/settings": "settings.html", "/i/settings": "settings.html", "/index.html": "index.html" };
  // paths the app implements itself as in-page buttons (initNav / installViewerLinks); if the app
  // handler did not cancel the click for some reason, fall back to home instead of 404.
  var HANDLED = { "/i/chat": 1, "/i/grok": 1, "/i/history": 1, "/i/calls": 1, "/i/premium_sign_up": 1, "/compose/articles": 1,
                  "/compose/post": 1, "/i/jf/creators/studio": 1 };

  function pathOf(s) { return String(s || "").split("?")[0].split("#")[0]; }

  function target(h) {
    var s = String(h || "");
    if (s.charAt(0) !== "/" || s.indexOf("//") === 0 || s.indexOf("/assets/") === 0 || s.indexOf("/sim-hub") === 0 || s.indexOf("/i/article") === 0) return null;
    var p = pathOf(s);
    if (PAGES[p]) return PAGES[p];
    if (HANDLED[p]) return "index.html";
    // /i/keyboard_shortcuts, /i/connect_people, profiles, statuses, search... -> home
    return "index.html";
  }
  window.__xcRoute = function (h) {
    var s = String(h || "");
    var p = pathOf(s);
    if (PAGES[p]) return PAGES[p] + s.slice(p.length);
    if (s.charAt(0) !== "/" || s.indexOf("//") === 0 || s.indexOf("/assets/") === 0 || s.indexOf("/sim-hub") === 0) return null;
    return "index.html";
  };

  function fixLinks() {
    try {
      var n = 0;
      Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) {
        var h = a.getAttribute("href");
        if (!h || h.charAt(0) !== "/" || h.indexOf("//") === 0 || h.indexOf("/assets/") === 0) return;
        var p = pathOf(h);
        if (HANDLED[p]) return;                      // leave clickable for the app
        if (PAGES[p]) { a.setAttribute("href", PAGES[p] + h.slice(p.length)); n++; }
        else { a.setAttribute("href", "index.html"); n++; }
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
    // Safety net (capture, document level -> fires before the app's handler):
    // the app's own handler canceling the event (preventDefault) means it handled the link.
    try {
      document.addEventListener("click", function (ev) {
        if (ev.button !== 0 && ev.button !== undefined) return;
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
        var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
        if (!a || a.target === "_blank") return;
        var h = a.getAttribute("href");
        // xc-sections rewrites /i/chat etc. to href="index.html" and keeps the real path in data-xc-orig:
        // never navigate on those, the in-page panel handles them.
        var o = a.getAttribute("data-xc-orig");
        if (o && o.charAt(0) === "/") h = o;
        if (!h || h.charAt(0) !== "/" || h.indexOf("//") === 0 || h.indexOf("/assets/") === 0) return;
        if (o) return;
        var p = pathOf(h);
        var to = (PAGES[p] ? PAGES[p] : (HANDLED[p] ? "index.html" : "index.html"));
        var orig = a.getAttribute("href");
        if (!HANDLED[p]) { ev.preventDefault(); window.location.href = to; return; }
        // handled path: give the app's handler a tick to cancel; if it didn't, navigate home ourselves
        setTimeout(function () {
          if (!ev.defaultPrevented) { ev.preventDefault(); window.location.href = to; }
        }, 0);
      }, true);
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
