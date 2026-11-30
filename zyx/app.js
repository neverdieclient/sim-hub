/* ================= ZYX app ================= */
(() => {
  "use strict";
  const D = window.ZYX_DATA;
  const MODELS = D.models;
  const PLANS = D.plans;
  const STORE = "zyx_state_v1";
  const SESSION = "zyx_session_v1";

  const REASONING = {
    auto:   { label: "Auto",   hint: "The model picks the right depth for the task", mult: 1.0, rank: 1 },
    low:    { label: "Low",    hint: "Quick surface answer, minimal thinking",        mult: 0.6, rank: 1 },
    medium: { label: "Medium", hint: "Solid answer with normal reasoning",            mult: 1.2, rank: 2 },
    max:    { label: "Max",    hint: "Deep reasoning and the best answer it can give", mult: 2.4, rank: 3 },
  };

  function allowedReasoning(model) {
    const cap = { "zyx-1.1": 2, "zyx-orav-1.3": 2, "zyx-opus-1.5": 3, "zyx-fable-2.1": 3, "zyx-fable-2.3": 3 }[model.id] || 2;
    return Object.entries(REASONING).filter(([id]) => id === "auto" || REASONING[id].rank <= cap);
  }

  const PALETTES = [
    { id: "night", name: "Night", c: ["#07080b", "#8b7cff", "#57d8ff"] },
    { id: "autumn", name: "Autumn", c: ["#130c07", "#f08a4b", "#ffc46b"] },
    { id: "summer", name: "Summer", c: ["#04131a", "#2fd6a8", "#7ee8ff"] },
    { id: "spring", name: "Spring", c: ["#07120c", "#57d98a", "#c8f08f"] },
    { id: "sakura", name: "Sakura", c: ["#150b10", "#f97ab6", "#ffb6d5"] },
    { id: "nord", name: "Nord", c: ["#2e3440", "#88c0d0", "#81a1c1"] },
    { id: "tokyo", name: "Tokyo Night", c: ["#1a1b26", "#7aa2f7", "#bb9af7"] },
    { id: "mocha", name: "Catppuccin", c: ["#1e1e2e", "#cba6f7", "#89b4fa"] },
    { id: "rose", name: "Rosé Pine", c: ["#191724", "#ebbcba", "#c4a7e7"] }
  ];

  /* ---------- utils ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const h = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Number(n || 0).toLocaleString((window.ZYXI18N && window.ZYXI18N.lang === "ru") ? "ru-RU" : "en-US");
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const now = () => Date.now();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const modelById = (id) => MODELS.find((m) => m.id === id) || MODELS[0];
  const planById = (id) => PLANS[id] || PLANS.free;
  const tierName = (t) => ({ free: "Free", pro: "Pro", max: "Max" }[t] || t);
  const tierBadge = (t) => `<span class="badge ${t === "max" ? "gold" : t === "pro" ? "accent" : ""}">${tierName(t)}</span>`;
  const initials = (name) => String(name || "Z").trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const timeAgo = (ts) => {
    const d = Math.floor((now() - ts) / 1000);
    if (d < 60) return "только что";
    if (d < 3600) return Math.floor(d / 60) + " мин назад";
    if (d < 86400) return Math.floor(d / 3600) + " ч назад";
    return new Date(ts).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
  };
  const fmtTime = (ts) => new Date(ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  const fmtDate = (ts) => new Date(ts).toLocaleDateString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric" });
  const tokensOf = (text) => Math.ceil(String(text || "").length / 4);

  async function sha(str) {
    try {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
    } catch (e) {
      let x = 0;
      for (let i = 0; i < str.length; i++) x = (x * 31 + str.charCodeAt(i)) | 0;
      return "f" + (x >>> 0).toString(16);
    }
  }

  function toast(text, kind = "ok") {
    const el = document.createElement("div");
    el.className = "toast " + (kind === "err" ? "err" : "ok");
    el.textContent = text;
    $("#toasts").appendChild(el);
    setTimeout(() => { el.style.opacity = "0"; el.style.transform = "translateY(6px)"; }, 2600);
    setTimeout(() => el.remove(), 3000);
  }

  let modalEl = null;
  function openModal(html, wide = false) {
    closeModal();
    modalEl = document.createElement("div");
    modalEl.className = "modal-backdrop";
    modalEl.innerHTML = `<div class="modal ${wide ? "wide" : ""}"><button class="iconbtn modal-x" data-close aria-label="Закрыть">${icon("x")}</button>${html}</div>`;
    modalEl.addEventListener("click", (e) => { if (e.target === modalEl || e.target.closest("[data-close]")) closeModal(); });
    $("#modal-root").appendChild(modalEl);
    document.body.classList.add("no-scroll");
    return modalEl;
  }
  function closeModal() {
    if (modalEl) { modalEl.remove(); modalEl = null; document.body.classList.remove("no-scroll"); }
  }

  const ICONS = {
    plus: "M12 5v14M5 12h14",
    chat: "M4 5h16v11H8l-4 4z",
    settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14 3h-4l-.6 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2L10 21h4l.6-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z",
    sparkles: "M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z",
    arrow: "M5 12h14M13 6l6 6-6 6",
    send: "M4 12l16-8-6 16-2.5-6.5z",
    user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-3.3 3.6-6 8-6s8 2.7 8 6",
    users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-3 3.1-5.5 7-5.5s7 2.5 7 5.5M17 4.5a3.5 3.5 0 0 1 0 7M22 20c0-2.7-2.2-5-5-5.5",
    logout: "M9 5H5v14h4M15 8l4 4-4 4M19 12H9",
    shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    cpu: "M8 8h8v8H8zM4 9V7a3 3 0 0 1 3-3h2M20 9V7a3 3 0 0 0-3-3h-2M4 15v2a3 3 0 0 0 3 3h2M20 15v2a3 3 0 0 1-3 3h-2",
    key: "M15 7a4 4 0 1 1-3.5 6L4 20l-1-1 2-2-2-2 2-2 2 2 1.5-1.5A4 4 0 0 1 15 7z",
    bell: "M6 9a6 6 0 1 1 12 0c0 7 2 7 2 9H4c0-2 2-2 2-9zM10 21h4",
    check: "M5 12l4.5 4.5L19 7",
    x: "M6 6l12 12M18 6L6 18",
    trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14",
    edit: "M4 20h4L20 8l-4-4L4 16z",
    download: "M12 3v12M7 11l5 5 5-5M4 21h16",
    upload: "M12 21V9M7 13l5-5 5 5M4 3h16",
    refresh: "M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5",
    lock: "M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3",
    globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14 0 18M12 3c-3 3.5-3 14 0 18",
    code: "M8 6l-5 6 5 6M16 6l5 6-5 6",
    palette: "M12 3a9 9 0 0 0 0 18h1.5a2 2 0 0 0 0-4H12a2 2 0 0 1 0-4h5a4 4 0 0 0 0-8zM7.5 8.5h.01M7.5 12h.01M10 6.5h.01",
    zap: "M13 2L4 14h6l-1 8 9-12h-6z",
    book: "M4 5a3 3 0 0 1 3-3h13v18H7a3 3 0 0 0-3 3zM4 5v16",
    alert: "M12 4l9 16H3zM12 10v4M12 17h.01",
    menu: "M4 7h16M4 12h16M4 17h16",
    chev: "M9 6l6 6-6 6",
    copy: "M9 9h11v11H9zM5 15V4h11",
    up: "M7 14l5-6 5 6",
    down: "M7 10l5 6 5-6",
    star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z",
    moon: "M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z",
    sun: "M12 4V2M12 22v-2M4 12H2M22 12h-2M5 5L3.5 3.5M20.5 20.5L19 19M5 19l-1.5 1.5M20.5 3.5L19 5M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3",
    crown: "M4 8l4 4 4-7 4 7 4-4-2 11H6z",
    play: "M8 5l11 7-11 7z",
    external: "M14 4h6v6M20 4l-9 9M19 14v6H4V5h6",
    pin: "M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    card: "M3 7h18v10H3zM3 10h18",
    db: "M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6",
    broadcast: "M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4",
    flag: "M5 21V4M5 4h12l-2 5 2 5H5",
    gauge: "M12 14l4-4M4 18a9 9 0 1 1 16 0",
    file: "M6 3h8l4 4v14H6zM14 3v5h4",
    image: "M4 5h16v14H4zM4 15l4.5-4.5 3.5 3.5 2.5-2.5L20 17M9 9.5h.01",
    eye: "M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"
  };
  function icon(name, cls = "") {
    const p = ICONS[name] || ICONS.sparkles;
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  }

  /* ---------- state ---------- */
  let S = null;
  let busy = false;
  let pendingImage = null;

  function defaultState() {
    return {
      users: [], chats: [], session: null,
      settings: { lang: "en", theme: "dark", palette: "night", accent: "#8b7cff", accent2: "#57d8ff", glass: 26, radius: 18, density: 1, fs: 15, defaultModel: "zyx-1.1" },
      keys: { baseUrl: "", apiKey: "", model: "" },
      admin: {
        globalUnlimited: false, maintenance: false, announcement: "",
        moderation: { enabled: true, block18: true, blockIllegal: true, blockCheat: true, custom: "" },
        modelState: {}, planLimits: {}, audit: [], modlog: [], flags: { signup: true, apiKeys: true, zyxCode: true }
      },
      meta: { created: now(), version: D.version }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE);
      S = raw ? JSON.parse(raw) : defaultState();
    } catch (e) { S = defaultState(); }
    S.settings = Object.assign(defaultState().settings, S.settings || {});
    S.admin = Object.assign(defaultState().admin, S.admin || {});
    S.admin.moderation = Object.assign(defaultState().admin.moderation, S.admin.moderation || {});
    S.admin.flags = Object.assign(defaultState().admin.flags, S.admin.flags || {});
    S.keys = Object.assign({ baseUrl: "", apiKey: "", model: "" }, S.keys || {});
    S.chats = S.chats || [];
    S.users = S.users || [];
    const sid = localStorage.getItem(SESSION);
    S.session = sid && S.users.some((u) => u.id === sid) ? sid : null;
  }
  function save() { localStorage.setItem(STORE, JSON.stringify(S)); }
  function me() { return S.users.find((u) => u.id === S.session) || null; }
  function isAdmin() { const u = me(); return !!u && u.role === "admin"; }

  async function seed() {
    if (S.users.length) return;
    const admin = {
      id: uid(), email: "oleg123456789123456@gmail.com", name: "Oleg", role: "admin", plan: "max",
      pass: await sha("gtagpsgta123"), createdAt: now(), banned: false, unlimited: true,
      usage: [], limits: null, color: "#8b7cff"
    };
    const demo = {
      id: uid(), email: "demo@zyx.ai", name: "Demo User", role: "user", plan: "free",
      pass: await sha("demo1234"), createdAt: now(), banned: false, unlimited: false,
      usage: [], limits: null, color: "#57d8ff"
    };
    S.users.push(admin, demo);
    const chat = { id: uid(), userId: demo.id, title: "Знакомство с ZYX", modelId: "zyx-1.1", createdAt: now(), updatedAt: now(), messages: [] };
    chat.messages.push({ role: "assistant", text: "Привет! Я ZYX 1.1 — демонстрационный локальный движок. Полноценная модель ещё обучается, поэтому ответы пока короткие. Интерфейс, лимиты и админка уже работают по-настоящему.", modelId: "zyx-1.1", ts: now(), tokens: 40 });
    S.chats.push(chat);
    save();
  }

  async function ensureAdmin() {
    const email = "oleg123456789123456@gmail.com";
    const ph = await sha("gtagpsgta123");
    let u = S.users.find((x) => String(x.email).toLowerCase() === email);
    if (!u) {
      u = {
        id: uid(), email, name: "Oleg", role: "admin", plan: "max",
        pass: ph, createdAt: now(), banned: false, unlimited: true,
        usage: [], limits: null, color: "#8b7cff"
      };
      S.users.push(u);
    } else {
      u.role = "admin"; u.plan = "max"; u.unlimited = true; u.banned = false; u.pass = ph;
      if (!u.name) u.name = "Oleg";
    }
    save();
  }

  /* ---------- model + plan helpers ---------- */
  function modelState(m) {
    const st = S.admin.modelState[m.id] || {};
    return Object.assign({}, m, { enabled: st.enabled !== false, ctx: st.ctx || m.ctx, desc: st.desc != null ? st.desc : m.desc, tier: st.tier || m.tier });
  }
  function allModels() { return MODELS.map(modelState); }
  function planLimits(planId) {
    const base = planById(planId).limits;
    return Object.assign({}, base, S.admin.planLimits[planId] || {});
  }
  function planPrice(planId) {
    const ov = S.admin.planLimits[planId] || {};
    return ov.price != null ? ov.price : planById(planId).price;
  }
  function effectiveLimits(user) {
    if (!user) return { h5: 0, week: 0, context: 0 };
    return user.limits || planLimits(user.plan);
  }
  function isUnlimited(user) { return S.admin.globalUnlimited || (user && user.unlimited); }
  function allowedModels(user) {
    if (!user) return [];
    if (user.role === "admin" || isUnlimited(user)) return allModels().filter((m) => m.enabled);
    const p = planById(user.plan);
    return allModels().filter((m) => m.enabled && p.models.includes(m.id));
  }
  function sessionWindow(user, kind) {
    const len = kind === "h5" ? 5 * 3600e3 : 7 * 864e5;
    const arr = (user.usage || []).slice().sort((a, b) => a.t - b.t);
    if (!arr.length) return { start: now(), used: 0, end: now() + len };
    let start = arr[0].t;
    let guard = 0;
    while (start + len <= now() && guard++ < 5000) {
      const next = arr.find((x) => x.t >= start + len);
      if (!next) return { start: now(), used: 0, end: now() + len };
      start = next.t;
    }
    if (start + len <= now()) return { start: now(), used: 0, end: now() + len };
    return { start, used: arr.filter((x) => x.t >= start).length, end: start + len };
  }
  function usage5h(user) { return sessionWindow(user, "h5").used; }
  function usageWeek(user) { return sessionWindow(user, "week").used; }
  function resetIn(user, kind) {
    const w = sessionWindow(user, kind);
    if (!w.used) return "сейчас";
    const ms = w.end - now();
    if (ms <= 0) return "сейчас";
    const hh = Math.floor(ms / 3600e3), mm = Math.ceil((ms % 3600e3) / 60000);
    return hh > 0 ? `${hh} ч ${mm} мин` : `${mm} мин`;
  }
  function contextUsed(chat) {
    return (chat.messages || []).reduce((s, m) => s + (m.tokens || tokensOf(m.text)), 0);
  }
  function chatModel(chat) { return allModels().find((m) => m.id === chat.modelId) || allModels()[0]; }

  /* ---------- moderation ---------- */
  const MOD_PATTERNS = [
    { k: "18", re: /\b(порн|секс[а-я]*\s*с|18\+|nsfw|hentai|хентай|эротик)/i, msg: "Материалы 18+ запрещены правилами ZYX." },
    { k: "illegal", re: /\b(наркотик|взрывчатк|оружи[ея]\s+сдела|убить\s+человек|теракт|поджог)/i, msg: "Запросы, связанные с опасными или незаконными действиями, заблокированы." },
    { k: "cheat", re: /\b(чит|обход\s+бан|взлом\s+аккаунт|ddos|стилер|ратник)/i, msg: "Читы, взлом и обход защиты запрещены." }
  ];
  function moderate(text) {
    const md = S.admin.moderation;
    if (!md.enabled) return null;
    for (const p of MOD_PATTERNS) {
      if ((p.k === "18" && !md.block18) || (p.k === "illegal" && !md.blockIllegal) || (p.k === "cheat" && !md.blockCheat)) continue;
      if (p.re.test(text)) return p.msg;
    }
    if (md.custom) {
      const words = md.custom.split(",").map((w) => w.trim().toLowerCase()).filter(Boolean);
      const low = text.toLowerCase();
      if (words.some((w) => low.includes(w))) return "Запрос содержит запрещённые слова из правил ZYX.";
    }
    return null;
  }

  /* ---------- local demo engine ---------- */
  const STOP = new Set("и в во не что он на я с со как а то все она так его но да ты к у же вы за бы по только ее мне было вот от меня еще нет о из ему теперь когда даже ну вдруг ли если уже или ни быть был него до вас нибудь опять уж вам ведь там потом себя ничего ей может они тут где есть надо ней для мы тебя их чем была сам чтоб без будто чего раз тоже себе под будет ж тогда кто этот того потому этого какой совсем ним здесь этом один почти мой тем чтобы нее сейчас были куда зачем всех никогда можно при наконец два об другой хоть после над больше тот через эти нас про всего них какая много разве три эту моя впрочем хорошо свою этой перед иногда лучше чуть том нельзя такой им более всегда конечно всю между".split(/\s+/));
  function words(s) { return String(s).toLowerCase().match(/[a-zа-яё0-9]+/gi) || []; }
  function localReply(prompt, model) {
    const demo = window.ZYX_DEMO || [];
    for (const entry of demo) { if (entry[0].test(prompt)) return entry[1]; }
    const corpus = D.corpus;
    const pw = words(prompt).filter((w) => w.length > 2 && !STOP.has(w));
    let best = null, bestScore = 0;
    for (const line of corpus) {
      const lw = new Set(words(line));
      let sc = 0;
      for (const w of pw) if (lw.has(w)) sc += 1;
      if (sc > bestScore) { bestScore = sc; best = line; }
    }
    const hello = /\b(привет|здравств|хай|hello|hi)\b/i.test(prompt);
    const thanks = /\b(спасибо|благодар|thank)\b/i.test(prompt);
    const code = /\b(код|code|функци|javascript|python|сайт|html|css|программ)/i.test(prompt);
    let line;
    if (hello) line = corpus[1];
    else if (thanks) line = corpus[27];
    else if (bestScore > 0) line = best;
    else if (code) line = corpus[8];
    else line = corpus[5 + (Math.abs(hash(prompt)) % 8)];
    const tierNote = model.id === "zyx-1.1" ? "" : "";
    return `${line}${tierNote}`;
  }
  function hash(s) { let x = 0; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return x >>> 0; }

  const LOCAL = (window.ZYX_LOCAL_API || "").replace(/\/$/, "");
  let localUp = null;
  async function localAlive() {
    if (!LOCAL || localUp === false) return false;
    if (localUp === true) return true;
    try {
      const c = new AbortController();
      const t = setTimeout(() => c.abort(), 1200);
      const r = await fetch(LOCAL + "/models", { signal: c.signal });
      clearTimeout(t);
      localUp = r.ok;
    } catch (e) { localUp = false; }
    return localUp;
  }

  async function refreshModelStatus() {
    const el = $("#model-status");
    if (!el) return;
    const txt = $("#model-status-text");
    const dot = el.querySelector(".rdot");
    const up = await localAlive();
    el.dataset.on = up ? "1" : "0";
    if (txt) txt.textContent = up ? "Модель на ПК" : "Демо-режим";
    if (dot) dot.className = "rdot " + (up ? "ok" : "off");
    el.title = up ? "Локальная модель запущена" : "Локальная модель не запущена";
  }

  function updateAttachPreview() {
    const box = $("#attach-preview");
    if (!box) return;
    if (!pendingImage) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    box.innerHTML = `<span class="attach-chip"><img src="${pendingImage.dataUrl}" alt=""><span>${h(pendingImage.name || "скриншот")}</span><button class="iconbtn" data-act="attach-remove" title="Убрать">${icon("x")}</button></span>`;
  }

  function chatBody(model, messages, depth, level) {
    const body = { model: model.id, messages, temperature: 0.7, max_tokens: Math.round(220 * depth) };
    if (level && level !== "auto") body.reasoning_effort = level;
    return body;
  }

  async function generate(prompt, chat, model, level) {
    const rl = REASONING[level] || REASONING.auto;
    const depth = rl.mult;
    const SYSTEM = /Текст со скриншота:/.test(prompt)
      ? "Ты ZYX. Помогаешь разобраться с ошибками и кодом. Отвечай на русском, по шагам."
      : "Ты ZYX — полезный ассистент. Отвечай на русском языке, кратко и по делу.";
    const history = chat.messages.slice(-10).map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.text }));
    window.__zyxDemo = false;
    if (await localAlive()) {
      try {
        const r = await fetch(LOCAL + "/chat/completions", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(chatBody(model, [
            { role: "system", content: SYSTEM },
            ...history
          ], depth, level))
        });
        if (!r.ok) throw new Error("local " + r.status);
        const j = await r.json();
        const txt = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
        if (txt) return txt;
      } catch (e) { localUp = false; }
    }
    if (S.keys.apiKey && S.keys.baseUrl) {
      const base = S.keys.baseUrl.replace(/\/$/, "");
      const body = chatBody({ id: S.keys.model || model.id }, [
        { role: "system", content: SYSTEM },
        ...history
      ], depth, level);
      const r = await fetch(base + "/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: "Bearer " + S.keys.apiKey },
        body: JSON.stringify(body)
      });
      if (!r.ok) throw new Error("API " + r.status);
      const j = await r.json();
      const txt = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
      if (!txt) throw new Error("Пустой ответ API");
      return txt;
    }
    await new Promise((res) => setTimeout(res, (520 + Math.random() * 260) * depth));
    window.__zyxDemo = true;
    return localReply(prompt, model);
  }

  /* ---------- styles from settings ---------- */
  function applySettings() {
    const st = S.settings;
    const root = document.documentElement;
    root.dataset.theme = st.theme === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : st.theme;
    root.dataset.palette = st.palette && st.palette !== "night" ? st.palette : "";
    root.style.setProperty("--accent", st.accent);
    root.style.setProperty("--accent-2", st.accent2);
    root.style.setProperty("--blur", "12px");
    root.style.setProperty("--radius", st.radius + "px");
    root.style.setProperty("--fs", st.fs + "px");
    document.body.style.zoom = st.density;
    if (window.ZYXFX) window.ZYXFX.set(root.dataset.palette || "night");
    st.lang = st.lang || "en";
    if (window.ZYXI18N && window.ZYXI18N.lang !== st.lang) window.ZYXI18N.set(st.lang, true);
  }

  /* ---------- render root ---------- */
  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, "") || "";
    const [p, q] = raw.split("?");
    return { parts: p.split("/").filter(Boolean), q: new URLSearchParams(q || "") };
  }

  function render() {
    applySettings();
    const { parts } = parseRoute();
    const root = parts[0] || "home";
    const app = $("#app");
    if (root === "app") { app.innerHTML = viewApp(parts[1]); afterApp(); return; }
    if (root === "settings") { app.innerHTML = viewSettings(); return; }
    if (root === "admin") { app.innerHTML = viewAdmin(parts[1] || "dashboard"); return; }
    if (root === "login" || root === "register") { app.innerHTML = viewAuth(root); return; }
    if (root === "pricing") { app.innerHTML = viewLanding("pricing"); return; }
    app.innerHTML = viewLanding();
    afterLanding();
  }

  /* ---------- landing ---------- */
  function navBar() {
    const u = me();
    return `<header class="nav" id="site-nav">
      <a class="logo" href="#/"> <span class="mark">Z</span> ZYX</a>
      <nav class="nav-links">
        <a href="#models">Модели</a><a href="#features">Возможности</a><a href="#pricing">Тарифы</a><a href="#faq">FAQ</a>
      </nav>
      <div class="nav-right">
        <button class="iconbtn" data-act="toggle-theme" aria-label="Тема">${icon(S.settings.theme === "dark" ? "sun" : "moon")}</button>
        ${u ? `<a class="btn sm" href="#/app">${icon("chat")} Открыть чат</a>` : `<a class="btn ghost sm" href="#/login">Войти</a><a class="btn primary sm" href="#/register">Начать</a>`}
      </div>
    </header>`;
  }

  function modelCard(m, i) {
    const p = planById(m.tier);
    return `<div class="mcard ${!allowedFor(m) ? "locked" : ""}">
      <span class="tier">${tierBadge(m.tier)}</span>
      <div class="muted mono" style="font-size:11px">ZYX · 0${i + 1}</div>
      <h3>${h(m.name)}</h3>
      <div class="tag">${h(m.tagline)}</div>
      <div style="margin-top:6px">
        <div class="hint">Текст ${m.skills.text}% · Код ${m.skills.code}%</div>
        <div class="bar"><i style="width:${Math.max(m.skills.text, m.skills.code)}%"></i></div>
      </div>
      <div class="ctx"><span>${fmt(m.ctx / 1000)}K контекст</span><span>${m.speed}</span></div>
    </div>`;
  }
  function allowedFor(m) {
    const u = me();
    if (!u) return m.tier === "free";
    return allowedModels(u).some((x) => x.id === m.id);
  }

  function planCard(p, featured) {
    const limits = planLimits(p.id);
    return `<div class="plan ${featured ? "featured" : ""}">
      ${featured ? `<span class="ptag badge accent">Популярный</span>` : ""}
      <h3>${p.name}</h3>
      <div class="price">$${planPrice(p.id)}<small>/мес</small></div>
      <div class="pdesc">${h(p.desc)}</div>
      <div class="limits-grid">
        <div><b>${fmt(limits.h5)}</b>за 5 часов</div>
        <div><b>${fmt(limits.week)}</b>в неделю</div>
        <div><b>${fmt(limits.context / 1000)}K</b>контекст</div>
      </div>
      <ul>${p.features.map((f) => `<li>${icon("check")}<span>${h(f)}</span></li>`).join("")}</ul>
      <button class="btn ${p.id === "pro" ? "primary" : ""} block" data-act="choose-plan" data-plan="${p.id}">${p.id === "free" ? "Начать бесплатно" : "Оформить " + p.name}</button>
    </div>`;
  }

  function viewLanding(scrollTo) {
    return `<div class="site">
      ${navBar()}
      <section class="hero">
        <div class="eyebrow"><i></i> Пять моделей. Один интерфейс. Ноль лишнего.</div>
        <h1>Интеллект, который<br><span class="grad-text">работает на тебя</span></h1>
        <p class="hero-sub">ZYX — текст, код, дизайн и задачи на твоём компьютере. От лёгкой 1.1 до флагманской 2.3. Без нейрослопа и лишних кнопок.</p>
        <div class="hero-cta">
          <a class="btn primary lg" href="#/register">${icon("sparkles")} Попробовать бесплатно</a>
          <a class="btn lg" href="#pricing">${icon("crown")} Тарифы</a>
        </div>
        <div class="hero-note">Free — 120 сообщений за 5 часов и 900 в неделю. Карта не нужна.</div>
        <div class="hero-stage">
          <div class="hero-glow"></div>
          <div class="mock">
            <div class="mock-bar"><i></i><i></i><i></i><span>zyx · новый чат</span></div>
            <div class="mock-body">
              <div class="mock-side">
                <b>Модели</b>
                <div class="mock-item on"><span class="dot">1.1</span> ZYX 1.1</div>
                <div class="mock-item"><span class="dot">1.3</span> Orav</div>
                <div class="mock-item"><span class="dot">1.5</span> Opus</div>
                <div class="mock-item"><span class="dot">2.1</span> Fable</div>
                <div class="mock-item"><span class="dot">2.3</span> Fable</div>
                <b style="margin-top:10px">История</b>
                <div class="mock-item">Лендинг на React</div>
                <div class="mock-item">Ревью API</div>
              </div>
              <div class="mock-chat">
                <div class="mock-msg u">Собери структуру лендинга для AI-продукта</div>
                <div class="mock-msg a">Сделаю три блока: герой с одним действием, доказательство — модели и лимиты, и тарифы без мелкого шрифта. Начнём с каркаса?</div>
                <div class="mock-msg u">Да, и добавь тёмную тему</div>
                <div class="mock-typing"><i></i><i></i><i></i></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="models">
        <div class="sec-head">
          <div><h2>Пять моделей — от быстрой до флагмана</h2><p>Каждая следующая умнее и держит больше контекста. Переключайся в чате одним кликом.</p></div>
          <a class="btn sm" href="#pricing">Сравнить тарифы ${icon("arrow")}</a>
        </div>
        <div class="model-grid">${MODELS.map(modelCard).join("")}</div>
      </section>

      <section class="section" id="features">
        <div class="sec-head"><div><h2>Всё, что нужно. Ничего лишнего.</h2><p>Интерфейс без эмодзи-слопа: нормальный шрифт, десять тем, точные настройки и полный контроль.</p></div></div>
        <div class="feature-grid">
          ${[
            ["zap", "Быстрые ответы", "Локальный движок отвечает за доли секунды. Флагманские модели — по приоритетной очереди."],
            ["code", "Код и проекты", "Функции, рефакторинг, структура файлов, объяснение ошибок. По шагам, без воды."],
            ["palette", "Дизайн и интерфейсы", "Сетки, типографика, цвет, состояния. От макета до готовой вёрстки."],
            ["shield", "Модерация", "Фильтры 18+, запрещённых и опасных запросов. Настраиваются в админке."],
            ["gauge", "Лимиты и контекст", "5-часовые и недельные лимиты, размер контекста, приоритет. Всё видно в чате."],
            ["cpu", "ZYX Code для ПК", "Отдельное приложение для Windows: те же модели, работа офлайн и доступ к файлам."]
          ].map(([i, t, d]) => `<div class="fcard"><div class="fi">${icon(i)}</div><h3>${t}</h3><p>${d}</p></div>`).join("")}
        </div>
      </section>

      <section class="section" id="code" data-no-i18n>
        <div class="sec-head"><div><h2 style="font-family:var(--font);letter-spacing:0;font-weight:600">ZYX Code for Windows</h2><p>A native desktop app that runs the models on your own PC, with access to your files and a terminal.</p></div>
          <a class="btn sm" href="#/pricing">Included with Pro ${icon("arrow")}</a></div>
        <div class="code-shot">
          <div class="cs-bar"><span class="cs-dot"></span><span class="cs-dot"></span><span class="cs-dot"></span><span class="cs-title">ZYX Code</span><span class="cs-pill">zyx-fable-2.3</span></div>
          <div class="cs-body">
            <div class="cs-chat">
              <div class="cs-line"><b>You</b><span>Refactor this component and remove the unused state.</span></div>
              <div class="cs-line ai"><b>ZYX</b><span>Done. Removed two useState hooks, moved the fetch into useEffect, and split the list into its own component.</span></div>
              <div class="cs-file">src/components/Table.tsx <span>modified</span></div>
            </div>
            <div class="cs-tools"><div class="cs-t">PC tools</div><div class="cs-cmd">&gt; npm run build</div><div class="cs-ok">✓ built in 1.84s</div></div>
          </div>
        </div>
      </section>

      <section class="section" id="pricing">
        <div class="sec-head"><div><h2>Простые тарифы</h2><p>Free остаётся щедрым. Pro — $10, Max — $30. Отмена в один клик.</p></div></div>
        <div class="pricing">${planCard(PLANS.free, false)}${planCard(PLANS.pro, true)}${planCard(PLANS.max, false)}</div>
      </section>

      <section class="section" id="faq">
        <div class="sec-head"><div><h2>Частые вопросы</h2></div></div>
        <div class="faq">
          ${[
            ["Модели уже обучены?", "Да, вся линейка обучена с нуля на русском корпусе и данных диалогов. Модели работают локально через ZYX Code, а платформа, лимиты и админка — настоящие."],
            ["Чем отличаются 1.1, 1.3, 1.5, 2.1 и 2.3?", "Это линейка от лёгкой к флагманской: растут качество, контекст и скорость ответа. 1.1 доступна на Free, 1.3 и 1.5 — на Pro, 2.1 и 2.3 — на Max."],
            ["Что такое 5-часовой и недельный лимит?", "Скользящее окно: считаются сообщения за последние 5 часов и за последние 7 дней. Когда окно сдвигается, лимит освобождается автоматически."],
            ["Можно снять лимиты?", "Да. В админке есть глобальный тумблер и персональная настройка для любого пользователя."],
            ["Куда сохраняются данные?", "Аккаунты и чаты хранятся на этом устройстве, в браузере. Ничего не уходит на сервер. Экспорт и сброс — в настройках."],
            ["Будет ли ZYX Code?", "Уже есть: отдельное приложение для Windows с теми же моделями, работой офлайн и доступом к вашим файлам."],
            ["Что такое ZYX Farex 3.0?", "Следующая модель линейки. Она дообучается на оценках пользователей: отмечайте хорошие ответы, и ZYX 3.0 становится точнее."]
          ].map(([q, a]) => `<div class="qa"><h3>${q}</h3><p>${a}</p></div>`).join("")}
        </div>
      </section>

      <footer class="footer">
        <div><div class="logo" style="margin-bottom:8px"><span class="mark">Z</span> ZYX</div><div>© ${new Date().getFullYear()} ZYX. All rights reserved.</div></div>
        <div class="cols"><a href="#models">Модели</a><a href="#pricing">Тарифы</a><a href="#/login">Вход</a><a href="#/settings">Настройки</a></div>
      </footer>
    </div>`;
  }

  function afterLanding() {
    const nav = $("#site-nav");
    const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (location.hash === "#pricing" || location.hash === "#models" || location.hash === "#features" || location.hash === "#faq") {
      setTimeout(() => $(location.hash) && $(location.hash).scrollIntoView({ behavior: "smooth" }), 60);
    }
  }

  /* ---------- auth ---------- */
  function viewAuth(mode) {
    const login = mode === "login";
    return `<div class="auth">
      <div class="auth-brand">
        <a class="logo" href="#/"><span class="mark">Z</span> ZYX</a>
        <div>
          <div class="auth-quote">Пять моделей.<br>Один спокойный интерфейс.<br><span>И полный контроль.</span></div>
          <div style="margin-top:26px;display:flex;gap:16px;flex-wrap:wrap">
            ${MODELS.map((m) => `<span class="badge ${m.tier === "max" ? "gold" : m.tier === "pro" ? "accent" : ""}">${m.short}</span>`).join("")}
          </div>
        </div>
        <div class="muted" style="font-size:12.5px">ZYX · текст, код и дизайн на вашем устройстве</div>
      </div>
      <div class="auth-side">
        <div class="auth-card">
          <a class="logo" href="#/" style="margin-bottom:26px"><span class="mark">Z</span> ZYX</a>
          <h1>${login ? "С возвращением" : "Создать аккаунт"}</h1>
          <div class="sub">${login ? "Войдите, чтобы продолжить диалог." : "Free-план сразу, без карты."}</div>
          <form id="${login ? "login-form" : "register-form"}">
            ${login ? "" : `<div class="field"><label>Имя</label><input class="input" name="name" placeholder="Как к вам обращаться" autocomplete="name" required></div>`}
            <div class="field"><label>Email</label><input class="input" name="email" type="email" placeholder="you@example.com" autocomplete="email" required></div>
            <div class="field"><label>Пароль</label><input class="input" name="password" type="password" placeholder="Минимум 8 символов" minlength="6" autocomplete="${login ? "current-password" : "new-password"}" required></div>
            <div class="err" id="auth-err" hidden></div>
            <button class="btn primary lg block" type="submit">${login ? "Войти" : "Создать аккаунт"}</button>
          </form>
          <div class="auth-foot">${login ? `Нет аккаунта? <a href="#/register">Регистрация</a>` : `Уже есть аккаунт? <a href="#/login">Войти</a>`}</div>
          <div class="demo-note"><b>Демо-доступ:</b> demo@zyx.ai / demo1234 — обычный Free-пользователь. Регистрация по email работает локально, на этом устройстве.</div>
        </div>
      </div>
    </div>`;
  }

  const CLOUD = null; // local-only build: no cloud backend
  function cloudOn() { return !!(CLOUD && CLOUD.configured); }

  function adoptCloudUser(cu, p) {
    const email = (cu && cu.email) || (p && p.email) || "";
    let u = S.users.find((x) => x.id === cu.id || String(x.email).toLowerCase() === email.toLowerCase());
    if (!u) {
      u = { id: cu.id, email, name: (cu.user_metadata && cu.user_metadata.name) || email.split("@")[0] || "User", role: "user", plan: "free", pass: null, createdAt: now(), banned: false, unlimited: false, usage: [], limits: null, color: "#57d8ff", cloud: true };
      S.users.push(u);
    }
    Object.assign(u, { id: cu.id, cloud: true, email });
    if (p) {
      u.name = p.name || u.name;
      u.role = p.role === "admin" ? "admin" : "user";
      u.plan = p.plan || "free";
      u.unlimited = !!p.unlimited;
      u.banned = !!p.banned;
      u.limits = p.limits || null;
      u.color = p.color || u.color;
      u.lastModel = p.last_model || u.lastModel;
    }
    S.session = u.id; localStorage.setItem(SESSION, u.id); save();
    return u;
  }

  function authError(msg) {
    const m = String(msg || "");
    if (/invalid login/i.test(m)) return "Неверный email или пароль.";
    if (/already registered|already exists/i.test(m)) return "Этот email уже зарегистрирован.";
    if (/email not confirmed/i.test(m)) return "Подтвердите email по ссылке из письма.";
    if (/password/i.test(m) && /length|short/i.test(m)) return "Пароль слишком короткий (минимум 6 символов).";
    if (/rate/i.test(m)) return "Слишком много попыток. Подождите немного.";
    if (/fetch|network|failed/i.test(m)) return "Нет связи с сервером. Проверьте интернет.";
    return m || "Не удалось выполнить вход.";
  }

  let cloudTimer = null;
  function cloudSync(chat) {
    if (!cloudOn() || !CLOUD.hasSession() || !chat) return;
    const u = me(); if (!u || !u.cloud) return;
    clearTimeout(cloudTimer);
    cloudTimer = setTimeout(() => {
      const pending = (chat.messages || []).filter((m) => !m.synced);
      CLOUD.upsertChat(chat)
        .then(() => CLOUD.pushMessages(chat, pending))
        .then(() => { pending.forEach((m) => { m.synced = true; }); save(); })
        .catch(() => {});
    }, 900);
  }

  async function doLogin(email, pass) {
    const err = $("#auth-err");
    if (cloudOn()) {
      try {
        const cu = await CLOUD.signIn(email, pass);
        let p = null;
        try { p = await CLOUD.profile(cu.id); } catch (e) { /* profile may not exist yet */ }
        if (p && p.banned) { await CLOUD.signOut(); err.hidden = false; err.textContent = "Аккаунт заблокирован администратором."; return; }
        adoptCloudUser(cu, p);
        toast("Добро пожаловать");
        location.hash = "#/app";
        return;
      } catch (e) {
        err.hidden = false; err.textContent = authError(e.message);
        return;
      }
    }
    const u = S.users.find((x) => x.email.toLowerCase() === String(email).toLowerCase());
    if (!u) { err.hidden = false; err.textContent = "Аккаунт с таким email не найден."; return; }
    if (u.banned) { err.hidden = false; err.textContent = "Аккаунт заблокирован администратором."; return; }
    const ph = await sha(String(pass));
    if (ph !== u.pass) { err.hidden = false; err.textContent = "Неверный пароль."; return; }
    S.session = u.id; localStorage.setItem(SESSION, u.id); save();
    location.hash = "#/app";
  }

  async function doRegister(name, email, pass) {
    const err = $("#auth-err");
    if (!S.admin.flags.signup) { err.hidden = false; err.textContent = "Регистрация временно закрыта."; return; }
    if (cloudOn()) {
      try {
        const cu = await CLOUD.signUp(email, pass, name);
        if (cu && cu.id) {
          let p = null;
          try { p = await CLOUD.profile(cu.id); } catch (e) { /* trigger may lag */ }
          if (!CLOUD.hasSession()) {
            err.hidden = false;
            err.textContent = "Аккаунт создан. Подтвердите email по ссылке из письма и войдите.";
            return;
          }
          adoptCloudUser(cu, p);
          toast("Аккаунт создан. Добро пожаловать в ZYX.");
          location.hash = "#/app";
          return;
        }
      } catch (e) {
        err.hidden = false; err.textContent = authError(e.message);
        return;
      }
    }
    if (S.users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) { err.hidden = false; err.textContent = "Этот email уже занят."; return; }
    if (String(pass).length < 6) { err.hidden = false; err.textContent = "Пароль слишком короткий."; return; }
    const u = { id: uid(), email, name: name || email.split("@")[0], role: "user", plan: "free", pass: await sha(String(pass)), createdAt: now(), banned: false, unlimited: false, usage: [], limits: null, color: "#57d8ff" };
    S.users.push(u); S.session = u.id; localStorage.setItem(SESSION, u.id); save();
    toast("Аккаунт создан. Добро пожаловать в ZYX.");
    location.hash = "#/app";
  }

  /* ---------- chat app ---------- */
  function chatsOf(user) { return S.chats.filter((c) => c.userId === user.id).sort((a, b) => b.updatedAt - a.updatedAt); }
  function activeChat(user) {
    let c = S.chats.find((x) => x.id === user.activeChat && x.userId === user.id);
    if (!c) { const list = chatsOf(user); c = list[0] || null; if (c) user.activeChat = c.id; }
    return c;
  }

  function viewApp(chatId) {
    const u = me();
    if (!u) { location.hash = "#/login"; return ""; }
    if (S.admin.maintenance && u.role !== "admin") {
      return `<div class="page" style="max-width:560px;margin-top:16vh"><div class="panel"><div class="panel-body" style="text-align:center"><h1 style="font-size:26px">Технические работы</h1><p class="muted" style="margin:10px 0 18px">Сервис временно недоступен. Зайдите позже.</p><a class="btn" href="#/">На главную</a></div></div></div>`;
    }
    let chat = chatId ? S.chats.find((c) => c.id === chatId) : null;
    if (chatId && (!chat || chat.userId !== u.id)) chat = null;
    if (!chat) chat = activeChat(u);
    if (chat) u.activeChat = chat.id;
    const model = chat ? chatModel(chat) : modelById(u.lastModel || S.settings.defaultModel);
    const reasoning = (chat && chat.reasoning) || u.reasoning || S.settings.reasoning || "auto";
    const lim = effectiveLimits(u);
    const un = isUnlimited(u);
    const used5 = usage5h(u), usedW = usageWeek(u);
    const p5 = un ? 0 : clamp((used5 / Math.max(1, lim.h5)) * 100, 0, 100);
    const pw = un ? 0 : clamp((usedW / Math.max(1, lim.week)) * 100, 0, 100);
    const ctxUsed = chat ? contextUsed(chat) : 0;
    const ctxLim = chat ? Math.min(lim.context, model.ctx) : lim.context;
    const pc = clamp((ctxUsed / Math.max(1, ctxLim)) * 100, 0, 100);
    const list = chatsOf(u);
    const allowed = allowedModels(u);
    const messages = chat ? chat.messages : [];
    return `<div class="shell">
      <aside class="side" id="side">
        <div class="side-head"><a class="logo" href="#/"><span class="mark">Z</span> ZYX</a><button class="iconbtn mobile-only" data-act="side-close">${icon("x")}</button></div>
        <button class="side-new" data-act="new-chat">${icon("plus")} Новый чат</button>
        <div class="side-scroll">
          <div class="side-label">Навигация</div>
          <a class="side-link on" href="#/app">${icon("chat")} Чат</a>
          <a class="side-link" href="#/settings">${icon("settings")} Настройки</a>
          ${u.role === "admin" ? `<a class="side-link" href="#/admin">${icon("shield")} Админка ${isAdmin() ? `<span class="badge red" style="margin-left:auto">admin</span>` : ""}</a>` : ""}
          <div class="side-label">История</div>
          ${list.length ? list.map((c) => `<button class="chat-item ${chat && c.id === chat.id ? "on" : ""}" data-act="open-chat" data-id="${c.id}">${h(c.title || "Без названия")}</button>`).join("") : `<div class="hint" style="padding:6px 9px">Пока пусто</div>`}
        </div>
        <div class="side-foot">
          <button class="user-pill" data-act="account-menu">
            <span class="avatar" style="background:linear-gradient(135deg,${u.color || "#8b7cff"},var(--accent-2))">${initials(u.name)}</span>
            <span style="min-width:0"><b>${h(u.name)}</b><span>${tierName(u.plan)}${u.unlimited ? " · без лимитов" : ""}</span></span>
            <span style="margin-left:auto;color:var(--muted)">${icon("chev")}</span>
          </button>
        </div>
      </aside>

      <div class="main">
        <div class="topbar">
          <button class="iconbtn mobile-only" data-act="side-open">${icon("menu")}</button>
          <button class="model-pill" data-act="model-menu"><span class="dot" style="background:${model.accent};box-shadow:0 0 10px ${model.accent}"></span>${h(model.name)}<span class="chev">${icon("chev")}</span></button>
          <button class="model-pill reason-pill" data-act="reason-menu" title="Уровень рассуждения"><span class="rdot ${reasoning}"></span>${REASONING[reasoning].label}<span class="chev">${icon("chev")}</span></button>
          <button class="model-pill status-pill" id="model-status" data-act="model-status" title="Состояние модели"><span class="rdot off"></span><span id="model-status-text">Проверяю…</span></button>
          <div class="top-right">
            <div class="usage-mini"><span class="ring" style="--p:${un ? 0 : Math.max(p5, pw)}"></span><span><b>${un ? "∞" : fmt(lim.h5 - used5)}</b> из ${un ? "∞" : fmt(lim.h5)}</span></div>
            <a class="iconbtn" href="#/settings" aria-label="Настройки">${icon("settings")}</a>
          </div>
        </div>

        <div class="chat-wrap">
          <div class="chat" id="chat">
            ${messages.length ? `<div class="chat-inner" id="chat-inner">${messages.map(messageHTML).join("")}</div>` : chatEmptyHTML(u, allowed)}
          </div>
          <aside class="ctx-panel">
            <div><h3>Модель</h3><div style="font-size:14.5px;font-weight:600;margin-top:4px">${h(model.name)}</div><div class="hint">${h(model.tagline)}</div></div>
            <div class="usage-row"><div class="lbl"><span>Контекст</span><b>${fmt(ctxUsed)} / ${fmt(ctxLim)}</b></div><div class="meter ${pc > 85 ? "danger" : pc > 60 ? "warn" : ""}"><i style="width:${pc}%"></i></div></div>
            <div class="usage-row"><div class="lbl"><span>5 часов</span><b>${un ? "∞" : fmt(used5) + " / " + fmt(lim.h5)}</b></div><div class="meter ${p5 > 85 ? "danger" : p5 > 60 ? "warn" : ""}"><i style="width:${p5}%"></i></div><div class="hint">${un ? "Лимиты отключены" : "Сброс через " + resetIn(u, "h5")}</div></div>
            <div class="usage-row"><div class="lbl"><span>Неделя</span><b>${un ? "∞" : fmt(usedW) + " / " + fmt(lim.week)}</b></div><div class="meter ${pw > 85 ? "danger" : pw > 60 ? "warn" : ""}"><i style="width:${pw}%"></i></div><div class="hint">${un ? "Лимиты отключены" : "Сброс через " + resetIn(u, "week")}</div></div>
            <div class="ctx-note">${icon("shield")} Запросы проходят модерацию. Опасные и 18+ блокируются.<br><br>${icon("key")} Свою модель можно подключить в настройках.</div>
            <a class="ctx-link" href="#/pricing">${icon("crown")} Сравнить тарифы ${icon("chev")}</a>
          </aside>
        </div>

        <div class="composer-wrap">
          <div class="composer">
            <div class="attach-preview" id="attach-preview" hidden></div>
            <textarea id="prompt" rows="1" placeholder="Спросите ZYX…" aria-label="Сообщение"></textarea>
            <input type="file" id="img-file" accept="image/*" hidden>
            <div class="composer-bar">
              <div class="left">
                <button class="iconbtn" data-act="model-menu" title="Модель">${icon("cpu")}</button>
                <button class="iconbtn" data-act="attach" title="Прикрепить скриншот">${icon("image")}</button>
                <button class="iconbtn" data-act="new-chat" title="Новый чат">${icon("plus")}</button>
              </div>
              <div class="right">
                <span class="count" id="ctx-count">${fmt(ctxUsed)} / ${fmt(ctxLim)}</span>
                <span class="ctx-ring" style="--p:${pc}"><span>${Math.round(pc)}%</span></span>
                <button class="send" id="send-btn" data-act="send" aria-label="Отправить">${icon("send")}</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  function chatEmptyHTML(u, allowed) {
    const sugg = ["Объясни, как работает трансформер", "Напиши структуру лендинга", "Помоги с планом обучения", "Сделай ревью кода"];
    return `<div class="chat-empty">
      <div class="badge accent" style="margin-bottom:14px">${icon("sparkles")} ${h(allowed[0] ? allowed[0].name : "ZYX")}</div>
      <h1>Чем помочь?</h1>
      <p>Задайте вопрос, вставьте код или опишите задачу. Модель можно сменить в шапке.</p>
      <div class="chips">${sugg.map((s) => `<button class="sugg" data-act="suggest" data-text="${h(s)}">${h(s)}</button>`).join("")}</div>
      ${!allowed.some((m) => m.tier !== "free") ? `<div class="hint" style="margin-top:22px">На Free доступна ZYX 1.1. <a href="#/pricing" style="color:var(--accent)">Открыть Pro</a></div>` : ""}
    </div>`;
  }

  function messageHTML(m) {
    const mdl = m.modelId ? modelById(m.modelId) : null;
    const isUser = m.role === "user";
    const shown = m.display != null ? m.display : m.text;
    return `<div class="msg ${isUser ? "user" : "ai"}" data-msg="${m.ts}">
      <div class="who">${isUser ? "Я" : "Z"}</div>
      <div class="body">
        <div class="meta"><b style="color:var(--text);font-weight:600">${isUser ? "Вы" : mdl ? h(mdl.name) : "ZYX"}</b>${!isUser && m.demo ? `<span class="demo-badge">демо</span>` : ""}<span>${fmtTime(m.ts)}</span></div>
        ${m.img ? `<img class="msg-img" src="${m.img}" alt="Скриншот">` : ""}
        <div class="content">${renderMD(shown)}</div>
        ${isUser ? "" : `<div class="msg-actions"><button class="iconbtn" data-act="copy-msg" data-ts="${m.ts}" title="Копировать">${icon("copy")}</button><button class="iconbtn" data-act="regen" data-ts="${m.ts}" title="Ещё раз">${icon("refresh")}</button><button class="iconbtn ${m.rating === 1 ? "rated" : ""}" data-act="rate-msg" data-ts="${m.ts}" data-v="1" title="Хороший ответ">${icon("up")}</button><button class="iconbtn ${m.rating === -1 ? "rated bad" : ""}" data-act="rate-msg" data-ts="${m.ts}" data-v="-1" title="Плохой ответ">${icon("down")}</button></div>`}
      </div>
    </div>`;
  }

  function renderMD(text) {
    const parts = String(text).split(/```/);
    return parts.map((p, i) => {
      if (i % 2 === 1) {
        const code = p.replace(/^[a-z0-9]+\n/i, "");
        return `<pre><code>${h(code)}</code></pre>`;
      }
      return h(p)
        .replace(/`([^`]+)`/g, "<code>$1</code>")
        .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
        .replace(/\n/g, "\n");
    }).join("");
  }

  function afterApp() {
    const chat = $("#chat");
    if (chat) chat.scrollTop = chat.scrollHeight;
    const ta = $("#prompt");
    if (ta) {
      ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(180, ta.scrollHeight) + "px"; });
      ta.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
      });
      if (!chat || !chat.querySelector(".msg")) ta.focus();
    }
    const side = $("#side");
    if (side) side.classList.remove("open");
    const imgInput = $("#img-file");
    if (imgInput && !imgInput.dataset.bound) {
      imgInput.dataset.bound = "1";
      imgInput.addEventListener("change", () => {
        const f = imgInput.files && imgInput.files[0];
        imgInput.value = "";
        if (!f) return;
        if (!/^image\//.test(f.type)) { toast("Это не изображение", "err"); return; }
        if (f.size > 8 * 1024 * 1024) { toast("Скриншот больше 8 МБ", "err"); return; }
        const rd = new FileReader();
        rd.onload = () => { pendingImage = { dataUrl: String(rd.result), name: f.name }; updateAttachPreview(); };
        rd.readAsDataURL(f);
      });
    }
    updateAttachPreview();
    refreshModelStatus();
  }

  /* ---------- send / limits ---------- */
  function sendMessage(textOverride) {
    Promise.resolve()
      .then(() => sendMessageCore(textOverride))
      .catch((e) => {
        busy = false;
        const btn = $("#send-btn");
        if (btn) btn.disabled = false;
        console.error(e);
        toast("Ошибка интерфейса: " + e.message, "err");
      });
  }

  async function sendMessageCore(textOverride) {
    if (busy) return;
    const u = me();
    if (!u) return;
    const ta = $("#prompt");
    let text = String(textOverride != null ? textOverride : (ta ? ta.value : "")).trim();
    const attached = pendingImage;
    if (attached && !text) text = "Прочитай скриншот и объясни, что на нём.";
    if (!text && !attached) return;
    const shownText = text;
    if (text.length > 8000) { toast("Сообщение слишком длинное (максимум 8 000 символов).", "err"); return; }
    let ocrText = "";
    if (attached) {
      if (!(await localAlive())) {
        toast("Чтение скриншотов работает через локальную модель: запусти ZYX Code.bat", "err");
        return;
      }
      try {
        const r = await fetch(LOCAL + "/api/ocr", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ image: attached.dataUrl })
        });
        if (r.ok) {
          const j = await r.json();
          ocrText = (j.text || "").trim();
        }
      } catch (e) { localUp = false; }
      if (!ocrText) {
        toast("Не удалось прочитать изображение. Попробуй скриншот покрупнее.", "err");
      } else {
        text = "Текст со скриншота:\n" + ocrText + "\n\nВопрос: " + text;
      }
    }
    let chat = activeChat(u);
    if (!chat) {
      chat = { id: uid(), userId: u.id, title: text.slice(0, 42), modelId: S.settings.defaultModel, createdAt: now(), updatedAt: now(), messages: [] };
      S.chats.push(chat); u.activeChat = chat.id;
    }
    const model = chatModel(chat);
    const lim = effectiveLimits(u);
    const un = isUnlimited(u);
    const reasoning = chat.reasoning || u.reasoning || S.settings.reasoning || "auto";

    if (!un && !allowedModels(u).some((m) => m.id === model.id)) {
      const day = new Date().toISOString().slice(0, 10);
      u.trial = u.trial && u.trial.day === day ? u.trial : { day, left: TRIAL_PER_DAY };
      if (u.trial.left <= 0) { showTrialGate(u, model); return; }
      u.trial.left -= 1;
      toast(model.name + ": " + u.trial.left + " trial messages left today");
    }

    if (!un) {
      if (usage5h(u) >= lim.h5) { showLimit("h5", u, lim, model); return; }
      if (usageWeek(u) >= lim.week) { showLimit("week", u, lim, model); return; }
    }
    const ctxLim = Math.min(lim.context, model.ctx);
    if (contextUsed(chat) + tokensOf(text) > ctxLim) { showLimit("context", u, lim, model); return; }
    const bad = moderate(text);
    if (bad) {
      S.admin.modlog.unshift({ t: now(), userId: u.id, email: u.email, text: text.slice(0, 180), reason: bad });
      save();
      toast(bad, "err");
      return;
    }
    if (ta) { ta.value = ""; ta.style.height = "auto"; }

    chat.messages.push({ role: "user", text, display: shownText === "Прочитай скриншот и объясни, что на нём." ? "" : shownText, img: attached ? attached.dataUrl : "", ts: now(), tokens: tokensOf(text) });
    if (attached) { pendingImage = null; updateAttachPreview(); }
    chat.updatedAt = now();
    if (!chat.title || chat.title === "Новый чат") chat.title = text.slice(0, 42);
    u.usage.push({ t: now(), model: model.id, tokens: tokensOf(text) });
    save();
    if (cloudOn() && u.cloud) { CLOUD.logUsage(u.id, model.id, tokensOf(text)).catch(() => {}); }
    cloudSync(chat);

    if (location.hash.indexOf("#/app") !== 0) location.hash = "#/app";
    else {
      const inner = $("#chat-inner");
      const chatEl = $("#chat");
      if (inner) {
        inner.insertAdjacentHTML("beforeend", messageHTML(chat.messages[chat.messages.length - 1]));
        inner.insertAdjacentHTML("beforeend", `<div class="msg ai" id="typing"><div class="who">Z</div><div class="body"><div class="meta"><b style="color:var(--text)">${h(model.name)}</b><span>думает…</span></div><span class="typing"><i></i><i></i><i></i></span></div></div>`);
      } else {
        render();
      }
      if (chatEl) chatEl.scrollTop = chatEl.scrollHeight;
    }
    busy = true;
    const sendBtn = $("#send-btn");
    if (sendBtn) sendBtn.disabled = true;

    generate(text, chat, model, reasoning).then((reply) => {
      const tp = $("#typing");
      const final = { role: "assistant", text: reply, ts: now(), modelId: model.id, tokens: tokensOf(reply), demo: !!window.__zyxDemo };
      chat.messages.push(final);
      chat.updatedAt = now();
      u.lastModel = model.id;
      save();
      cloudSync(chat);
      busy = false;
      if (tp) {
        tp.remove();
        const inner = $("#chat-inner");
        if (inner) inner.insertAdjacentHTML("beforeend", messageHTML(final));
        const chatEl = $("#chat");
        if (chatEl) chatEl.scrollTop = chatEl.scrollHeight;
        updateUsageUI(u, chat, model);
      } else {
        render();
      }
      const btn = $("#send-btn");
      if (btn) btn.disabled = false;
    }).catch((e) => {
      const tp = $("#typing"); if (tp) tp.remove();
      busy = false;
      const btn = $("#send-btn"); if (btn) btn.disabled = false;
      toast("Ошибка модели: " + e.message, "err");
    });
  }

  function updateUsageUI(u, chat, model) {
    const lim = effectiveLimits(u), un = isUnlimited(u);
    const used5 = usage5h(u), usedW = usageWeek(u);
    const ctx = contextUsed(chat), ctxLim = Math.min(lim.context, model.ctx);
    $$(".usage-mini .ring").forEach((r) => (r.style.setProperty("--p", un ? 0 : Math.max(clamp((used5 / Math.max(1, lim.h5)) * 100, 0, 100), clamp((usedW / Math.max(1, lim.week)) * 100, 0, 100)))));
    const rows = $$(".ctx-panel .usage-row");
    if (rows[0]) { rows[0].querySelector("b").textContent = fmt(ctx) + " / " + fmt(ctxLim); rows[0].querySelector(".meter i").style.width = clamp((ctx / ctxLim) * 100, 0, 100) + "%"; }
    if (rows[1]) { rows[1].querySelector("b").textContent = un ? "∞" : fmt(used5) + " / " + fmt(lim.h5); rows[1].querySelector(".meter i").style.width = un ? 0 : clamp((used5 / lim.h5) * 100, 0, 100) + "%"; }
    if (rows[2]) { rows[2].querySelector("b").textContent = un ? "∞" : fmt(usedW) + " / " + fmt(lim.week); rows[2].querySelector(".meter i").style.width = un ? 0 : clamp((usedW / lim.week) * 100, 0, 100) + "%"; }
    const cc = $("#ctx-count"); if (cc) cc.textContent = fmt(ctx) + " / " + fmt(ctxLim);
    const ring = $(".ctx-ring"); if (ring) ring.style.setProperty("--p", clamp((ctx / ctxLim) * 100, 0, 100));
  }

  const TRIAL_PER_DAY = 5;

  function showTrialGate(u, model) {
    openModal(`<h2>${h(model.name)} — это Pro</h2><p>Бесплатных пробных сообщений на сегодня больше нет. Модели 1.1 хватает на весь день, а 1.3, 1.5, 2.1 и 2.3 открываются на Pro и Max.</p>
      <div class="panel" style="margin-top:14px"><div class="panel-body" style="display:flex;justify-content:space-between;align-items:center"><div><b>Pro</b><div class="hint">$10 · 600 / 5 ч · 128K контекст</div></div><div><b>Max</b><div class="hint">$30 · 2 500 / 5 ч · все 5 моделей</div></div></div></div>
      <div class="modal-actions"><button class="btn" data-close>Позже</button><button class="btn" data-act="switch-free-model" data-id="zyx-1.1">Остаться на 1.1</button><a class="btn primary" href="#/pricing" data-close>Тарифы</a></div>`);
  }

  function showLimit(kind, u, lim, model) {
    const title = kind === "h5" ? "5-часовой лимит" : kind === "week" ? "Недельный лимит" : "Контекст заполнен";
    const desc = kind === "h5"
      ? `Вы использовали ${fmt(usage5h(u))} из ${fmt(lim.h5)} сообщений за 5 часов. Окно сдвинется через ${resetIn(u, "h5")}.`
      : kind === "week"
        ? `Вы использовали ${fmt(usageWeek(u))} из ${fmt(lim.week)} сообщений за неделю. Сброс через ${resetIn(u, "week")}.`
        : `Разговор занял ${fmt(contextUsed(activeChat(u)))} токенов из ${fmt(Math.min(lim.context, model.ctx))}. Начните новый чат или откройте тариф выше.`;
    openModal(`<h2>${title}</h2><p>${desc}</p>
      <div class="panel" style="margin-top:16px"><div class="panel-body" style="font-size:13px;color:var(--muted)">
        ${u.unlimited ? "У вас отключены лимиты." : `Тариф: <b style="color:var(--text)">${tierName(u.plan)}</b> · ${fmt(lim.h5)} / 5 ч · ${fmt(lim.week)} / нед · ${fmt(lim.context / 1000)}K контекст`}
      </div></div>
      <div class="modal-actions"><button class="btn" data-close>Закрыть</button>${kind === "context" ? `<button class="btn primary" data-act="new-chat" data-close>Новый чат</button>` : `<a class="btn primary" href="#/pricing" data-close>Повысить тариф</a>`}</div>`);
  }

  /* ---------- settings ---------- */
  function viewSettings() {
    const u = me();
    if (!u) { location.hash = "#/login"; return ""; }
    const st = S.settings;
    const lim = effectiveLimits(u);
    const un = isUnlimited(u);
    return `<div class="page">
      <div class="page-head">
        <div><h1>Настройки</h1><p>Внешний вид, аккаунт, подписка и свои ключи.</p></div>
        <a class="btn" href="#/app">${icon("chat")} Вернуться в чат</a>
      </div>
      <div class="settings-grid">
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="panel"><div class="panel-head"><h2>Внешний вид</h2><span class="badge">оформление</span></div><div class="panel-body">
            <div class="toggle" style="align-items:flex-start;flex-direction:column;gap:10px"><div class="t"><b>Language</b><span>Interface language · English by default</span></div>
              <div class="lang-grid">${(window.ZYXI18N ? window.ZYXI18N.langs : [{id:"en",name:"English"}]).map((l) => `<button class="lang ${st.lang === l.id ? "on" : ""}" data-act="set-lang" data-v="${l.id}">${l.name}</button>`).join("")}</div>
            </div>
            <div class="toggle"><div class="t"><b>Тема</b><span>Тёмная, светлая или как в системе</span></div>
              <div class="seg">${["dark", "light", "system"].map((t) => `<button class="${st.theme === t ? "on" : ""}" data-act="set-theme" data-v="${t}">${{ dark: "Тёмная", light: "Светлая", system: "Система" }[t]}</button>`).join("")}</div></div>
            <div class="toggle" style="align-items:flex-start;flex-direction:column;gap:10px"><div class="t"><b>Тема оформления</b><span>Сезонные и редакторские палитры</span></div>
              <div class="pal-grid" style="width:100%">${PALETTES.map((p) => `<button class="pal ${(st.palette || "night") === p.id ? "on" : ""}" data-act="set-palette" data-v="${p.id}"><span class="pv" style="background:${p.c[0]}"><i style="background:${p.c[1]}"></i><i style="background:${p.c[2]}"></i></span><span class="pn">${p.name}</span></button>`).join("")}</div>
            </div>
            <div class="toggle"><div class="t"><b>Акцент</b><span>Цвет кнопок и подсветки</span></div>
              <div class="swatches">${["#8b7cff", "#57d8ff", "#3ddc97", "#ffc857", "#ff5f6d", "#f472b6", "#9aa4b2"].map((c) => `<button class="swatch ${st.accent === c ? "on" : ""}" style="background:${c}" data-act="set-accent" data-v="${c}" aria-label="${c}"></button>`).join("")}</div></div>
            <div class="toggle"><div class="t"><b>Скругление</b><span>${st.radius}px</span></div><input type="range" min="8" max="28" value="${st.radius}" data-act="set-radius" style="width:150px"></div>
            <div class="toggle"><div class="t"><b>Плотность</b><span>Масштаб интерфейса</span></div><div class="seg">${[0.9, 1, 1.1].map((d) => `<button class="${st.density === d ? "on" : ""}" data-act="set-density" data-v="${d}">${Math.round(d * 100)}%</button>`).join("")}</div></div>
            <div class="toggle"><div class="t"><b>Размер текста</b><span>${st.fs}px</span></div><input type="range" min="13" max="18" value="${st.fs}" data-act="set-fs" style="width:150px"></div>
          </div></div>

          <div class="panel"><div class="panel-head"><h2>Аккаунт</h2><span class="pill ${u.role === "admin" ? "red" : "accent"}">${u.role}</span></div><div class="panel-body">
            <div class="form-grid">
              <div class="field"><label>Имя</label><input class="input" id="acc-name" value="${h(u.name)}"></div>
              <div class="field"><label>Email</label><input class="input" id="acc-email" value="${h(u.email)}"></div>
              <div class="field"><label>Новый пароль</label><input class="input" id="acc-pass" type="password" placeholder="Оставьте пустым"></div>
              <div class="field"><label>Повтор пароля</label><input class="input" id="acc-pass2" type="password" placeholder="Повтор"></div>
            </div>
            <div style="display:flex;gap:8px;margin-top:14px"><button class="btn primary" data-act="save-account">Сохранить</button><button class="btn" data-act="logout">${icon("logout")} Выйти</button></div>
          </div></div>

          <div class="panel"><div class="panel-head"><h2>Свои ключи</h2><span class="badge ${S.keys.apiKey ? "green" : ""}">${S.keys.apiKey ? "подключено" : "не задано"}</span></div><div class="panel-body">
            <p class="hint" style="margin-bottom:12px">Любой OpenAI-совместимый endpoint. Ключ хранится только в вашем браузере.</p>
            <div class="form-grid">
              <div class="field full"><label>Base URL</label><input class="input" id="key-url" placeholder="https://api.example.com/v1" value="${h(S.keys.baseUrl)}"></div>
              <div class="field"><label>API-ключ</label><input class="input" id="key-token" type="password" placeholder="sk-…" value="${h(S.keys.apiKey)}"></div>
              <div class="field"><label>Модель</label><input class="input" id="key-model" placeholder="название модели" value="${h(S.keys.model)}"></div>
            </div>
            <div style="display:flex;gap:8px;margin-top:14px"><button class="btn" data-act="save-keys">Сохранить ключи</button><button class="btn ghost" data-act="clear-keys">Очистить</button></div>
          </div></div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="panel"><div class="panel-head"><h2>Подписка</h2>${tierBadge(u.plan)}</div><div class="panel-body">
            <div style="display:flex;align-items:baseline;gap:8px"><div style="font-size:32px;font-weight:700">$${planPrice(u.plan)}</div><span class="muted">/мес</span></div>
            <div class="hint" style="margin:4px 0 14px">${un ? "Лимиты отключены администратором." : `5 ч: ${fmt(usage5h(u))}/${fmt(lim.h5)} · Неделя: ${fmt(usageWeek(u))}/${fmt(lim.week)} · Контекст: ${fmt(lim.context / 1000)}K`}</div>
            <div class="usage-row"><div class="lbl"><span>5 часов</span><b>${un ? "∞" : fmt(usage5h(u)) + " / " + fmt(lim.h5)}</b></div><div class="meter"><i style="width:${un ? 0 : clamp(usage5h(u) / lim.h5 * 100, 0, 100)}%"></i></div></div>
            <div class="usage-row" style="margin-top:10px"><div class="lbl"><span>Неделя</span><b>${un ? "∞" : fmt(usageWeek(u)) + " / " + fmt(lim.week)}</b></div><div class="meter"><i style="width:${un ? 0 : clamp(usageWeek(u) / lim.week * 100, 0, 100)}%"></i></div></div>
            <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap"><a class="btn primary" href="#/pricing">Сменить тариф</a>${u.plan !== "free" ? `<button class="btn" data-act="cancel-sub">Отменить</button>` : ""}</div>
          </div></div>

          <div class="panel"><div class="panel-head"><h2>ZYX Code</h2><span class="badge ${u.plan === "free" ? "" : "green"}">${u.plan === "free" ? "Pro и Max" : "доступно"}</span></div><div class="panel-body">
            <p class="hint">Отдельное приложение для ПК: те же модели, работа с файлами и офлайн-режим.</p>
            <button class="btn block" style="margin-top:12px" data-act="download-code" ${u.plan === "free" ? "disabled" : ""}>${icon("download")} ${u.plan === "free" ? "Нужен Pro или Max" : "Скачать ZYX Code"}</button>
          </div></div>

          <div class="panel"><div class="panel-head"><h2>Данные</h2></div><div class="panel-body">
            <div style="display:flex;flex-direction:column;gap:8px">
              <button class="btn" data-act="export-data">${icon("download")} Экспорт JSON</button>
              <button class="btn" data-act="import-data">${icon("upload")} Импорт</button>
              <button class="btn danger" data-act="clear-chats">${icon("trash")} Удалить все чаты</button>
              <button class="btn danger" data-act="reset-all">${icon("refresh")} Сбросить демо</button>
            </div>
          </div></div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- admin ---------- */
  const ADMIN_NAV = [
    ["dashboard", "Обзор", "gauge"], ["users", "Пользователи", "users"], ["models", "Модели", "cpu"],
    ["plans", "Тарифы", "card"], ["limits", "Лимиты", "zap"], ["moderation", "Модерация", "shield"],
    ["keys", "Ключи", "key"], ["broadcast", "Рассылка", "broadcast"], ["logs", "Логи", "file"],
    ["backup", "Бэкап", "db"]
  ];

  function viewAdmin(section) {
    const u = me();
    if (!u || u.role !== "admin") {
      return `<div class="page" style="max-width:520px;margin-top:16vh"><div class="panel"><div class="panel-body" style="text-align:center"><h1 style="font-size:24px">Доступ только для админа</h1><p class="muted" style="margin:8px 0 16px">Войдите как admin@zyx.ai.</p><a class="btn primary" href="#/login">Войти</a></div></div></div>`;
    }
    return `<div class="admin-shell">
      <aside class="admin-nav" id="admin-nav">
        <a class="logo" href="#/" style="margin:4px 8px 18px"><span class="mark">Z</span> ZYX <span class="badge red">admin</span></a>
        ${ADMIN_NAV.map(([id, label, ic]) => `<a class="side-link ${section === id ? "on" : ""}" href="#/admin/${id}">${icon(ic)} ${label}</a>`).join("")}
        <div style="border-top:1px solid var(--line);margin:12px 0"></div>
        <a class="side-link" href="#/app">${icon("chat")} В чат</a>
        <a class="side-link" href="#/settings">${icon("settings")} Настройки</a>
      </aside>
      <main class="admin-main">
        <div style="display:flex;align-items:center;gap:10px">
          <button class="iconbtn mobile-only" data-act="admin-menu">${icon("menu")}</button>
          <div><h1>${h((ADMIN_NAV.find((x) => x[0] === section) || [0, "Админка"])[1])}</h1><div class="admin-sub">Полный контроль над ZYX · демо-режим</div></div>
          <div style="margin-left:auto;display:flex;gap:8px"><span class="pill ${S.admin.globalUnlimited ? "green" : ""}">${S.admin.globalUnlimited ? "лимиты сняты" : "лимиты вкл"}</span><a class="btn sm" href="#/app">Чат</a></div>
        </div>
        ${adminSection(section)}
      </main>
    </div>`;
  }

  function adminSection(section) {
    const u = me();
    if (section === "dashboard") {
      const msgs = S.chats.reduce((s, c) => s + c.messages.length, 0);
      const paid = S.users.filter((x) => x.plan !== "free").length;
      const mrr = S.users.reduce((s, x) => s + (x.plan === "free" ? 0 : planPrice(x.plan)), 0);
      return `<div class="stat-grid">
        <div class="stat"><span>Пользователи</span><b>${fmt(S.users.length)}</b><em>${S.users.filter((x) => x.banned).length} заблокировано</em></div>
        <div class="stat"><span>Сообщения</span><b>${fmt(msgs)}</b><em>во всех чатах</em></div>
        <div class="stat"><span>Платные</span><b>${fmt(paid)}</b><em>${S.users.length ? Math.round(paid / S.users.length * 100) : 0}% конверсия</em></div>
        <div class="stat"><span>MRR</span><b>$${fmt(mrr)}</b><em>демо-биллинг</em></div>
      </div>
      <div style="display:grid;grid-template-columns:1.2fr .8fr;gap:14px" class="dash-grid">
        <div class="panel"><div class="panel-head"><h2>Последние действия</h2><a class="ctx-link" href="#/admin/logs">Все логи ${icon("chev")}</a></div><div class="panel-body" style="padding:0">
          <table class="table"><tbody>${(S.admin.audit.slice(0, 8).map((a) => `<tr><td>${h(a.text)}</td><td style="text-align:right;color:var(--muted);white-space:nowrap">${timeAgo(a.t)}</td></tr>`).join("")) || `<tr><td class="muted">Пока пусто</td></tr>`}</tbody></table>
        </div></div>
        <div class="panel"><div class="panel-head"><h2>Состояние</h2></div><div class="panel-body">
          ${[["Модели", allModels().filter((m) => m.enabled).length + " / " + MODELS.length], ["Глобальный безлимит", S.admin.globalUnlimited ? "включён" : "выключен"], ["Модерация", S.admin.moderation.enabled ? "включена" : "выключена"], ["Регистрация", S.admin.flags.signup ? "открыта" : "закрыта"], ["Техработы", S.admin.maintenance ? "да" : "нет"]].map(([k, v]) => `<div class="toggle"><div class="t"><b>${k}</b></div><span class="pill">${v}</span></div>`).join("")}
        </div></div>
      </div>`;
    }

    if (section === "users") {
      return `<div class="toolbar"><input class="input grow" id="user-search" placeholder="Поиск по email или имени" oninput="window.__zyxUserSearch(this.value)"><span class="badge">${S.users.length} всего</span><button class="btn sm" data-act="export-data">${icon("download")} Экспорт</button></div>
        <div class="panel"><div class="panel-body" style="padding:0;overflow:auto"><table class="table" id="users-table">
          <thead><tr><th>Пользователь</th><th>Тариф</th><th>Лимиты</th><th>Использовано</th><th>Статус</th><th></th></tr></thead>
          <tbody>${S.users.map(userRow).join("")}</tbody>
        </table></div></div>`;
    }

    if (section === "models") {
      return `<div class="panel"><div class="panel-body" style="padding:0"><table class="table">
        <thead><tr><th>Модель</th><th>Тариф</th><th>Контекст</th><th>Вкл.</th><th></th></tr></thead><tbody>
        ${allModels().map((m) => `<tr>
          <td><b>${h(m.name)}</b><div class="hint">${h(m.tagline)}</div></td>
          <td><select class="input" style="height:32px" data-model-tier="${m.id}">${["free", "pro", "max"].map((t) => `<option value="${t}" ${m.tier === t ? "selected" : ""}>${tierName(t)}</option>`).join("")}</select></td>
          <td><input class="input" style="height:32px;width:120px" type="number" step="1024" value="${m.ctx}" data-model-ctx="${m.id}"></td>
          <td><button class="switch ${m.enabled ? "on" : ""}" data-act="toggle-model" data-id="${m.id}" aria-label="Включить"></button></td>
          <td class="actions"><button class="btn sm" data-act="edit-model" data-id="${m.id}">${icon("edit")}</button></td>
        </tr>`).join("")}
        </tbody></table></div></div>
        <div class="hint" style="margin-top:10px">Изменения контекста и тарифа применяются сразу. Полное отключение скрывает модель у всех.</div>`;
    }

    if (section === "plans") {
      return `<div class="stat-grid">${["free", "pro", "max"].map((id) => {
        const p = PLANS[id], l = planLimits(id);
        return `<div class="stat"><span>${p.name}</span><b>$${planPrice(id)}</b><em>${fmt(l.h5)} / 5ч · ${fmt(l.week)} / нед</em></div>`;
      }).join("")}</div>
      <div class="panel"><div class="panel-body">
        <table class="table"><thead><tr><th>Тариф</th><th>Цена $</th><th>5 часов</th><th>Неделя</th><th>Контекст</th><th></th></tr></thead><tbody>
        ${["free", "pro", "max"].map((id) => { const l = planLimits(id); return `<tr>
          <td><b>${PLANS[id].name}</b></td>
          <td><input class="input" style="height:32px;width:80px" type="number" min="0" value="${planPrice(id)}" data-plan-price="${id}"></td>
          <td><input class="input" style="height:32px;width:100px" type="number" value="${l.h5}" data-plan-h5="${id}"></td>
          <td><input class="input" style="height:32px;width:110px" type="number" value="${l.week}" data-plan-week="${id}"></td>
          <td><input class="input" style="height:32px;width:120px" type="number" step="1024" value="${l.context}" data-plan-ctx="${id}"></td>
          <td class="actions"><button class="btn sm primary" data-act="save-plan" data-id="${id}">Сохранить</button></td>
        </tr>`; }).join("")}
        </tbody></table>
      </div></div>`;
    }

    if (section === "limits") {
      return `<div class="panel"><div class="panel-head"><h2>Глобальные лимиты</h2></div><div class="panel-body">
        <div class="toggle"><div class="t"><b>Снять все лимиты</b><span>Действует на всех пользователей, включая Free</span></div><button class="switch ${S.admin.globalUnlimited ? "on" : ""}" data-act="toggle-global-unlimited"></button></div>
        <div class="toggle"><div class="t"><b>Технические работы</b><span>Чат закрыт для всех, кроме админа</span></div><button class="switch ${S.admin.maintenance ? "on" : ""}" data-act="toggle-maintenance"></button></div>
        <div class="toggle"><div class="t"><b>Регистрация</b><span>Разрешить создание новых аккаунтов</span></div><button class="switch ${S.admin.flags.signup ? "on" : ""}" data-act="toggle-signup"></button></div>
        <div class="toggle"><div class="t"><b>Свои API-ключи</b><span>Пользователи могут подключать свои модели</span></div><button class="switch ${S.admin.flags.apiKeys ? "on" : ""}" data-act="toggle-apikeys"></button></div>
        <div class="toggle"><div class="t"><b>ZYX Code</b><span>Доступ к приложению для Pro и Max</span></div><button class="switch ${S.admin.flags.zyxCode ? "on" : ""}" data-act="toggle-code"></button></div>
      </div></div>
      <div class="panel" style="margin-top:14px"><div class="panel-head"><h2>Лимиты по умолчанию</h2><span class="hint">меняются в разделе «Тарифы»</span></div><div class="panel-body">
        <div class="limits-grid" style="grid-template-columns:repeat(3,1fr)">${["free", "pro", "max"].map((id) => { const l = planLimits(id); return `<div style="border:1px solid var(--line);border-radius:10px;padding:12px"><b>${PLANS[id].name}</b><div style="margin-top:6px">5 ч: ${fmt(l.h5)}</div><div>Неделя: ${fmt(l.week)}</div><div>Контекст: ${fmt(l.context / 1000)}K</div></div>`; }).join("")}</div>
      </div></div>`;
    }

    if (section === "moderation") {
      const md = S.admin.moderation;
      return `<div class="panel"><div class="panel-head"><h2>Правила</h2><span class="badge ${md.enabled ? "green" : "red"}">${md.enabled ? "включена" : "выключена"}</span></div><div class="panel-body">
        <div class="toggle"><div class="t"><b>Модерация</b><span>Главный выключатель</span></div><button class="switch ${md.enabled ? "on" : ""}" data-act="toggle-mod"></button></div>
        <div class="toggle"><div class="t"><b>18+</b><span>Порнография и эротика</span></div><button class="switch ${md.block18 ? "on" : ""}" data-act="toggle-mod18"></button></div>
        <div class="toggle"><div class="t"><b>Опасное и незаконное</b><span>Оружие, наркотики, насилие</span></div><button class="switch ${md.blockIllegal ? "on" : ""}" data-act="toggle-modillegal"></button></div>
        <div class="toggle"><div class="t"><b>Читы и взлом</b><span>Обход защиты, стилеры, DDoS</span></div><button class="switch ${md.blockCheat ? "on" : ""}" data-act="toggle-modcheat"></button></div>
        <div class="field" style="margin-top:14px"><label>Свои запрещённые слова (через запятую)</label><textarea class="input" id="mod-custom">${h(md.custom)}</textarea></div>
        <div style="margin-top:10px"><button class="btn sm" data-act="save-mod">Сохранить слова</button></div>
      </div></div>
      <div class="panel" style="margin-top:14px"><div class="panel-head"><h2>Журнал блокировок</h2><span class="badge">${S.admin.modlog.length}</span></div><div class="panel-body" style="padding:0">
        <table class="table"><tbody>${S.admin.modlog.slice(0, 20).map((l) => `<tr><td><b>${h(l.email)}</b><div class="hint">${h(l.text)}</div></td><td style="color:var(--red);font-size:12px">${h(l.reason)}</td><td style="color:var(--muted);white-space:nowrap">${timeAgo(l.t)}</td></tr>`).join("") || `<tr><td class="muted">Пока пусто</td></tr>`}</tbody></table>
      </div></div>`;
    }

    if (section === "keys") {
      return `<div class="panel"><div class="panel-head"><h2>Провайдер по умолчанию</h2><span class="badge ${S.keys.apiKey ? "green" : ""}">${S.keys.apiKey ? "активен" : "не задан"}</span></div><div class="panel-body">
        <p class="hint" style="margin-bottom:12px">Используется для всех пользователей, у кого не задан свой ключ.</p>
        <div class="form-grid">
          <div class="field full"><label>Base URL</label><input class="input" id="admin-key-url" value="${h(S.keys.baseUrl)}" placeholder="https://api.example.com/v1"></div>
          <div class="field"><label>API-ключ</label><input class="input" id="admin-key-token" type="password" value="${h(S.keys.apiKey)}" placeholder="sk-…"></div>
          <div class="field"><label>Модель</label><input class="input" id="admin-key-model" value="${h(S.keys.model)}"></div>
        </div>
        <div style="margin-top:14px"><button class="btn primary" data-act="save-keys">Сохранить</button></div>
        <div class="hint" style="margin-top:10px">Ключ хранится в localStorage этого браузера. Для продакшена нужен сервер и шифрование.</div>
      </div></div>`;
    }

    if (section === "broadcast") {
      return `<div class="panel"><div class="panel-head"><h2>Объявление</h2></div><div class="panel-body">
        <div class="field"><label>Текст для всех пользователей</label><textarea class="input" id="broadcast-text" placeholder="Например: сегодня вышла ZYX 2.3">${h(S.admin.announcement)}</textarea></div>
        <div style="display:flex;gap:8px;margin-top:12px"><button class="btn primary" data-act="send-broadcast">${icon("broadcast")} Отправить</button><button class="btn" data-act="clear-broadcast">Очистить</button></div>
      </div></div>`;
    }

    if (section === "logs") {
      return `<div class="panel"><div class="panel-head"><h2>Аудит</h2><button class="btn sm" data-act="clear-logs">Очистить</button></div><div class="panel-body" style="padding:0">
        <table class="table"><tbody>${S.admin.audit.slice(0, 60).map((l) => `<tr><td>${h(l.text)}</td><td style="text-align:right;color:var(--muted);white-space:nowrap">${fmtDate(l.t)} ${fmtTime(l.t)}</td></tr>`).join("") || `<tr><td class="muted">Пока пусто</td></tr>`}</tbody></table>
      </div></div>`;
    }

    if (section === "backup") {
      return `<div class="panel"><div class="panel-head"><h2>Экспорт и восстановление</h2></div><div class="panel-body">
        <p class="hint" style="margin-bottom:12px">Полный снимок состояния: пользователи, чаты, настройки, лимиты.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-act="export-data">${icon("download")} Скачать JSON</button><button class="btn" data-act="import-data">${icon("upload")} Импорт</button><button class="btn danger" data-act="reset-all">${icon("refresh")} Сброс</button></div>
        <div class="hint" style="margin-top:12px">Размер состояния: ${(JSON.stringify(S).length / 1024).toFixed(1)} КБ</div>
      </div></div>`;
    }
    return "";
  }

  function userRow(u) {
    const lim = effectiveLimits(u);
    const un = u.unlimited || S.admin.globalUnlimited;
    return `<tr data-user-row="${u.id}" data-search="${h((u.name + " " + u.email).toLowerCase())}">
      <td><b>${h(u.name)}</b><div class="hint">${h(u.email)}</div></td>
      <td><select class="input" style="height:30px;font-size:12px" data-act="user-plan" data-id="${u.id}">${["free", "pro", "max"].map((p) => `<option value="${p}" ${u.plan === p ? "selected" : ""}>${tierName(p)}</option>`).join("")}</select></td>
      <td>${un ? `<span class="pill green">∞</span>` : `<span class="hint">${fmt(lim.h5)} / ${fmt(lim.week)}</span>`}<div><button class="btn sm ghost" style="height:22px;font-size:11px;padding:0 6px" data-act="edit-user-limits" data-id="${u.id}">изменить</button></div></td>
      <td class="hint">${fmt(usage5h(u))} / 5ч<div>${fmt(usageWeek(u))} / нед</div></td>
      <td>${u.banned ? `<span class="pill red">бан</span>` : `<span class="pill green">активен</span>`}${u.role === "admin" ? ` <span class="pill accent">admin</span>` : ""}</td>
      <td class="actions"><button class="btn sm" data-act="toggle-unlimited" data-id="${u.id}" title="Безлимит">${icon("zap")}</button><button class="btn sm" data-act="toggle-ban" data-id="${u.id}" title="Бан">${icon("lock")}</button><button class="btn sm danger" data-act="delete-user" data-id="${u.id}" title="Удалить">${icon("trash")}</button></td>
    </tr>`;
  }

  /* ---------- actions ---------- */
  function audit(text) { S.admin.audit.unshift({ t: now(), text }); if (S.admin.audit.length > 200) S.admin.audit.length = 200; }

  function handleAct(act, el) {
    const u = me();
    switch (act) {
      case "toggle-theme":
        S.settings.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        save(); applySettings(); render(); break;
      case "set-theme": S.settings.theme = el.dataset.v; save(); applySettings(); render(); break;
      case "set-lang": {
        S.settings.lang = el.dataset.v; save();
        if (window.ZYXI18N) window.ZYXI18N.set(el.dataset.v);
        render(); toast("Language updated");
        break;
      }
      case "set-accent": S.settings.accent = el.dataset.v; save(); applySettings(); render(); toast("Акцент обновлён"); break;
      case "set-palette": {
        const p = PALETTES.find((x) => x.id === el.dataset.v) || PALETTES[0];
        S.settings.palette = p.id; S.settings.accent = p.c[1]; S.settings.accent2 = p.c[2];
        if (p.id !== "night") S.settings.theme = "dark";
        save(); applySettings(); render(); toast("Тема: " + p.name);
        break;
      }
      case "set-glass": S.settings.glass = +el.value; save(); applySettings(); $$(".toggle .t span").forEach(() => {}); render(); break;
      case "set-radius": S.settings.radius = +el.value; save(); applySettings(); render(); break;
      case "set-density": S.settings.density = +el.dataset.v; save(); applySettings(); render(); break;
      case "set-fs": S.settings.fs = +el.value; save(); applySettings(); render(); break;

      case "choose-plan": choosePlan(el.dataset.plan); break;
      case "cancel-sub": openModal(`<h2>Отменить подписку?</h2><p>Тариф вернётся на Free, лимиты — к базовым.</p><div class="modal-actions"><button class="btn" data-close>Оставить</button><button class="btn danger" id="confirm-cancel">Отменить</button></div>`);
        $("#confirm-cancel").addEventListener("click", () => { u.plan = "free"; save(); closeModal(); toast("Подписка отменена."); render(); }); break;

      case "new-chat": {
        if (!u) { location.hash = "#/login"; break; }
        const c = { id: uid(), userId: u.id, title: "Новый чат", modelId: (activeChat(u) || {}).modelId || S.settings.defaultModel, createdAt: now(), updatedAt: now(), messages: [] };
        S.chats.push(c); u.activeChat = c.id; save(); closeModal();
        location.hash = "#/app";
        if (location.hash === "#/app") render();
        break;
      }
      case "open-chat": u.activeChat = el.dataset.id; save(); location.hash = "#/app"; render(); break;
      case "send": sendMessage(); break;
      case "suggest": sendMessage(el.dataset.text); break;
      case "attach": { const inp = $("#img-file"); if (inp) inp.click(); break; }
      case "attach-remove": pendingImage = null; updateAttachPreview(); break;
      case "model-menu": openModelMenu(); break;
      case "reason-menu": openReasonMenu(); break;
      case "reason-locked": toast("This level needs a stronger model", "err"); break;
      case "model-status":
        openModal(`<h2>Модель на этом ПК</h2>
          <p>Сайт запускает модель локально, на порту <code>127.0.0.1:7860</code>. Пока сервер выключен, ответы помечаются как «демо».</p>
          <div class="panel" style="margin-top:14px"><div class="panel-body" style="font-size:13.5px;line-height:1.7">
            1. Открой папку ZYX.<br>2. Запусти <b>ZYX Code.bat</b> (или <code>py -3.11 train/server.py</code>).<br>3. Вернись сюда и нажми «Проверить».
          </div></div>
          <div class="modal-actions"><button class="btn" data-close>Закрыть</button><button class="btn primary" data-act="model-retry">Проверить</button></div>`);
        break;
      case "model-retry":
        localUp = null;
        closeModal();
        refreshModelStatus().then(() => toast(localUp ? "Модель подключена" : "Сервер не найден: запусти ZYX Code.bat", localUp ? "ok" : "err"));
        break;
      case "switch-free-model": {
        const u = me(); const chat = activeChat(u);
        if (chat) { chat.modelId = el.dataset.id; u.lastModel = el.dataset.id; save(); }
        closeModal(); render(); break;
      }
      case "rate-msg": {
        const u = me(); if (!u) break;
        const chat = activeChat(u); if (!chat) break;
        const ts = Number(el.dataset.ts);
        const val = Number(el.dataset.v);
        const msg = chat.messages.find((m) => m.ts === ts);
        if (!msg) break;
        msg.rating = msg.rating === val ? 0 : val;
        const prev = chat.messages[chat.messages.length - 2];
        if (LOCAL && msg.rating) {
          fetch(LOCAL + "/api/feedback", {
            method: "POST", headers: { "content-type": "application/json" },
            body: JSON.stringify({ model: msg.modelId, rating: msg.rating, prompt: prev ? prev.text : "", response: msg.text })
          }).catch(() => {});
        }
        save(); render();
        toast(msg.rating ? "Спасибо, это поможет обучить ZYX 3.0" : "Оценка снята");
        break;
      }
      case "copy-msg": {
        const chat = activeChat(u); const msg = chat && chat.messages.find((m) => String(m.ts) === el.dataset.ts);
        if (msg) navigator.clipboard && navigator.clipboard.writeText(msg.text).then(() => toast("Скопировано"));
        break;
      }
      case "regen": regenerate(el.dataset.ts); break;
      case "side-open": $("#side").classList.add("open"); break;
      case "side-close": $("#side").classList.remove("open"); break;
      case "admin-menu": $("#admin-nav").classList.toggle("open"); break;
      case "account-menu": openAccountMenu(); break;
      case "logout": logout(); break;

      case "save-account": saveAccount(); break;
      case "save-keys": saveKeys(); break;
      case "clear-keys": S.keys = { baseUrl: "", apiKey: "", model: "" }; save(); toast("Ключи очищены"); render(); break;
      case "export-data": exportData(); break;
      case "import-data": importData(); break;
      case "clear-chats": openModal(`<h2>Удалить все чаты?</h2><p>История будет стёрта без восстановления.</p><div class="modal-actions"><button class="btn" data-close>Отмена</button><button class="btn danger" id="confirm-clear-chats">Удалить</button></div>`);
        $("#confirm-clear-chats").addEventListener("click", () => { S.chats = S.chats.filter((c) => c.userId !== u.id); save(); closeModal(); toast("Чаты удалены"); location.hash = "#/app"; render(); }); break;
      case "reset-all": openModal(`<h2>Сбросить демо?</h2><p>Все аккаунты, чаты и настройки вернутся к исходным.</p><div class="modal-actions"><button class="btn" data-close>Отмена</button><button class="btn danger" id="confirm-reset">Сбросить</button></div>`);
        $("#confirm-reset").addEventListener("click", () => { localStorage.removeItem(STORE); localStorage.removeItem(SESSION); location.hash = "#/"; location.reload(); }); break;
      case "download-code": downloadCode(); break;

      case "toggle-global-unlimited": S.admin.globalUnlimited = !S.admin.globalUnlimited; audit(S.admin.globalUnlimited ? "Включён глобальный безлимит" : "Выключен глобальный безлимит"); save(); render(); toast(S.admin.globalUnlimited ? "Лимиты сняты для всех" : "Лимиты включены"); break;
      case "toggle-maintenance": S.admin.maintenance = !S.admin.maintenance; audit("Техработы: " + (S.admin.maintenance ? "вкл" : "выкл")); save(); render(); break;
      case "toggle-signup": S.admin.flags.signup = !S.admin.flags.signup; save(); render(); break;
      case "toggle-apikeys": S.admin.flags.apiKeys = !S.admin.flags.apiKeys; save(); render(); break;
      case "toggle-code": S.admin.flags.zyxCode = !S.admin.flags.zyxCode; save(); render(); break;
      case "toggle-model": { const id = el.dataset.id; const cur = (S.admin.modelState[id] || {}).enabled; const on = cur === undefined ? true : cur; S.admin.modelState[id] = Object.assign({}, S.admin.modelState[id], { enabled: !on }); audit("Модель " + id + (on ? " выключена" : " включена")); save(); render(); break; }
      case "edit-model": editModel(el.dataset.id); break;
      case "save-plan": savePlan(el.dataset.id); break;
      case "toggle-mod": S.admin.moderation.enabled = !S.admin.moderation.enabled; save(); render(); break;
      case "toggle-mod18": S.admin.moderation.block18 = !S.admin.moderation.block18; save(); render(); break;
      case "toggle-modillegal": S.admin.moderation.blockIllegal = !S.admin.moderation.blockIllegal; save(); render(); break;
      case "toggle-modcheat": S.admin.moderation.blockCheat = !S.admin.moderation.blockCheat; save(); render(); break;
      case "save-mod": S.admin.moderation.custom = $("#mod-custom").value; save(); toast("Правила сохранены"); break;
      case "send-broadcast": S.admin.announcement = $("#broadcast-text").value; audit("Рассылка: " + S.admin.announcement.slice(0, 60)); save(); toast("Объявление отправлено всем пользователям"); break;
      case "clear-broadcast": S.admin.announcement = ""; save(); render(); break;
      case "clear-logs": S.admin.audit = []; save(); render(); break;
      case "toggle-unlimited": { const x = S.users.find((z) => z.id === el.dataset.id); if (x) { x.unlimited = !x.unlimited; audit("Безлимит для " + x.email + ": " + (x.unlimited ? "вкл" : "выкл")); save(); render(); } break; }
      case "toggle-ban": { const x = S.users.find((z) => z.id === el.dataset.id); if (x && x.role !== "admin") { x.banned = !x.banned; audit((x.banned ? "Забанен " : "Разбанен ") + x.email); save(); render(); } else toast("Админа нельзя забанить", "err"); break; }
      case "delete-user": { const x = S.users.find((z) => z.id === el.dataset.id); if (!x) break; if (x.role === "admin") { toast("Админа нельзя удалить", "err"); break; } openModal(`<h2>Удалить ${h(x.email)}?</h2><p>Аккаунт и все чаты будут удалены.</p><div class="modal-actions"><button class="btn" data-close>Отмена</button><button class="btn danger" id="confirm-del-user">Удалить</button></div>`); $("#confirm-del-user").addEventListener("click", () => { S.users = S.users.filter((z) => z.id !== x.id); S.chats = S.chats.filter((c) => c.userId !== x.id); audit("Удалён пользователь " + x.email); save(); closeModal(); render(); }); break; }
      case "edit-user-limits": editUserLimits(el.dataset.id); break;
      default: break;
    }
  }

  function choosePlan(planId) {
    const u = me();
    if (!planId) return;
    if (!u) { location.hash = "#/register"; return; }
    if (u.plan === planId) { toast("Этот тариф уже активен"); return; }
    if (planId === "free") { u.plan = "free"; save(); toast("Вы на Free"); location.hash = "#/app"; render(); return; }
    const p = planById(planId);
    openModal(`<h2>Оформление ${p.name}</h2><p>Демо-оплата: реальные деньги не списываются.</p>
      <div class="panel" style="margin-top:14px"><div class="panel-body" style="display:flex;align-items:center;justify-content:space-between"><div><b>${p.name}</b><div class="hint">${fmt(planLimits(planId).h5)} / 5 ч · ${fmt(planLimits(planId).week)} / нед · ${fmt(planLimits(planId).context / 1000)}K</div></div><div style="font-size:26px;font-weight:700">$${planPrice(planId)}</div></div></div>
      <div class="modal-actions"><button class="btn" data-close>Отмена</button><button class="btn primary" id="pay-btn">Оплатить $${planPrice(planId)}</button></div>`);
    $("#pay-btn").addEventListener("click", () => { u.plan = planId; u.unlimited = false; audit("Подписка " + p.name + " для " + u.email); save(); closeModal(); toast("Тариф " + p.name + " активирован"); location.hash = "#/app"; render(); });
  }

  function openModelMenu() {
    const u = me();
    if (!u) return;
    const allowed = allowedModels(u);
    const chat = activeChat(u);
    openModal(`<h2>Выбор модели</h2><p>Каждая следующая умнее и держит больше контекста.</p>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
        ${allModels().map((m) => {
          const ok = allowed.some((x) => x.id === m.id);
          return `<button class="mock-item ${chat && chat.modelId === m.id ? "on" : ""}" style="height:auto;padding:12px;justify-content:flex-start" data-act="pick-model" data-id="${m.id}" data-locked="${ok ? "0" : "1"}">
            <span class="dot" style="background:${m.accent};color:#fff">${m.short}</span>
            <span style="text-align:left;flex:1"><b style="display:block;color:var(--text);font-size:13.5px">${h(m.name)}</b><span style="font-size:11.5px">${h(m.tagline)} · ${fmt(m.ctx / 1000)}K</span></span>
            ${ok ? (chat && chat.modelId === m.id ? `<span class="pill green">выбрана</span>` : `<span class="pill">${tierName(m.tier)}</span>`) : `<span class="pill gold">${tierName(m.tier)} · пробно</span>`}
          </button>`;
        }).join("")}
      </div>`);
  }

  function openReasonMenu() {
    const u = me();
    if (!u) return;
    const chat = activeChat(u);
    if (!chat) { toast("Start a chat first", "err"); return; }
    const cur = (chat && chat.reasoning) || u.reasoning || S.settings.reasoning || "auto";
    const mdl = chat ? chatModel(chat) : modelById(u.lastModel || S.settings.defaultModel);
    const levels = allowedReasoning(mdl);
    openModal(`<h2>Reasoning level</h2><p>${h(mdl.name)} supports ${levels.length - 1} levels. Higher levels think longer and answer better.</p>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
        ${Object.entries(REASONING).map(([id, r]) => {
          const ok = levels.some(([x]) => x === id);
          return `<button class="mock-item ${cur === id ? "on" : ""}" style="height:auto;padding:12px;justify-content:flex-start;${ok ? "" : "opacity:.45"}" data-act="${ok ? "pick-reason" : "reason-locked"}" data-id="${id}">
            <span class="dot" style="width:10px;height:10px;border-radius:50%;background:${cur === id ? "var(--accent)" : "var(--line-2)"}"></span>
            <span style="text-align:left;flex:1"><b style="display:block;color:var(--text);font-size:13.5px">${r.label}</b><span style="font-size:11.5px">${ok ? r.hint : "Not available on " + h(mdl.name)}</span></span>
            ${cur === id ? `<span class="pill green">selected</span>` : ""}
          </button>`;
        }).join("")}
      </div>`);
  }

  function regenerate(ts) {
    const u = me(); if (!u) return;
    const chat = activeChat(u); if (!chat) return;
    const idx = chat.messages.findIndex((m) => String(m.ts) === ts);
    if (idx < 0) return;
    chat.messages.splice(idx);
    const model = chatModel(chat);
    save(); render();
    const lastUser = [...chat.messages].reverse().find((m) => m.role === "user");
    busy = true;
    generate(lastUser ? lastUser.text : "", chat, model, chat.reasoning || "auto").then((reply) => {
      chat.messages.push({ role: "assistant", text: reply, ts: now(), modelId: model.id, tokens: tokensOf(reply) });
      save(); busy = false; render();
    });
  }

  function logout() { S.session = null; localStorage.removeItem(SESSION); save(); location.hash = "#/"; render(); toast("Вы вышли"); }

  function saveAccount() {
    const u = me(); if (!u) return;
    const name = $("#acc-name").value.trim(), email = $("#acc-email").value.trim(), p1 = $("#acc-pass").value, p2 = $("#acc-pass2").value;
    if (!name || !email) { toast("Заполните имя и email", "err"); return; }
    if (S.users.some((x) => x.id !== u.id && x.email.toLowerCase() === email.toLowerCase())) { toast("Email занят", "err"); return; }
    u.name = name; u.email = email;
    if (p1) { if (p1 !== p2) { toast("Пароли не совпадают", "err"); return; } if (p1.length < 6) { toast("Пароль слишком короткий", "err"); return; } sha(p1).then((ph) => { u.pass = ph; save(); toast("Профиль сохранён"); render(); }); return; }
    save(); toast("Профиль сохранён"); render();
  }

  function saveKeys() {
    const url = ($("#key-url") || $("#admin-key-url") || {}).value;
    const tok = ($("#key-token") || $("#admin-key-token") || {}).value;
    const mdl = ($("#key-model") || $("#admin-key-model") || {}).value;
    if (url !== undefined) S.keys.baseUrl = url.trim();
    if (tok !== undefined) S.keys.apiKey = tok.trim();
    if (mdl !== undefined) S.keys.model = mdl.trim();
    save(); toast("Ключи сохранены"); render();
  }

  function editModel(id) {
    const m = allModels().find((x) => x.id === id);
    openModal(`<h2>${h(m.name)}</h2><p>Название, тариф и контекст.</p>
      <div class="form-grid" style="margin-top:14px">
        <div class="field full"><label>Название</label><input class="input" id="em-name" value="${h(m.name)}"></div>
        <div class="field"><label>Тариф</label><select class="input" id="em-tier">${["free", "pro", "max"].map((t) => `<option value="${t}" ${m.tier === t ? "selected" : ""}>${tierName(t)}</option>`).join("")}</select></div>
        <div class="field"><label>Контекст</label><input class="input" id="em-ctx" type="number" step="1024" value="${m.ctx}"></div>
        <div class="field full"><label>Описание</label><textarea class="input" id="em-desc">${h(m.desc)}</textarea></div>
      </div>
      <div class="modal-actions"><button class="btn" data-close>Отмена</button><button class="btn primary" id="save-model">Сохранить</button></div>`);
    $("#save-model").addEventListener("click", () => { S.admin.modelState[id] = Object.assign({}, S.admin.modelState[id], { name: $("#em-name").value, tier: $("#em-tier").value, ctx: +$("#em-ctx").value, desc: $("#em-desc").value }); audit("Изменена модель " + id); save(); closeModal(); render(); });
  }

  function savePlan(id) {
    const price = +($(`[data-plan-price="${id}"]`) || {}).value;
    const h5 = +($(`[data-plan-h5="${id}"]`) || {}).value;
    const week = +($(`[data-plan-week="${id}"]`) || {}).value;
    const context = +($(`[data-plan-ctx="${id}"]`) || {}).value;
    S.admin.planLimits[id] = Object.assign({}, S.admin.planLimits[id], { price, h5, week, context });
    audit("Обновлён тариф " + id); save(); toast("Тариф сохранён"); render();
  }

  function editUserLimits(id) {
    const x = S.users.find((z) => z.id === id); if (!x) return;
    const lim = effectiveLimits(x);
    openModal(`<h2>Лимиты ${h(x.email)}</h2><p>Персональные значения поверх тарифа.</p>
      <div class="form-grid" style="margin-top:12px">
        <div class="field"><label>5 часов</label><input class="input" id="ul-h5" type="number" value="${lim.h5}"></div>
        <div class="field"><label>Неделя</label><input class="input" id="ul-week" type="number" value="${lim.week}"></div>
        <div class="field"><label>Контекст</label><input class="input" id="ul-ctx" type="number" value="${lim.context}"></div>
      </div>
      <div class="toggle" style="margin-top:8px"><div class="t"><b>Безлимит</b><span>Игнорировать все лимиты</span></div><button class="switch ${x.unlimited ? "on" : ""}" id="ul-unlimited"></button></div>
      <div class="modal-actions"><button class="btn" data-close>Отмена</button><button class="btn primary" id="ul-save">Сохранить</button></div>`);
    let un = x.unlimited;
    $("#ul-unlimited").addEventListener("click", (e) => { un = !un; e.currentTarget.classList.toggle("on", un); });
    $("#ul-save").addEventListener("click", () => { x.limits = { h5: +$("#ul-h5").value, week: +$("#ul-week").value, context: +$("#ul-ctx").value }; x.unlimited = un; audit("Лимиты " + x.email + " обновлены"); save(); closeModal(); toast("Лимиты сохранены"); render(); });
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "zyx-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    a.click(); URL.revokeObjectURL(a.href); toast("Экспорт готов");
  }
  function importData() {
    const inp = document.createElement("input");
    inp.type = "file"; inp.accept = "application/json";
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const j = JSON.parse(r.result);
          if (!j.users || !j.chats) throw new Error("Неверный формат");
          S = j; localStorage.setItem(STORE, JSON.stringify(S)); toast("Импорт выполнен"); render();
        } catch (e) { toast("Ошибка импорта: " + e.message, "err"); }
      };
      r.readAsText(f);
    };
    inp.click();
  }
  function downloadCode() {
    const u = me();
    if (!u || u.plan === "free") { toast("ZYX Code доступен на Pro и Max", "err"); return; }
    const a = document.createElement("a");
    a.href = "ZYX-Code.zip";
    a.download = "ZYX-Code.zip";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast("Скачивание ZYX Code: распакуй архив и запусти Start ZYX.bat");
  }

  /* ---------- global events ---------- */
  document.addEventListener("click", (e) => {
    const close = e.target.closest("[data-close]");
    if (close && !e.target.closest("[data-act]")) { closeModal(); return; }
    const go = e.target.closest("[data-go]");
    if (go) { location.hash = go.dataset.go; return; }
    const el = e.target.closest("[data-act]");
    if (!el) return;
    if (el.tagName === "SELECT" || el.tagName === "INPUT") return;
    e.preventDefault();
    handleAct(el.dataset.act, el);
  });

  // sliders / selects / inputs needing live change
  document.addEventListener("input", (e) => {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    if (el.dataset.act === "set-glass") { S.settings.glass = +el.value; document.documentElement.style.setProperty("--blur", el.value + "px"); save(); }
    if (el.dataset.act === "set-radius") { S.settings.radius = +el.value; document.documentElement.style.setProperty("--radius", el.value + "px"); save(); }
    if (el.dataset.act === "set-fs") { S.settings.fs = +el.value; document.documentElement.style.setProperty("--fs", el.value + "px"); save(); }
  });
  document.addEventListener("change", (e) => {
    const el = e.target.closest("[data-model-ctx]");
    if (el) { const id = el.dataset.modelCtx; S.admin.modelState[id] = Object.assign({}, S.admin.modelState[id], { ctx: +el.value }); save(); toast("Контекст модели обновлён"); return; }
    const tr = e.target.closest("[data-model-tier]");
    if (tr) { const id = tr.dataset.modelTier; S.admin.modelState[id] = Object.assign({}, S.admin.modelState[id], { tier: tr.value }); save(); toast("Тариф модели обновлён"); return; }
    const up = e.target.closest("[data-act='user-plan']");
    if (up) { const x = S.users.find((z) => z.id === up.dataset.id); if (x) { x.plan = up.value; audit("Тариф " + x.email + " → " + up.value); save(); render(); } return; }
  });

  window.addEventListener("hashchange", () => { closeModal(); render(); });
  window.addEventListener("resize", () => { $$(".side.open, .admin-nav.open").forEach((x) => x.classList.remove("open")); });

  document.addEventListener("submit", (e) => {
    if (e.target.id === "login-form") {
      e.preventDefault();
      const f = e.target;
      doLogin(f.email.value, f.password.value);
    }
    if (e.target.id === "register-form") {
      e.preventDefault();
      const f = e.target;
      doRegister(f.name.value.trim(), f.email.value.trim(), f.password.value);
    }
  });

  document.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-act='pick-reason']");
    if (!pick) return;
    const u = me(); if (!u) return;
    const chat = activeChat(u);
    const level = pick.dataset.id;
    if (chat) chat.reasoning = level;
    u.reasoning = level;
    S.settings.reasoning = level;
    save(); closeModal(); toast("Reasoning: " + REASONING[level].label); render();
  }, true);

  // pick model from modal
  document.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-act='pick-model']");
    if (pick) {
      const u = me(); const chat = activeChat(u);
      if (chat) {
        chat.modelId = pick.dataset.id;
        u.lastModel = pick.dataset.id;
        save(); closeModal();
        const locked = pick.dataset.locked === "1";
        const left = u.trial ? u.trial.left : TRIAL_PER_DAY;
        toast(locked ? "Модель: " + modelById(pick.dataset.id).name + " (пробно, " + left + " сообщений)" : "Модель: " + modelById(pick.dataset.id).name);
        render();
      }
      return;
    }
    const up = e.target.closest("[data-act='upgrade-model']");
    if (up) { closeModal(); location.hash = "#/pricing"; }
  }, true);

  // user search in admin
  window.__zyxUserSearch = (q) => {
    const t = String(q || "").toLowerCase();
    $$("[data-user-row]").forEach((r) => { r.style.display = !t || (r.dataset.search || "").includes(t) ? "" : "none"; });
  };

  /* ---------- init ---------- */
  async function boot() {
    load();
    await seed();
    await ensureAdmin();
    if (cloudOn() && CLOUD.hasSession()) {
      try {
        const cu = await CLOUD.currentUser();
        if (cu && cu.id) {
          let p = null;
          try { p = await CLOUD.profile(cu.id); } catch (e) { /* offline */ }
          if (!p || !p.banned) adoptCloudUser(cu, p);
        }
      } catch (e) { /* stay local */ }
    }
    if (S.admin.announcement && me() && !sessionStorage.getItem("zyx-ann")) {
      sessionStorage.setItem("zyx-ann", "1");
      setTimeout(() => toast(S.admin.announcement), 600);
    }
    render();
    if (!location.hash) location.replace("#/");
  }
  boot();
})();
