/* ZYX · interface localisation.
 * English is the default. Russian, German, Chinese, Spanish and more are
 * switched in Settings. Unknown strings fall back to English, then source.
 */
(() => {
  "use strict";
  const DICT = window.ZYX_I18N || { en: {} };
  const LANGS = [
    { id: "en", name: "English", short: "EN" },
    { id: "ru", name: "Русский", short: "RU" },
    { id: "de", name: "Deutsch", short: "DE" },
    { id: "zh", name: "中文", short: "ZH" },
    { id: "es", name: "Español", short: "ES" },
    { id: "fr", name: "Français", short: "FR" },
    { id: "pt", name: "Português", short: "PT" },
    { id: "it", name: "Italiano", short: "IT" },
    { id: "ja", name: "日本語", short: "JA" },
    { id: "ko", name: "한국어", short: "KO" },
    { id: "tr", name: "Türkçe", short: "TR" },
  ];
  const PATTERNS = (DICT.patterns || []).concat([
    [/^\s*(\d+)\s*ч\s*(\d+)\s*мин\s*$/, "$1h $2m"],
    [/^\s*(\d+)\s*мин\s*$/, "$1m"],
    [/^\s*(\d+)\s*д\s*(\d+)\s*ч\s*$/, "$1d $2h"],
    [/\s*·\s*без лимитов\s*$/, " · no limits"],
    [/\s*·\s*безлимит\s*$/, " · unlimited"],
    [/\s+из\s+/, " of "],
    [/^Сброс через (.+)$/, "Resets in $1"],
    [/^Лимиты отключены$/, "Limits are off"],
    [/^Сейчас$/, "now"],
  ]);
  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA", "SVG", "PATH", "NOSCRIPT"]);
  let lang = localStorage.getItem("zyx_lang") || "en";
  let enabled = true;
  const cache = new Map();

  function tr(src) {
    if (lang === "ru") return src;
    const key = src.replace(/\s+/g, " ").trim();
    if (!key) return src;
    if (cache.has(key)) return cache.get(key);
    const d = DICT[lang];
    let out = null;
    if (d && Object.prototype.hasOwnProperty.call(d, key)) out = d[key];
    let en = null;
    if (DICT.en && Object.prototype.hasOwnProperty.call(DICT.en, key)) en = DICT.en[key];
    // languages that are keyed by the English text (extra packs)
    if (out == null && en && d && Object.prototype.hasOwnProperty.call(d, en)) out = d[en];
    if (out == null) out = en;
    if (out == null) {
      for (const [re, rep] of PATTERNS) {
        if (re.test(key)) { out = key.replace(re, rep); break; }
      }
    }
    if (out == null) out = src;
    cache.set(key, out);
    return out;
  }

  function skip(el) {
    if (!el) return true;
    if (el.closest && el.closest("[data-no-i18n]")) return true;
    return SKIP_TAGS.has(el.tagName);
  }

  function translateText(node) {
    const parent = node.parentElement;
    if (skip(parent)) return;
    const src = node.nodeValue;
    if (!src || !/[\u0400-\u04FF]/.test(src)) return; // only Russian source needs work
    const out = tr(src);
    if (out === src) return;
    // keep the original leading/trailing whitespace so inline links stay separated
    const lead = src.match(/^\s*/)[0];
    const tail = src.match(/\s*$/)[0];
    node.nodeValue = lead + out.trim() + tail;
  }

  function translateAttrs(root) {
    const els = root.querySelectorAll ? root.querySelectorAll("[placeholder],[title],[aria-label],[alt]") : [];
    els.forEach((el) => {
      if (el.closest("[data-no-i18n]")) return;
      ["placeholder", "title", "aria-label", "alt"].forEach((a) => {
        const v = el.getAttribute(a);
        if (v && /[\u0400-\u04FF]/.test(v)) {
          const o = tr(v);
          if (o !== v) el.setAttribute(a, o);
        }
      });
    });
  }

  function walk(root) {
    if (!enabled) return;
    if (root.nodeType === 3) { translateText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || skip(p)) return NodeFilter.FILTER_REJECT;
        return /[\u0400-\u04FF]/.test(n.nodeValue || "") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(translateText);
    translateAttrs(root);
  }

  let queued = false;
  const seen = new WeakSet();
  const obs = new MutationObserver((muts) => {
    if (!enabled || lang === "ru") return;
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      for (const m of muts) {
        if (m.type === "characterData") translateText(m.target);
        else m.addedNodes.forEach((node) => { if (!seen.has(node)) { seen.add(node); walk(node); } });
      }
    });
  });

  function set(next, silent) {
    if (!LANGS.some((l) => l.id === next)) next = "en";
    lang = next;
    localStorage.setItem("zyx_lang", lang);
    document.documentElement.lang = lang;
    cache.clear();
    if (lang === "ru") return;
    walk(document.body);
    if (!silent) window.dispatchEvent(new CustomEvent("zyx:lang", { detail: lang }));
  }

  function start() {
    document.documentElement.lang = lang;
    if (lang !== "ru") walk(document.body);
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  window.ZYXI18N = {
    get lang() { return lang; },
    langs: LANGS,
    set,
    t: tr,
    start,
    names: Object.fromEntries(LANGS.map((l) => [l.id, l.name])),
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
