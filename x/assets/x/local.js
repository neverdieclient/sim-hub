// Local clone runtime: scroll + small helpers. No framework, no network, no placeholders.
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
  function boot() {
    try {
      scrollFix();
      setTimeout(scrollFix, 300);
      setTimeout(scrollFix, 1200);
      setTimeout(scrollFix, 2500);
      window.addEventListener("load", function () { setTimeout(scrollFix, 200); });
      // undo any overflow/height re-application the app may do while rendering
      try {
        new MutationObserver(function () { scrollFix(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
      } catch (e) {}
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
