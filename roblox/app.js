/* Roblox clone — application */
(() => {
  "use strict";

  const DATA = window.ROBLOX_DATA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => new Intl.NumberFormat("ru-RU").format(Number(n) || 0);
  const compact = (n) => {
    const v = Number(n) || 0;
    if (v >= 1e9) return (v / 1e9).toFixed(1).replace(".", ",") + " млрд";
    if (v >= 1e6) return (v / 1e6).toFixed(1).replace(".", ",") + " млн";
    if (v >= 1e3) return (v / 1e3).toFixed(1).replace(".", ",") + " тыс.";
    return fmt(v);
  };
  const pct = (n) => Math.round(Number(n) || 0) + "%";
  const dateRu = (iso) => {
    if (!iso) return "—";
    try {
      return new Date(iso).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
    } catch {
      return "—";
    }
  };
  const plural = (n, one, few, many) => {
    const a = Math.abs(n) % 100;
    const b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  };

  /* ---------------- Icons ---------------- */
  const ICONS = {
    home: '<path d="M3 10.7 12 3l9 7.7"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    market: '<path d="M4 7h16l-1.2 13H5.2L4 7Z"/><path d="M8 7V5.5a4 4 0 0 1 8 0V7"/>',
    avatar: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 21c.6-4 3.7-6.5 7.5-6.5s6.9 2.5 7.5 6.5"/>',
    backpack: '<path d="M7 8V6.5a5 5 0 0 1 10 0V8"/><rect x="4" y="8" width="16" height="13" rx="3"/><path d="M9 13h6"/><path d="M9 17h6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 3.4-.2-.1a1.7 1.7 0 0 0-1.9.2 1.7 1.7 0 0 0-.8 1.5v.2h-4v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.8.2l-.2.1L6 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-.9H4v-4h.9a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L6 7l2-3.4.2.1a1.7 1.7 0 0 0 1.9.2 1.7 1.7 0 0 0 .9-1.5V2h4v.4a1.7 1.7 0 0 0 .9 1.5 1.7 1.7 0 0 0 1.9-.2l.1-.1L20 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5.9h.9v4h-.9a1.7 1.7 0 0 0-1.7 1.1Z"/>',
    chevronL: '<path d="m15 18-6-6 6-6"/>',
    chevronR: '<path d="m9 18 6-6-6-6"/>',
    chevronD: '<path d="m6 9 6 6 6-6"/>',
    chevronU: '<path d="m6 15 6-6 6 6"/>',
    arrowR: '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    play: '<path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor" stroke="none"/>',
    heart: '<path d="M12 20.5S3.5 15.6 3.5 9.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.5 2.9c0 6-8.5 10.9-8.5 10.9Z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18"/><path d="M12 8S9 3 6.5 4.5 8 8 12 8Zm0 0s3-5 5.5-3.5S16 8 12 8Z"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.4-3.4 3-5.5 6-5.5s5.6 2.1 6 5.5"/><path d="M16 5.5a3.2 3.2 0 0 1 0 6.2"/><path d="M18 14.7c2 .7 3.4 2.5 3.7 5.3"/>',
    share: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 10.8 7.4-4.3M8.3 13.2l7.4 4.3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M6.5 7l1 13h9l1-13"/><path d="M10 11v6M14 11v6"/>',
    edit: '<path d="M4 20h4l11-11-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.5 3.3 7.6 7.5 9 4.2-1.4 7.5-4.5 7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
    sparkles: '<path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/>',
    tag: '<path d="m20 13-7 7-9-9V4h7l9 9Z"/><circle cx="8" cy="8" r="1.4" fill="currentColor"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>',
    controller: '<path d="M7 8h10a4 4 0 0 1 4 4v3a2.5 2.5 0 0 1-4.3 1.7L15 15H9l-1.7 1.7A2.5 2.5 0 0 1 3 15v-3a4 4 0 0 1 4-4Z"/><path d="M8 11v2M7 12h2M16 11.5h.01M18 13h.01"/>',
    backpack2: '<path d="M7 9V7a5 5 0 0 1 10 0v2"/><rect x="5" y="9" width="14" height="12" rx="3"/><path d="M9 14h6"/>',
    eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    fire: '<path d="M12 22c4 0 7-2.6 7-6.5 0-3.2-2-5.5-3.5-7.5-.5 2-1.7 3-2.5 3C13 8 12.5 4 11 2c.2 3-2 5-3.5 7.5C6.5 11 5 12.9 5 15.5 5 19.4 8 22 12 22Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  };
  function icon(name, cls = "") {
    if (name === "robux") return robuxIcon(cls);
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }
  function robuxIcon(cls = "") {
    return `<svg class="${cls}" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M15.0762 7.29574C15.6479 6.96571 16.3521 6.96571 16.9238 7.29574L23.0762 10.8479C23.6479 11.1779 24 11.7878 24 12.4479V19.5521C24 20.2122 23.6479 20.8221 23.0762 21.1521L16.9238 24.7043C16.3521 25.0343 15.6479 25.0343 15.0762 24.7043L8.92376 21.1521C8.35214 20.8221 8 20.2122 8 19.5521V12.4479C8 11.7878 8.35214 11.1779 8.92376 10.8479L15.0762 7.29574ZM11.9998 13V19C11.9998 19.5523 12.4475 20 12.9998 20H18.9998C19.5521 20 19.9998 19.5523 19.9998 19V13C19.9998 12.4477 19.5521 12 18.9998 12H12.9998C12.4475 12 11.9998 12.4477 11.9998 13Z"/><path d="M13.8556 2.56068C15.1825 1.81311 16.8175 1.81311 18.1444 2.56068L26.8556 7.46819C28.1825 8.21577 29 9.59734 29 11.0925V20.9075C29 22.4027 28.1825 23.7842 26.8556 24.5318L18.1444 29.4393C16.8175 30.1869 15.1825 30.1869 13.8556 29.4393L5.14444 24.5318C3.81746 23.7842 3 22.4027 3 20.9075V11.0925C3 9.59734 3.81746 8.21577 5.14444 7.46819L13.8556 2.56068ZM17.1628 4.30319C16.4452 3.89894 15.5548 3.89894 14.8372 4.30319L6.12611 9.2107C5.41362 9.61209 5 10.336 5 11.0925V20.9075C5 21.664 5.41362 22.3879 6.12611 22.7893L14.8372 27.6968C15.5548 28.1011 16.4452 28.1011 17.1628 27.6968L25.8739 22.7893C26.5864 22.3879 27 21.664 27 20.9075V11.0925C27 10.336 26.5864 9.61209 25.8739 9.2107L17.1628 4.30319Z"/></svg>`;
  }
  const rIcon = (cls = "") => `<span class="r-icon ${cls}">${robuxIcon()}</span>`;
  const verified = `<svg class="verified" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 1.8 2.4 2.1 3.2-.3.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.3L12 22.2l-2.4-2.1-3.2.3-.9-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.3L12 1.8Zm-1.2 13.9 5.6-5.6-1.6-1.6-4 4-1.8-1.8-1.6 1.6 3.4 3.4Z"/></svg>`;

  /* ---------------- Data ---------------- */
  const GAMES = DATA.games || {};
  const GAME_LIST = Object.values(GAMES);
  const CATALOG = DATA.catalog || {};
  const ITEMS = Object.values(CATALOG);
  const SORTS = (DATA.sorts || []).map((s) => ({ ...s, list: (s.games || []).map((id) => GAMES[id]).filter(Boolean) }));
  const AVATARS = DATA.avatars || [];
  const CHARACTERS = DATA.characters || [];
  const ROBUX = DATA.robux || [];
  const BASE_AVATAR = "assets/img/avatars/1.png";

  const SORT_TITLES = {
    "Top Trending": "В тренде",
    "Up-and-Coming": "Восходящие звёзды",
    "Top Playing Now": "Популярно сейчас",
    "Fun with Friends": "Для игры с друзьями",
    "Top Revisited": "Возвращаются в игру",
  };
  const sortTitle = (name) => SORT_TITLES[name] || name || "Подборка";

  const TYPE_GROUP = {
    Hat: "accessories", HairAccessory: "accessories", FaceAccessory: "accessories", NeckAccessory: "accessories",
    ShoulderAccessory: "accessories", FrontAccessory: "accessories", BackAccessory: "accessories", WaistAccessory: "accessories",
    EarAccessory: "accessories", Eyewear: "accessories", EyeAccessory: "accessories", Head: "body", Face: "body", DynamicHead: "body",
    Torso: "body", LeftArm: "body", RightArm: "body", LeftLeg: "body", RightLeg: "body",
    Shirt: "clothing", Pants: "clothing", TShirt: "clothing", Jacket: "clothing", Sweater: "clothing", Shorts: "clothing",
    DressSkirt: "clothing", LeftShoe: "clothing", RightShoe: "clothing", ShirtAccessory: "clothing", PantsAccessory: "clothing",
    TShirtAccessory: "clothing", JacketAccessory: "clothing", SweaterAccessory: "clothing", ShortsAccessory: "clothing",
    DressSkirtAccessory: "clothing", LeftShoeAccessory: "clothing", RightShoeAccessory: "clothing",
    EmoteAnimation: "animations", IdleAnimation: "animations", RunAnimation: "animations", WalkAnimation: "animations",
    JumpAnimation: "animations", FallAnimation: "animations", ClimbAnimation: "animations", SwimAnimation: "animations",
    DeathAnimation: "animations", PoseAnimation: "animations", MoodAnimation: "animations",
    FaceMakeup: "makeup", LipMakeup: "makeup", EyeMakeup: "makeup", EyebrowAccessory: "makeup", EyelashAccessory: "makeup",
    Gear: "accessories", "Type 92": "animations",
  };
  const TYPE_LABEL = {
    Hat: "Шляпа", HairAccessory: "Волосы", FaceAccessory: "Аксессуар для лица", NeckAccessory: "Аксессуар на шею",
    ShoulderAccessory: "Аксессуар на плечо", FrontAccessory: "Аксессуар на грудь", BackAccessory: "Аксессуар на спину",
    WaistAccessory: "Аксессуар на пояс", EarAccessory: "Аксессуар на уши", Eyewear: "Очки", EyeAccessory: "Аксессуар для глаз",
    Head: "Голова", Face: "Лицо", DynamicHead: "Динамическая голова", Torso: "Торс",
    Shirt: "Рубашка", Pants: "Штаны", TShirt: "Футболка", Jacket: "Куртка", Sweater: "Свитер", Shorts: "Шорты",
    DressSkirt: "Платье или юбка", LeftShoe: "Левый ботинок", RightShoe: "Правый ботинок",
    ShirtAccessory: "Рубашка", PantsAccessory: "Штаны", TShirtAccessory: "Футболка", JacketAccessory: "Куртка",
    SweaterAccessory: "Свитер", ShortsAccessory: "Шорты", DressSkirtAccessory: "Платье или юбка",
    LeftShoeAccessory: "Левый ботинок", RightShoeAccessory: "Правый ботинок",
    EmoteAnimation: "Эмоция", IdleAnimation: "Анимация ожидания", RunAnimation: "Анимация бега", WalkAnimation: "Анимация ходьбы",
    JumpAnimation: "Анимация прыжка", FallAnimation: "Анимация падения", ClimbAnimation: "Анимация лазания",
    SwimAnimation: "Анимация плавания", FaceMakeup: "Макияж лица", LipMakeup: "Макияж губ", EyeMakeup: "Макияж глаз",
    Gear: "Снаряжение", "Type 92": "Фон эмоции",
  };
  const typeLabel = (t) => TYPE_LABEL[t] || t || "Предмет";
  const groupOf = (item) => TYPE_GROUP[item.type] || "other";

  const LAYERS = {
    Hat: { top: "1%", left: "27%", width: "46%", z: 9 },
    HairAccessory: { top: "4%", left: "24%", width: "52%", z: 8 },
    FaceAccessory: { top: "23%", left: "33%", width: "34%", z: 9 },
    Eyewear: { top: "24%", left: "34%", width: "32%", z: 9 },
    EyeAccessory: { top: "25%", left: "36%", width: "28%", z: 9 },
    EarAccessory: { top: "22%", left: "28%", width: "44%", z: 8 },
    NeckAccessory: { top: "37%", left: "32%", width: "36%", z: 7 },
    ShoulderAccessory: { top: "36%", left: "16%", width: "68%", z: 7 },
    FrontAccessory: { top: "42%", left: "24%", width: "52%", z: 8 },
    BackAccessory: { top: "36%", left: "20%", width: "60%", z: 1 },
    WaistAccessory: { top: "58%", left: "25%", width: "50%", z: 7 },
    Shirt: { top: "38%", left: "27%", width: "46%", z: 5 },
    ShirtAccessory: { top: "38%", left: "26%", width: "48%", z: 5 },
    TShirt: { top: "38%", left: "27%", width: "46%", z: 5 },
    TShirtAccessory: { top: "38%", left: "26%", width: "48%", z: 5 },
    Jacket: { top: "36%", left: "23%", width: "54%", z: 5 },
    JacketAccessory: { top: "36%", left: "23%", width: "54%", z: 5 },
    Sweater: { top: "37%", left: "24%", width: "52%", z: 5 },
    SweaterAccessory: { top: "37%", left: "24%", width: "52%", z: 5 },
    Pants: { top: "57%", left: "29%", width: "42%", z: 5 },
    PantsAccessory: { top: "57%", left: "28%", width: "44%", z: 5 },
    Shorts: { top: "58%", left: "27%", width: "46%", z: 5 },
    ShortsAccessory: { top: "58%", left: "27%", width: "46%", z: 5 },
    DressSkirt: { top: "52%", left: "22%", width: "56%", z: 5 },
    DressSkirtAccessory: { top: "52%", left: "22%", width: "56%", z: 5 },
    LeftShoe: { top: "86%", left: "26%", width: "22%", z: 6 },
    LeftShoeAccessory: { top: "86%", left: "26%", width: "22%", z: 6 },
    RightShoe: { top: "86%", left: "52%", width: "22%", z: 6 },
    RightShoeAccessory: { top: "86%", left: "52%", width: "22%", z: 6 },
  };

  /* ---------------- State ---------------- */
  const LS = "roblox_sim_v1";
  const DEFAULT_STATE = {
    user: {
      name: "builder_ru",
      displayName: "Builder",
      robux: 2500,
      joined: "2026-11-29T09:00:00.000Z",
      bio: "Исследую миры Roblox и собираю коллекцию предметов.",
      avatarBase: BASE_AVATAR,
      friends: [],
    },
    owned: [],
    characters: [],
    wins: {},
    equipped: {},
    favorites: [],
    recent: [],
    donations: {},
    passes: [],
    purchases: [],
    theme: null,
    grantedFree: false,
    notifications: [],
    myGames: [],
  };
  function deepMerge(a, b) {
    const out = { ...a };
    for (const k of Object.keys(b || {})) {
      if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] && typeof a[k] === "object" && !Array.isArray(a[k])) {
        out[k] = deepMerge(a[k], b[k]);
      } else if (b[k] !== undefined) out[k] = b[k];
    }
    return out;
  }
  let state;
  try {
    state = deepMerge(DEFAULT_STATE, JSON.parse(localStorage.getItem(LS) || "{}"));
  } catch {
    state = { ...DEFAULT_STATE };
  }
  if (!state.notifications || !state.notifications.length) {
    state.notifications = [
      { id: 1, title: "Добро пожаловать в Roblox", text: "Изучайте игры, примеряйте аватары и покупайте предметы.", read: false, icon: "sparkles" },
      { id: 2, title: "Пополните баланс", text: "На странице Robux доступны официальные пакеты.", read: false, icon: "robux" },
    ];
  }
  function save() {
    try {
      localStorage.setItem(LS, JSON.stringify(state));
    } catch {}
  }
  function grantFreeItems() {
    let changed = false;
    for (const it of ITEMS) {
      if (it.price === 0 && it.image && !it.offSale && !state.owned.includes(it.id)) {
        state.owned.push(it.id);
        changed = true;
      }
    }
    if (changed) save();
    state.grantedFree = true;
    save();
  }

  const itemById = (id) => CATALOG[String(id)] || null;
  const gameById = (id) => GAMES[String(id)] || null;
  const avatarById = (id) => AVATARS.find((a) => String(a.id) === String(id)) || null;
  const ownedItems = () => state.owned.map(itemById).filter(Boolean);
  const equippedItems = () =>
    Object.values(state.equipped).map(itemById).filter(Boolean);
  const isOwned = (id) => state.owned.includes(Number(id));
  const isEquipped = (item) => item && Number(state.equipped[item.type]) === Number(item.id);
  const ownItemCount = () => state.owned.length;

  const likePct = (g) => {
    const up = g.upvotes || 0;
    const down = g.downvotes || 0;
    if (up + down > 0) return Math.round((up / (up + down)) * 100);
    return 84 + (Number(g.id) % 14);
  };
  const gameBg = (g) => (g.thumbs && g.thumbs[0]) || g.icon || "";
  const thumbsOf = (g) => {
    const arr = (g.thumbs || []).filter(Boolean);
    return arr.length ? arr : g.icon ? [g.icon] : [];
  };

  /* ---------------- Chrome ---------------- */
  const NAV = [
    { id: "home", href: "#/home", label: "Главная", icon: "home" },
    { id: "discover", href: "#/discover", label: "Обзор", icon: "compass" },
    { id: "charts", href: "#/charts", label: "Графики", icon: "chart" },
    { id: "catalog", href: "#/catalog", label: "Маркетплейс", icon: "market" },
    { id: "avatar", href: "#/avatar", label: "Аватар", icon: "avatar" },
    { id: "inventory", href: "#/inventory", label: "Инвентарь", icon: "backpack" },
    { id: "robux", href: "#/robux", label: "Robux", icon: "robux" },
    { id: "profile", href: "#/profile", label: "Профиль", icon: "users" },
  ];
  function navIcon(name) {
    if (name === "robux") return `<span class="r-icon">${robuxIcon()}</span>`;
    return icon(name);
  }
  function activeNav() {
    const p = (location.hash.replace(/^#\/?/, "").split("?")[0] || "home").split("/")[0];
    if (p === "game" || p === "discover" || p === "search") return p === "search" ? "" : "discover";
    if (p === "item") return "catalog";
    if (p === "user") return "profile";
    return p;
  }
  function renderSidebar() {
    const act = activeNav();
    const comp = GAME_LIST.slice(0, 40);
    $("#sidebar").innerHTML = `
      <div class="nav-group">
        ${NAV.slice(0, 4).map(navBtn(act)).join("")}
      </div>
      <div class="nav-sep"></div>
      <div class="nav-group">
        ${NAV.slice(4).map(navBtn(act)).join("")}
      </div>
      <div class="nav-spacer"></div>
      <div class="side-promo">
        <b>Roblox Plus</b>
        <span>Больше Robux и скидки на предметы</span>
        <a href="#/robux">Подробнее ${icon("arrowR")}</a>
      </div>
    `;
  }
  function navBtn(act) {
    return (n) => `<a class="nav-item ${act === n.id ? "active" : ""}" href="${n.href}">${navIcon(n.icon)}<span>${n.label}</span></a>`;
  }
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const btn = $("#theme-btn");
    if (btn) btn.innerHTML = icon(theme === "dark" ? "sun" : "moon");
  }
  function baseAvatar() {
    return state.user.avatarBase || BASE_AVATAR;
  }
  function refreshChrome() {
    const bal = $("#robux-balance");
    if (bal) bal.textContent = fmt(state.user.robux);
    const av = $("#top-avatar");
    if (av) av.src = baseAvatar();
    const dot = $(".bell-dot");
    if (dot) dot.hidden = !state.notifications.some((n) => !n.read);
    applyTheme(document.documentElement.dataset.theme || "light");
    renderSidebar();
  }
  function closeMenus() {
    const m = $("#account-menu");
    if (m) m.hidden = true;
    const s = $("#search-pop");
    if (s) s.hidden = true;
    $("#sidebar").classList.remove("open");
    $("#sidebar-scrim").hidden = true;
  }
  function openAccountMenu() {
    const m = $("#account-menu");
    if (!m.hidden) {
      m.hidden = true;
      return;
    }
    m.innerHTML = `
      <div class="menu-head">
        <img src="${baseAvatar()}" alt="" onerror="this.src='${BASE_AVATAR}'">
        <div><b>${esc(state.user.displayName)}</b><span>@${esc(state.user.name)}</span></div>
      </div>
      <div class="menu-sep"></div>
      <a class="menu-item" href="#/profile">${icon("users")} Мой профиль</a>
      <a class="menu-item" href="#/avatar">${icon("avatar")} Редактор аватара</a>
      <a class="menu-item" href="#/inventory">${icon("backpack")} Инвентарь</a>
      <a class="menu-item" href="#/robux">${icon("robux")} Купить Robux <b style="margin-left:auto">${fmt(state.user.robux)}</b></a>
      <div class="menu-sep"></div>
      <button class="menu-item" data-act="theme">${icon(document.documentElement.dataset.theme === "dark" ? "sun" : "moon")} ${
      document.documentElement.dataset.theme === "dark" ? "Светлая тема" : "Тёмная тема"
    }</button>
      <button class="menu-item danger" data-act="reset">${icon("trash")} Сбросить прогресс</button>
    `;
    m.hidden = false;
  }
  function openNotifs() {
    const m = $("#account-menu");
    if (!m.hidden) {
      m.hidden = true;
      return;
    }
    m.innerHTML = `
      <div class="menu-head" style="padding:12px 10px 8px">
        <div><b>Уведомления</b><span>${state.notifications.filter((n) => !n.read).length} новых</span></div>
        <button class="btn btn-sm btn-secondary" style="margin-left:auto" data-act="read-all">Прочитать</button>
      </div>
      <div class="menu-sep"></div>
      ${state.notifications
        .slice(0, 12)
        .map(
          (n) => `<div class="notif">
          <span class="n-ico">${n.icon === "robux" ? robuxIcon() : icon(n.icon || "bell")}</span>
          <div><b>${esc(n.title)}</b><span>${esc(n.text)}</span></div>
        </div>`
        )
        .join("")}
    `;
    m.hidden = false;
    state.notifications.forEach((n) => (n.read = true));
    save();
    refreshChrome();
  }
  function notify(title, text, iconName = "bell") {
    state.notifications.unshift({ id: Date.now(), title, text, read: false, icon: iconName });
    state.notifications = state.notifications.slice(0, 30);
    save();
    refreshChrome();
  }

  /* ---------------- Toasts / Modal ---------------- */
  function toast(text, type = "success", ms = 2800) {
    const box = $("#toasts");
    const el = document.createElement("div");
    el.className = "toast " + type;
    el.innerHTML = `<span class="t-ico">${icon(type === "success" ? "check" : "close")}</span><span>${esc(text)}</span>`;
    box.appendChild(el);
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 220);
    }, ms);
  }
  let modal = null;
  function closeModal() {
    if (modal) {
      modal.remove();
      modal = null;
      document.body.classList.remove("no-scroll");
    }
  }
  function openModal(html, opts = {}) {
    closeModal();
    const back = document.createElement("div");
    back.className = "modal-backdrop";
    back.innerHTML = `<div class="modal ${opts.wide ? "wide" : ""}" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(back);
    document.body.classList.add("no-scroll");
    back.addEventListener("click", (e) => {
      if (e.target === back) closeModal();
    });
    modal = back;
    return back;
  }
  function modalHead(title, sub = "") {
    return `<div class="modal-head"><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ""}</div><button class="modal-x" data-close>${icon("close")}</button></div>`;
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeMenus();
    }
  });

  /* ---------------- Shared UI ---------------- */
  function gameCard(g) {
    if (!g) return "";
    const thumb = g.thumbs && g.thumbs[0] ? g.thumbs[0] : g.icon;
    const likes = likePct(g);
    return `<a class="gcard" href="#/game/${g.id}">
      <div class="gthumb">
        <img src="${esc(thumb)}" alt="${esc(g.name)}" loading="lazy">
        <span class="gplay">${icon("play")}</span>
        ${g.playing > 500000 ? `<span class="badge">🔥 Топ</span>` : ""}
      </div>
      <div class="gname">${esc(g.name)}</div>
      <div class="gmeta">
        <span class="vote">${icon("star")} ${likes}%</span>
        <span class="sep"></span>
        <span class="live"><i></i>${compact(g.playing)}</span>
      </div>
    </a>`;
  }
  function railSection(title, games, opts = {}) {
    if (!games || !games.length) return "";
    const id = opts.id || "rail-" + Math.random().toString(36).slice(2);
    return `<section class="section">
      <div class="row-head">
        <h2>${esc(title)}</h2>
        <div class="row-tools">
          ${opts.href ? `<a class="see" href="${opts.href}">Смотреть все ${icon("chevronR")}</a>` : ""}
          <button class="rail-btn" data-rail="left" data-target="${id}" aria-label="Назад">${icon("chevronL")}</button>
          <button class="rail-btn" data-rail="right" data-target="${id}" aria-label="Вперёд">${icon("chevronR")}</button>
        </div>
      </div>
      <div class="rail" id="${id}">${games.map(gameCard).join("")}</div>
    </section>`;
  }
  function itemCard(it) {
    const price = it.offSale || it.price === null ? `<span class="iprice offsale">Не продаётся</span>` : isOwned(it.id) ? `<span class="iprice free">Куплено</span>` : it.price === 0 ? `<span class="iprice free">Бесплатно</span>` : `<span class="iprice">${rIcon("xs")}${fmt(it.price)}</span>`;
    return `<a class="icard" href="#/item/${it.id}">
      <div class="ithumb">
        <img src="${esc(it.image)}" alt="${esc(it.name)}" loading="lazy">
        ${it.limited ? `<span class="badge limited">Limited</span>` : it.limitedUnique ? `<span class="badge limited">Limited Unique</span>` : ""}
        <button class="try-on" data-act="try" data-id="${it.id}">${icon("eye")} Примерить</button>
      </div>
      <div class="iname">${esc(it.name)}</div>
      ${price}
      <div class="icreator">${esc(it.creator || "Roblox")}</div>
    </a>`;
  }
  function characterCard(c) {
    const active = baseAvatar() === c.image;
    const price =
      active ? `<span class="iprice free">Надет</span>`
      : c.price === 0 ? `<span class="iprice free">Бесплатно</span>`
      : c.price !== null && c.price !== undefined ? `<span class="iprice">${rIcon("xs")}${fmt(c.price)}</span>`
      : `<span class="iprice offsale">Не продаётся</span>`;
    return `<a class="icard char-card" href="#/character/${c.id}">
      <div class="ithumb char-thumb">
        <img src="${esc(c.image)}" alt="${esc(c.name)}" loading="lazy">
        ${active ? `<span class="badge blue">Надет</span>` : c.limited ? `<span class="badge limited">Limited</span>` : ""}
      </div>
      <div class="iname">${esc(c.name)}</div>
      ${price}
      <div class="icreator">${esc(c.creator || "Roblox")}</div>
    </a>`;
  }
  function avatarLayers(extra = []) {
    const items = [...equippedItems().filter((x) => x.image), ...extra.filter((x) => x && x.image)];
    return items
      .map((it) => {
        const l = LAYERS[it.type];
        if (!l) return "";
        return `<img class="av-layer" src="${esc(it.image)}" alt="" style="top:${l.top};left:${l.left};width:${l.width};z-index:${l.z}">`;
      })
      .join("");
  }
  function avatarStageHTML(opts = {}) {
    const extra = opts.extra || [];
    const equipped = equippedItems();
    return `<div class="avatar-stage" id="avatar-stage">
      <div class="stage-bg" style="${stageBg() ? "background:" + stageBg() : ""}"></div>
      <img class="avatar-base" src="${baseAvatar()}" alt="Аватар" id="avatar-base-img" onerror="this.onerror=null;this.src='${BASE_AVATAR}'">
      ${avatarLayers(extra)}
      ${
        opts.tools === false
          ? ""
          : `<div class="stage-tools">
        <button class="btn btn-sm" data-act="avatar-random">${icon("sparkles")} Случайный образ</button>
        <button class="btn btn-sm" data-act="avatar-bg">${icon("grid")} Фон</button>
      </div>`
      }
    </div>
    ${opts.noName ? "" : `<div class="avatar-name"><b>${esc(state.user.displayName)}</b><span>${equipped.length} ${plural(equipped.length, "предмет", "предмета", "предметов")}</span></div>`}`;
  }

  /* ---------------- Router ---------------- */
  let heroTimer = null;
  let catalogLimit = 48;
  let discoverLimit = 48;
  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, "") || "home";
    const [pathPart, queryPart] = raw.split("?");
    const parts = pathPart.split("/").filter(Boolean);
    return { parts, q: new URLSearchParams(queryPart || "") };
  }
  function navigate(path) {
    location.hash = path.startsWith("#") ? path : "#" + path;
  }
  function rerender(keepScroll = true) {
    const y = window.scrollY;
    render();
    window.scrollTo(0, keepScroll ? y : 0);
  }
  function render() {
    if (heroTimer) {
      clearInterval(heroTimer);
      heroTimer = null;
    }
    closeMenus();
    const route = parseRoute();
    const root = route.parts[0] || "home";
    let html = "";
    try {
      if (root === "home") html = pageHome();
      else if (root === "discover") html = pageDiscover(route.q);
      else if (root === "charts") html = pageCharts(route.q);
      else if (root === "catalog") html = pageCatalog(route.q);
      else if (root === "item") html = pageItem(route.parts[1]);
      else if (root === "character") html = pageCharacter(route.parts[1]);
      else if (root === "game") html = pageGame(route.parts[1]);
      else if (root === "avatar") html = pageAvatar();
      else if (root === "inventory") html = pageInventory(route.q);
      else if (root === "robux") html = pageRobux();
      else if (root === "profile") html = pageProfile(route.q);
      else if (root === "user") html = pageUser(route.parts[1]);
      else if (root === "search") html = pageSearch(route.q);
      else html = pageNotFound();
    } catch (e) {
      console.error(e);
      html = `<div class="empty"><b>Не удалось открыть страницу</b>${esc(e.message)}</div>`;
    }
    $("#view").innerHTML = `<div class="page">${html}</div>`;
    refreshChrome();
    bindPage();
    window.scrollTo(0, 0);
  }

  /* ---------------- Home ---------------- */
  function pageHome() {
    const topSort = SORTS.find((s) => /Top Playing/i.test(s.name)) || SORTS[0];
    const top = (topSort ? topSort.list : GAME_LIST).slice(0, 4);
    const featured = top[0] || GAME_LIST[0];
    const recent = state.recent.map(gameById).filter(Boolean).slice(0, 12);
    const rows = SORTS.map((s) =>
      railSection(sortTitle(s.name), s.list.slice(0, 12), { href: `#/charts?sort=${encodeURIComponent(s.id)}`, id: "rail-" + s.id })
    ).join("");
    return `
      ${featured ? heroHTML(top, 0) : ""}
      <div class="welcome">
        <div>
          <h1>Добро пожаловать, ${esc(state.user.displayName)}</h1>
          <p>${GAME_LIST.length} игр и ${ITEMS.length} предметов из официального Roblox — в одном месте.</p>
        </div>
        <div class="home-banner">
          <img src="${baseAvatar()}" alt="">
          <div><b>${fmt(state.user.robux)} Robux</b><br><a href="#/robux" style="color:var(--accent)">Пополнить баланс</a></div>
        </div>
      </div>
      ${recent.length ? railSection("Продолжить", recent, { href: "#/profile?tab=recent" }) : ""}
      ${
        CHARACTERS.length
          ? `<section class="section">
              <div class="row-head"><h2>Персонажи Roblox</h2><a class="see" href="#/catalog?cat=characters">Все персонажи ${icon("chevronR")}</a></div>
              <div class="char-rail">${CHARACTERS.slice(0, 7).map(characterCard).join("")}</div>
            </section>`
          : ""
      }
      ${rows}
      ${siteFooter()}
    `;
  }
  function heroHTML(games, idx) {
    const g = games[idx] || games[0];
    if (!g) return "";
    const bg = gameBg(g);
    return `<div class="hero" id="hero">
      <img src="${esc(bg)}" alt="${esc(g.name)}">
      <div class="hero-in">
        <span class="hero-kicker">${icon("fire")} Популярно сейчас</span>
        <h1>${esc(g.name)}</h1>
        <div class="hero-meta">
          <span>${icon("users")} <b>${compact(g.playing)}</b> играют</span>
          <span>${icon("star")} <b>${likePct(g)}%</b> нравится</span>
          <span>${esc(g.genre || "Приключения")}</span>
        </div>
        <p>${esc(g.description || "Присоединяйтесь к миллионам игроков в этом популярном мире Roblox.")}</p>
        <div class="hero-actions">
          <button class="btn btn-white btn-lg" data-act="play" data-id="${g.id}">${icon("play")} Играть</button>
          <a class="btn btn-ghost btn-lg" style="color:#fff;border-color:rgba(255,255,255,.35)" href="#/game/${g.id}">Подробнее</a>
        </div>
      </div>
      <div class="hero-dots">
        ${games.map((x, i) => `<button class="hero-dot ${i === idx ? "active" : ""}" data-act="hero" data-i="${i}" data-ids="${games.map((y) => y.id).join(",")}" aria-label="Слайд ${i + 1}"></button>`).join("")}
      </div>
    </div>`;
  }

  /* ---------------- Discover ---------------- */
  function pageDiscover(q) {
    const genre = q.get("genre") || "";
    const sort = q.get("sort") || "popular";
    const genres = [...new Set(GAME_LIST.map((g) => g.genre).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ru"));
    let list = GAME_LIST.slice();
    if (genre) list = list.filter((g) => g.genre === genre);
    if (sort === "rating") list.sort((a, b) => likePct(b) - likePct(a) || b.playing - a.playing);
    else if (sort === "new") list.sort((a, b) => new Date(b.created || 0) - new Date(a.created || 0));
    else list.sort((a, b) => b.playing - a.playing);
    const shown = list.slice(0, discoverLimit);
    return `
      <div class="page-head">
        <div><h1 class="page-title">Обзор</h1><p class="page-sub">Все игры Roblox: популярные, новые и для игры с друзьями.</p></div>
      </div>
      <div class="filters">
        <a class="chip ${!genre ? "active" : ""}" href="#/discover?sort=${sort}">Все жанры</a>
        ${genres.slice(0, 10).map((g) => `<a class="chip ${genre === g ? "active" : ""}" href="#/discover?genre=${encodeURIComponent(g)}&sort=${sort}">${esc(g)}</a>`).join("")}
        <div style="flex:1"></div>
        <select class="select" id="discover-sort" aria-label="Сортировка">
          <option value="popular" ${sort === "popular" ? "selected" : ""}>Популярные</option>
          <option value="rating" ${sort === "rating" ? "selected" : ""}>С высоким рейтингом</option>
          <option value="new" ${sort === "new" ? "selected" : ""}>Новые</option>
        </select>
      </div>
      <div class="grid-games">
        ${shown.map(gameCard).join("") || `<div class="empty" style="grid-column:1/-1"><b>Ничего не найдено</b>Попробуйте другой жанр.</div>`}
      </div>
      ${list.length > shown.length ? `<div style="text-align:center;margin-top:26px"><button class="btn btn-secondary" data-act="discover-more">Показать ещё</button></div>` : ""}
      ${siteFooter()}
    `;
  }

  /* ---------------- Charts ---------------- */
  function pageCharts(q) {
    const sid = q.get("sort") || (SORTS[0] && SORTS[0].id);
    const sort = SORTS.find((s) => String(s.id) === String(sid)) || SORTS[0];
    if (!sort) return `<div class="empty"><b>Графики недоступны</b></div>`;
    const games = sort.list;
    return `
      <div class="page-head">
        <div><h1 class="page-title">Графики</h1><p class="page-sub">Самые популярные игры Roblox по версии официального рейтинга.</p></div>
      </div>
      <div class="chart-tabs">
        ${SORTS.map((s) => `<a class="chart-tab ${s.id === sort.id ? "active" : ""}" href="#/charts?sort=${encodeURIComponent(s.id)}">${esc(sortTitle(s.name))}</a>`).join("")}
      </div>
      <div class="chart-list">
        ${games
          .map(
            (g, i) => `<a class="chart-row" href="#/game/${g.id}">
          <span class="chart-rank">${i + 1}</span>
          <img class="chart-thumb" src="${esc(gameBg(g))}" alt="" loading="lazy">
          <div class="chart-main"><b>${esc(g.name)}</b><span>${esc(g.creator ? g.creator.name : "Roblox")} · ${esc(g.genre || "Игра")}</span></div>
          <div class="chart-right">
            <div class="cr fav"><b>${likePct(g)}%</b><span>нравится</span></div>
            <div class="cr"><b>${compact(g.visits)}</b><span>посещений</span></div>
            <div class="cr"><span class="live"><i></i>${compact(g.playing)}</span><span>сейчас играют</span></div>
          </div>
        </a>`
          )
          .join("")}
      </div>
      ${siteFooter()}
    `;
  }

  function siteFooter() {
    return `<footer class="site-footer">
      <div class="footer-links">
        <a href="#/discover">Игры</a>
        <a href="#/catalog">Маркетплейс</a>
        <a href="#/charts">Графики</a>
        <a href="#/robux">Robux</a>
        <a href="#/avatar">Аватар</a>
        <a href="#/profile">Профиль</a>
      </div>
      <div class="footer-copy">©2026 Roblox Corporation. Roblox, логотип Roblox и Powering Imagination являются товарными знаками Roblox Corporation. Демонстрационная копия: игры, предметы и изображения принадлежат их правообладателям.<br>Покупки и Robux в этой демоверсии виртуальные — реальные деньги не списываются.</div>
    </footer>`;
  }

  /* ---------------- Catalog ---------------- */
  const CAT_TABS = [
    ["all", "Все"],
    ["characters", "Персонажи"],
    ["accessories", "Аксессуары"],
    ["clothing", "Одежда"],
    ["body", "Тело"],
    ["animations", "Анимации"],
    ["makeup", "Макияж"],
  ];
  const PRICE_TABS = [
    ["all", "Любая цена"],
    ["free", "Бесплатные"],
    ["under100", "До 100 R$"],
    ["100to500", "100–500 R$"],
    ["over500", "От 500 R$"],
  ];
  function catalogURL(q, patch) {
    const p = new URLSearchParams(q.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || v === "all") p.delete(k);
      else p.set(k, v);
    }
    const s = p.toString();
    return "#/catalog" + (s ? "?" + s : "");
  }
  function filterCatalog(q) {
    const cat = q.get("cat") || "all";
    const price = q.get("price") || "all";
    const sort = q.get("sort") || "popular";
    const keyword = (q.get("q") || "").trim().toLowerCase();
    let list = ITEMS.slice();
    if (cat !== "all") list = list.filter((it) => groupOf(it) === cat);
    if (price === "free") list = list.filter((it) => it.price === 0);
    else if (price === "under100") list = list.filter((it) => it.price !== null && it.price < 100);
    else if (price === "100to500") list = list.filter((it) => it.price !== null && it.price >= 100 && it.price <= 500);
    else if (price === "over500") list = list.filter((it) => it.price !== null && it.price > 500);
    if (q.get("limited") === "1") list = list.filter((it) => it.limited || it.limitedUnique);
    if (keyword) list = list.filter((it) => (it.name + " " + it.creator + " " + typeLabel(it.type)).toLowerCase().includes(keyword));
    if (sort === "price_asc") list.sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
    else if (sort === "price_desc") list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    else if (sort === "favorites") list.sort((a, b) => (b.favorites || 0) - (a.favorites || 0));
    else list.sort((a, b) => (b.purchases || 0) - (a.purchases || 0) || (b.favorites || 0) - (a.favorites || 0));
    return { list, cat, price, sort, keyword };
  }
  function pageCatalog(q) {
    const f = filterCatalog(q);
    const key = [f.cat, f.price, f.sort, f.keyword, q.get("limited")].join("|");
    if (window.__catKey !== key) {
      window.__catKey = key;
      catalogLimit = 48;
    }
    const shown = f.list.slice(0, catalogLimit);
    const isChars = f.cat === "characters";
    let charList = [];
    if (isChars) {
      charList = CHARACTERS.filter((c) => !f.keyword || (c.name + " " + (c.creator || "")).toLowerCase().includes(f.keyword));
      if (f.price === "free") charList = charList.filter((c) => c.price === 0);
      else if (f.price === "under100") charList = charList.filter((c) => c.price !== null && c.price < 100);
      else if (f.price === "100to500") charList = charList.filter((c) => c.price !== null && c.price >= 100 && c.price <= 500);
      else if (f.price === "over500") charList = charList.filter((c) => c.price !== null && c.price > 500);
      if (f.sort === "price_asc") charList.sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
      else if (f.sort === "price_desc") charList.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
      else charList.sort((a, b) => (b.purchases || 0) - (a.purchases || 0));
    }
    const counts = {};
    for (const it of ITEMS) counts[groupOf(it)] = (counts[groupOf(it)] || 0) + 1;
    counts.characters = CHARACTERS.length;
    return `
      <div class="page-head">
        <div><h1 class="page-title">Маркетплейс</h1><p class="page-sub">${fmt(ITEMS.length)} предметов и ${fmt(CHARACTERS.length)} персонажей из официального каталога Roblox.</p></div>
        <a class="btn btn-secondary" href="#/avatar">${icon("avatar")} Мой аватар</a>
      </div>
      <div class="chips" style="margin-bottom:14px">
        ${CAT_TABS.map(([id, label]) => `<a class="chip ${f.cat === id ? "active" : ""}" href="${catalogURL(q, { cat: id })}">${label}${id !== "all" && counts[id] ? ` <span style="opacity:.6;font-weight:400">${counts[id]}</span>` : ""}</a>`).join("")}
      </div>
      <div class="cat-toolbar">
        <form class="cat-search" id="catalog-search">
          ${icon("search")}
          <input name="q" value="${esc(f.keyword)}" placeholder="Поиск в Маркетплейсе" aria-label="Поиск предметов">
        </form>
        <select class="select" id="catalog-price" aria-label="Цена">
          ${PRICE_TABS.map(([id, label]) => `<option value="${id}" ${f.price === id ? "selected" : ""}>${label}</option>`).join("")}
        </select>
        <select class="select" id="catalog-sort" aria-label="Сортировка">
          <option value="popular" ${f.sort === "popular" ? "selected" : ""}>Популярные</option>
          <option value="favorites" ${f.sort === "favorites" ? "selected" : ""}>В избранном</option>
          <option value="price_asc" ${f.sort === "price_asc" ? "selected" : ""}>Сначала дешёвые</option>
          <option value="price_desc" ${f.sort === "price_desc" ? "selected" : ""}>Сначала дорогие</option>
        </select>
        <a class="chip ${q.get("limited") === "1" ? "active" : ""}" href="${catalogURL(q, { limited: q.get("limited") === "1" ? null : "1" })}">${icon("star")} Limited</a>
        <span class="muted" style="font-size:13px">${fmt(isChars ? charList.length : f.list.length)} ${plural(isChars ? charList.length : f.list.length, "результат", "результата", "результатов")}</span>
      </div>
      <div class="cat-grid ${isChars ? "cat-chars" : ""}">
        ${(isChars ? charList.slice(0, catalogLimit).map(characterCard) : shown.map(itemCard)).join("") || `<div class="empty cat-empty"><b>Ничего не найдено</b>Попробуйте изменить фильтры или категорию.</div>`}
      </div>
      ${(isChars ? charList.length : f.list.length) > catalogLimit ? `<div style="text-align:center;margin-top:28px"><button class="btn btn-secondary" data-act="catalog-more">Показать ещё</button></div>` : ""}
      ${siteFooter()}
    `;
  }

  /* ---------------- Item page ---------------- */
  function pageItem(id) {
    const it = itemById(id);
    if (!it) return pageNotFound("Предмет не найден");
    const owned = isOwned(it.id);
    const eq = isEquipped(it);
    const available = !it.offSale && it.price !== null;
    const similar = ITEMS.filter((x) => x.id !== it.id && x.type === it.type && x.image).slice(0, 6);
    const priceText = it.price === 0 ? "Бесплатно" : it.price !== null ? `${fmt(it.price)}` : "Не продаётся";
    return `
      <div class="crumbs"><a href="#/home">Главная</a>${icon("chevronR")}<a href="#/catalog">Маркетплейс</a>${icon("chevronR")}<span>${esc(it.name)}</span></div>
      <div class="item-layout">
        <div>
          <div class="item-stage">
            <img src="${esc(it.image)}" alt="${esc(it.name)}">
            <div class="stage-tools">
              <button class="btn btn-sm btn-secondary" data-act="try" data-id="${it.id}">${icon("eye")} Примерить</button>
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
            ${it.limited ? `<span class="badge limited">Limited</span>` : ""}
            ${it.limitedUnique ? `<span class="badge limited">Limited Unique</span>` : ""}
            ${it.collectible ? `<span class="badge">Коллекционный</span>` : ""}
            <span class="badge">${esc(typeLabel(it.type))}</span>
          </div>
          <div class="item-desc">
            <h3>Описание</h3>
            <p>${esc(it.description || "Описание предмета не указано.")}</p>
          </div>
          <div class="detail-list">
            <div class="detail-row"><span>Тип предмета</span><b>${esc(typeLabel(it.type))}</b></div>
            <div class="detail-row"><span>Создатель</span><b>${esc(it.creator || "Roblox")}</b></div>
            <div class="detail-row"><span>Продажи</span><b>${fmt(it.purchases)}</b></div>
            <div class="detail-row"><span>В избранном</span><b>${fmt(it.favorites)}</b></div>
            <div class="detail-row"><span>Статус</span><b>${available ? "В продаже" : "Не продаётся"}</b></div>
            ${it.limited ? `<div class="detail-row"><span>Ограничение</span><b>Limited</b></div>` : ""}
          </div>
        </div>
        <div class="item-side">
          <h1>${esc(it.name)}</h1>
          <div class="item-creator">от <b>${esc(it.creator || "Roblox")}</b>${it.creatorType === "Group" ? ` · Сообщество` : ""}</div>
          <div class="price-box">
            ${owned ? `<div class="owned-line">${icon("check")} У вас есть этот предмет</div>` : ""}
            <div class="price-line">${it.price !== null ? (it.price === 0 ? "Бесплатно" : `${rIcon()}${priceText}`) : `<span style="font-size:22px">Не продаётся</span>`}</div>
            <div class="price-note">${owned ? "Доступен в вашем инвентаре" : available ? "Цена в Robux. Покупка в демоверсии виртуальная." : "Предмет недоступен для покупки"}</div>
            <div class="buy-actions">
              ${
                owned
                  ? `<button class="btn ${eq ? "btn-secondary" : "btn-primary"} btn-lg btn-block" data-act="equip" data-id="${it.id}">${icon(eq ? "close" : "avatar")} ${eq ? "Снять" : "Надеть"}</button>`
                  : `<button class="btn btn-green btn-lg btn-block" ${available ? "" : "disabled"} data-act="buy-item" data-id="${it.id}">${icon("market")} ${it.price === 0 ? "Получить бесплатно" : "Купить за " + fmt(it.price)}</button>`
              }
              <button class="btn btn-secondary" data-act="try" data-id="${it.id}">${icon("eye")} Примерить на аватаре</button>
            </div>
            <div class="balance-line" style="margin-top:10px"><span>Ваш баланс</span><b>${rIcon("xs")} ${fmt(state.user.robux)}</b></div>
          </div>
          <div class="item-tip" style="font-size:12.5px;color:var(--muted);line-height:1.5">
            Предмет можно надеть сразу после покупки. Все предметы и цены взяты из официального каталога Roblox.
          </div>
        </div>
        ${similar.length ? `<div class="similar"><h2>Похожие предметы</h2><div class="cat-grid">${similar.map(itemCard).join("")}</div></div>` : ""}
      </div>
      ${siteFooter()}
    `;
  }

  /* ---------------- Character page ---------------- */
  function pageCharacter(id) {
    const c = CHARACTERS.find((x) => String(x.id) === String(id));
    if (!c) return pageNotFound("Персонаж не найден");
    const owned = (state.characters || []).includes(c.id);
    const active = baseAvatar() === c.image;
    const available = !c.offSale && c.price !== null && c.price !== undefined;
    const similar = CHARACTERS.filter((x) => x.id !== c.id).slice(0, 6);
    return `
      <div class="crumbs"><a href="#/home">Главная</a>${icon("chevronR")}<a href="#/catalog?cat=characters">Персонажи</a>${icon("chevronR")}<span>${esc(c.name)}</span></div>
      <div class="item-layout">
        <div>
          <div class="item-stage char-stage"><img src="${esc(c.image)}" alt="${esc(c.name)}"></div>
          <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
            ${active ? `<span class="badge blue">Надет сейчас</span>` : ""}
            ${owned ? `<span class="badge free">Куплен</span>` : ""}
            ${c.limited ? `<span class="badge limited">Limited</span>` : ""}
            <span class="badge">Персонаж</span>
          </div>
          <div class="item-desc"><h3>Описание</h3><p>${esc(c.description || "Готовый образ персонажа из официального каталога Roblox.")}</p></div>
          <div class="detail-list">
            <div class="detail-row"><span>Создатель</span><b>${esc(c.creator || "Roblox")}</b></div>
            <div class="detail-row"><span>В избранном</span><b>${fmt(c.favorites)}</b></div>
            <div class="detail-row"><span>Продажи</span><b>${fmt(c.purchases)}</b></div>
            <div class="detail-row"><span>Статус</span><b>${available ? "В продаже" : "Не продаётся"}</b></div>
          </div>
        </div>
        <div class="item-side">
          <h1>${esc(c.name)}</h1>
          <div class="item-creator">от <b>${esc(c.creator || "Roblox")}</b></div>
          <div class="price-box">
            ${active ? `<div class="owned-line">${icon("check")} Этот персонаж надет на ваш аватар</div>` : ""}
            <div class="price-line">${c.price !== null && c.price !== undefined ? (c.price === 0 ? "Бесплатно" : `${rIcon()}${fmt(c.price)}`) : `<span style="font-size:22px">Не продаётся</span>`}</div>
            <div class="price-note">${active ? "Смените тело в редакторе аватара." : owned ? "Персонаж уже куплен — можно надеть бесплатно." : available ? "Цена в Robux. Покупка в демоверсии виртуальная." : "Персонаж недоступен для покупки."}</div>
            <div class="buy-actions">
              <button class="btn ${active ? "btn-secondary" : "btn-green"} btn-lg btn-block" ${active ? "disabled" : ""} data-act="wear-character" data-id="${c.id}">
                ${icon(active ? "check" : "avatar")} ${active ? "Уже надет" : owned ? "Надеть персонажа" : "Купить и надеть"}
              </button>
              <a class="btn btn-secondary" href="#/avatar">${icon("edit")} Редактор аватара</a>
            </div>
            <div class="balance-line" style="margin-top:10px"><span>Ваш баланс</span><b>${rIcon("xs")} ${fmt(state.user.robux)}</b></div>
          </div>
          <div style="font-size:12.5px;color:var(--muted);line-height:1.5">Персонаж заменяет тело аватара. Аксессуары и одежда из инвентаря можно надевать поверх.</div>
        </div>
        ${similar.length ? `<div class="similar"><h2>Другие персонажи</h2><div class="cat-grid cat-chars">${similar.map(characterCard).join("")}</div></div>` : ""}
      </div>
      ${siteFooter()}`;
  }

  /* ---------------- Game page ---------------- */
  function pageGame(id) {
    const g = gameById(id);
    if (!g) return pageNotFound("Игра не найдена");
    const tab = (location.hash.split("?")[1] && new URLSearchParams(location.hash.split("?")[1]).get("tab")) || "about";
    const thumbs = thumbsOf(g);
    const liked = state.favorites.includes(g.id);
    const donation = state.donations[g.id] || 0;
    const passes = g.passes || [];
    const creatorName = g.creator ? g.creator.name : "Roblox";
    const creatorType = g.creator && g.creator.type === "Group" ? "Сообщество" : "Создатель";
    const creatorAv = g.creator && g.creator.type === "User" ? avatarById(g.creator.id) : null;
    const creatorImg = creatorAv ? `assets/img/avatars/${creatorAv.id}.png` : "";
    const rec = GAME_LIST.filter((x) => x.id !== g.id && (x.genre === g.genre || !g.genre)).slice(0, 6);
    const fallbackRec = GAME_LIST.filter((x) => x.id !== g.id).slice(0, 6);
    return `
      <div class="crumbs"><a href="#/home">Главная</a>${icon("chevronR")}<a href="#/discover">Игры</a>${icon("chevronR")}<span>${esc(g.name)}</span></div>
      <div class="game-top">
        <div>
          <div class="carousel" id="carousel">
            <img src="${esc(thumbs[0] || g.icon)}" alt="${esc(g.name)}" id="carousel-img">
            ${thumbs.length > 1 ? `<button class="car-nav prev" data-act="car" data-dir="-1" data-id="${g.id}">${icon("chevronL")}</button><button class="car-nav next" data-act="car" data-dir="1" data-id="${g.id}">${icon("chevronR")}</button>` : ""}
            <span class="car-count" id="car-count">1 / ${thumbs.length}</span>
          </div>
          <div class="car-thumbs" id="car-thumbs">
            ${thumbs.map((src, i) => `<button class="car-thumb ${i === 0 ? "active" : ""}" data-act="car-thumb" data-i="${i}" data-id="${g.id}"><img src="${esc(src)}" alt=""></button>`).join("")}
          </div>
        </div>
        <div class="game-info">
          <h1>${esc(g.name)}</h1>
          <div class="game-creator">от <b>${esc(creatorName)}</b>${g.creator && g.creator.hasVerifiedBadge ? verified : ""}</div>
          <div class="game-stats">
            <div class="gstat"><b>${compact(g.playing)}</b><span>играют</span></div>
            <div class="gstat"><b>${compact(g.visits)}</b><span>посещений</span></div>
            <div class="gstat"><b>${compact(g.favorites)}</b><span>в избранном</span></div>
            <div class="gstat"><b>${g.maxPlayers || "—"}</b><span>макс. игроков</span></div>
          </div>
          <div class="likebar">
            <div class="likebar-top"><span>${likePct(g)}% нравится</span><b>${compact((g.upvotes || 0) + (g.downvotes || 0))} оценок</b></div>
            <div class="like-track"><div class="like-fill" style="width:${likePct(g)}%"></div></div>
          </div>
          <div class="game-actions">
            <button class="btn btn-green play-big" data-act="play" data-id="${g.id}">${icon("play")} Играть</button>
            <button class="btn btn-secondary btn-icon" data-act="fav" data-id="${g.id}" title="${liked ? "Убрать из избранного" : "В избранное"}" aria-label="В избранное" style="${liked ? "color:var(--red)" : ""}">${icon("heart")}</button>
            <button class="btn btn-secondary btn-icon" data-act="share" data-id="${g.id}" title="Поделиться" aria-label="Поделиться">${icon("share")}</button>
          </div>
          <div class="game-side-card">
            <h4>${icon("gift")} Поддержать создателя</h4>
            <div class="donate-presets">
              ${[25, 100, 500, 1000].map((v) => `<button data-act="donate" data-id="${g.id}" data-amount="${v}">${rIcon("xs")}${v}</button>`).join("")}
            </div>
            <div class="donate-input">
              <input type="number" min="1" step="1" placeholder="Своя сумма" id="donate-input-${g.id}" aria-label="Сумма доната">
              <button class="btn btn-primary" data-act="donate-custom" data-id="${g.id}">Отправить</button>
            </div>
            ${donation ? `<div class="donated">${icon("check")} Вы поддержали игру на ${fmt(donation)} Robux</div>` : `<div class="donate-note">Донат полностью виртуальный и не списывает реальные деньги.</div>`}
          </div>
        </div>
      </div>

      <div class="chart-tabs game-tabs">
        <a class="chart-tab ${tab !== "store" ? "active" : ""}" href="#/game/${g.id}">Об игре</a>
        <a class="chart-tab ${tab === "store" ? "active" : ""}" href="#/game/${g.id}?tab=store">Магазин ${passes.length ? `<span style="opacity:.55">${passes.length}</span>` : ""}</a>
      </div>
      ${
        tab === "store"
          ? `<div class="section">
              <div class="row-head"><h2>Пропуска и товары</h2><span class="muted" style="font-size:13px">${passes.length} ${plural(passes.length, "товар", "товара", "товаров")}</span></div>
              <div class="passes-grid">
                ${
                  passes.length
                    ? passes
                        .map((p) => {
                          const bought = state.passes.includes(`${g.id}:${p.id}`);
                          return `<div class="pass-card">
                          <img src="${esc(p.icon)}" alt="${esc(p.name)}">
                          <div class="pc-main"><b title="${esc(p.name)}">${esc(p.name)}</b><span title="${esc(p.description)}">${esc((p.description || "Игровой пропуск").slice(0, 70))}</span>
                            <button class="btn ${bought ? "btn-secondary" : "btn-primary"}" ${bought ? "disabled" : ""} data-act="buy-pass" data-game="${g.id}" data-pass="${p.id}">${bought ? "Куплено" : rIcon("xs") + fmt(p.price || 0)}</button>
                          </div>
                        </div>`;
                        })
                        .join("")
                    : `<div class="empty" style="grid-column:1/-1"><b>Пропусков пока нет</b>У этой игры нет доступных игровых пропусков.</div>`
                }
              </div>
            </div>`
          : `<div class="game-about">
              <div>
                <div class="about-text">${esc(g.description || "Описание игры пока не добавлено.")}</div>
                <div class="about-meta">
                  <div><b>${esc(g.genre || "Игра")}</b><span>Жанр</span></div>
                  <div><b>${dateRu(g.created)}</b><span>Создана</span></div>
                  <div><b>${dateRu(g.updated)}</b><span>Обновлена</span></div>
                </div>
              </div>
              <div class="game-side-card" style="margin-top:0">
                <h4>${icon("info")} Информация</h4>
                <div class="creator-row" style="margin-bottom:12px">
                  ${creatorImg ? `<img src="${creatorImg}" alt="">` : `<span class="n-ico" style="width:40px;height:40px;border-radius:50%;background:var(--surface-2);display:grid;place-items:center;font-weight:700">${esc(creatorName.slice(0, 1))}</span>`}
                  <div><b>${esc(creatorName)} ${g.creator && g.creator.hasVerifiedBadge ? verified : ""}</b><span>${creatorType}</span></div>
                </div>
                <div class="detail-list" style="border-top:0">
                  <div class="detail-row"><span>Жанр</span><b>${esc(g.genre || "—")}</b></div>
                  <div class="detail-row"><span>Возраст</span><b>${esc(g.age || "Для всех")}</b></div>
                  <div class="detail-row"><span>Макс. игроков</span><b>${g.maxPlayers || "—"}</b></div>
                  <div class="detail-row"><span>Посещения</span><b>${fmt(g.visits)}</b></div>
                  <div class="detail-row"><span>Создана</span><b>${dateRu(g.created)}</b></div>
                </div>
              </div>
            </div>`
      }
      ${railSection("Похожие игры", rec.length >= 3 ? rec : fallbackRec)}
      ${siteFooter()}
    `;
  }

  /* ---------------- Try on ---------------- */
  function openTryOn(id) {
    const it = itemById(id);
    if (!it) return;
    const owned = isOwned(it.id);
    const eq = isEquipped(it);
    const back = openModal(
      `${modalHead("Примерка", "Так предмет будет выглядеть на вашем аватаре.")}
      <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start" class="tryon-grid">
        <div>${avatarStageHTML({ extra: [it], tools: false, noName: true })}</div>
        <div>
          <div class="modal-item"><img src="${esc(it.image)}" alt=""><div><b>${esc(it.name)}</b><span>${esc(typeLabel(it.type))} · ${esc(it.creator || "Roblox")}</span></div></div>
          <div class="modal-price">${it.price !== null ? (it.price === 0 ? "Бесплатно" : rIcon() + " " + fmt(it.price)) : "Не продаётся"}</div>
          <div class="modal-actions" style="justify-content:flex-start">
            ${
              owned
                ? `<button class="btn ${eq ? "btn-secondary" : "btn-primary"}" data-act="equip" data-id="${it.id}" data-close-after="1">${eq ? "Снять" : "Надеть"}</button>`
                : `<button class="btn btn-green" data-act="buy-item" data-id="${it.id}">${it.price === 0 ? "Получить бесплатно" : "Купить"}</button>`
            }
            <button class="btn btn-secondary" data-close>Закрыть</button>
          </div>
        </div>
      </div>`,
      { wide: true }
    );
    const grid = back.querySelector(".tryon-grid");
    if (grid && window.innerWidth < 560) grid.style.gridTemplateColumns = "1fr";
  }

  /* ---------------- Purchase flows ---------------- */
  function insufficient(amount) {
    return state.user.robux < amount;
  }
  function buyItemFlow(id) {
    const it = itemById(id);
    if (!it) return;
    if (isOwned(it.id)) {
      toast("Этот предмет уже есть в вашем инвентаре.");
      return;
    }
    if (it.offSale || it.price === null) {
      toast("Предмет недоступен для покупки.", "error");
      return;
    }
    if (it.price === 0) {
      state.owned.push(it.id);
      state.purchases.unshift({ kind: "item", id: it.id, name: it.name, price: 0, date: new Date().toISOString(), image: it.image });
      save();
      closeModal();
      toast("Бесплатный предмет добавлен в инвентарь.");
      notify("Новый предмет", `«${it.name}» добавлен в инвентарь.`, "gift");
      rerender();
      return;
    }
    if (insufficient(it.price)) {
      const back = openModal(`${modalHead("Недостаточно Robux", "Пополните баланс, чтобы купить этот предмет.")}
        <div class="modal-item"><img src="${esc(it.image)}" alt=""><div><b>${esc(it.name)}</b><span>${esc(typeLabel(it.type))}</span></div></div>
        <div class="modal-price">${rIcon()} ${fmt(it.price)}</div>
        <div class="balance-line"><span>Ваш баланс</span><b>${fmt(state.user.robux)}</b></div>
        <div class="balance-line"><span>Не хватает</span><b style="color:var(--red)">${fmt(it.price - state.user.robux)}</b></div>
        <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn btn-primary" data-act="go-robux">Купить Robux</button></div>`);
      return;
    }
    openModal(`${modalHead("Подтвердите покупку", "Покупка виртуальная — реальные деньги не списываются.")}
      <div class="modal-item"><img src="${esc(it.image)}" alt=""><div><b>${esc(it.name)}</b><span>${esc(typeLabel(it.type))} · ${esc(it.creator || "Roblox")}</span></div></div>
      <div class="modal-price">${rIcon()} ${fmt(it.price)}</div>
      <div class="balance-line"><span>Баланс сейчас</span><b>${fmt(state.user.robux)}</b></div>
      <div class="balance-line"><span>Останется</span><b>${fmt(state.user.robux - it.price)}</b></div>
      <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn btn-green" id="confirm-buy-item">${icon("check")} Купить</button></div>`);
    $("#confirm-buy-item").addEventListener("click", () => {
      if (insufficient(it.price)) return;
      state.user.robux -= it.price;
      state.owned.push(it.id);
      state.purchases.unshift({ kind: "item", id: it.id, name: it.name, price: it.price, date: new Date().toISOString(), image: it.image });
      save();
      closeModal();
      toast(`«${it.name}» куплен за ${fmt(it.price)} Robux.`);
      notify("Покупка совершена", `«${it.name}» теперь в вашем инвентаре.`, "market");
      rerender();
    });
  }
  function wearCharacterFlow(id) {
    const c = CHARACTERS.find((x) => String(x.id) === String(id));
    if (!c) return;
    const owned = (state.characters || []).includes(c.id);
    const active = baseAvatar() === c.image;
    if (active) {
      toast("Этот персонаж уже надет.");
      return;
    }
    if (owned) {
      state.user.avatarBase = c.image;
      state.equipped = {};
      save();
      closeModal();
      toast(`Персонаж «${c.name}» надет.`);
      notify("Новый образ", `Персонаж «${c.name}» теперь на вашем аватаре.`, "avatar");
      rerender();
      return;
    }
    if (c.offSale || c.price === null || c.price === undefined) {
      toast("Персонаж недоступен для покупки.", "error");
      return;
    }
    if (insufficient(c.price)) {
      openModal(`${modalHead("Недостаточно Robux", "Пополните баланс, чтобы надеть этого персонажа.")}
        <div class="modal-item"><img src="${esc(c.image)}" alt=""><div><b>${esc(c.name)}</b><span>Персонаж</span></div></div>
        <div class="modal-price">${rIcon()} ${fmt(c.price)}</div>
        <div class="balance-line"><span>Ваш баланс</span><b>${fmt(state.user.robux)}</b></div>
        <div class="balance-line"><span>Не хватает</span><b style="color:var(--red)">${fmt(c.price - state.user.robux)}</b></div>
        <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn btn-primary" data-act="go-robux">Купить Robux</button></div>`);
      return;
    }
    openModal(`${modalHead("Надеть персонажа", "Покупка виртуальная — реальные деньги не списываются.")}
      <div class="modal-item"><img src="${esc(c.image)}" alt=""><div><b>${esc(c.name)}</b><span>${esc(c.creator || "Roblox")}</span></div></div>
      <div class="modal-price">${rIcon()} ${fmt(c.price)}</div>
      <div class="balance-line"><span>Баланс сейчас</span><b>${fmt(state.user.robux)}</b></div>
      <div class="balance-line"><span>Останется</span><b>${fmt(state.user.robux - c.price)}</b></div>
      <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn btn-green" id="confirm-char">${icon("check")} Купить и надеть</button></div>`);
    $("#confirm-char").addEventListener("click", () => {
      state.user.robux -= c.price;
      state.characters = state.characters || [];
      if (!state.characters.includes(c.id)) state.characters.push(c.id);
      state.user.avatarBase = c.image;
      state.equipped = {};
      state.purchases.unshift({ kind: "character", id: c.id, name: c.name, price: c.price, date: new Date().toISOString(), image: c.image });
      save();
      closeModal();
      toast(`Персонаж «${c.name}» надет.`);
      notify("Куплен персонаж", `«${c.name}» теперь ваш аватар.`, "avatar");
      rerender();
    });
  }
  function buyPassFlow(gameId, passId) {
    const g = gameById(gameId);
    const p = g && (g.passes || []).find((x) => String(x.id) === String(passId));
    if (!g || !p) return;
    const key = `${g.id}:${p.id}`;
    if (state.passes.includes(key)) return;
    if (insufficient(p.price)) {
      openModal(`${modalHead("Недостаточно Robux", "Пополните баланс, чтобы купить игровой пропуск.")}
        <div class="modal-item"><img src="${esc(p.icon)}" alt=""><div><b>${esc(p.name)}</b><span>${esc(g.name)}</span></div></div>
        <div class="modal-price">${rIcon()} ${fmt(p.price)}</div>
        <div class="balance-line"><span>Не хватает</span><b style="color:var(--red)">${fmt(p.price - state.user.robux)}</b></div>
        <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn btn-primary" data-act="go-robux">Купить Robux</button></div>`);
      return;
    }
    openModal(`${modalHead("Игровой пропуск", g.name)}
      <div class="modal-item"><img src="${esc(p.icon)}" alt=""><div><b>${esc(p.name)}</b><span>${esc((p.description || "").slice(0, 120))}</span></div></div>
      <div class="modal-price">${rIcon()} ${fmt(p.price)}</div>
      <div class="balance-line"><span>Баланс сейчас</span><b>${fmt(state.user.robux)}</b></div>
      <div class="balance-line"><span>Останется</span><b>${fmt(state.user.robux - p.price)}</b></div>
      <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn btn-primary" id="confirm-buy-pass">${icon("check")} Купить пропуск</button></div>`);
    $("#confirm-buy-pass").addEventListener("click", () => {
      if (insufficient(p.price)) return;
      state.user.robux -= p.price;
      state.passes.push(key);
      state.purchases.unshift({ kind: "pass", id: p.id, name: p.name, game: g.name, price: p.price, date: new Date().toISOString(), image: p.icon });
      save();
      closeModal();
      toast(`Пропуск «${p.name}» куплен.`);
      notify("Игровой пропуск", `«${p.name}» для игры ${g.name} куплен.`, "gift");
      rerender();
    });
  }
  function donateFlow(gameId, amount) {
    const g = gameById(gameId);
    const val = Math.floor(Number(amount));
    if (!g) return;
    if (!Number.isFinite(val) || val <= 0) {
      toast("Введите сумму больше нуля.", "error");
      return;
    }
    if (insufficient(val)) {
      openModal(`${modalHead("Недостаточно Robux", "Пополните баланс, чтобы поддержать создателя.")}
        <div class="modal-price">${rIcon()} ${fmt(val)}</div>
        <div class="balance-line"><span>Ваш баланс</span><b>${fmt(state.user.robux)}</b></div>
        <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn btn-primary" data-act="go-robux">Купить Robux</button></div>`);
      return;
    }
    openModal(`${modalHead("Поддержать создателя", g.name)}
      <p style="font-size:14px;color:var(--text-2);line-height:1.55">Вы отправите <b>${rIcon("xs")} ${fmt(val)}</b> создателю игры. В демоверсии донат виртуальный.</p>
      <div class="balance-line"><span>Баланс сейчас</span><b>${fmt(state.user.robux)}</b></div>
      <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn btn-primary" id="confirm-donate">${icon("gift")} Отправить</button></div>`);
    $("#confirm-donate").addEventListener("click", () => {
      state.user.robux -= val;
      state.donations[g.id] = (state.donations[g.id] || 0) + val;
      state.purchases.unshift({ kind: "donation", name: `Донат ${g.name}`, game: g.name, price: val, date: new Date().toISOString(), image: g.icon });
      save();
      closeModal();
      toast(`Вы поддержали «${g.name}» на ${fmt(val)} Robux.`);
      notify("Спасибо за поддержку!", `Вы отправили ${fmt(val)} Robux игре ${g.name}.`, "heart");
      rerender();
    });
  }
  function buyRobuxFlow(productId) {
    const pkg = ROBUX.find((p) => String(p.productId) === String(productId));
    if (!pkg) return;
    const price = pkg.price.toFixed(2).replace(".", ",") + " " + (pkg.symbol || "€");
    openModal(`${modalHead("Покупка Robux", "Демонстрационная покупка — реальные деньги не списываются.")}
      <div class="modal-item">
        <span style="width:64px;height:64px;border-radius:8px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center">${robuxIcon()}</span>
        <div><b>${fmt(pkg.robux)} Robux</b><span>${pkg.base > pkg.robux ? `Базовый объём ${fmt(pkg.base)} + бонус` : "Официальный пакет Roblox"}</span></div>
      </div>
      <div class="modal-price">${price}</div>
      <div class="balance-line"><span>Зачислится</span><b>${rIcon("xs")} ${fmt(pkg.robux)}</b></div>
      <div class="balance-line"><span>Баланс после</span><b>${fmt(state.user.robux + pkg.robux)}</b></div>
      <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn btn-primary" id="confirm-robux">${icon("check")} Купить</button></div>`);
    $("#confirm-robux").addEventListener("click", () => {
      state.user.robux += pkg.robux;
      state.purchases.unshift({ kind: "robux", name: `${fmt(pkg.robux)} Robux`, price: null, cash: price, date: new Date().toISOString() });
      save();
      closeModal();
      toast(`Баланс пополнен на ${fmt(pkg.robux)} Robux.`);
      notify("Баланс пополнен", `Зачислено ${fmt(pkg.robux)} Robux.`, "robux");
      rerender();
    });
  }

  /* ---------------- Avatar editor ---------------- */
  const STAGE_BGS = [
    "",
    "radial-gradient(circle at 50% 25%,#7a5cff,#241b45 70%)",
    "radial-gradient(circle at 50% 30%,#39c0ff,#0d2540 70%)",
    "radial-gradient(circle at 50% 30%,#ff9a5c,#3a1a0d 70%)",
    "radial-gradient(circle at 50% 30%,#5cffb1,#0c2a1c 70%)",
    "linear-gradient(160deg,#f3f4f7,#d9dce6)",
  ];
  function stageBg() {
    const i = Number(state.user.stageBg) || 0;
    return STAGE_BGS[i] || "";
  }
  function pageAvatar() {
    const tab = window.__avTab || "accessories";
    const groups = [
      ["all", "Все"],
      ["accessories", "Аксессуары"],
      ["clothing", "Одежда"],
      ["body", "Тело"],
      ["makeup", "Макияж"],
      ["animations", "Анимации"],
    ];
    const owned = ownedItems().filter((it) => it.image);
    const list = owned.filter((it) => tab === "all" || groupOf(it) === tab);
    const equipped = equippedItems();
    return `
      <div class="page-head">
        <div><h1 class="page-title">Аватар</h1><p class="page-sub">Соберите образ из ${fmt(ITEMS.length)} предметов официального каталога.</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-secondary" data-act="avatar-random">${icon("sparkles")} Случайный образ</button>
          <a class="btn btn-primary" href="#/catalog">${icon("market")} В магазин</a>
        </div>
      </div>
      <div class="avatar-layout">
        <div class="avatar-stage-wrap">
          ${avatarStageHTML()}
          <div class="equipped-list">
            ${
              equipped.length
                ? equipped
                    .map(
                      (it) => `<span class="eq-item"><img src="${esc(it.image)}" alt=""><span>${esc(it.name)}</span><button data-act="unequip" data-type="${esc(it.type)}" aria-label="Снять">${icon("close")}</button></span>`
                    )
                    .join("")
                : `<span class="muted" style="font-size:13px">Пока ничего не надето — выберите предмет справа.</span>`
            }
          </div>
          <div class="avatar-tip"><b>${icon("info")} Как это работает.</b> Купленные предметы надеваются на аватар сразу. Изображения предметов и тела — официальные рендеры Roblox.</div>
        </div>
        <div class="inv-panel">
          <div class="inv-tabs">
            ${groups.map(([id, label]) => `<button class="inv-tab ${tab === id ? "active" : ""}" data-act="av-tab" data-tab="${id}">${label}</button>`).join("")}
          </div>
          <div class="inv-grid">
            ${
              list.length
                ? list.map(invCard).join("")
                : `<div class="empty av-empty"><b>Здесь пока пусто</b>Купите предметы в Маркетплейсе — они появятся в инвентаре.<br><a class="btn btn-primary" style="margin-top:12px" href="#/catalog">Открыть Маркетплейс</a></div>`
            }
          </div>
          <div class="row-head" style="margin-top:30px"><h2 style="font-size:18px">Тело аватара</h2><span class="muted" style="font-size:12.5px">Реальные аватары игроков Roblox</span></div>
          <div class="base-grid">
            ${AVATARS.map(
              (a) => `<button class="base-card ${baseAvatar() === `assets/img/avatars/${a.id}.png` ? "active" : ""}" data-act="avatar-base" data-id="${a.id}" title="${esc(a.displayName || a.name)}">
                ${icon("check", "bcheck")}
                <img src="assets/img/avatars/${a.id}.png" alt="${esc(a.displayName || a.name)}" loading="lazy" onerror="this.closest('.base-card').remove()">
                <span>${esc(a.displayName || a.name)}</span>
              </button>`
            ).join("")}
          </div>
        </div>
      </div>
      ${siteFooter()}`;
  }
  function invCard(it) {
    const eq = isEquipped(it);
    return `<button class="inv-card ${eq ? "equipped" : ""}" data-act="av-equip" data-id="${it.id}" title="${esc(it.name)}">
      ${eq ? `<span class="eq-check">${icon("check")}</span>` : ""}
      <img src="${esc(it.image)}" alt="" loading="lazy">
      <b>${esc(it.name)}</b>
      <span>${esc(typeLabel(it.type))}</span>
    </button>`;
  }

  /* ---------------- Inventory ---------------- */
  function pageInventory(q) {
    const tab = q.get("tab") || "all";
    const groups = [
      ["all", "Все"],
      ["accessories", "Аксессуары"],
      ["clothing", "Одежда"],
      ["body", "Тело"],
      ["makeup", "Макияж"],
      ["animations", "Анимации"],
    ];
    const owned = ownedItems();
    const list = owned.filter((it) => tab === "all" || groupOf(it) === tab);
    const passes = state.passes.map((key) => {
      const [gid, pid] = key.split(":");
      const g = gameById(gid);
      const p = g && (g.passes || []).find((x) => String(x.id) === pid);
      return g && p ? { g, p, key } : null;
    }).filter(Boolean);
    const gifts = state.purchases.filter((p) => p.kind === "donation");
    return `
      <div class="page-head">
        <div><h1 class="page-title">Инвентарь</h1><p class="page-sub">${fmt(owned.length)} ${plural(owned.length, "предмет", "предмета", "предметов")} · ${fmt(passes.length)} ${plural(passes.length, "пропуск", "пропуска", "пропусков")} · ${fmt(state.user.robux)} Robux</p></div>
        <a class="btn btn-primary" href="#/catalog">${icon("market")} Маркетплейс</a>
      </div>
      <div class="inv-tabs">
        ${groups.map(([id, label]) => `<a class="inv-tab ${tab === id ? "active" : ""}" href="#/inventory${id === "all" ? "" : "?tab=" + id}">${label}</a>`).join("")}
      </div>
      <div class="inv-grid">
        ${
          list.length
            ? list.map(invCard).join("")
            : `<div class="empty av-empty"><b>Нет предметов в этой категории</b>Загляните в Маркетплейс — там ${fmt(ITEMS.length)} предметов.<br><a class="btn btn-primary" style="margin-top:12px" href="#/catalog">Открыть Маркетплейс</a></div>`
        }
      </div>
      ${
        passes.length
          ? `<div class="section" style="margin-top:34px"><div class="row-head"><h2>Игровые пропуска</h2><span class="muted" style="font-size:13px">${passes.length}</span></div>
             <div class="passes-grid">${passes
               .map(
                 ({ g, p }) => `<a class="pass-card" href="#/game/${g.id}?tab=store" style="color:inherit">
                   <img src="${esc(p.icon)}" alt=""><div class="pc-main"><b>${esc(p.name)}</b><span>${esc(g.name)}</span><span class="badge free" style="display:inline-flex">Куплено</span></div>
                 </a>`
               )
               .join("")}</div></div>`
          : ""
      }
      ${
        gifts.length
          ? `<div class="section" style="margin-top:34px"><div class="row-head"><h2>Поддержка создателей</h2><span class="muted" style="font-size:13px">${fmt(gifts.reduce((a, b) => a + (b.price || 0), 0))} Robux</span></div>
            <div class="detail-list">${gifts
              .slice(0, 8)
              .map((p) => `<div class="detail-row"><span>${esc(p.game || p.name)} · ${dateRu(p.date)}</span><b>${rIcon("xs")}${fmt(p.price)}</b></div>`)
              .join("")}</div></div>`
          : ""
      }
      ${siteFooter()}`;
  }

  /* ---------------- Robux ---------------- */
  function pageRobux() {
    const spent = state.purchases.filter((p) => p.kind !== "robux" && p.price).reduce((a, b) => a + b.price, 0);
    const bought = state.purchases.filter((p) => p.kind === "robux");
    const total = bought.reduce((a, b) => a + (Number(String(b.name).replace(/\D/g, "")) || 0), 0);
    return `
      <div class="robux-hero">
        <div style="position:absolute;inset:0;background:radial-gradient(600px 220px at 50% 0%,var(--accent-soft),transparent 70%);opacity:.9"></div>
        <span style="position:relative;display:inline-grid;place-items:center;width:74px;height:74px;border-radius:20px;background:var(--accent-soft);color:var(--accent);margin-bottom:10px">${robuxIcon()}</span>
        <h1>Купить Robux</h1>
        <p>Официальные пакеты Roblox. В демоверсии оплата виртуальная — реальные деньги не списываются.</p>
      </div>
      <div class="pkg-card">
        <div class="pkg-head">
          <div><h2>Пакеты Robux</h2><p>Цены с официальной страницы Roblox (EUR).</p></div>
          <div class="robux-pill" style="position:static">${rIcon("sm")}<span>${fmt(state.user.robux)}</span></div>
        </div>
        ${ROBUX.map((pkg) => {
          const priceStr = pkg.price.toFixed(2).replace(".", ",") + " " + (pkg.symbol || "€");
          const bonus = pkg.robux - pkg.base;
          return `<div class="pkg-row">
            <div class="pkg-amount">
              <div class="big">${rIcon()}${fmt(pkg.robux)}</div>
              <div class="base">${bonus > 0 ? `${rIcon("xs")}${fmt(pkg.base)} + ${fmt(bonus)} бонус` : `${rIcon("xs")}${fmt(pkg.base)} Robux`}</div>
            </div>
            <div class="pkg-buy">
              <span class="pkg-price">${priceStr}</span>
              <button class="btn btn-green" data-act="buy-robux" data-id="${pkg.productId}">Купить</button>
            </div>
          </div>`;
        }).join("")}
      </div>
      <div class="pstats" style="grid-template-columns:repeat(3,1fr);margin-top:26px">
        <div class="pstat"><b>${fmt(state.user.robux)}</b><span>Баланс Robux</span></div>
        <div class="pstat"><b>${fmt(total)}</b><span>Куплено Robux</span></div>
        <div class="pstat"><b>${fmt(spent)}</b><span>Потрачено на предметы и донаты</span></div>
      </div>
      <div class="section" style="margin-top:34px;max-width:1000px;margin-left:auto;margin-right:auto">
        <div class="row-head"><h2>Частые вопросы</h2></div>
        <div class="faq">
          ${[
            ["Что такое Robux?", "Robux — внутренняя валюта Roblox. На неё покупают предметы каталога, игровые пропуска и поддержку создателей."],
            ["Как пополнить баланс?", "Выберите пакет выше и нажмите «Купить». В этой демоверсии Robux зачисляются мгновенно и бесплатно."],
            ["Можно ли вернуть покупку?", "В демоверсии все покупки виртуальные. Сбросить прогресс и вернуть стартовый баланс можно в профиле."],
            ["Это официальный сайт Roblox?", "Нет. Это демонстрационная копия для портфолио: данные, изображения и цены взяты с официального Roblox, но аккаунты и платежи не настоящие."],
          ]
            .map(
              ([q, a], i) => `<div class="faq-item ${i === 0 ? "open" : ""}">
                <button class="faq-q" data-act="faq">${esc(q)}${icon("chevronD")}</button>
                <div class="faq-a">${esc(a)}</div>
              </div>`
            )
            .join("")}
        </div>
      </div>
      ${siteFooter()}`;
  }

  /* ---------------- Profile ---------------- */
  function pageProfile(q) {
    const tab = q.get("tab") || "overview";
    const owned = ownedItems();
    const favs = state.favorites.map(gameById).filter(Boolean);
    const recent = state.recent.map(gameById).filter(Boolean);
    const spent = state.purchases.filter((p) => p.kind !== "robux" && p.price).reduce((a, b) => a + b.price, 0);
    const donated = Object.values(state.donations).reduce((a, b) => a + b, 0);
    const passes = state.passes.length;
    const tabs = [
      ["overview", "Обзор"],
      ["inventory", `Инвентарь (${owned.length})`],
      ["purchases", `Покупки (${state.purchases.length})`],
      ["favorites", `Избранное (${favs.length})`],
      ["recent", `Недавние (${recent.length})`],
    ];
    let body = "";
    if (tab === "inventory") {
      body = `<div class="inv-grid">${owned.length ? owned.map(invCard).join("") : `<div class="empty av-empty"><b>Инвентарь пуст</b><a class="btn btn-primary" style="margin-top:10px" href="#/catalog">В магазин</a></div>`}</div>`;
    } else if (tab === "purchases") {
      body = state.purchases.length
        ? `<div class="detail-list" style="margin-top:0">${state.purchases
            .map(
              (p) => `<div class="detail-row" style="align-items:center">
                <span style="display:flex;align-items:center;gap:10px;color:var(--text-2)">${p.image ? `<img src="${esc(p.image)}" alt="" style="width:40px;height:40px;border-radius:8px;object-fit:contain;background:var(--surface-2)">` : `<span style="width:40px;height:40px;border-radius:8px;background:var(--surface-2);display:grid;place-items:center">${icon(p.kind === "donation" ? "gift" : p.kind === "robux" ? "robux" : "market")}</span>`}<span><b style="font-weight:600;color:var(--text)">${esc(p.name)}</b><br><span style="font-size:12px;color:var(--muted)">${dateRu(p.date)}${p.game ? " · " + esc(p.game) : ""}</span></span></span>
                <b>${p.kind === "robux" ? esc(p.cash || "") : p.price ? rIcon("xs") + fmt(p.price) : "Бесплатно"}</b>
              </div>`
            )
            .join("")}</div>`
        : `<div class="empty"><b>Покупок пока нет</b>Купите предмет или поддержите создателя — история появится здесь.</div>`;
    } else if (tab === "favorites") {
      body = favs.length ? `<div class="grid-games">${favs.map(gameCard).join("")}</div>` : `<div class="empty"><b>Нет избранных игр</b>Нажмите на сердечко на странице игры.</div>`;
    } else if (tab === "recent") {
      body = recent.length ? `<div class="grid-games">${recent.map(gameCard).join("")}</div>` : `<div class="empty"><b>Вы ещё не играли</b>Запустите любую игру — она появится здесь.</div>`;
    } else {
      body = `
        <div class="section"><div class="row-head"><h2>Надето сейчас</h2><a class="see" href="#/avatar">Редактор аватара ${icon("chevronR")}</a></div>
          <div class="inv-grid">${equippedItems().length ? equippedItems().map(invCard).join("") : `<div class="empty av-empty"><b>Образ не собран</b>Выберите предметы в редакторе аватара.</div>`}</div>
        </div>
        ${favs.length ? railSection("Избранные игры", favs, { href: "#/profile?tab=favorites" }) : ""}
        ${recent.length ? railSection("Недавние игры", recent, { href: "#/profile?tab=recent" }) : ""}
      `;
    }
    return `
      <div class="profile-head">
        <img class="profile-av" src="${baseAvatar()}" alt="" onerror="this.src='${BASE_AVATAR}'">
        <div class="profile-main">
          <h1>${esc(state.user.displayName)} ${verified}</h1>
          <div class="handle">@${esc(state.user.name)}</div>
          <div class="joined">${icon("clock")} В Roblox с ${dateRu(state.user.joined)}</div>
          <div class="profile-bio">${esc(state.user.bio)}</div>
        </div>
        <div class="profile-actions">
          <button class="btn btn-secondary" data-act="profile-edit">${icon("edit")} Редактировать</button>
          <button class="btn btn-secondary btn-icon" data-act="theme" title="Сменить тему">${icon(document.documentElement.dataset.theme === "dark" ? "sun" : "moon")}</button>
          <button class="btn btn-secondary btn-icon" data-act="reset" title="Сбросить прогресс">${icon("trash")}</button>
        </div>
      </div>
      <div class="pstats">
        <div class="pstat"><b>${rIcon("xs")} ${fmt(state.user.robux)}</b><span>Баланс</span></div>
        <div class="pstat"><b>${fmt(owned.length)}</b><span>Предметов</span></div>
        <div class="pstat"><b>${fmt(passes)}</b><span>Пропусков</span></div>
        <div class="pstat"><b>${fmt(donated)}</b><span>Robux донатов</span></div>
      </div>
      <div class="chart-tabs">
        ${tabs.map(([id, label]) => `<a class="chart-tab ${tab === id ? "active" : ""}" href="#/profile${id === "overview" ? "" : "?tab=" + id}">${label}</a>`).join("")}
      </div>
      ${body}
      ${siteFooter()}`;
  }
  function editProfile() {
    openModal(`${modalHead("Редактировать профиль", "Изменения сохраняются в этом браузере.")}
      <label class="field"><span>Отображаемое имя</span><input id="pf-name" maxlength="40" value="${esc(state.user.displayName)}"></label>
      <label class="field"><span>Имя пользователя</span><input id="pf-user" maxlength="20" value="${esc(state.user.name)}"></label>
      <label class="field"><span>О себе</span><textarea id="pf-bio" rows="3" maxlength="200">${esc(state.user.bio)}</textarea></label>
      <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn btn-primary" id="pf-save">${icon("check")} Сохранить</button></div>`);
    $("#pf-save").addEventListener("click", () => {
      const name = $("#pf-name").value.trim().slice(0, 40) || "Builder";
      const user = $("#pf-user").value.trim().replace(/[^\w.]/g, "").slice(0, 20) || "builder_ru";
      state.user.displayName = name;
      state.user.name = user;
      state.user.bio = $("#pf-bio").value.trim().slice(0, 200);
      save();
      closeModal();
      toast("Профиль обновлён.");
      notify("Профиль обновлён", "Ваши данные сохранены.", "edit");
      rerender();
    });
  }

  /* ---------------- Public user page ---------------- */
  function pageUser(id) {
    const a = avatarById(id);
    if (!a) return pageNotFound("Пользователь не найден");
    const games = GAME_LIST.filter((g) => g.creator && String(g.creator.id) === String(a.id));
    const assets = (a.avatar && a.avatar.assets) || [];
    const assetTypeName = (x) =>
      typeof x.assetType === "string" ? x.assetType : (x.assetType && x.assetType.name) || "Предмет";
    const groups = {};
    assets.forEach((x) => {
      const t = assetTypeName(x);
      groups[t] = (groups[t] || 0) + 1;
    });
    const img = `assets/img/avatars/${a.id}.png`;
    const following = (state.following || []).includes(Number(a.id));
    return `
      <div class="crumbs"><a href="#/home">Главная</a>${icon("chevronR")}<a href="#/profile">Профиль</a>${icon("chevronR")}<span>${esc(a.displayName || a.name)}</span></div>
      <div class="profile-head">
        <img class="profile-av" src="${img}" alt="" onerror="this.src='${BASE_AVATAR}'">
        <div class="profile-main">
          <h1>${esc(a.displayName || a.name)} ${a.id === 1 || a.id === 156 ? verified : ""}</h1>
          <div class="handle">@${esc(a.name)}</div>
          <div class="joined">${icon("avatar")} ${assets.length} ${plural(assets.length, "предмет", "предмета", "предметов")} на аватаре · ${games.length} ${plural(games.length, "игра", "игры", "игр")}</div>
          <div class="profile-bio">Профиль реального пользователя Roblox. Аватар и предметы получены из официального API Roblox.</div>
        </div>
        <div class="profile-actions">
          <button class="btn ${following ? "btn-secondary" : "btn-primary"}" data-act="follow" data-id="${a.id}">${icon(following ? "check" : "plus")} ${following ? "Вы подписаны" : "Подписаться"}</button>
        </div>
      </div>
      <div class="pstats">
        <div class="pstat"><b>${fmt(assets.length)}</b><span>Предметов надето</span></div>
        <div class="pstat"><b>${Object.keys(groups).length}</b><span>Типов предметов</span></div>
        <div class="pstat"><b>${fmt(games.length)}</b><span>Игр создано</span></div>
        <div class="pstat"><b>${fmt(games.reduce((s, g) => s + (g.playing || 0), 0))}</b><span>Играют сейчас</span></div>
      </div>
      <div class="section">
        <div class="row-head"><h2>Предметы на аватаре</h2><span class="muted" style="font-size:13px">${assets.length}</span></div>
        <div class="detail-list" style="margin-top:0">${
          assets.length
            ? assets
                .slice(0, 20)
                .map(
                  (x) => `<div class="detail-row"><span>${esc(assetTypeName(x))}</span><b>${esc(x.name || "—")}</b></div>`
                )
                .join("")
            : `<div class="detail-row"><span>Аватар</span><b>Стандартный образ</b></div>`
        }</div>
      </div>
      ${games.length ? railSection("Игры автора", games, { href: "#/discover" }) : ""}
      ${siteFooter()}`;
  }

  /* ---------------- Search ---------------- */
  function pageSearch(q) {
    const term = (q.get("q") || "").trim();
    const t = term.toLowerCase();
    if (!t) return `<div class="empty"><b>Введите запрос</b>Найдите игру, предмет или пользователя.</div>`;
    const games = GAME_LIST.filter((g) => (g.name + " " + (g.description || "")).toLowerCase().includes(t)).slice(0, 24);
    const items = ITEMS.filter((it) => (it.name + " " + (it.creator || "") + " " + typeLabel(it.type)).toLowerCase().includes(t)).slice(0, 24);
    const chars = CHARACTERS.filter((c) => (c.name + " " + (c.creator || "")).toLowerCase().includes(t)).slice(0, 18);
    const users = AVATARS.filter((a) => (a.name + " " + (a.displayName || "")).toLowerCase().includes(t)).slice(0, 12);
    const total = games.length + items.length + chars.length + users.length;
    return `
      <div class="page-head"><div><h1 class="page-title">Поиск</h1><p class="page-sub">Результаты по запросу «${esc(term)}»</p></div></div>
      <div class="search-summary">${total} ${plural(total, "результат", "результата", "результатов")}</div>
      ${games.length ? `<div class="search-group"><h2>Игры</h2><div class="grid-games">${games.map(gameCard).join("")}</div></div>` : ""}
      ${items.length ? `<div class="search-group"><h2>Предметы</h2><div class="cat-grid">${items.map(itemCard).join("")}</div></div>` : ""}
      ${chars.length ? `<div class="search-group"><h2>Персонажи</h2><div class="cat-grid cat-chars">${chars.map(characterCard).join("")}</div></div>` : ""}
      ${users.length ? `<div class="search-group"><h2>Пользователи</h2><div class="grid-games">${users.map(userCard).join("")}</div></div>` : ""}
      ${!total ? `<div class="empty"><b>Ничего не найдено</b>Попробуйте другое название игры или предмета.</div>` : ""}
      ${siteFooter()}`;
  }
  function userCard(a) {
    const img = `assets/img/avatars/${a.id}.png`;
    return `<a class="user-card" href="#/user/${a.id}">
      <img src="${img}" alt="" loading="lazy" onerror="this.closest('.user-card').style.display='none'">
      <b>${esc(a.displayName || a.name)}</b><span>@${esc(a.name)}</span>
    </a>`;
  }
  function pageNotFound(msg = "Страница не найдена") {
    return `<div class="empty" style="padding:70px 0"><b>${esc(msg)}</b>Возможно, страница была перемещена или удалена.<br><a class="btn btn-primary" style="margin-top:14px" href="#/home">На главную</a></div>`;
  }

  /* ---------------- Play simulation ---------------- */
  let playTimers = [];
  function clearPlayTimers() {
    playTimers.forEach((t) => clearInterval(t));
    playTimers = [];
  }
  function serverCode(g) {
    const n = (Number(g.id) % 900) + 100;
    return "RU-" + n;
  }
  function playGame(id) {
    const g = gameById(id);
    if (!g) return;
    if (!state.recent.includes(g.id)) {
      state.recent.unshift(g.id);
      state.recent = state.recent.slice(0, 16);
      save();
    }
    clearPlayTimers();
    const ov = document.createElement("div");
    ov.className = "play-overlay";
    ov.id = "play-overlay";
    ov.innerHTML = `
      <div class="play-bg" style="background-image:url('${esc(gameBg(g))}')"></div>
      <div class="play-load">
        <img src="${esc(g.icon)}" alt="">
        <h2>${esc(g.name)}</h2>
        <p class="load-status">Подключение к серверу…</p>
        <div class="play-bar"><i id="play-progress"></i></div>
        <div class="play-tip">Сервер ${serverCode(g)} · ${compact(g.playing)} ${plural(g.playing, "игрок", "игрока", "игроков")}</div>
      </div>`;
    document.body.appendChild(ov);
    document.body.classList.add("no-scroll");
    const steps = [
      [12, "Подключение к серверу…"],
      [38, "Загрузка мира…"],
      [64, "Загрузка предметов и звуков…"],
      [88, "Почти готово…"],
      [100, "Добро пожаловать!"],
    ];
    const bar = $("#play-progress", ov);
    const status = $(".load-status", ov);
    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(100, p + 4 + Math.random() * 9);
      if (bar) bar.style.width = p + "%";
      const step = steps.find((s) => p <= s[0] + 18) || steps[steps.length - 1];
      if (status) status.textContent = step[1];
      if (p >= 100) {
        clearPlayTimers();
        setTimeout(() => showHud(ov, g), 320);
      }
    }, 90);
    playTimers.push(timer);
  }
  function showHud(ov, g) {
    if (!document.body.contains(ov)) return;
    ov.innerHTML = `
      <div class="play-hud play-hud-world">
        <div class="play-hud-top">
          <img src="${esc(g.icon)}" alt="">
          <div><b>${esc(g.name)}</b><span>Сервер ${serverCode(g)} · ${compact(g.playing)} игроков</span></div>
          <span class="play-live"><i></i> 3D-мир</span>
          <button class="btn btn-white btn-sm leave" data-act="leave">${icon("close")} Выйти</button>
        </div>
        <div class="world-stats">
          <div class="world-pill">${rIcon("sm")}<b id="world-coins">0 / 12</b><span>монеты</span></div>
          <div class="world-pill">${icon("clock")}<b id="world-timer">00:00</b><span>время</span></div>
        </div>
        <div class="world-hint" id="world-hint">${icon("controller")} <span><b>WASD</b> — идти, <b>Space</b> — прыжок, <b>Shift</b> — бег, мышь — камера. Соберите все монеты и дойдите до финиша!</span></div>
        <div class="play-chat">
          <div class="play-chat-head"><span>Чат сервера</span><span>${icon("users")} ${1 + (Number(g.id) % 11)} игроков</span></div>
          <div class="play-chat-log" id="play-chat-log">
            <div><b>Система:</b> <span class="sys">Вы присоединились к серверу ${serverCode(g)}</span></div>
            <div><b>NoobMaster:</b> привет!</div>
            <div><b>BuilderRu:</b> всем привет 👋</div>
          </div>
          <input id="play-chat-input" maxlength="120" placeholder="Написать сообщение…" autocomplete="off">
        </div>
        <div class="play-hud-bottom">
          <button class="btn btn-secondary btn-sm" data-act="play-again">${icon("sparkles")} Заново</button>
          <button class="btn btn-secondary btn-sm" data-act="play-donate" data-id="${g.id}">${rIcon("xs")} Поддержать</button>
          <button class="btn btn-secondary btn-sm" data-act="play-invite" data-id="${g.id}">${icon("users")} Пригласить</button>
        </div>
        <div class="touch-pad">
          <div class="tp-move">
            <button data-move="w" aria-label="Вперёд">▲</button>
            <button data-move="a" aria-label="Влево">◀</button>
            <button data-move="s" aria-label="Назад">▼</button>
            <button data-move="d" aria-label="Вправо">▶</button>
          </div>
          <div class="tp-act">
            <button data-move="run" aria-label="Бег">»</button>
            <button data-move="jump" aria-label="Прыжок" class="tp-jump">⤒</button>
          </div>
        </div>
      </div>`;
    const world = window.RobloxWorld
      ? window.RobloxWorld.start({
          container: ov,
          game: g,
          username: state.user.displayName,
          equipped: state.equipped,
          onCoin(c, t) {
            if (c === t) toast("Все монеты собраны! Бегите к финишу.", "success");
            else beep(620 + c * 42);
          },
          onRespawn(n) {
            toast(`Вы упали — возврат на старт (${n}).`, "error");
          },
          onWin(res) {
            winScreen(ov, g, res);
          },
        })
      : null;
    window.__world = world;
    setTimeout(() => {
      const h = $("#world-hint", ov);
      if (h) h.classList.add("fade");
    }, 9000);
    const input = $("#play-chat-input", ov);
    const log = $("#play-chat-log", ov);
    const replies = ["го в магазин?", "кто хочет в пати?", "норм катка", "я новичок, подскажите", "лагов нет!", "красиво тут", "ещё раунд?"];
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const text = input.value.trim();
      if (!text) return;
      input.value = "";
      log.insertAdjacentHTML("beforeend", `<div><b>${esc(state.user.displayName)}:</b> ${esc(text)}</div>`);
      log.scrollTop = log.scrollHeight;
      setTimeout(() => {
        if (!document.body.contains(ov)) return;
        const who = ["NoobMaster", "xX_Dark_Xx", "Robloxian", "Kekc", "Masha_Play"][Math.floor(Math.random() * 5)];
        log.insertAdjacentHTML("beforeend", `<div><b>${who}:</b> ${esc(replies[Math.floor(Math.random() * replies.length)])}</div>`);
        log.scrollTop = log.scrollHeight;
      }, 900 + Math.random() * 900);
    });
  }
  function beep(freq) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      window.__ac = window.__ac || new AC();
      const ac = window.__ac;
      const o = ac.createOscillator();
      const gain = ac.createGain();
      o.type = "triangle";
      o.frequency.value = freq;
      gain.gain.value = 0.03;
      o.connect(gain);
      gain.connect(ac.destination);
      o.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.13);
      o.stop(ac.currentTime + 0.15);
    } catch (e) {}
  }
  function winScreen(ov, g, res) {
    const key = String(g.id);
    state.wins = state.wins || {};
    const first = !state.wins[key];
    let reward = 0;
    if (first) {
      state.wins[key] = res.seconds;
      reward = 25;
      state.user.robux += reward;
      save();
      refreshChrome();
    }
    const total = (window.__world && window.__world.total) || 12;
    const el = document.createElement("div");
    el.className = "win-backdrop";
    el.innerHTML = `<div class="win-card">
      <div class="win-badge">${icon("star")}</div>
      <h2>Игра пройдена!</h2>
      <p class="win-sub">${esc(g.name)}</p>
      <div class="win-stats">
        <div><b>${res.coins}/${total}</b><span>монет</span></div>
        <div><b>${Math.floor(res.seconds / 60)}:${String(res.seconds % 60).padStart(2, "0")}</b><span>время</span></div>
        <div><b>${res.respawns}</b><span>падений</span></div>
      </div>
      <div class="win-reward">${reward ? "+" + reward + " Robux на баланс" : "Награда за первое прохождение уже получена"}</div>
      <div class="win-actions"><button class="btn btn-primary" data-act="play-again">${icon("sparkles")} Играть снова</button><button class="btn btn-secondary" data-act="leave">Выйти</button></div>
    </div>`;
    ov.appendChild(el);
    beep(880);
    setTimeout(() => beep(1100), 140);
    setTimeout(() => beep(1320), 280);
  }
  function leaveGame() {
    const ov = $("#play-overlay");
    clearPlayTimers();
    if (window.RobloxWorld) window.RobloxWorld.stop();
    window.__world = null;
    if (ov) {
      ov.style.animation = "fadeOut .18s ease forwards";
      setTimeout(() => ov.remove(), 180);
    }
    document.body.classList.remove("no-scroll");
    toast("Вы вышли из игры.");
  }

  /* ---------------- Actions ---------------- */
  function toggleEquip(id, closeAfter) {
    const it = itemById(id);
    if (!it) return;
    if (!isOwned(it.id)) {
      toast("Сначала купите этот предмет.", "error");
      return;
    }
    const type = it.type;
    if (String(state.equipped[type]) === String(it.id)) {
      delete state.equipped[type];
      toast(`«${it.name}» снят.`);
    } else {
      state.equipped[type] = it.id;
      toast(`«${it.name}» надет.`);
    }
    save();
    if (closeAfter) closeModal();
    rerender();
  }
  function toggleFav(id) {
    const gid = Number(id);
    if (state.favorites.includes(gid)) {
      state.favorites = state.favorites.filter((x) => x !== gid);
      toast("Игра удалена из избранного.");
    } else {
      state.favorites.push(gid);
      toast("Игра добавлена в избранное.");
    }
    save();
    rerender();
  }
  function shareGame(id) {
    const url = location.origin + location.pathname + "#/game/" + id;
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast("Ссылка скопирована."), () => toast("Ссылка: " + url));
    else toast("Ссылка: " + url);
  }
  function randomLook() {
    const byType = {};
    for (const it of ownedItems()) {
      if (!it.image || groupOf(it) === "animations") continue;
      if (!byType[it.type] || Math.random() < 0.7) byType[it.type] = it;
    }
    const next = {};
    Object.values(byType).forEach((it) => (next[it.type] = it.id));
    state.equipped = next;
    save();
    toast("Собран случайный образ.");
    rerender();
  }
  function resetProgress() {
    openModal(`${modalHead("Сбросить прогресс", "Это удалит покупки, инвентарь и аватар в этом браузере.")}
      <p style="font-size:14px;color:var(--text-2);line-height:1.55">Вернуть стартовый баланс ${fmt(DEFAULT_STATE.user.robux)} Robux и очистить историю?</p>
      <div class="modal-actions"><button class="btn btn-secondary" data-close>Отмена</button><button class="btn" style="background:var(--red);color:#fff" id="confirm-reset">${icon("trash")} Сбросить</button></div>`);
    $("#confirm-reset").addEventListener("click", () => {
      state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      state.grantedFree = false;
      save();
      closeModal();
      grantFreeItems();
      toast("Прогресс сброшен.");
      location.hash = "#/home";
      rerender();
    });
  }
  function setTheme(theme) {
    state.theme = theme;
    save();
    applyTheme(theme);
    refreshChrome();
    rerender();
  }

  /* ---------------- Search suggestions ---------------- */
  function renderSearchPop(term) {
    const pop = $("#search-pop");
    const t = term.trim().toLowerCase();
    if (!t) {
      pop.hidden = true;
      return;
    }
    const games = GAME_LIST.filter((g) => g.name.toLowerCase().includes(t)).slice(0, 5);
    const items = ITEMS.filter((it) => it.name.toLowerCase().includes(t)).slice(0, 3);
    const chars = CHARACTERS.filter((c) => c.name.toLowerCase().includes(t)).slice(0, 2);
    const users = AVATARS.filter((a) => (a.name + " " + (a.displayName || "")).toLowerCase().includes(t)).slice(0, 3);
    let html = "";
    if (games.length) html += `<div class="sp-label">Игры</div>` + games.map((g) => `<button class="sp-item" data-go="#/game/${g.id}"><img src="${esc(g.icon)}" alt=""><span class="sp-t"><b>${esc(g.name)}</b><span>${compact(g.playing)} играют</span></span></button>`).join("");
    if (items.length) html += `<div class="sp-label">Предметы</div>` + items.map((it) => `<button class="sp-item" data-go="#/item/${it.id}"><img src="${esc(it.image)}" alt=""><span class="sp-t"><b>${esc(it.name)}</b><span>${it.price === 0 ? "Бесплатно" : fmt(it.price) + " R$"}</span></span></button>`).join("");
    if (chars.length) html += `<div class="sp-label">Персонажи</div>` + chars.map((c) => `<button class="sp-item" data-go="#/character/${c.id}"><img src="${esc(c.image)}" alt=""><span class="sp-t"><b>${esc(c.name)}</b><span>${c.price === 0 ? "Бесплатно" : fmt(c.price) + " R$"}</span></span></button>`).join("");
    if (users.length) html += `<div class="sp-label">Пользователи</div>` + users.map((a) => `<button class="sp-item" data-go="#/user/${a.id}"><img class="round" src="assets/img/avatars/${a.id}.png" alt="" onerror="this.style.display='none'"><span class="sp-t"><b>${esc(a.displayName || a.name)}</b><span>@${esc(a.name)}</span></span></button>`).join("");
    if (!html) html = `<div class="sp-empty">Ничего не найдено по запросу «${esc(term)}»</div>`;
    html += `<button class="sp-item" data-go="#/search?q=${encodeURIComponent(term)}" style="justify-content:center;font-weight:600;color:var(--accent)">Показать все результаты</button>`;
    pop.innerHTML = html;
    pop.hidden = false;
  }

  /* ---------------- Page binding ---------------- */
  function bindPage() {
    const ds = $("#discover-sort");
    if (ds) ds.addEventListener("change", () => {
      const q = new URLSearchParams(location.hash.split("?")[1] || "");
      q.set("sort", ds.value);
      navigate("#/discover?" + q.toString());
    });
    const cp = $("#catalog-price");
    if (cp) cp.addEventListener("change", () => {
      const q = new URLSearchParams(location.hash.split("?")[1] || "");
      if (cp.value === "all") q.delete("price");
      else q.set("price", cp.value);
      navigate("#/catalog?" + q.toString());
    });
    const cs = $("#catalog-sort");
    if (cs) cs.addEventListener("change", () => {
      const q = new URLSearchParams(location.hash.split("?")[1] || "");
      q.set("sort", cs.value);
      navigate("#/catalog?" + q.toString());
    });
    const cf = $("#catalog-search");
    if (cf) cf.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = new URLSearchParams(location.hash.split("?")[1] || "");
      const v = cf.q.value.trim();
      if (v) q.set("q", v);
      else q.delete("q");
      navigate("#/catalog?" + q.toString());
    });
    startHero();
  }
  function startHero() {
    const el = $("#hero");
    if (!el) return;
    const dots = $$(".hero-dot", el);
    if (dots.length < 2) return;
    const games = dots[0].dataset.ids.split(",").map(gameById).filter(Boolean);
    let i = Number(dots.findIndex((d) => d.classList.contains("active")));
    if (!(i >= 0)) i = 0;
    heroTimer = setInterval(() => {
      i = (i + 1) % games.length;
      const cur = $("#hero");
      if (!cur) {
        clearInterval(heroTimer);
        heroTimer = null;
        return;
      }
      cur.outerHTML = heroHTML(games, i);
    }, 7000);
  }

  /* ---------------- Global events ---------------- */
  document.addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (!(img instanceof HTMLImageElement) || img.dataset.fb) return;
      img.dataset.fb = "1";
      img.src = "assets/roblox-r.svg";
      img.classList.add("img-fallback");
    },
    true
  );
  function handleAct(act, el) {
    const id = el.dataset.id;
    switch (act) {
      case "play": playGame(id); break;
      case "leave": leaveGame(); break;
      case "hero": {
        const games = (el.dataset.ids || "").split(",").map(gameById).filter(Boolean);
        const cur = $("#hero");
        if (cur && games.length) cur.outerHTML = heroHTML(games, Number(el.dataset.i) || 0);
        break;
      }
      case "rail": {
        const rail = document.getElementById(el.dataset.target);
        if (rail) rail.scrollBy({ left: (el.dataset.rail === "left" ? -1 : 1) * Math.max(320, rail.clientWidth * 0.8), behavior: "smooth" });
        break;
      }
      case "car": {
        const g = gameById(el.dataset.id);
        if (!g) break;
        const thumbs = thumbsOf(g);
        window.__car = window.__car || {};
        let i = (window.__car[g.id] || 0) + Number(el.dataset.dir);
        i = (i + thumbs.length) % thumbs.length;
        window.__car[g.id] = i;
        setCarousel(g, i);
        break;
      }
      case "car-thumb": {
        const g = gameById(el.dataset.id);
        if (!g) break;
        window.__car = window.__car || {};
        window.__car[g.id] = Number(el.dataset.i);
        setCarousel(g, Number(el.dataset.i));
        break;
      }
      case "try": openTryOn(id); break;
      case "buy-item": buyItemFlow(id); break;
      case "equip": toggleEquip(id, el.dataset.closeAfter === "1"); break;
      case "wear-character": wearCharacterFlow(id); break;
      case "play-again": {
        const w = document.querySelector(".win-backdrop");
        if (w) w.remove();
        if (window.__world && window.__world.reset) window.__world.reset();
        break;
      }
      case "av-equip": toggleEquip(id, false); break;
      case "unequip": {
        const t = el.dataset.type;
        const it = itemById(state.equipped[t]);
        delete state.equipped[t];
        save();
        toast(it ? `«${it.name}» снят.` : "Предмет снят.");
        rerender();
        break;
      }
      case "fav": toggleFav(id); break;
      case "share": shareGame(id); break;
      case "donate": donateFlow(id, el.dataset.amount); break;
      case "donate-custom": {
        const inp = document.getElementById("donate-input-" + id);
        donateFlow(id, inp ? inp.value : 0);
        break;
      }
      case "buy-pass": buyPassFlow(el.dataset.game, el.dataset.pass); break;
      case "buy-robux": buyRobuxFlow(id); break;
      case "go-robux": closeModal(); navigate("#/robux"); break;
      case "catalog-more": catalogLimit += 48; rerender(); break;
      case "discover-more": discoverLimit += 48; rerender(); break;
      case "avatar-random": randomLook(); break;
      case "avatar-bg": {
        state.user.stageBg = ((Number(state.user.stageBg) || 0) + 1) % STAGE_BGS.length;
        save();
        rerender();
        break;
      }
      case "avatar-base": {
        state.user.avatarBase = `assets/img/avatars/${el.dataset.id}.png`;
        save();
        toast("Тело аватара изменено.");
        rerender();
        break;
      }
      case "av-tab": window.__avTab = el.dataset.tab; rerender(); break;
      case "faq": {
        const item = el.closest(".faq-item");
        if (item) item.classList.toggle("open");
        break;
      }
      case "theme": setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); break;
      case "reset": resetProgress(); break;
      case "read-all": {
        state.notifications.forEach((n) => (n.read = true));
        save();
        refreshChrome();
        closeMenus();
        break;
      }
      case "profile-edit": editProfile(); break;
      case "follow": {
        state.following = state.following || [];
        const uid = Number(id);
        if (state.following.includes(uid)) {
          state.following = state.following.filter((x) => x !== uid);
          toast("Вы отписались.");
        } else {
          state.following.push(uid);
          toast("Вы подписались.");
        }
        save();
        rerender();
        break;
      }
      case "play-donate": donateFlow(id, 100); break;
      case "play-invite": toast("Приглашение отправлено друзьям (демо)."); break;
      default: break;
    }
  }
  function setCarousel(g, i) {
    const thumbs = thumbsOf(g);
    const img = $("#carousel-img");
    if (img) img.src = thumbs[i] || g.icon;
    const count = $("#car-count");
    if (count) count.textContent = i + 1 + " / " + thumbs.length;
    $$(".car-thumb").forEach((b, n) => b.classList.toggle("active", n === i));
  }

  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) {
      location.hash = go.dataset.go;
      const pop = $("#search-pop");
      if (pop) pop.hidden = true;
      const inp = $("#search-input");
      if (inp) inp.blur();
      return;
    }
    const el = e.target.closest("[data-act]");
    if (!el) {
      const close = e.target.closest("[data-close]");
      if (close) closeModal();
      return;
    }
    e.preventDefault();
    handleAct(el.dataset.act, el);
  });

  /* ---------------- Init ---------------- */
  function initChrome() {
    $("#burger").innerHTML = icon("home");
    $("#search-ico").innerHTML = icon("search");
    $(".search-submit").innerHTML = icon("search");
    $("#bell-btn").insertAdjacentHTML("afterbegin", icon("bell"));
    const theme = state.theme || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(theme);

    $("#theme-btn").addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
    $("#avatar-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      openAccountMenu();
    });
    $("#bell-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      openNotifs();
    });
    $("#burger").addEventListener("click", (e) => {
      e.stopPropagation();
      const sb = $("#sidebar");
      sb.classList.toggle("open");
      $("#sidebar-scrim").hidden = !sb.classList.contains("open");
    });
    $("#sidebar-scrim").addEventListener("click", closeMenus);
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".menu-pop") && !e.target.closest("#avatar-btn") && !e.target.closest("#bell-btn")) {
        const m = $("#account-menu");
        if (m) m.hidden = true;
      }
      if (!e.target.closest(".searchbox")) {
        const p = $("#search-pop");
        if (p) p.hidden = true;
      }
    });

    const input = $("#search-input");
    input.addEventListener("input", () => renderSearchPop(input.value));
    input.addEventListener("focus", () => {
      if (input.value.trim()) renderSearchPop(input.value);
    });
    $("#search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (v) navigate("#/search?q=" + encodeURIComponent(v));
      const p = $("#search-pop");
      if (p) p.hidden = true;
      input.blur();
    });

    $("#robux-pill").addEventListener("click", closeMenus);
    window.addEventListener("hashchange", () => render());
    window.addEventListener("resize", () => {
      if (window.innerWidth > 900) closeMenus();
    });
  }
  function boot() {
    initChrome();
    if (!state.grantedFree) grantFreeItems();
    render();
    if (!location.hash) location.replace("#/home");
  }
  boot();
})();
