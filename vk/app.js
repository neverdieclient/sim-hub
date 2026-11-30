/* ВКонтакте — демо-клон. Ядро: состояние, роутер, шапка, меню, утилиты. */
window.VK = (function () {
  "use strict";

  var D = window.VK_DATA;
  var DB_KEY = "vk_db_v6";
  var SESSION_KEY = "vk_session_v6";

  /* ---------------- state ---------------- */

  function clone(x) { return JSON.parse(JSON.stringify(x)); }

  function seed() {
    var db = {
      users: clone(D.users),
      communities: clone(D.communities),
      posts: clone(D.posts),
      dialogs: clone(D.dialogs),
      notifications: clone(D.notifications),
      photos: clone(D.photos),
      stories: clone(D.stories),
      liked: {},
      joined: {},
      friends: [],
      requests: [],
      theme: "dark",
      extraPosts: []
    };
    db.communities.forEach(function (c) { db.joined[c.id] = true; });
    db.users.forEach(function (u) { if (u.id !== D.meId) db.friends.push(u.id); });
    return db;
  }

  function load() {
    try {
      var raw = localStorage.getItem(DB_KEY);
      if (!raw) return seed();
      var db = JSON.parse(raw);
      if (!db || !db.users || !db.posts) return seed();
      db.communities = db.communities || clone(D.communities);
      db.stories = db.stories || clone(D.stories);
      db.extraPosts = db.extraPosts || [];
      return db;
    } catch (e) { return seed(); }
  }

  var db = load();
  var pool = [];
  var streamCache = null;
  function setPool(arr) { pool = arr || []; streamCache = null; }
  function stream() {
    if (streamCache) return streamCache;
    var all = db.posts.concat(pool);
    all.sort(function (a, b) { return b.ts - a.ts; });
    streamCache = all;
    return all;
  }
  function invalidate() { streamCache = null; }

  var session = null;
  try { session = JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch (e) { session = null; }

  function save() {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {}
  }
  function saveSession() {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  var me = function () { return userById(D.meId) || db.users[0]; };

  /* ---------------- lookups ---------------- */

  function userById(id) {
    for (var i = 0; i < db.users.length; i++) if (db.users[i].id == id) return db.users[i];
    return null;
  }
  function clubById(id) {
    for (var i = 0; i < db.communities.length; i++) if (db.communities[i].id == id) return db.communities[i];
    return null;
  }
  function postById(id) {
    for (var i = 0; i < db.posts.length; i++) if (db.posts[i].id == id) return db.posts[i];
    for (var j = 0; j < pool.length; j++) if (pool[j].id == id) return pool[j];
    return null;
  }
  function dialogById(id) {
    for (var i = 0; i < db.dialogs.length; i++) if (db.dialogs[i].id == id) return db.dialogs[i];
    return null;
  }
  function photoById(id) {
    for (var i = 0; i < db.photos.length; i++) if (db.photos[i].id == id) return db.photos[i];
    return null;
  }

  function author(post) {
    if (post.community) {
      var c = clubById(post.community);
      if (c) return { name: c.name, club: c, avatar: clubAv(c, "av-40"), href: "#/group/" + c.id };
    }
    var u = userById(post.user || D.meId);
    if (u) return { name: u.name, user: u, avatar: userAv(u, "av-40"), href: u.id === D.meId ? "#/profile" : "#/user/" + u.id };
    return { name: "ВКонтакте", avatar: '<span class="avatar av-40" style="background:#0077ff">VK</span>', href: "#/feed" };
  }

  /* ---------------- utils ---------------- */

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function linkify(s) {
    var out = esc(s);
    out = out.replace(/((?:https?:\/\/|www\.)[^\s<]+)/g, function (m) {
      var href = m.indexOf("http") === 0 ? m : "https://" + m;
      return '<a href="' + href + '" target="_blank" rel="noopener">' + m + "</a>";
    });
    out = out.replace(/(^|[\s(])(#[A-Za-zА-Яа-яЁё0-9_]+)/g, '$1<a href="#/search?q=' + encodeURIComponent("$2") + '">$2</a>');
    out = out.replace(/(^|[\s(])(@[A-Za-z0-9_.]+)/g, '$1<a href="#/search?q=' + encodeURIComponent("$2") + '">$2</a>');
    return out;
  }

  function num(n) {
    n = Number(n) || 0;
    if (n < 1000) return String(n);
    if (n < 1000000) return (n / 1000).toFixed(n < 10000 ? 1 : 0).replace(".", ",").replace(",0", "") + "K";
    return (n / 1000000).toFixed(1).replace(".", ",").replace(",0", "") + "M";
  }

  var MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
  function hhmm(d) {
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m;
  }
  function timeAgo(ts) {
    ts = Number(ts) || Date.now();
    var d = new Date(ts), now = new Date(), diff = (Date.now() - ts) / 1000;
    if (diff < 45) return "только что";
    if (diff < 3600) return Math.max(1, Math.floor(diff / 60)) + " мин";
    var sameDay = d.toDateString() === now.toDateString();
    var y = new Date(now.getTime() - 86400000);
    var yest = d.toDateString() === y.toDateString();
    if (sameDay) return "сегодня в " + hhmm(d);
    if (yest) return "вчера в " + hhmm(d);
    if (diff < 7 * 86400) return Math.floor(diff / 86400) + " дн";
    var s = d.getDate() + " " + MONTHS[d.getMonth()];
    if (d.getFullYear() !== now.getFullYear()) s += " " + d.getFullYear();
    return s;
  }
  function fullTime(ts) {
    var d = new Date(ts);
    return d.getDate() + " " + MONTHS[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : "") + " в " + hhmm(d);
  }
  function plural(n, one, few, many) {
    n = Math.abs(n) % 100; var n1 = n % 10;
    if (n > 10 && n < 20) return many;
    if (n1 > 1 && n1 < 5) return few;
    if (n1 === 1) return one;
    return many;
  }

  function initials(name) {
    var p = String(name || "").trim().split(/\s+/);
    return ((p[0] || "")[0] || "?").toUpperCase() + ((p[1] || "")[0] || "").toUpperCase();
  }
  function userAv(u, size) {
    if (!u) return "";
    if (u.photo) return '<span class="avatar ' + (size || "av-40") + ' av-photo" style="background-image:url(' + u.photo + ')"></span>';
    return '<span class="avatar av-default ' + (size || "av-40") + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm-9 9c0-4 4-7 9-7s9 3 9 7H3Z"/></svg></span>';
  }
  function clubAv(c, size) {
    if (c.photo) return '<span class="avatar ' + (size || "av-40") + ' av-photo club-av" style="background-image:url(' + c.photo + ')"></span>';
    var g = "linear-gradient(135deg," + (c.c1 || "#3f8ae0") + "," + (c.c2 || "#7b61ff") + ")";
    return '<span class="avatar ' + (size || "av-40") + '" style="background:' + g + ';border-radius:10px">' + (c.emoji || initials(c.name)) + "</span>";
  }
  function coverStyle(colors) {
    var c = colors || ["#1b3f7a", "#3f8ae0", "#7b61ff"];
    return "background:linear-gradient(120deg," + c[0] + "," + c[1] + " 45%," + c[2] + ")";
  }

  function tick(u) {
    if (!u || !u.verified) return "";
    return '<img class="vf" src="img/vk-check.png" alt="Подтверждённая страница">';
  }

  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  /* ---------------- icons ---------------- */

  var P = {
    feed: "M4 4h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-6l-4 4v-4H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm3 4h10v1.6H7V8Zm0 3h7v1.6H7V11Z",
    friends: "M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7.5 1a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20c0-3.3 3.1-6 7-6s7 2.7 7 6H2Zm14.4-5.2c2.7.5 4.6 2.5 4.6 5.2h-4.7c0-2-.7-3.8-1.9-5.2h2Z",
    groups: "M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-7 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm14 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM1 20c0-2.8 2.2-5 5-5 .8 0 1.5.2 2.2.5A6.9 6.9 0 0 0 7 19.6V20H1Zm16-3.9c.6-.4 1.3-.6 2-.6 2.8 0 5 2.2 5 5h-6v-.4c0-1.4-.4-2.8-1-4ZM8 20c0-2.2 1.8-4 4-4s4 1.8 4 4H8Z",
    photos: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm9.5 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3ZM3 18h18l-5.5-7-4 5-2.5-3L3 18Z",
    messages: "M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2Zm3 5h10v1.6H7V9Zm0 3.4h7V14H7v-1.6Z",
    notifications: "M12 2a6 6 0 0 0-6 6v5l-2 3h16l-2-3V8a6 6 0 0 0-6-6Zm0 20a3 3 0 0 0 3-3H9a3 3 0 0 0 3 3Z",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm9 4c0-.7-.1-1.3-.2-1.9l2-1.5-2-3.4-2.3 1a9 9 0 0 0-3.2-1.9L14.9 1h-5.8l-.4 2.5a9 9 0 0 0-3.2 1.9l-2.3-1-2 3.4 2 1.5A9.6 9.6 0 0 0 3 12c0 .7.1 1.3.2 1.9l-2 1.5 2 3.4 2.3-1a9 9 0 0 0 3.2 1.9l.4 2.5h5.8l.4-2.5a9 9 0 0 0 3.2-1.9l2.3 1 2-3.4-2-1.5c.1-.6.2-1.2.2-1.9Z",
    search: "M10.5 3a7.5 7.5 0 1 0 4.7 13.3l4.3 4.4 1.4-1.4-4.4-4.3A7.5 7.5 0 0 0 10.5 3Zm0 2a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z",
    like: "M12 20.7 3.6 12.3A5.1 5.1 0 0 1 12 5.6a5.1 5.1 0 0 1 8.4 6.7L12 20.7Z",
    comment: "M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-5 4V6a2 2 0 0 1 2-2Z",
    share: "M14 3v4.2c-6 .6-9 4.5-9 10.3v.5c2-3 4.6-4.4 9-4.6V18l7-7.5L14 3Z",
    views: "M12 5c5 0 9 4.5 9 7s-4 7-9 7-9-4.5-9-7 4-7 9-7Zm0 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z",
    more: "M6 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z",
    back: "M20 11H7.8l4.6-4.6L11 5l-7 7 7 7 1.4-1.4L7.8 13H20v-2Z",
    close: "M6 6l1.4-1.4L12 9.2l4.6-4.6L18 6l-4.6 4.6L18 15.2 16.6 16.6 12 12l-4.6 4.6L6 15.2 10.6 10.6 6 6Z",
    send: "M2 3l20 9-20 9 4-9-4-9Zm5.6 8L4.5 5.6 17 12 4.5 18.4 7.6 13H13v-2H7.6Z",
    camera: "M4 7h3l1.5-2h7L17 7h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm8 2.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
    plus: "M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7V4Z",
    check: "M20.3 5.3 21.7 6.7 9 19.4 2.3 12.7l1.4-1.4L9 16.6 20.3 5.3Z",
    user: "M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm-9 9c0-4 4-7 9-7s9 3 9 7H3Z",
    logout: "M10 3v2H5v14h5v2H3V3h7Zm5.6 3.6L17.2 8l-3.2 3H21v2h-7l3.2 3-1.6 1.4L10.5 12l5.1-5.4Z",
    edit: "M4 17.3V20h2.7l8-8L12 9.3l-8 8ZM15 6.3 17.7 9l1.6-1.6a1.4 1.4 0 0 0 0-2L18.6 4.7a1.4 1.4 0 0 0-2 0L15 6.3Z",
    trash: "M9 3h6l1 2h4v2H4V5h4l1-2ZM6 8h12l-1 13H7L6 8Z",
    link: "M10.6 13.4a3 3 0 0 0 4.2 0l3-3a3 3 0 0 0-4.2-4.2l-1 1 1.4 1.4 1-1a1 1 0 0 1 1.4 1.4l-3 3a1 1 0 0 1-1.4 0l-1.4 1.4Zm2.8-2.8a3 3 0 0 0-4.2 0l-3 3a3 3 0 0 0 4.2 4.2l1-1-1.4-1.4-1 1a1 1 0 0 1-1.4-1.4l3-3a1 1 0 0 1 1.4 0l1.4-1.4Z",
    video: "M3 6h11a2 2 0 0 1 2 2v1.6l4-2.6v9l-4-2.6V16a2 2 0 0 1-2 2H3V6Z",
    music: "M9 3h11v12.5a3.5 3.5 0 1 1-2-3.2V6H11v10.5A3.5 3.5 0 1 1 9 13.3V3Z",
    smile: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-4 7a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm6 0a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm-8 4h12a6 6 0 0 1-12 0Z",
    shield: "M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3Zm-1 13-3-3 1.4-1.4L11 12.2l4.6-4.6L17 9l-6 6Z",
    palette: "M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.6-.2-1-.6-1.4-.4-.4-.6-.8-.6-1.4a2 2 0 0 1 2-2h2.2A5 5 0 0 0 22 10c0-4.4-4.5-8-10-8Zm-5 6a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm5-1.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm5 1.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z",
    lock: "M12 2a5 5 0 0 0-5 5v2H5v13h14V9h-2V7a5 5 0 0 0-5-5Zm0 2a3 3 0 0 1 3 3v2H9V7a3 3 0 0 1 3-3Zm0 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
    pin: "M14 2l8 8-3 1-4 4-1 6-3-3-5 3-3-3 3-5-3-3 6-1 4-4 1-3Z",
    eye: "M12 5c5 0 9 4.5 9 7s-4 7-9 7-9-4.5-9-7 4-7 9-7Zm0 2.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z",
    chevron: "M6.4 9.2 12 14.8l5.6-5.6L19 10.6l-7 7-7-7 1.4-1.4Z",
    calls: "M6.6 3.2 9 5.6c.5.5.6 1.3.2 1.9L8 9.7c.9 1.9 2.4 3.4 4.3 4.3l2.2-1.2c.6-.4 1.4-.3 1.9.2l2.4 2.4c.6.6.6 1.6 0 2.2l-1.3 1.3c-1.2 1.2-3 1.5-4.6.8C8.9 18 5.9 15 4.1 11c-.7-1.6-.4-3.4.8-4.6l1.3-1.3c.6-.6 1.6-.6 2.2 0Z",
    clips: "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm7 4v8l6-4-6-4Z",
    games: "M7 7h10a5 5 0 0 1 4.9 5.9l-.5 2.7c-.3 1.6-2.2 2.3-3.4 1.2l-1.7-1.5H7.7L6 16.8c-1.2 1.1-3.1.4-3.4-1.2l-.5-2.7A5 5 0 0 1 7 7Zm1 3v2H6v2h2v2h2v-2h2v-2H8V10H8Zm8 .5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Zm2.5 2.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z",
    stickers: "M12 2a10 10 0 0 0 0 20c1.2 0 1.7-.8 1.7-1.7 0-.6-.3-1.1-.8-1.5-.5-.4-.8-.9-.8-1.5a1.8 1.8 0 0 1 1.8-1.8h1.9A5.2 5.2 0 0 0 22 10.3C22 5.7 17.5 2 12 2ZM8 8.2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm8 0a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm-4-2a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Z",
    market: "M7 6V4a5 5 0 0 1 10 0v2h3v15H4V6h3Zm2 0h6V4a3 3 0 0 0-6 0v2Zm1.5 4a3.5 3.5 0 0 0 7 0h-2a1.5 1.5 0 0 1-3 0h-2Z",
    services: "M3 3h7v7H3V3Zm11 0h7v7h-7V3ZM3 14h7v7H3v-7Zm11 0h7v7h-7v-7Z",
    voices: "M12 2a3.5 3.5 0 0 1 3.5 3.5v6a3.5 3.5 0 1 1-7 0v-6A3.5 3.5 0 0 1 12 2Zm7 8.5a7 7 0 0 1-6 6.9V21h-2v-3.6a7 7 0 0 1-6-6.9h2a5 5 0 0 0 10 0h2Z",
    browser: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2c1.7 0 3.2 2.7 3.7 6.3H8.3C8.8 6.7 10.3 4 12 4ZM4.2 10h3.9c-.1-1.7-.1-3.3.1-4.6A8 8 0 0 0 4.2 10Zm0 4a8 8 0 0 0 3.9 4.6c-.2-1.3-.2-3-.1-4.6H4.2Zm6.1 0h3.4c.5 3.6 2 5.9 3.6 5.9-1.2.4-2.3.6-3.3.6s-2.1-.2-3.3-.6c1.6 0 3.1-2.3 3.6-5.9Zm4.5 4.6A8 8 0 0 0 19.8 14h-3.9c.1 1.6.1 3.3-.1 4.6Zm3.8-6.6c0 1.2-.2 2.3-.6 3.3h-3.7c.1-1.1.1-2.2.1-3.3h4.2Zm-4.2-4c.1 1.1.1 2.2-.1 3.3h3.7c.4 1 .6 2.1.6 3.3h-4.2c0 1.1 0 2.2-.1 3.3h-3.4c-.1-1.1-.1-2.2-.1-3.3h4.2c.1-1.1.1-2.2-.1-3.3h-3.7Z",
    bookmark: "M6 2h12v20l-6-4.5L6 22V2Zm2 2v14.8l4-3 4 3V4H8Z",
    ads: "M3 10v4a2 2 0 0 0 2 2h1l5 4V4L6 8H5a2 2 0 0 0-2 2Zm13.5-4.5a7 7 0 0 1 0 13l-1-1.8a5 5 0 0 0 0-9.4l1-1.8Z",
    help: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm.1 15.4a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm.1-12.4c2.5 0 4.3 1.5 4.3 3.7 0 1.6-.8 2.6-2.1 3.4-1 .6-1.3 1-1.3 2v.4h-2v-.6c0-1.7.6-2.6 2-3.5 1-.6 1.4-1 1.4-1.8 0-.9-.8-1.5-2-1.5-1.3 0-2.1.7-2.2 1.9H8c.1-2.3 1.7-3.9 4.2-3.9Z",
    news: "M4 4h16v16H4V4Zm2 2v12h12V6H6Zm2 2h8v2H8V8Zm0 4h8v2H8v-2Zm0 4h5v2H8v-2Z"
  };

  function icon(name, cls) {
    var d = P[name] || P.more;
    return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : "") + '><path d="' + d + '"/></svg>';
  }

  /* ---------------- modal ---------------- */

  function modal(opts) {
    closeModal();
    var ov = document.createElement("div");
    ov.className = "overlay";
    ov.id = "overlay";
    var f = "";
    if (opts.footer) {
      f = '<div class="modal-f">' + opts.footer + "</div>";
    }
    ov.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' +
      '<div class="modal-h"><span>' + esc(opts.title || "") + '</span><button class="x" data-act="close-modal">×</button></div>' +
      '<div class="modal-b">' + (opts.body || "") + "</div>" + f + "</div>";
    document.body.appendChild(ov);
    ov.addEventListener("click", function (e) { if (e.target === ov) closeModal(); });
    return ov;
  }
  function closeModal() {
    var ov = document.getElementById("overlay");
    if (ov) ov.remove();
  }

  /* ---------------- navigation ---------------- */

  var navStack = [];

  function parseHash() {
    var h = location.hash.replace(/^#/, "");
    if (!h || h === "/") h = "/feed";
    var qi = h.indexOf("?");
    var q = "";
    if (qi >= 0) { q = h.slice(qi + 1); h = h.slice(0, qi); }
    var parts = h.split("/").filter(Boolean);
    return { path: h, parts: parts, query: new URLSearchParams(q) };
  }

  function go(path) {
    if (location.hash === "#" + path) render();
    else location.hash = path;
  }

  function render() {
    if (!session) { renderAuth(); return; }
    document.body.classList.remove("auth");
    document.body.classList.toggle("light", db.theme === "light");
    var r = parseHash();
    var app = document.getElementById("app");
    var y = window.scrollY;

    app.innerHTML = renderHeader(r) +
      '<main class="layout" id="layout">' +
      '<aside class="side" id="side">' + renderSide(r) + "</aside>" +
      '<section class="view" id="view"></section>' +
      '<aside class="right" id="right">' + renderRight() + "</aside>" +
      "</main>";

    var view = document.getElementById("view");
    var v = views();
    var html = "";
    try {
      if (r.parts[0] === "feed") html = v.feed();
      else if (r.parts[0] === "profile") html = v.profile(D.meId);
      else if (r.parts[0] === "user") html = v.profile(+r.parts[1]);
      else if (r.parts[0] === "friends") html = v.friends(r.query.get("tab"));
      else if (r.parts[0] === "groups") html = v.groups();
      else if (r.parts[0] === "group") html = v.group(+r.parts[1]);
      else if (r.parts[0] === "messages") html = v.messages(r.parts[1] ? +r.parts[1] : null);
      else if (r.parts[0] === "photos") html = v.photos();
      else if (r.parts[0] === "notifications") html = v.notifications();
      else if (r.parts[0] === "settings") html = v.settings();
      else if (r.parts[0] === "search") html = v.search(r.query.get("q") || "");
      else if (r.parts[0] === "post") html = v.postPage(decodeURIComponent(r.parts[1] || ""));
      else if (v.stub && ["calls", "music", "video", "clips", "games", "stickers", "market", "bookmarks", "ads", "help", "services", "voices"].indexOf(r.parts[0]) >= 0) html = v.stub(r.parts[0]);
      else html = v.feed();
    } catch (e) {
      html = '<div class="card pad"><b>Ошибка отрисовки</b><div class="muted small" style="margin-top:6px">' + esc(e.message) + "</div></div>";
      if (window.console) console.error(e);
    }
    view.innerHTML = html;

    var lyt = document.getElementById("layout");
    if (r.parts[0] === "messages") lyt.classList.add("no-right");

    window.scrollTo(0, y);
    if (r.parts[0] !== "feed") window.scrollTo(0, 0);
    afterRender(r);
  }

  function renderAuth() {
    document.body.classList.add("auth");
    document.body.classList.toggle("light", db.theme === "light");
    document.getElementById("app").innerHTML =
      '<header class="hdr"><div class="hdr-in"><a class="logo" href="#/feed" aria-label="ВКонтакте">' + vkLogoSvg() + "</a></div></header>" +
      '<div id="authRoot"></div>';
    authView();
  }

  function vkLogoSvg() {
    return '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#0077ff"/><path d="M16.6 23c-6.6 0-10.7-4.6-10.8-12.2h3.6c.1 5.6 2.6 7.9 4.2 8.4V10.8h3.5v5.1c1.6-.2 2.8-2.1 3.3-5.1h3.4c-.4 3-1.9 5.2-3.5 6.1 1.6.9 3.3 2.8 4 5.1h-3.7c-.5-1.5-1.6-2.8-3.2-3v3z" fill="#fff"/></svg>';
  }

  /* ---------------- header ---------------- */

  function renderHeader(r) {
    var u = me();
    var unreadN = db.notifications.filter(function (n) { return !n.read; }).length;
    var unreadM = db.dialogs.reduce(function (s, d) {
      return s + d.messages.filter(function (m) { return m.from !== D.meId && !m.read; }).length;
    }, 0);

    var search = r.parts[0] === "search" ? (r.query.get("q") || "") : "";
    return '<header class="hdr"><div class="hdr-in">' +
      '<a class="logo" href="#/feed" aria-label="ВКонтакте">' + vkLogoSvg() + '<span class="logo-txt">ВКонтакте</span></a>' +
      '<form class="hdr-search" id="hdrSearch"><div class="hdr-search-in">' + icon("search") +
      '<input id="searchInput" placeholder="Поиск" aria-label="Поиск" autocomplete="off" value="' + esc(search) + '"></div>' +
      '<div class="search-drop hidden" id="searchDrop"></div></form>' +
      '<div class="hdr-right">' +
      '<a class="hdr-btn" href="#/notifications" title="Уведомления" data-hide-sm>' + icon("notifications") +
      (unreadN ? '<span class="hdr-badge">' + unreadN + "</span>" : "") + "</a>" +
      '<button class="hdr-btn" data-act="toast-music" title="Музыка">' + icon("music") + "</button>" +
      '<button class="hdr-me" id="hdrMe" aria-haspopup="menu">' + userAv(u, "av-32") +
      '<span class="nm">' + esc((u.name || "").split(" ")[0]) + "</span>" + icon("chevron") + "</button>" +
      "</div></div></header>";
  }

  /* ---------------- sidebar ---------------- */

  function renderSide(r) {
    var unreadM = db.dialogs.reduce(function (s, d) {
      return s + d.messages.filter(function (m) { return m.from !== D.meId && !m.read; }).length;
    }, 0);
    var items = [
      { a: "profile", href: "#/profile", icon: "profile", t: "Профиль" },
      { a: "feed", href: "#/feed", icon: "feed", t: "Лента" },
      { a: "messages", href: "#/messages", icon: "messages", t: "Мессенджер", badge: unreadM || 4 },
      { a: "calls", href: "#/calls", icon: "calls", t: "Звонки" },
      { a: "friends", href: "#/friends", icon: "friends", t: "Друзья" },
      { a: "groups", href: "#/groups", icon: "groups", t: "Сообщества" },
      { a: "photos", href: "#/photos", icon: "photos", t: "Фото" },
      { a: "music", href: "#/music", icon: "music", t: "Музыка" },
      { a: "video", href: "#/video", icon: "video", t: "Видео" },
      { a: "clips", href: "#/clips", icon: "clips", t: "Клипы" },
      { a: "games", href: "#/games", icon: "games", t: "Игры" },
      { a: "stickers", href: "#/stickers", icon: "stickers", t: "Стикеры", dot: true },
      { a: "market", href: "#/market", icon: "market", t: "Маркет" }
    ];
    function so(name) {
      var m = window.VK_OUTLINE || {};
      return m[name] || icon(name);
    }
    var cur = r.parts[0] === "user" ? "profile" : r.parts[0];
    var h = '<a class="side-gear" href="#/settings" title="Настройки" aria-label="Настройки">' + so("gear") + "</a>";
    h += items.map(function (i) {
      var tail = i.badge ? '<span class="side-badge">' + i.badge + "</span>" : "";
      return '<a href="' + i.href + '" class="' + (cur === i.a ? "on" : "") + '"><span class="si">' + so(i.icon) +
        (i.dot ? '<i class="side-dot"></i>' : "") + "</span><span>" + i.t + "</span>" + tail + "</a>";
    }).join("");
    h += '<div class="side-sep"></div>';
    h += '<a href="#/services" class="' + (cur === "services" ? "on" : "") + '"><span class="si">' + so("services") + "</span><span>Сервисы</span></a>";
    h += '<a href="#/voices" class="' + (cur === "voices" ? "on" : "") + '"><span class="si">' + so("voices") + "</span><span>Голоса</span></a>";
    h += '<a href="https://yandex.ru/project/browser/vk/gen/top-banner?banerid=5899000004" target="_blank" rel="noopener"><span class="si"><img class="si-img" src="img/yandex.png" width="20" height="20" alt=""></span><span>Яндекс Браузер</span></a>';
    h += '<div class="side-sep"></div>';
    h += '<a href="#/bookmarks" class="' + (cur === "bookmarks" ? "on" : "") + '"><span class="si">' + so("bookmarks") + "</span><span>Закладки</span></a>";
    h += '<a href="#/ads" class="' + (cur === "ads" ? "on" : "") + '"><span class="si">' + so("ads") + "</span><span>Реклама</span></a>";
    h += '<a href="#/help" class="' + (cur === "help" ? "on" : "") + '"><span class="si">' + so("help") + "</span><span>Помощь</span></a>";
    return h;
  }

  function renderRight() {
    var pop = [201, 202, 203, 204, 212].map(clubById).filter(Boolean);
    var h = '<div class="r-card r-feed-card">' +
      '<div class="r-head">Лента <button class="r-ic" aria-label="Настроить" data-act="toast-music">' + icon("settings") + "</button></div>" +
      '<a class="r-tab" href="#/photos">Фотографии</a>' +
      '<a class="r-tab" href="#/friends">Друзья</a>' +
      '<a class="r-tab" href="#/search?q=%D0%BD%D0%BE%D0%B2%D0%BE%D1%81%D1%82%D0%B8">Поиск</a>' +
      '<div class="r-tab-sep"></div>' +
      '<a class="r-tab" href="#/notifications">Реакции</a>' +
      "</div>";

    h += '<div class="r-card"><div class="r-head">Популярные</div><div class="r-pops">';
    pop.forEach(function (c) {
      h += '<a class="r-pop" href="#/group/' + c.id + '">' + clubAv(c, "av-40") +
        '<span class="rp-n"><b>' + esc(c.name) + VKtickClub(c) + "</b><span>" + num2(c.members) + " подписчиков</span></span></a>";
    });
    h += "</div></div>";

    h += '<div class="r-foot">© 2026 ВКонтакте · <a href="#/settings">Настройки</a> · <a href="#/help">Помощь</a></div>';
    return h;
  }

  function VKtickClub(c) { return tick(c); }
  function num2(n) {
    if (n >= 1000000) return String(Math.round(n / 100000) / 10).replace(".", ",") + " млн";
    if (n >= 1000) return String(Math.round(n / 100) / 10).replace(".", ",") + " тыс.";
    return String(n);
  }

  /* ---------------- views registry (filled in views.js) ---------------- */

  var _views = null;
  function views() { return _views || {}; }
  function setViews(v) { _views = v; }

  function afterRender(r) {
    if (window.VKViews && VKViews.afterRender) VKViews.afterRender(r);
  }

  /* ---------------- theme ---------------- */

  function setTheme(t) {
    db.theme = t;
    save();
    document.body.classList.toggle("light", t === "light");
    render();
    toast(t === "light" ? "Включена светлая тема" : "Включена тёмная тема");
  }

  /* ---------------- auth session ---------------- */

  function login(id) {
    session = { id: id, ts: Date.now() };
    saveSession();
    go("/feed");
    render();
  }
  function logout() {
    session = null;
    saveSession();
    closeModal();
    render();
  }

  /* ---------------- export ---------------- */

  return {
    D: D, db: db, get session() { return session; }, me: me,
    save: save, saveSession: saveSession,
    pool: function () { return pool; }, setPool: setPool, stream: stream, invalidate: invalidate,
    userById: userById, clubById: clubById, postById: postById,
    dialogById: dialogById, photoById: photoById, author: author,
    esc: esc, linkify: linkify, num: num, timeAgo: timeAgo, fullTime: fullTime, plural: plural,
    initials: initials, userAv: userAv, clubAv: clubAv, coverStyle: coverStyle, tick: tick,
    icon: icon, toast: toast, modal: modal, closeModal: closeModal,
    go: go, render: render, parseHash: parseHash,
    setViews: setViews, views: views, afterRender: afterRender,
    setTheme: setTheme, login: login, logout: logout,
    clone: clone
  };
})();
