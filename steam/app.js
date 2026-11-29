/* Steam client demo — real store data, real account/library data */
(function () {
  "use strict";

  const D = window.STEAM_DATA || { profile: {}, games: [], library: [], friends: [], knife: null };
  const GAMES = new Map((D.games || []).map((g) => [g.appid, g]));
  const LIB = new Map((D.library || []).map((l) => [l.appid, l]));
  const FRIENDS_ALL = D.friends || [];
  const PROFILE = D.profile || {};
  const SELF_ACCOUNT = PROFILE.steamid ? String(BigInt(PROFILE.steamid) - 76561197960265728n) : "";
  const FRIENDS = FRIENDS_ALL.filter((f) => f.steamid !== PROFILE.steamid && f.steamid !== SELF_ACCOUNT);
  const KNIFE = D.knife;

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const hash = (s) => { let h = 0; for (let i = 0; i < String(s).length; i++) h = (h * 31 + String(s).charCodeAt(i)) >>> 0; return h; };

  const USD = (cents) => (cents > 0 ? "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "");

  const KEY = "steam.client.v2";
  const DEFAULTS = {
    cart: [],
    wish: [2358720, 990080, 1905180],
    extraLibrary: [],
    installed: {},
    playtime: {},
    purchases: [],
    wallet: 0,
    knifeSold: false,
    name: PROFILE.name || "Ксюша 5е",
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULTS));
      const s = JSON.parse(raw);
      return Object.assign(JSON.parse(JSON.stringify(DEFAULTS)), s);
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULTS));
    }
  }
  const S = load();
  if (!S.knifeSold && !localStorage.getItem(KEY)) save();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* noop */ }
  }

  const owned = (id) => LIB.has(id) || S.extraLibrary.includes(id);
  const wished = (id) => S.wish.includes(id);
  const inCart = (id) => S.cart.includes(id);
  const priceCents = (g) => (g.price && g.price.final) || 0;
  const discounted = (g) => !!(g.price && g.price.discount > 0);
  const play = (id) => S.playtime[id] != null ? S.playtime[id] : ((LIB.get(id) || {}).play || 0);
  const installed = (id) => !!S.installed[id];

  function hours(min) {
    if (!min) return null;
    if (min < 60) return min + " мин";
    const h = min / 60;
    return (h >= 10 ? Math.round(h) : h.toFixed(1).replace(".", ",")) + " ч";
  }

  const MONTHS = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  function dateShort(ts) {
    if (!ts) return "";
    const d = new Date(ts * 1000);
    return d.getDate() + " " + MONTHS[d.getMonth()];
  }
  function releaseTs(g) {
    const m = /(\d{1,2})\s+([а-я]+)\.?\s+(\d{4})/i.exec(g.release || "");
    if (!m) return 0;
    const i = MONTHS.indexOf(m[2].toLowerCase());
    return i < 0 ? 0 : new Date(+m[3], i, +m[1]).getTime();
  }

  const platforms = (g) => {
    const p = g.platforms || {};
    return `<span class="platforms">${p.windows ? '<img src="assets/icon_win.png" alt="Windows" title="Windows">' : ""}${p.mac ? '<img src="assets/icon_mac.png" alt="macOS" title="macOS">' : ""}${p.linux ? '<img src="assets/icon_linux.png" alt="Linux" title="Linux">' : ""}</span>`;
  };

  /* ---------------- header ---------------- */
  function syncChrome() {
    const av = $("#accAvatar");
    if (av && !av.getAttribute("src") && PROFILE.avatar) av.src = PROFILE.avatar;
    const n = $("#accName");
    if (n) n.textContent = S.name;
    const tab = $("#tabUser");
    if (tab) tab.textContent = String(S.name).toUpperCase();
    const h = location.hash || "#/";
    const section = h.startsWith("#/library") ? "library"
      : h.startsWith("#/profile") || h.startsWith("#/inventory") ? "user"
      : "store";
    $$("#tabs a").forEach((a) => {
      a.classList.toggle("active", a.dataset.tab === section);
    });
    const addr = $("#address");
    if (addr) {
      if (h.startsWith("#/app/")) addr.textContent = "store.steampowered.com/app/" + (h.split("/")[2] || "").split("?")[0] + "/";
      else if (h.startsWith("#/cart")) addr.textContent = "store.steampowered.com/cart/";
      else if (h.startsWith("#/wishlist")) addr.textContent = "store.steampowered.com/wishlist/";
      else if (h.startsWith("#/search")) addr.textContent = "store.steampowered.com/search/" + (h.split("?")[1] ? "?" + h.split("?")[1] : "");
      else if (h.startsWith("#/specials")) addr.textContent = "store.steampowered.com/specials/";
      else if (h.startsWith("#/free")) addr.textContent = "store.steampowered.com/genre/Free%20to%20Play/";
      else if (h.startsWith("#/new")) addr.textContent = "store.steampowered.com/explore/new/";
      else if (h.startsWith("#/inventory")) addr.textContent = "steamcommunity.com/profiles/" + PROFILE.steamid + "/inventory/";
      else if (h.startsWith("#/profile")) addr.textContent = "steamcommunity.com/profiles/" + PROFILE.steamid + "/";
      else if (h.startsWith("#/library")) addr.textContent = "steam://open/library";
      else addr.textContent = "store.steampowered.com/";
    }
  }

  /* ---------------- cards ---------------- */
  function capsule(g) {
    return `<a class="capsule" href="#/app/${g.appid}">
      <img src="${esc(g.capsule || g.header)}" alt="" loading="lazy">
      <div class="row">${owned(g.appid)
        ? '<span class="owned">В библиотеке</span>'
        : priceCents(g) ? `${discounted(g) ? `<span class="discount-badge" style="font-size:11px;padding:2px 4px">-${g.price.discount}%</span><span class="p">${esc(g.price.formatted)}</span>` : `<span class="p">${esc(g.price.formatted)}</span>`}`
        : '<span class="p" style="color:#beee11">Бесплатно</span>'}</div>
    </a>`;
  }

  function portrait(g) {
    return `<a class="portrait" href="#/app/${g.appid}">
      <div class="art"><img src="${esc(g.library || g.header)}" alt="" loading="lazy">${discounted(g) ? `<span class="disc">-${g.price.discount}%</span>` : ""}</div>
      <div class="body">
        <div class="name">${esc(g.name)}</div>
        <div class="genres">${esc((g.genres || []).slice(0, 3).join(" · "))}</div>
        <div class="prow">${owned(g.appid)
          ? '<span class="owned" style="color:#8f98a0;font-size:11px">В библиотеке</span>'
          : priceCents(g) ? `<span class="p">${esc(g.price.formatted)}</span>${discounted(g) ? `<span class="o">${esc(g.price.initial ? "$" + (g.price.initial / 100).toFixed(2) : "")}</span>` : ""}`
          : '<span class="p">Бесплатно</span>'}${platforms(g)}</div>
      </div>
    </a>`;
  }

  function wide(g) {
    return `<a class="wide-card" href="#/app/${g.appid}">
      <img src="${esc(g.header)}" alt="" loading="lazy">
      <div style="min-width:0">
        <div class="t">${esc(g.name)}</div>
        <div class="g">${esc((g.genres || []).slice(0, 2).join(" · "))}</div>
        <div class="pr">${owned(g.appid) ? "В библиотеке" : priceCents(g) ? esc(g.price.formatted) : "Бесплатно"}</div>
      </div>
    </a>`;
  }

  /* ---------------- store ---------------- */
  function storeBar() {
    const count = S.cart.length;
    return `<div class="storebar"><div class="storebar-in">
      <div class="sb-menu">
        <span>Просмотр ${caret()}</span>
        <span>Рекомендации ${caret()}</span>
        <span>Категории ${caret()}</span>
        <span>Способы игры ${caret()}</span>
        <span>Прочее ${caret()}</span>
      </div>
      <form class="searchbox" id="searchForm" autocomplete="off">
        <input type="search" id="searchInput" placeholder="Поиск по магазину" aria-label="Поиск по магазину">
        <button type="submit" aria-label="Найти"><svg viewBox="0 0 24 24"><circle cx="10.6" cy="10.6" r="6.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.2 15.2L21 21" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
      </form>
      <a class="sb-link" href="#/wishlist">★ Список желаемого</a>
      <a class="cart-btn" href="#/cart"><svg viewBox="0 0 24 24"><path d="M3 4h2.2l2.1 10.4h10.6L20.5 7H6.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="9.4" cy="19" r="1.5" fill="currentColor"/><circle cx="17.6" cy="19" r="1.5" fill="currentColor"/></svg>Корзина ${count ? `<b>${count}</b>` : ""}</a>
    </div></div>`;
  }
  const caret = () => '<svg class="caret" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';

  function takeover() {
    return `<a class="takeover" href="#/specials" aria-label="Чёрная пятница. Наслаждайтесь скидками на тысячи игр.">
      <video autoplay muted loop playsinline poster="assets/frontpage-bg-mobile.jpg">
        <source src="https://shared.akamai.steamstatic.com/store_item_assets/steam/clusters/frontpage/89b356f5a6265faccbd5ee6d/28d1ce5a73157bb5415385dc39a3de1eddc04224/mp4_page_bg_russian.mp4" type="video/mp4">
      </video>
    </a>`;
  }

  function viewStore() {
    const all = (D.games || []).filter((g) => !LOCAL_ONLY.has(g.appid));
    const deals = all.filter(discounted).sort((a, b) => b.price.discount - a.price.discount);
    const pop = all.slice().sort((a, b) => (b.recommendations || 0) - (a.recommendations || 0));
    const fresh = all.slice().sort((a, b) => releaseTs(b) - releaseTs(a));
    const free = all.filter((g) => !priceCents(g));

    const main = deals.find((g) => g.screenshots && g.screenshots.length) || pop[0];
    const mainArt = (main.screenshots && main.screenshots[0]) || main.header;
    const side = deals.slice(1, 5);

    return `<div class="content">
      ${storeBar()}
      ${takeover()}
      <div class="wrap">
        <section class="home-section">
          <div class="home-title">Популярное и рекомендуемое <a href="#/specials">Все скидки</a></div>
          <div class="feature-grid">
            <a class="feature-main" href="#/app/${main.appid}">
              <img src="${esc(mainArt)}" alt="">
              <div class="cap">
                <div class="n">${esc(main.name)}</div>
                <div class="g">${esc((main.genres || []).slice(0, 3).join(" · "))}</div>
                <div class="p">${discounted(main) ? `<span class="discount-badge">-${main.price.discount}%</span>` : ""}<span class="price-new" style="font-size:15px">${priceCents(main) ? esc(main.price.formatted) : "Бесплатно"}</span>${discounted(main) ? `<span class="price-old">$${(main.price.initial / 100).toFixed(2)}</span>` : ""}</div>
              </div>
            </a>
            <div class="feature-side">
              ${side.map((g) => `<a class="feature-side-item" href="#/app/${g.appid}">
                <img src="${esc(g.capsule || g.header)}" alt="" loading="lazy">
                <div style="min-width:0"><div class="t">${esc(g.name)}</div><div class="m">${esc((g.genres || [])[0] || "")}</div>
                <div class="p"><span class="discount-badge" style="font-size:11px;padding:2px 4px">-${g.price.discount}%</span><span class="price-new">${esc(g.price.formatted)}</span></div></div>
              </a>`).join("")}
            </div>
          </div>
        </section>

        <section class="home-section">
          <div class="home-title">Спецпредложения <a href="#/specials">Все скидки</a></div>
          <div class="capsule-grid">${deals.slice(0, 10).map(capsule).join("")}</div>
        </section>

        <section class="home-section">
          <div class="home-title">Популярные игры <a href="#/new">Смотреть все</a></div>
          <div class="portrait-grid">${pop.slice(0, 10).map(portrait).join("")}</div>
        </section>

        <section class="home-section">
          <div class="home-title">Бесплатные игры <a href="#/free">Все бесплатные</a></div>
          <div class="wide-row">${free.slice(0, 6).map(wide).join("")}</div>
        </section>

        <section class="home-section" style="padding-bottom:40px">
          <div class="home-title">Новинки</div>
          <div class="portrait-grid">${fresh.slice(0, 10).map(portrait).join("")}</div>
        </section>
      </div>
    </div>`;
  }

  /* ---------------- app page ---------------- */
  function reviewLine(g) {
    if (!g.recommendations) return "";
    return `<span>Обзоров: ${g.recommendations.toLocaleString("ru-RU")}</span>`;
  }

  function appPage(g) {
    const shots = (g.screenshots && g.screenshots.length) ? g.screenshots : [g.header];
    const lib = LIB.get(g.appid);
    const ach = lib ? lib.achievements : null;
    const hasAch = ach && ach.total > 0;

    const buyBtn = owned(g.appid)
      ? `<button class="bb-buy ${installed(g.appid) ? "" : "owned"}" data-open-library="${g.appid}">${installed(g.appid) ? "Играть" : "В библиотеке"}</button>`
      : priceCents(g) === 0
        ? `<button class="bb-buy" data-free="${g.appid}">Играть бесплатно</button>`
        : inCart(g.appid)
          ? `<a class="bb-buy installed" href="#/cart">Уже в корзине</a>`
          : `<button class="bb-buy" data-add="${g.appid}">В корзину</button>`;

    return `<div class="content">
      ${storeBar()}
      <div class="app-page">
        <div class="app-hero" style="background-image:url('${esc(g.header)}')">
          <div class="wrap app-hero-in">
            <div class="crumbs"><a href="#/">Все игры</a><span>›</span>${(g.genres || []).slice(0, 1).map((x) => `<a href="#/search?q=${encodeURIComponent(x)}">${esc(x)}</a><span>›</span>`).join("")}<span style="color:#a7b6c2">${esc(g.name)}</span></div>
            <h1 class="app-title">${esc(g.name)}</h1>
            <div class="app-meta">
              <span>${esc((g.developers || []).join(", "))}</span>
              <span>${esc(g.release || "")}</span>
              ${reviewLine(g)}
            </div>
          </div>
        </div>

        <div class="wrap app-layout">
          <div>
            <div class="media">
              <img class="main-img" id="mainShot" src="${esc(shots[0])}" alt="">
              <div class="thumbs" id="thumbs">${shots.map((s, i) => `<button type="button" class="${i === 0 ? "active" : ""}" data-shot="${esc(s)}"><img src="${esc(s)}" alt="" loading="lazy"></button>`).join("")}</div>
            </div>
            <div class="app-content">
              <div class="panel">
                <h3>Об игре</h3>
                <p>${esc(g.short || "")}</p>
                ${g.about ? `<p>${esc(g.about.slice(0, 900))}</p>` : ""}
                <div class="app-tags">${(g.genres || []).map((x) => `<a href="#/search?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join("")}</div>
              </div>

              ${hasAch ? `<div class="panel">
                <h3>Достижения <span style="color:#6b7a86;font-weight:400;font-size:11px">— ${ach.unlocked} из ${ach.total}</span></h3>
                <div class="ach-list">${(ach.top || []).map((a) => `<span class="ach-item" title="${esc(a.name)} — ${esc(a.desc)}"><img src="${esc(a.img)}" alt="" loading="lazy"></span>`).join("")}</div>
              </div>` : ""}

              <div class="panel">
                <h3>Подробности</h3>
                <div class="info-grid">
                  <table class="info-table">
                    <tr><td>Дата выхода</td><td>${esc(g.release || "—")}</td></tr>
                    <tr><td>Разработчик</td><td>${esc((g.developers || []).join(", ") || "—")}</td></tr>
                    <tr><td>Издатель</td><td>${esc((g.publishers || []).join(", ") || "—")}</td></tr>
                  </table>
                  <table class="info-table">
                    <tr><td>Жанры</td><td>${esc((g.genres || []).join(", ") || "—")}</td></tr>
                    <tr><td>Категории</td><td>${esc((g.categories || []).slice(0, 3).join(", ") || "—")}</td></tr>
                    <tr><td>Рекомендации</td><td>${g.recommendations ? g.recommendations.toLocaleString("ru-RU") : "—"}</td></tr>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <aside class="buybox">
            <img class="bb-img" src="${esc(g.header)}" alt="">
            <div class="bb-title">${owned(g.appid) ? "Игра есть в вашей библиотеке" : "Купить " + esc(g.name)}</div>
            <div class="bb-row">
              <div class="bb-price">${owned(g.appid) ? (play(g.appid) ? hours(play(g.appid)) + " в игре" : "Куплено") : priceCents(g) ? `${discounted(g) ? `<s>$${(g.price.initial / 100).toFixed(2)}</s>` : ""}${esc(g.price.formatted)}` : "Бесплатно"}</div>
              ${discounted(g) && !owned(g.appid) ? `<span class="discount-badge">-${g.price.discount}%</span>` : ""}
            </div>
            ${buyBtn}
            <button class="bb-wish ${wished(g.appid) ? "on" : ""}" data-wish="${g.appid}">
              <svg viewBox="0 0 24 24"><path d="M12 20.5l-1.3-1.2C6 15.1 3 12.4 3 9.1 3 6.5 5 4.5 7.6 4.5c1.5 0 2.9.7 3.8 1.8l.6.8.6-.8c.9-1.1 2.3-1.8 3.8-1.8C19 4.5 21 6.5 21 9.1c0 3.3-3 6-7.7 10.2L12 20.5z" fill="${wished(g.appid) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.5"/></svg>
              ${wished(g.appid) ? "В списке желаемого" : "Добавить в желаемое"}
            </button>
            <div class="bb-note">${owned(g.appid) ? "Игра доступна в вашей библиотеке." : priceCents(g) ? "После оплаты игра сразу появится в библиотеке. Возврат — в течение 14 дней, если наиграно меньше 2 часов." : "Бесплатная игра навсегда останется в вашей библиотеке."}</div>
            <div class="bb-details">
              <div><span>Платформы</span><b>${[(g.platforms || {}).windows ? "Windows" : "", (g.platforms || {}).mac ? "macOS" : "", (g.platforms || {}).linux ? "Linux" : ""].filter(Boolean).join(", ") || "Windows"}</b></div>
              <div><span>Дата выхода</span><b>${esc(g.release || "—")}</b></div>
              <div><span>Разработчик</span><b>${esc((g.developers || [])[0] || "—")}</b></div>
              ${g.metacritic ? `<div><span>Metacritic</span><b style="color:#a4d007">${g.metacritic}</b></div>` : ""}
            </div>
          </aside>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- library ---------------- */
  const LOCAL_ONLY = new Set();

  function libraryGames() {
    return Array.from(new Set([...LIB.keys(), ...S.extraLibrary]))
      .map((id) => GAMES.get(id))
      .filter(Boolean);
  }
  function sortedLibrary() {
    const arr = libraryGames();
    return arr.sort((a, b) => {
      const la = (LIB.get(a.appid) || {}).last || 0;
      const lb = (LIB.get(b.appid) || {}).last || 0;
      if (la !== lb) return lb - la;
      return play(b.appid) - play(a.appid);
    });
  }

  function libraryPage(selId) {
    const games = sortedLibrary();
    if (!games.length) return `<div class="content"><div class="wrap">${storeBar()}<div class="empty"><div class="big">🎮</div><h3>Библиотека пуста</h3><p>Купите игру в магазине — она появится здесь.</p><a class="btn btn-green" href="#/">В магазин</a></div></div></div>`;
    const sel = GAMES.get(selId) || games[0];
    const lib = LIB.get(sel.appid) || { achievements: { total: 0, unlocked: 0, top: [] } };
    const ach = lib.achievements || { total: 0, unlocked: 0, top: [] };
    const pct = ach.total ? Math.round((ach.unlocked / ach.total) * 100) : 0;
    const mins = play(sel.appid);
    const twoW = (LIB.get(sel.appid) || {}).twoWeeks || 0;
    const last = (LIB.get(sel.appid) || {}).last;

    return `<div class="content"><div class="lib-page">
      <aside class="lib-side">
        <div class="lib-head">
          <h2>Библиотека <span>${games.length}</span></h2>
          <div class="lib-search"><input id="libFilter" placeholder="Поиск по библиотеке"><button type="button">⌕</button></div>
        </div>
        <div class="lib-list" id="libList">
          ${games.map((g) => `<a class="lib-item ${g.appid === sel.appid ? "active" : ""}" href="#/library/${g.appid}" data-libname="${esc(g.name.toLowerCase())}">
            <img src="${esc(g.header)}" alt="" loading="lazy">
            <div style="min-width:0"><div class="n">${esc(g.name)}</div><div class="h">${play(g.appid) ? hours(play(g.appid)) : "Не запускалась"}</div></div>
          </a>`).join("")}
        </div>
      </aside>
      <div class="lib-main">
        <div class="lib-bg" style="background-image:url('${esc(sel.library || sel.header)}')"></div>
        <div class="lib-shade"></div>
        <div class="lib-content">
          <div class="lib-kicker">Библиотека${last ? " · последний запуск " + dateShort(last) : ""}</div>
          <h1 class="lib-title">${esc(sel.name)}</h1>
          <div class="lib-sub">${esc((sel.genres || []).slice(0, 3).join(" · "))}${sel.release ? " · " + esc(sel.release) : ""}${sel.metacritic ? " · Metacritic " + sel.metacritic : ""}</div>
          <div class="lib-actions" id="libActions">
            ${installed(sel.appid)
              ? `<button class="btn btn-green lib-play" data-play="${sel.appid}">▶ Играть</button>`
              : `<div class="install-wrap"><button class="btn btn-blue lib-play" data-install="${sel.appid}">Установить</button><div class="install-meta"><span>Размер: ${(8 + (sel.appid % 60)).toFixed(1)} ГБ</span><span>~2 мин</span></div></div>`}
            <a class="btn btn-grey" href="#/app/${sel.appid}">Страница в магазине</a>
            ${wished(sel.appid) ? "" : `<button class="btn btn-grey" data-wish="${sel.appid}">☆ В желаемое</button>`}
          </div>
          <div class="lib-stats">
            <div class="lib-stat"><div class="v">${mins ? hours(mins) : "—"}</div><div class="k">Всего времени</div></div>
            ${twoW ? `<div class="lib-stat"><div class="v">${hours(twoW)}</div><div class="k">За 2 недели</div></div>` : ""}
            <div class="lib-stat"><div class="v">${ach.total ? ach.unlocked + " / " + ach.total : "—"}</div><div class="k">Достижения</div></div>
            <div class="lib-stat"><div class="v">${releaseTs(sel) ? new Date(releaseTs(sel)).getFullYear() : "—"}</div><div class="k">Год выхода</div></div>
          </div>
          ${ach.total ? `<div class="panel-dark" style="max-width:620px">
            <div class="section-h">Прогресс достижений <span>${pct}%</span></div>
            <div class="ach-bar"><i style="width:${pct}%"></i></div>
            <div class="ach-row">${(ach.top || []).map((a) => `<span class="ach" title="${esc(a.name)} — ${esc(a.desc)}"><img src="${esc(a.img)}" alt="" loading="lazy"></span>`).join("")}</div>
          </div>` : ""}
          <div class="panel-dark" style="max-width:620px">
            <div class="section-h">Об игре</div>
            <div style="color:#a7b6c2;font-size:12px;line-height:1.6">${esc((sel.short || "").slice(0, 320))}</div>
          </div>
        </div>
      </div>
    </div></div>`;
  }

  /* ---------------- profile ---------------- */
  function recentActivity() {
    const games = sortedLibrary().filter((g) => (LIB.get(g.appid) || {}).last);
    return games.slice(0, 4);
  }

  function profilePage() {
    const games = libraryGames();
    const totalMin = games.reduce((n, g) => n + play(g.appid), 0);
    const totalAch = games.reduce((n, g) => n + (((LIB.get(g.appid) || {}).achievements || {}).unlocked || 0), 0);
    const twoW = games.reduce((n, g) => n + ((LIB.get(g.appid) || {}).twoWeeks || 0), 0);
    const recent = recentActivity();

    return `<div class="content profile-page">
      <div class="profile-shell">
        <div class="profile-hero">
          <img class="profile-avatar" src="${esc(PROFILE.avatar)}" alt="">
          <div class="profile-id">
            <div class="profile-name">${esc(S.name)} <svg class="pcaret" viewBox="0 0 10 6"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></div>
            <div class="profile-loc"><svg viewBox="0 0 16 11"><rect width="16" height="11" rx="1" fill="#4aa3d8"/><rect y="7.3" width="16" height="3.7" rx="1" fill="#f0c040"/><circle cx="8" cy="5" r="2.2" fill="#f5d24a"/></svg>${esc(PROFILE.country || "")}</div>
            <div class="profile-status">● В сети</div>
          </div>
        </div>

        <div class="profile-wrap">
          <div class="profile-main">
            <div class="act-head"><span>Недавняя активность</span><span>${twoW ? hours(twoW) + " за последние 2 недели" : ""}</span></div>
            ${recent.length ? recent.map((g) => {
              const l = LIB.get(g.appid) || {};
              const a = l.achievements || { total: 0, unlocked: 0, top: [] };
              const pct = a.total ? Math.round((a.unlocked / a.total) * 100) : 0;
              return `<div class="activity">
                <div class="activity-head">
                  <img src="${esc(g.header)}" alt="">
                  <div class="ah-mid"><a class="t" href="#/app/${g.appid}">${esc(g.name)}</a><div class="h">${esc((g.genres || [])[0] || "")}</div></div>
                  <div class="r">${play(g.appid) ? hours(play(g.appid)) + " всего" : ""}<br>${l.last ? "последний запуск " + dateShort(l.last) : ""}</div>
                </div>
                ${a.total ? `<div class="activity-ach">
                  <span class="ico"><svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4 6.2 20.4l1.1-6.4-4.7-4.6 6.5-.9z" fill="#3d6f92"/></svg></span>
                  <div class="bar-wrap"><div class="lbl">Достижения: ${a.unlocked} из ${a.total}</div><div class="bar"><i style="width:${pct}%"></i></div></div>
                  <div class="thumbs">${(a.top || []).slice(0, 5).map((x) => `<img src="${esc(x.img)}" alt="" title="${esc(x.name)}">`).join("")}${a.total > 5 ? `<span class="more">+${a.total - 5}</span>` : ""}</div>
                </div>` : ""}
              </div>`;
            }).join("") : '<div style="color:#6b7a86;font-size:12px;padding:10px 0">Нет недавней активности.</div>'}

            <div class="act-head"><span>Статистика</span><span></span></div>
            <div class="stat-grid">
              <div class="stat-box"><div class="v">${games.length}</div><div class="k">Игр в библиотеке</div></div>
              <div class="stat-box"><div class="v">${hours(totalMin) || "0 ч"}</div><div class="k">Наиграно всего</div></div>
              <div class="stat-box"><div class="v">${totalAch}</div><div class="k">Достижений</div></div>
              <div class="stat-box"><div class="v">${S.wish.length}</div><div class="k">В желаемом</div></div>
            </div>
          </div>

          <aside class="profile-side">
            <div class="level-box">
              <div class="lv-head">Уровень <span class="lvb">${PROFILE.level || 0}</span></div>
              <div class="lv-note">Вы можете отобразить один из ваших значков здесь. Выберите его на странице редактирования профиля.</div>
              <button type="button" class="btn btn-grey" data-rename>Редактировать профиль</button>
            </div>
            <div class="side-head">В сети</div>
            <nav class="side-nav">
              <a href="#/profile">Значки</a>
              <a href="#/library">Игры</a>
              <a href="#/inventory">Инвентарь</a>
              <a href="#/profile">Скриншоты</a>
              <a href="#/profile">Видео</a>
              <a href="#/profile">Работы в мастерской</a>
              <a href="#/profile">Обзоры</a>
              <a href="#/profile">Руководства</a>
              <a href="#/profile">Иллюстрации</a>
            </nav>
            <div class="side-head">Друзья <span>${FRIENDS.length}</span></div>
            <div class="side-friends">
              ${FRIENDS.map((f) => `<div class="friend-row"><img src="${esc(f.avatar || "assets/avatar-default.jpg")}" alt="" loading="lazy"><span class="nm">${esc(f.name)}</span></div>`).join("")}
            </div>
          </aside>
        </div>
      </div>
    </div>`;
  }

  /* ---------------- inventory ---------------- */
  function inventoryPage() {
    const k = KNIFE;
    const cs = GAMES.get(730);
    const head = `<div class="inv-head">
      <img class="inv-ava" src="${esc(PROFILE.avatar)}" alt="">
      <div class="inv-id"><div class="inv-title">Инвентарь</div><div class="inv-sub">${esc(S.name)} · <a href="https://steamcommunity.com/profiles/${esc(PROFILE.steamid)}/inventory/" target="_blank" rel="noopener">steamcommunity.com/profiles/${esc(PROFILE.steamid)}/inventory</a></div></div>
      <a class="btn btn-grey btn-sm" href="${esc((k || {}).market || "https://steamcommunity.com/market/")}" target="_blank" rel="noopener">Торговая площадка Steam</a>
    </div>`;

    if (!k) return `<div class="content inv-page"><div class="wrap">${head}<div class="empty"><h3>Инвентарь пуст</h3></div></div></div>`;

    if (S.knifeSold) {
      return `<div class="content inv-page"><div class="wrap">
        ${head}
        <div class="empty"><div class="big">📦</div><h3>Предмет продан</h3><p>Нож «${esc(k.name)}» продан на Торговой площадке Steam.</p><a class="btn btn-green" href="#/profile">В профиль</a></div>
      </div></div>`;
    }

    return `<div class="content inv-page"><div class="wrap">
      ${head}
      <div class="inv-layout">
        <aside class="inv-side">
          <div class="side-head">Все игры</div>
          <nav class="side-nav">
            <a class="active" href="#/inventory"><img src="${esc((cs && cs.header) || "assets/icon_win.png")}" alt="">Counter-Strike 2</a>
          </nav>
        </aside>

        <div class="inv-grid">
          <div class="inv-item">
            <img src="${esc(k.image)}" alt="${esc(k.nameEn)}">
            <div class="nm">${esc(k.name)}</div>
            <div class="ex">${esc(k.exterior)}</div>
            <div class="pr">${esc(k.priceUsd)}</div>
          </div>
        </div>

        <aside class="inv-detail">
          <img class="big" src="${esc(k.image)}" alt="">
          <h2>${esc(k.name)}</h2>
          <div class="rar">${esc(k.rarity)} · Нож</div>
          <div class="rows">
            <div><span>Износ</span><b>${esc(k.exterior)}</b></div>
            <div><span>Паттерн</span><b>${k.paintIndex}</b></div>
            <div><span>Тип</span><b>Керамбит</b></div>
            <div><span>Игра</span><b>Counter-Strike 2</b></div>
          </div>
          <div class="price">${esc(k.priceUsd)}</div>
          <div style="color:#8f98a0;font-size:11px">${esc(k.priceRub)} — минимальная цена на Торговой площадке</div>
          <button class="btn btn-green btn-wide" data-sell-knife>Выставить на продажу</button>
          <a class="btn btn-grey btn-wide" style="margin-top:6px" href="${esc(k.market)}" target="_blank" rel="noopener">Посмотреть на площадке</a>
          <div class="inv-note">Цена взята из Steam Community Market. Комиссия площадки не учитывается.</div>
        </aside>
      </div>
    </div></div>`;
  }

  /* ---------------- cart / wishlist / search ---------------- */
  function cartGames() { return S.cart.map((id) => GAMES.get(id)).filter(Boolean); }
  function cartTotal() { return cartGames().reduce((n, g) => n + priceCents(g), 0); }

  function cartPage() {
    const items = cartGames();
    return `<div class="content">${storeBar()}<div class="wrap">
      <div class="page-head"><div><div class="page-title">Корзина</div><div class="page-sub">Проверьте состав покупки перед оплатой</div></div><a class="section-link" href="#/">Продолжить покупки</a></div>
      ${items.length ? `<div class="cart-layout">
        <div class="cart-table">
          <div class="cart-head"><span>Игра</span><span style="text-align:right">Цена</span><span></span></div>
          ${items.map((g) => `<div class="cart-row">
            <div class="cart-game"><img src="${esc(g.header)}" alt="" loading="lazy"><div style="min-width:0"><a class="n" href="#/app/${g.appid}">${esc(g.name)}</a><div class="g">${esc((g.genres || []).slice(0, 2).join(" · "))}</div></div></div>
            <div class="cart-price">${esc(g.price.formatted)}${discounted(g) ? `<s>$${(g.price.initial / 100).toFixed(2)}</s>` : ""}</div>
            <button class="cart-remove" data-remove="${g.appid}" title="Удалить">×</button>
          </div>`).join("")}
        </div>
        <div class="cart-summary">
          <div class="ln"><span>Игр в корзине</span><span>${items.length}</span></div>
          <div class="ln"><span>Скидка</span><span>${discountedTotal(items) ? "-$" + (discountedTotal(items) / 100).toFixed(2) : "$0.00"}</span></div>
          <div class="total"><span>Итого</span><b>${USD(cartTotal())}</b></div>
          <button class="btn btn-green btn-wide" data-checkout>Оформить покупку</button>
          <div class="bb-note">Оплата пройдёт мгновенно, игры появятся в библиотеке.</div>
        </div>
      </div>` : `<div class="empty"><div class="big">🛒</div><h3>В корзине пока пусто</h3><p>Добавьте игры из магазина — они появятся здесь.</p><a class="btn btn-green" href="#/">Перейти в магазин</a></div>`}
    </div></div>`;
  }
  function discountedTotal(items) {
    return items.reduce((n, g) => n + (discounted(g) ? g.price.initial - g.price.final : 0), 0);
  }

  function wishlistPage() {
    const list = S.wish.map((id) => GAMES.get(id)).filter(Boolean);
    return `<div class="content">${storeBar()}<div class="wrap">
      <div class="page-head"><div><div class="page-title">Список желаемого</div><div class="page-sub">${list.length} игр · цены обновляются автоматически</div></div><a class="section-link" href="#/">Продолжить покупки</a></div>
      ${list.length ? `<div class="capsule-grid" style="padding-bottom:40px">${list.map((g) => `<div>
        <a class="capsule" href="#/app/${g.appid}"><img src="${esc(g.capsule || g.header)}" alt=""><div class="row"><span class="${discounted(g) ? "p" : "p"}">${priceCents(g) ? esc(g.price.formatted) : "Бесплатно"}</span>${discounted(g) ? `<span class="discount-badge" style="font-size:11px;padding:2px 4px">-${g.price.discount}%</span>` : ""}</div></a>
        <div style="display:flex;gap:6px;margin-top:6px">
          ${owned(g.appid) ? '<span style="color:#8f98a0;font-size:11px;padding:5px 0">В библиотеке</span>' : inCart(g.appid) ? '<a class="btn btn-grey btn-sm" href="#/cart">В корзине</a>' : `<button class="btn btn-green btn-sm" data-add="${g.appid}">В корзину</button>`}
          <button class="btn btn-grey btn-sm" data-wish="${g.appid}">Убрать</button>
        </div>
      </div>`).join("")}</div>` : `<div class="empty"><div class="big">♡</div><h3>Список желаемого пуст</h3><p>Добавляйте игры, чтобы следить за скидками.</p><a class="btn btn-green" href="#/">Перейти в магазин</a></div>`}
    </div></div>`;
  }

  function searchPage(q) {
    const query = (q || "").trim().toLowerCase();
    const list = query ? (D.games || []).filter((g) => [g.name, g.short, (g.genres || []).join(" "), (g.developers || []).join(" ")].join(" ").toLowerCase().includes(query)) : [];
    return `<div class="content">${storeBar()}<div class="wrap">
      <div class="page-head"><div><div class="page-title">Результаты поиска</div><div class="page-sub">${query ? `По запросу «${esc(q)}» найдено ${list.length}` : "Введите запрос в строке поиска"}</div></div></div>
      ${list.length ? `<div class="portrait-grid" style="padding-bottom:40px">${list.map(portrait).join("")}</div>` : `<div class="empty"><div class="big">🔍</div><h3>Ничего не найдено</h3><p>Попробуйте другое название или жанр.</p><a class="btn btn-grey" href="#/">В магазин</a></div>`}
    </div></div>`;
  }

  function specialsPage() {
    const list = (D.games || []).filter(discounted).sort((a, b) => b.price.discount - a.price.discount);
    return `<div class="content">${storeBar()}<div class="wrap">
      <div class="page-head"><div><div class="page-title">Скидки</div><div class="page-sub">${list.length} игр со скидкой до ${list[0] ? list[0].price.discount : 0}%</div></div></div>
      <div class="portrait-grid" style="padding-bottom:40px">${list.map(portrait).join("")}</div>
    </div></div>`;
  }
  function freePage() {
    const list = (D.games || []).filter((g) => !priceCents(g));
    return `<div class="content">${storeBar()}<div class="wrap">
      <div class="page-head"><div><div class="page-title">Бесплатные игры</div><div class="page-sub">Играйте бесплатно — навсегда в вашей библиотеке</div></div></div>
      <div class="wide-row" style="padding-bottom:40px">${list.map(wide).join("")}</div>
    </div></div>`;
  }
  function newPage() {
    const list = (D.games || []).slice().sort((a, b) => releaseTs(b) - releaseTs(a));
    return `<div class="content">${storeBar()}<div class="wrap">
      <div class="page-head"><div><div class="page-title">Новое и интересное</div><div class="page-sub">Свежие релизы и популярные игры</div></div></div>
      <div class="portrait-grid" style="padding-bottom:40px">${list.map(portrait).join("")}</div>
    </div></div>`;
  }

  /* ---------------- routing ---------------- */
  function route() {
    const raw = location.hash.replace(/^#\/?/, "");
    const [path, qs] = raw.split("?");
    const parts = path.split("/").filter(Boolean);
    const q = new URLSearchParams(qs || "").get("q") || "";
    let html = "";

    if (!parts.length) html = viewStore();
    else if (parts[0] === "app" && GAMES.has(+parts[1])) html = appPage(GAMES.get(+parts[1]));
    else if (parts[0] === "library") html = libraryPage(parts[1] ? +parts[1] : 0);
    else if (parts[0] === "profile") html = profilePage();
    else if (parts[0] === "inventory") html = inventoryPage();
    else if (parts[0] === "cart") html = cartPage();
    else if (parts[0] === "wishlist") html = wishlistPage();
    else if (parts[0] === "search") html = searchPage(q);
    else if (parts[0] === "specials") html = specialsPage();
    else if (parts[0] === "free") html = freePage();
    else if (parts[0] === "new") html = newPage();
    else html = viewStore();

    $("#view").innerHTML = html;
    syncChrome();
    if (parts[0] === "app") bindApp();
    if (parts[0] === "library") bindLibrary();
    if (parts[0] === "search") { const i = $("#searchInput"); if (i) i.value = q; }
    window.scrollTo(0, 0);
  }

  function bindApp() {
    const thumbs = $("#thumbs"), main = $("#mainShot");
    if (!thumbs || !main) return;
    thumbs.addEventListener("click", (e) => {
      const b = e.target.closest("[data-shot]");
      if (!b) return;
      main.src = b.dataset.shot;
      $$("#thumbs button").forEach((x) => x.classList.toggle("active", x === b));
    });
    main.addEventListener("click", () => {
      const box = document.createElement("div");
      box.className = "lightbox";
      box.innerHTML = `<img src="${esc(main.src)}" alt="">`;
      box.addEventListener("click", () => box.remove());
      document.body.appendChild(box);
    });
  }

  function bindLibrary() {
    const input = $("#libFilter");
    if (!input) return;
    input.addEventListener("input", () => {
      const v = input.value.trim().toLowerCase();
      $$("#libList .lib-item").forEach((a) => { a.style.display = !v || a.dataset.libname.includes(v) ? "" : "none"; });
    });
  }

  /* ---------------- actions ---------------- */
  function toast(msg, kind) {
    const box = $("#toasts");
    const t = document.createElement("div");
    t.className = "toast" + (kind ? " " + kind : "");
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.style.transition = "opacity .3s"; t.style.opacity = "0"; setTimeout(() => t.remove(), 320); }, 2400);
  }

  function addCart(id) {
    const g = GAMES.get(id);
    if (!g) return;
    if (owned(id)) { toast("Игра уже в библиотеке"); return; }
    if (!priceCents(g)) { addFree(g); return; }
    if (inCart(id)) { location.hash = "#/cart"; return; }
    S.cart.push(id); save(); toast(`«${g.name}» добавлена в корзину`, "ok");
    route();
  }
  function removeCart(id) {
    S.cart = S.cart.filter((x) => x !== id); save(); route();
  }
  function toggleWish(id) {
    const g = GAMES.get(id);
    if (!g) return;
    if (wished(id)) { S.wish = S.wish.filter((x) => x !== id); toast(`«${g.name}» убрана из желаемого`); }
    else { S.wish.push(id); toast(`«${g.name}» добавлена в желаемое`, "ok"); }
    save(); route();
  }
  function addFree(g) {
    if (!owned(g.appid)) {
      S.extraLibrary.push(g.appid);
      S.purchases.push({ ts: Date.now(), total: 0, items: [g.name] });
      save();
    }
    toast(`«${g.name}» добавлена в библиотеку`, "ok");
    location.hash = "#/library/" + g.appid;
  }

  let installTimer = null;
  function install(id) {
    const g = GAMES.get(id);
    if (!g || installTimer) return;
    const wrap = $("#libActions");
    if (!wrap) return;
    wrap.innerHTML = `<div class="install-wrap">
      <div class="install-bar"><i id="ibar" style="width:0%"></i></div>
      <div class="install-meta"><span id="ipct">Загрузка… 0%</span><span id="icancel" style="cursor:pointer;color:#66c0f4">Отмена</span></div>
    </div>`;
    let pct = 0;
    const bar = $("#ibar"), lbl = $("#ipct");
    $("#icancel").addEventListener("click", () => { clearInterval(installTimer); installTimer = null; toast("Установка отменена"); route(); });
    installTimer = setInterval(() => {
      pct = Math.min(100, pct + 1 + Math.random() * 4);
      if (bar) bar.style.width = pct.toFixed(0) + "%";
      if (lbl) lbl.textContent = pct < 100 ? `Загрузка… ${pct.toFixed(0)}%` : "Установка завершена";
      if (pct >= 100) {
        clearInterval(installTimer); installTimer = null;
        S.installed[id] = true; save();
        toast(`«${g.name}» установлена`, "ok");
        route();
      }
    }, 110);
  }

  function playGame(id) {
    const g = GAMES.get(id);
    if (!g) return;
    $("#launchTitle").textContent = "Запуск " + g.name;
    $("#launchSub").textContent = "Подготовка Steam…";
    $("#launchOverlay").classList.remove("hidden");
    setTimeout(() => { $("#launchSub").textContent = "Синхронизация облачных сохранений…"; }, 800);
    setTimeout(() => {
      $("#launchOverlay").classList.add("hidden");
      S.playtime[id] = play(id) + 15; save();
      toast(`«${g.name}» запущена`, "ok");
      route();
    }, 2100);
  }

  /* ---------------- modals ---------------- */
  function closeModal() { $("#modalRoot").innerHTML = ""; }
  function modal(title, body, foot) {
    $("#modalRoot").innerHTML = `<div class="modal-overlay" data-ov><div class="modal">
      <div class="modal-head"><h2>${esc(title)}</h2><button class="modal-x" data-close>×</button></div>
      <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ""}
    </div></div>`;
    $("[data-ov]").addEventListener("mousedown", (e) => { if (e.target.hasAttribute("data-ov")) closeModal(); });
  }

  function cardFields(p) {
    return `<div class="field"><label>Номер карты</label><input id="${p}Card" inputmode="numeric" placeholder="0000 0000 0000 0000" maxlength="19"></div>
      <div class="field-row"><div class="field"><label>Срок действия</label><input id="${p}Exp" placeholder="ММ/ГГ" maxlength="5"></div>
      <div class="field"><label>CVC</label><input id="${p}Cvc" placeholder="•••" maxlength="4"></div></div>
      <div class="field"><label>Имя на карте</label><input id="${p}Name" placeholder="IVAN IVANOV"></div>`;
  }

  function openTopup() {
    modal("Пополнение кошелька Steam",
      `<div class="summary-line"><span>Текущий баланс</span><b style="color:#beee11">${USD(S.wallet) || "$0.00"}</b></div>
       <div style="margin:12px 0 5px;color:#8f98a0;font-size:10.5px;text-transform:uppercase;letter-spacing:.06em">Сумма пополнения</div>
       <div class="quick-sums">${[5, 10, 25, 50, 100].map((v) => `<button type="button" data-sum="${v}">$${v}</button>`).join("")}</div>
       <div class="field"><label>Своя сумма, $</label><input id="amount" inputmode="decimal" placeholder="25.00"></div>
       ${cardFields("t")}`,
      `<button class="btn btn-grey" data-close>Отмена</button><button class="btn btn-green" id="topupGo">Пополнить</button>`);
    $$("[data-sum]").forEach((b) => b.addEventListener("click", () => { $("#amount").value = b.dataset.sum; }));
    $("#topupGo").addEventListener("click", () => {
      const v = parseFloat(String($("#amount").value || "").replace(",", "."));
      if (!isFinite(v) || v <= 0) { toast("Укажите сумму", "err"); return; }
      S.wallet += Math.round(v * 100); save(); closeModal();
      toast("Кошелёк пополнен на " + USD(Math.round(v * 100)), "ok");
      route();
    });
  }

  function openCheckout() {
    const items = cartGames();
    if (!items.length) return;
    const total = cartTotal();
    modal("Оформление покупки",
      `<div class="summary-line"><span>Игр</span><span>${items.length}</span></div>
       <div class="summary-line"><span>Стоимость</span><span>${USD(total)}</span></div>
       <div class="summary-total"><span>К оплате</span><b>${USD(total)}</b></div>
       <div class="pay-options" style="margin-top:14px">
         <label class="pay-opt active"><input type="radio" name="pay" value="wallet" checked><span><span class="t">Кошелёк Steam</span><span class="s" style="display:block">Баланс: ${USD(S.wallet) || "$0.00"}</span></span><span class="right">${S.wallet >= total ? "Доступно" : "Недостаточно"}</span></label>
         <label class="pay-opt"><input type="radio" name="pay" value="card"><span><span class="t">Банковская карта</span><span class="s" style="display:block">Visa · MasterCard · МИР</span></span></label>
       </div>
       <div id="cardBox" class="hidden">${cardFields("c")}</div>`,
      `<button class="btn btn-grey" data-close>Отмена</button><button class="btn btn-green" id="payGo">Оплатить ${USD(total)}</button>`);

    const box = $("#cardBox");
    $$("input[name=pay]").forEach((r) => r.addEventListener("change", () => {
      $$(".pay-opt").forEach((o) => o.classList.toggle("active", o.contains(r) && r.checked));
      box.classList.toggle("hidden", $("input[name=pay]:checked").value !== "card");
    }));

    $("#payGo").addEventListener("click", () => {
      const method = ($("input[name=pay]:checked") || {}).value || "wallet";
      if (method === "wallet" && S.wallet < total) { toast("Недостаточно средств — выберите карту", "err"); return; }
      if (method === "wallet") S.wallet -= total;
      const names = items.map((g) => g.name);
      for (const g of items) {
        if (!owned(g.appid)) S.extraLibrary.push(g.appid);
      }
      S.purchases.push({ ts: Date.now(), total, items: names, method });
      S.cart = []; save();
      const first = items[0];
      modal("Покупка завершена",
        `<div class="success-box"><div class="success-icon">✓</div><h3>Спасибо за покупку!</h3>
         <p>${names.length === 1 ? `«${esc(names[0])}» добавлена` : `${names.length} игр добавлены`} в вашу библиотеку.</p>
         <div class="summary-total"><span>Списано</span><b>${USD(total)}</b></div></div>`,
        `<button class="btn btn-grey" data-close>Закрыть</button><a class="btn btn-green" href="#/library/${first.appid}" data-close>В библиотеку</a>`);
      route();
    });
  }

  function openSellKnife() {
    if (!KNIFE) return;
    modal("Продажа предмета",
      `<div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">
        <img src="${esc(KNIFE.image)}" alt="" style="width:120px;height:90px;object-fit:contain;filter:drop-shadow(0 6px 12px rgba(0,0,0,.6))">
        <div><div style="color:#fff;font-size:14px">${esc(KNIFE.name)}</div><div style="color:#eb4b4b;font-size:11px">${esc(KNIFE.rarity)} · ${esc(KNIFE.exterior)}</div></div>
      </div>
      <div class="summary-line"><span>Цена на площадке</span><b>${esc(KNIFE.priceUsd)}</b></div>
      <div class="field" style="margin-top:10px"><label>Ваша цена, $</label><input id="sellPrice" value="${(KNIFE.priceCents / 100).toFixed(2)}"></div>
      <div class="bb-note">После продажи сумма будет зачислена на кошелёк Steam.</div>`,
      `<button class="btn btn-grey" data-close>Отмена</button><button class="btn btn-green" id="sellGo">Продать</button>`);
    $("#sellGo").addEventListener("click", () => {
      const v = parseFloat(String($("#sellPrice").value || "").replace(",", "."));
      if (!isFinite(v) || v <= 0) { toast("Укажите цену", "err"); return; }
      S.knifeSold = true;
      S.wallet += Math.round(v * 100);
      save(); closeModal();
      toast("Нож продан за " + USD(Math.round(v * 100)), "ok");
      route();
    });
  }

  function openRename() {
    modal("Имя профиля",
      `<div class="field"><label>Отображаемое имя</label><input id="newName" maxlength="32" value="${esc(S.name)}"></div>`,
      `<button class="btn btn-grey" data-close>Отмена</button><button class="btn btn-green" id="saveName">Сохранить</button>`);
    $("#saveName").addEventListener("click", () => {
      S.name = ($("#newName").value || "").trim() || PROFILE.name; save(); closeModal(); route();
    });
  }

  /* ---------------- global events ---------------- */
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { e.preventDefault(); addCart(+add.dataset.add); return; }
    const del = e.target.closest("[data-remove]");
    if (del) { e.preventDefault(); removeCart(+del.dataset.remove); return; }
    const wish = e.target.closest("[data-wish]");
    if (wish) { e.preventDefault(); toggleWish(+wish.dataset.wish); return; }
    const free = e.target.closest("[data-free]");
    if (free) { e.preventDefault(); const g = GAMES.get(+free.dataset.free); if (g) addFree(g); return; }
    const open = e.target.closest("[data-open-library]");
    if (open) { e.preventDefault(); location.hash = "#/library/" + open.dataset.openLibrary; return; }
    const inst = e.target.closest("[data-install]");
    if (inst) { e.preventDefault(); install(+inst.dataset.install); return; }
    const pl = e.target.closest("[data-play]");
    if (pl) { e.preventDefault(); playGame(+pl.dataset.play); return; }
    if (e.target.closest("[data-checkout]")) { e.preventDefault(); openCheckout(); return; }
    if (e.target.closest("[data-sell-knife]")) { e.preventDefault(); openSellKnife(); return; }
    if (e.target.closest("[data-close]") || e.target.closest(".modal-x")) { e.preventDefault(); closeModal(); return; }
    if (e.target.closest("#bellBtn")) { toast("Уведомлений нет"); return; }
    if (e.target.closest("#accountBtn")) { location.hash = "#/profile"; return; }
    if (e.target.closest("#tbClose") || e.target.closest("#winClose")) { if (window.steamDesktop) window.steamDesktop.close(); else toast("Демонстрационный клиент"); return; }
    if (e.target.closest("#winMin")) { if (window.steamDesktop) window.steamDesktop.minimize(); return; }
    if (e.target.closest("#winMax")) { if (window.steamDesktop) window.steamDesktop.toggleMax(); return; }
    if (e.target.closest("#navBack")) { history.back(); return; }
    if (e.target.closest("#navFwd")) { history.forward(); return; }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
    if (e.key === "/" && !/input|textarea/i.test((document.activeElement || {}).tagName || "")) {
      e.preventDefault();
      const i = $("#searchInput"); if (i) i.focus();
    }
  });

  document.addEventListener("submit", (e) => {
    if (e.target.id === "searchForm") {
      e.preventDefault();
      const q = ($("#searchInput").value || "").trim();
      location.hash = q ? "#/search?q=" + encodeURIComponent(q) : "#/";
    }
  });

  if (window.steamDesktop) document.body.classList.add("desktop");
  window.addEventListener("hashchange", () => { closeModal(); route(); });

  syncChrome();
  route();
})();
