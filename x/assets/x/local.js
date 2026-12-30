// Local clone runtime: scroll + small helpers. No framework, no network, no placeholders.
(function () {
  function boot() {
    try {
      var root = document.documentElement || document.body;
      // Ensure the page scrolls.
      if (root && root.style) root.style.overflow = "auto";
      if (document.body && document.body.style) {
        document.body.style.overflow = "auto";
        document.body.style.minHeight = "100vh";
      }
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
