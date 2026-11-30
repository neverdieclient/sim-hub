/* ВКонтакте — вход, события, живая лента. */
(function () {
  "use strict";
  var V = window.VK, D = V.D;

  /* ---------- чистим демо-данные под правдоподобную жизнь ---------- */

  (function boot() {
    var db = V.db;
    db.settings = db.settings || { notify: true, sound: false, autoplay: true, private: false };

    if (!db.requests || !db.requests.length) {
      db.requests = [10, 17];
      db.friends = db.friends.filter(function (x) { return db.requests.indexOf(x) < 0; });
    }

    if (!db.posts.some(function (p) { return p.user === D.meId; })) {
      var now = Date.now();
      db.posts.push({
        id: 90001, user: D.meId, ts: now - 5400000, likes: 46, shares: 2, views: 1840,
        text: "Собрал клон ВКонтакте на чистом HTML/CSS/JS. Тёмная тема, лента, сообщества, сообщения — всё в одном файле, без бэкенда.\n\nКто хочет посмотреть — пишите в личку.",
        img: "img/p2.jpg",
        comments: [
          { id: 90101, author: 2, ts: now - 5000000, text: "Выглядит как настоящий. Даже шрифты совпали." },
          { id: 90102, author: 9, ts: now - 4600000, text: "Сколько времени ушло на палитру?" }
        ]
      });
      db.posts.push({
        id: 90002, user: D.meId, ts: now - 90000000, likes: 21, shares: 0, views: 640,
        text: "Пятничный вечер: кофе, наушники и бесконечный рефакторинг.",
        img: "img/p4.jpg",
        comments: [{ id: 90103, author: 8, ts: now - 89000000, text: "Идеальный вечер, если честно." }]
      });
      db.posts.sort(function (a, b) { return b.ts - a.ts; });
      V.save();
    }
  })();

  /* ---------- auth ---------- */

  window.authView = function (mode) {
    mode = mode || "login";
    var root = document.getElementById("authRoot");
    if (!root) return;
    var logo = '<div class="auth-logo"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.6 23c-6.6 0-10.7-4.6-10.8-12.2h3.6c.1 5.6 2.6 7.9 4.2 8.4V10.8h3.5v5.1c1.6-.2 2.8-2.1 3.3-5.1h3.4c-.4 3-1.9 5.2-3.5 6.1 1.6.9 3.3 2.8 4 5.1h-3.7c-.5-1.5-1.6-2.8-3.2-3v3z" fill="#fff"/></svg></div>';

    if (mode === "register") {
      root.innerHTML = '<div class="auth"><div class="auth-wrap auth-reg">' + logo +
        "<h1>Создать аккаунт</h1><div class=\"auth-sub\">Уже есть страница? <a href=\"#\" data-act=\"auth-login\">Войти</a></div>" +
        '<form id="regForm" autocomplete="off">' +
        '<div class="field"><label>Имя</label><input class="inp" name="first" placeholder="Иван"></div>' +
        '<div class="field"><label>Фамилия</label><input class="inp" name="last" placeholder="Иванов"></div>' +
        '<div class="field"><label>Телефон или email</label><input class="inp" name="contact" placeholder="+7 900 000-00-00 или mail@example.com"></div>' +
        '<div class="field"><label>Дата рождения</label><input class="inp" name="birth" type="date" value="2000-01-01"></div>' +
        '<div class="field"><label>Пароль</label><input class="inp" name="pass" type="password" placeholder="Придумайте пароль"></div>' +
        '<div class="auth-err" id="authErr"></div>' +
        '<button class="btn primary block" type="submit">Зарегистрироваться</button></form>' +
        '<div class="auth-foot">Нажимая «Зарегистрироваться», вы принимаете условия демо-клона.<br>Данные хранятся только в вашем браузере.</div>' +
        "</div></div>";
      var reg = document.getElementById("regForm");
      reg.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var f = reg.elements;
        var first = f.first.value.trim(), last = f.last.value.trim(), contact = f.contact.value.trim(), pass = f.pass.value;
        var err = document.getElementById("authErr");
        if (!first || !last || !contact || !pass) { err.textContent = "Заполните все поля"; return; }
        if (pass.length < 5) { err.textContent = "Пароль должен быть не короче 5 символов"; return; }
        var isMail = contact.indexOf("@") >= 0;
        var u = {
          id: Date.now(), name: first + " " + last, login: (first + "." + last).toLowerCase().replace(/[^a-zа-я0-9.]/gi, ""),
          email: isMail ? contact : "", phone: isMail ? "" : contact, password: pass,
          color: ["#3f8ae0", "#e646b6", "#4bb34b", "#ffa000", "#a06bd8", "#00b3b3"][Math.floor(Math.random() * 6)],
          online: true, city: "Москва", status: "", birth: f.birth.value, bio: "", lastSeen: "online",
          cover: ["#1b3f7a", "#3f8ae0", "#7b61ff"]
        };
        if (V.db.users.some(function (x) { return x.login === u.login; })) u.login += Math.floor(Math.random() * 90 + 10);
        V.db.users.push(u);
        V.save();
        V.login(u.id);
        V.toast("Добро пожаловать, " + first + "!");
      });
      return;
    }

    root.innerHTML = '<div class="auth"><div class="auth-wrap">' + logo +
      "<h1>Войти</h1><div class=\"auth-sub\">или <a href=\"#\" data-act=\"auth-register\">создать аккаунт</a></div>" +
      '<form id="loginForm" autocomplete="off">' +
      '<div class="field"><input class="inp" name="login" placeholder="Телефон или email" autocomplete="username"></div>' +
      '<div class="field"><input class="inp" name="pass" type="password" placeholder="Пароль" autocomplete="current-password"></div>' +
      '<div class="auth-err" id="authErr"></div>' +
      '<button class="btn primary block" type="submit">Войти</button>' +
      '<a class="auth-link" href="#" data-act="auth-register">Создать аккаунт</a>' +
      '<div class="auth-sep">или</div>' +
      '<button class="btn block" type="button" data-act="auth-demo">Демо-аккаунт</button>' +
      "</form>" +
      '<div class="auth-demo">Демо-вход: <b>oleg.smirnov</b> / <b>vk12345</b><br>или нажмите «Демо-аккаунт»</div>' +
      '<div class="auth-foot">ВКонтакте © 2026 · <a href="../index.html">все проекты</a><br>Демо-клон: данные хранятся в браузере</div>' +
      "</div></div>";

    var lf = document.getElementById("loginForm");
    lf.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var login = lf.elements.login.value.trim().toLowerCase();
      var pass = lf.elements.pass.value;
      var u = V.db.users.filter(function (x) {
        return (x.login || "").toLowerCase() === login || (x.email || "").toLowerCase() === login ||
          (x.phone || "").replace(/\s/g, "") === login.replace(/\s/g, "");
      })[0];
      if (!u || u.password !== pass) {
        document.getElementById("authErr").textContent = "Неверный логин или пароль";
        return;
      }
      V.login(u.id);
      V.toast("С возвращением, " + u.name.split(" ")[0] + "!");
    });
  };

  function demoLogin() {
    var u = V.db.users.filter(function (x) { return x.login === "oleg.smirnov"; })[0] || V.db.users[0];
    V.login(u.id);
    V.toast("Вы вошли как " + u.name);
  }

  /* ---------- header menu ---------- */

  function headerMenu() {
    var old = document.querySelector(".hdr-menu");
    if (old) { old.remove(); return; }
    var u = V.me();
    var m = document.createElement("div");
    m.className = "hdr-menu";
    m.innerHTML = '<div class="hm-user">' + V.userAv(u, "av-40") + '<div><b>' + V.esc(u.name) + "</b><span>" + V.esc(u.login || "") + "</span></div></div>" +
      '<a class="hm-item" href="#/profile">' + V.icon("user") + "Моя страница</a>" +
      '<a class="hm-item" href="#/settings">' + V.icon("settings") + "Настройки</a>" +
      '<button class="hm-item" data-act="toggle-theme">' + V.icon("palette") + (V.db.theme === "light" ? "Тёмная тема" : "Светлая тема") + "</button>" +
      '<div class="hm-sep"></div><button class="hm-item danger" data-act="logout">' + V.icon("logout") + "Выйти</button>";
    document.body.appendChild(m);
    m.addEventListener("click", function (ev) {
      if (ev.target.closest("a")) m.remove();
    });
    setTimeout(function () {
      document.addEventListener("click", function close(ev) {
        if (!m.contains(ev.target) && !ev.target.closest("#hdrMe")) { m.remove(); document.removeEventListener("click", close); }
      });
    }, 0);
  }

  /* ---------- search ---------- */

  function bindSearch() {
    var form = document.getElementById("hdrSearch");
    var inp = document.getElementById("searchInput");
    var drop = document.getElementById("searchDrop");
    if (!form || !inp || !drop) return;

    function close() { drop.classList.add("hidden"); drop.innerHTML = ""; }

    function suggest(q) {
      q = q.trim().toLowerCase().replace(/^#/, "");
      if (!q) { close(); return; }
      var users = V.db.users.filter(function (u) { return (u.name + " " + (u.city || "")).toLowerCase().indexOf(q) >= 0; }).slice(0, 4);
      var clubs = V.db.communities.filter(function (c) { return (c.name + " " + (c.desc || "")).toLowerCase().indexOf(q) >= 0; }).slice(0, 3);
      var posts = V.db.posts.filter(function (p) { return (p.text || "").toLowerCase().indexOf(q) >= 0; }).slice(0, 3);
      var h = "";
      if (users.length) {
        h += '<div class="sd-head">Люди</div>' + users.map(function (u) {
          return '<a class="sd-item" href="#/user/' + u.id + '">' + V.userAv(u, "av-32") + "<div><b>" + V.esc(u.name) + "</b><span>" + V.esc(u.city || "") + "</span></div></a>";
        }).join("");
      }
      if (clubs.length) {
        h += '<div class="sd-head">Сообщества</div>' + clubs.map(function (c) {
          return '<a class="sd-item" href="#/group/' + c.id + '">' + V.clubAv(c, "av-32") + "<div><b>" + V.esc(c.name) + "</b><span>" + V.num(c.members) + " подписчиков</span></div></a>";
        }).join("");
      }
      if (posts.length) {
        h += '<div class="sd-head">Записи</div>' + posts.map(function (p) {
          return '<a class="sd-item" href="#/post/' + p.id + '"><span class="avatar av-32" style="background:#0077ff">VK</span><div><b>' + V.esc(V.author(p).name) + "</b><span>" + V.esc((p.text || "").slice(0, 50)) + "</span></div></a>";
        }).join("");
      }
      if (!h) h = '<div class="sd-empty">Ничего не найдено</div>';
      else h += '<a class="sd-item" href="#/search?q=' + encodeURIComponent(inp.value.trim()) + '" style="justify-content:center;color:var(--link)">Показать все результаты</a>';
      drop.innerHTML = h;
      drop.classList.remove("hidden");
    }

    inp.addEventListener("input", function () { suggest(inp.value); });
    inp.addEventListener("focus", function () { if (inp.value.trim()) suggest(inp.value); });
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var q = inp.value.trim();
      if (!q) return;
      close();
      V.go("/search?q=" + encodeURIComponent(q));
    });
    drop.addEventListener("click", function (ev) {
      if (ev.target.closest("a")) { close(); inp.blur(); }
    });
    document.addEventListener("click", function (ev) {
      if (!form.contains(ev.target)) close();
    });
  }

  /* ---------- global events ---------- */

  document.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-act]");
    if (!el) return;
    var act = el.getAttribute("data-act");
    var id = el.getAttribute("data-id");

    if (act === "auth-register") { ev.preventDefault(); window.authView("register"); return; }
    if (act === "auth-login") { ev.preventDefault(); window.authView("login"); return; }
    if (act === "auth-demo") { ev.preventDefault(); demoLogin(); return; }
    if (act === "toggle-theme") { V.setTheme(V.db.theme === "light" ? "dark" : "light"); var m = document.querySelector(".hdr-menu"); if (m) m.remove(); return; }
    if (act === "toast-music") { V.toast("VK Музыка — демо-плеер"); return; }

    var fn = V.views().actions && V.views().actions[act];
    if (fn) {
      ev.preventDefault();
      fn(el, id, ev);
      return;
    }
    if (act === "close-modal") { V.closeModal(); }
  });

  document.addEventListener("click", function (ev) {
    if (ev.target.closest("#hdrMe")) { ev.preventDefault(); headerMenu(); }
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      V.closeModal();
      var lb = document.querySelector(".lightbox"); if (lb) lb.remove();
      var sv = document.querySelector(".story-view"); if (sv) sv.remove();
      var hm = document.querySelector(".hdr-menu"); if (hm) hm.remove();
    }
  });

  window.addEventListener("hashchange", function () {
    V.closeModal();
    V.render();
  });

  /* ---------- реальная лента ВКонтакте ---------- */

  var POOL_CHUNKS = 8;
  var liveUsed = {};
  var poolReady = false;

  function commentsFor(p, ts) {
    if (Math.random() > 0.55) return [];
    var pool = D.commentPool || ["Круто!"];
    var n = 1 + Math.floor(Math.random() * 2);
    var out = [];
    for (var i = 0; i < n; i++) {
      out.push({
        id: Number(String(p.p || Date.now()).replace(/\D/g, "").slice(-9)) * 10 + i,
        author: 2 + Math.floor(Math.random() * (V.db.users.length - 1)),
        ts: ts + 1800000 + Math.floor(Math.random() * 21600000),
        text: pool[Math.floor(Math.random() * pool.length)]
      });
    }
    return out;
  }

  function mapPool(x) {
    if (!x || !x.t) return null;
    return {
      id: x.p,
      community: x.c || null,
      ts: x.d || Date.now(),
      text: x.t,
      img: x.i || null,
      likes: x.l || 0,
      shares: x.s || 0,
      views: 0,
      comments: [],
      commentsCount: x.m || 0,
      pool: true
    };
  }

  function loadPool() {
    var idx = 1;
    function next() {
      if (idx > POOL_CHUNKS) { poolReady = true; return; }
      fetch("pool/" + idx + ".json?t=" + Date.now(), { cache: "no-store" }).then(function (r) {
        if (!r.ok) throw new Error("no");
        return r.json();
      }).then(function (arr) {
        var mapped = [];
        (arr || []).forEach(function (x) { var p = mapPool(x); if (p) mapped.push(p); });
        V.setPool(V.pool().concat(mapped));
        if (V.session && V.parseHash().parts[0] === "feed" && (idx <= 2 || window.scrollY < 300)) V.render();
        idx++;
        setTimeout(next, 60);
      }).catch(function () { idx++; setTimeout(next, 400); });
    }
    next();
  }

  var pending = 0;

  function showPill() {
    if (V.parseHash().parts[0] !== "feed") return;
    var list = document.getElementById("feedList");
    if (!list) return;
    var bar = document.getElementById("newPill");
    if (!bar) {
      bar = document.createElement("button");
      bar.id = "newPill";
      bar.className = "link-more";
      bar.style.position = "sticky";
      bar.style.top = "56px";
      bar.style.zIndex = "20";
      bar.style.width = "100%";
      bar.style.background = "var(--panel)";
      bar.style.borderRadius = "8px";
      bar.style.boxShadow = "var(--shadow-sm)";
      bar.style.marginBottom = "8px";
      bar.addEventListener("click", function () {
        pending = 0;
        bar.remove();
        V.render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      var comp = document.querySelector(".composer-card");
      if (comp) comp.insertAdjacentElement("afterend", bar);
      else list.parentNode.insertBefore(bar, list);
    }
    bar.textContent = pending + " " + V.plural(pending, "новая запись", "новые записи", "новых записей") + " — показать";
  }

  function liveTick() {
    if (!V.session) return;
    var pool = V.pool();
    if (!pool.length) return;
    var tries = 0, p = null;
    while (tries++ < 40) {
      var x = pool[Math.floor(Math.random() * pool.length)];
      if (x && !liveUsed[x.id]) { p = x; break; }
    }
    if (!p) { liveUsed = {}; return; }
    liveUsed[p.id] = true;
    p.ts = Date.now();
    p.likes = (p.likes || 0) + Math.floor(Math.random() * 3);
    V.invalidate();
    pending++;
    showPill();
  }

  function commentTick() {
    if (!V.session) return;
    var posts = V.stream().slice(0, 24);
    if (!posts.length) return;
    var p = posts[Math.floor(Math.random() * posts.length)];
    var cpool = D.commentPool || ["Круто!"];
    var authors = V.db.users.filter(function (u) { return u.id !== D.meId; });
    var a = authors[Math.floor(Math.random() * authors.length)];
    p.comments = p.comments || [];
    p.comments.push({ id: Date.now(), author: a.id, ts: Date.now(), text: cpool[Math.floor(Math.random() * cpool.length)] });
    if (p.commentsCount != null) p.commentsCount++;
    var btn = document.querySelector('[data-act="comments"][data-id="' + p.id + '"] .pc');
    if (btn) btn.textContent = p.commentsCount != null ? p.commentsCount : p.comments.length;
    var box = document.getElementById("comments-" + p.id);
    if (box && box.classList.contains("open")) {
      var form = box.querySelector(".comment-form");
      if (form) form.insertAdjacentHTML("beforebegin", V.views().commentHtml(p.comments[p.comments.length - 1], p.id));
    }
  }

  /* ---------- boot ---------- */

  (function fixMe() {
    var u = V.userById(D.meId);
    if (u) {
      u.verified = true;
      u.role = "Администратор";
    }
  })();

  var origLogin = V.login;
  V.login = function (id) {
    origLogin(id);
    if (!poolReady && V.pool().length === 0) loadPool();
  };

  if (V.session) {
    V.render();
    bindSearch();
    setTimeout(bindSearch, 50);
    loadPool();
    setInterval(function () { if (V.parseHash().parts[0] === "feed") liveTick(); }, 22000);
    setInterval(commentTick, 15000);
  } else {
    V.render();
    bindSearch();
  }

  /* re-bind header handlers after each render */
  var origRender = V.render;
  V.render = function () {
    origRender.apply(null, arguments);
    bindSearch();
  };
})();
