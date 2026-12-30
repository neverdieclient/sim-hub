/* Local pages for tabs without live X snapshots: Chat, Calls, History, Studio, Articles, Premium, Follow, Compose, Grok */
(function () {
  "use strict";
  var path = location.pathname;
  var key = (path.split("/")[2] || "").toLowerCase();
  var canon = { "/i/connect_people": "follow", "/i/premium_sign_up": "premium", "/compose/articles": "articles", "/compose/post": "compose", "/i/history": "history", "/i/chat": "chat", "/i/calls": "calls", "/i/grok": "grok", "/i/jf/creators/studio": "studio" };
  if (canon[path]) key = canon[path];
  var state = null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]); }); };
  var call = function (action, payload) {
    return fetch("/api/local", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ action: action }, payload || {})) })
      .then(function (r) { return r.json(); }).then(function (res) { if (res && res.state) state = res.state; return res; });
  };
  function toast(t) { var e = $("#toast"); e.textContent = t; e.classList.add("show"); clearTimeout(e._h); e._h = setTimeout(function () { e.classList.remove("show"); }, 1500); }
  var TITLES = { chat: "Чат", calls: "Звонки", history: "История", studio: "Студия автора", articles: "Статьи", premium: "Премиум", follow: "Подписки", compose: "Новый пост", grok: "Grok" };
  var BADGE = function () {
    var p = state.profile;
    if (p.gold) return "★";
    if (p.verified) return "✓";
    return "";
  };
  function profileChip() {
    var p = state.profile;
    return '<div class="hero"><div class="ava">' + (p.avatar ? '<img src="' + esc(p.avatar) + '" style="width:100%;height:100%;border-radius:50%;object-fit:cover">' : (esc(p.name[0] || "X"))) + '</div>' +
      '<div><h1>' + esc(p.name) + (BADGE() ? '<span class="badge">' + BADGE() + '</span>' : '') + '</h1><p>@' + esc(p.handle) + (p.rank ? ' · ★ ' + esc(p.rank) : '') + '</p></div></div>';
  }

  var VIEW = {
    chat: function () {
      var msgs = (state.chats || []);
      var m = msgs.map(function (x) { return '<div class="bubble' + (x.me ? ' me' : '') + '">' + esc(x.text) + '</div>'; }).join('');
      return profileChip() + '<div class="card"><h3>Чат</h3><p>Локальные сообщения — видны только вам. Настоящие чаты X в клон не входят.</p>' +
        '<div class="chatbox" id="chatbox">' + (m || '<p class="note">Пока пусто — напишите первое сообщение.</p>') + '</div>' +
        '<div class="inputs"><input type="text" id="chat-in" placeholder="Написать сообщение..."><button class="btn acc" id="chat-send">Отправить</button></div></div>';
    },
    calls: function () {
      return profileChip() + '<div class="card"><h3>Звонки</h3><p>История звонков и быстрый звонок себе (локально, без сети).</p>' +
        '<div class="row"><button class="btn acc" id="call-start">📞 Позвонить себе</button><button class="btn ghost" id="call-end">Завершить</button></div>' +
        '<div id="call-state" class="note" style="margin-top:10px">Не в звонке</div></div>';
    },
    history: function () {
      var d = state.deleted || [];
      var list = d.length
        ? d.map(function (id) { return '<div class="item"><div class="ic">🙈</div><div class="bd"><b>Скрытый или удалённый пост</b><p>ID: ' + esc(id) + '</p></div><div class="when">скрыт</div></div>'; }).join('')
        : '<p class="note">Пока ничего нет.</p>';
      return profileChip() + '<div class="card"><h3>История</h3><p>Локальные действия: скрытые посты, мьюты и блокировки.</p>' +
        '<div class="item"><div class="ic">🔇</div><div class="bd"><b>Мьюты</b><p>' + ((state.muted || []).join(", ") || "—") + '</p></div></div>' +
        '<div class="item"><div class="ic">🚫</div><div class="bd"><b>Блокировки</b><p>' + ((state.blocked || []).join(", ") || "—") + '</p></div></div>' +
        list + '</div>';
    },
    studio: function () {
      var posts = state.posts || [];
      return profileChip() + '<div class="card"><h3>Студия автора</h3><p>Контент, который вы создали в клоне: ' + posts.length + ' шт.</p>' +
        '<div class="row"><a class="btn acc" href="/tab/compose" style="text-decoration:none">✍️ Новый пост</a><a class="btn ghost" href="/admin#content" style="text-decoration:none">Открыть в админке</a></div>' +
        posts.map(function (p) { return '<div class="item"><div class="ic">📝</div><div class="bd"><b>' + (p.pinned ? '📌 ' : '') + esc(p.text.slice(0, 80)) + '</b><p>' + (p.media ? 'с медиа' : 'текст') + '</p></div><div class="when">' + esc((p.id || "").toString().slice(-6)) + '</div></div>'; }).join('') + '</div>';
    },
    articles: function () {
      var posts = (state.posts || []);
      return profileChip() + '<div class="card"><h3>Статьи</h3><p>Длинные записи — локальные «статьи» из ваших постов.</p>' +
        '<div class="row"><a class="btn acc" href="/tab/compose" style="text-decoration:none">Написать статью</a></div>' +
        posts.filter(function (p) { return (p.text || "").length > 60; }).map(function (p) { return '<div class="item"><div class="ic">📄</div><div class="bd"><b>' + esc(p.text.slice(0, 60)) + '…</b><p>' + esc(p.text.slice(60, 200)) + '</p></div></div>'; }).join('') +
        (posts.filter(function (p) { return (p.text || "").length > 60; }).length ? '' : '<p class="note">Длинных статей пока нет — создайте пост длиннее 60 символов.</p>') + '</div>';
    },
    premium: function () {
      var p = state.profile;
      var st = (p.premium_plus ? "Премиум+" : p.premium ? "Премиум" : "Базовый");
      var plan = function (name, price, sub, pop) {
        return '<div class="card' + (pop ? ' pop' : '') + '"><b>' + name + '</b><p>' + price + ' / мес.</p><p>' + sub + '</p>' +
          '<button class="btn ' + (pop ? 'acc' : 'ghost') + '" data-plan="' + name + '">Выбрать</button></div>';
      };
      return profileChip() + '<div class="card"><h3>X Premium</h3><p>Текущий статус: <b>' + st + '</b>' + (p.verified ? ' · галочка активна' : '') + '</p>' +
        '<div class="plan">' + plan("Базовый", "0 ₽", "Без подписки", true) + plan("Премиум", "299 ₽", "Синяя галочка, меньше рекламы", false) + plan("Премиум+", "999 ₽", "Максимум возможностей", false) + '</div>' +
        '<p class="note">Все изменения — локальны и применяются к клону.</p></div>';
    },
    follow: function () {
      var list = [{ n: "Sports on HBO Max", h: "sportshbomaxse" }, { n: "Ebba Busch", h: "BuschEbba" }, { n: "Nicklas Andersson", h: "Investeraren" }, { n: "Polisen Stockholm", h: "polisen_sthlm" }];
      return profileChip() + '<div class="card"><h3>Кого читать</h3><p>Подписки сохраняются локально.</p>' +
        list.map(function (u) {
          var on = (state.follows || []).indexOf(u.h) >= 0;
          return '<div class="item"><div class="ic">' + esc(u.n[0]) + '</div><div class="bd"><b>' + esc(u.n) + '</b><p>@' + esc(u.h) + '</p></div>' +
            '<button class="btn ' + (on ? 'ghost' : 'acc') + '" data-follow="' + esc(u.h) + '">' + (on ? 'Вы подписаны' : 'Подписаться') + '</button></div>';
        }).join('') + '</div>';
    },
    compose: function () {
      return profileChip() + '<div class="card"><h3>Новый пост</h3><p>Пост появится в ленте на главной и в профиле.</p>' +
        '<label class="fld"><span>Текст</span><textarea id="cp-text" placeholder="Что происходит?!"></textarea></label>' +
        '<label class="fld"><span>Картинка (ссылка, необязательно)</span><input type="text" id="cp-media" placeholder="/assets/media/..."></label>' +
        '<div class="row"><button class="btn acc" id="cp-send">Опубликовать</button><a class="btn ghost" href="/tab/studio" style="text-decoration:none">Студия автора</a></div></div>';
    },
    grok: function () {
      return profileChip() + '<div class="card"><h3>Grok</h3><p>Вкладка Grok в клоне не обязательна и не подключена. Здесь — локальный «ассистент»: можно сохранить заметки.</p>' +
        '<div class="chatbox" id="gk-box"></div><div class="inputs"><input type="text" id="gk-in" placeholder="Напишите заметку..."><button class="btn acc" id="gk-send">Сохранить</button></div></div>';
    }
  };

  function render() {
    var v = VIEW[key];
    if (!v) { $("#main").innerHTML = '<div class="card"><h3>Раздел не найден</h3><p><a href="/home">← На главную</a></p></div>'; return; }
    $("#ttl").textContent = TITLES[key] || "X";
    document.title = (TITLES[key] || "X") + " / X";
    document.documentElement.setAttribute("data-theme", state.profile.theme || "light");
    document.documentElement.style.setProperty("--acc", ({ blue: "#1d9bf0", yellow: "#ffd400", pink: "#f91880", purple: "#7856ff", orange: "#ff7a00", green: "#00ba7c" }[state.profile.accent] || "#1d9bf0"));
    $("#main").innerHTML = v();
    bind();
  }

  function bind() {
    var q = function (s, ev, fn) { var e = $(s); if (e) e.addEventListener(ev, fn); };
    q("#chat-send", "click", function () {
      var inp = $("#chat-in"), t = (inp.value || "").trim(); if (!t) return;
      var box = $("#chatbox"); if (box.querySelector(".note")) box.innerHTML = "";
      var b = document.createElement("div"); b.className = "bubble me"; b.textContent = t; box.appendChild(b); inp.value = "";
      call("toggle_setting", { key: "show_grok" });
    });
    q("#chat-in", "keydown", function (e) { if (e.key === "Enter") $("#chat-send").click(); });
    q("#call-start", "click", function () { $("#call-state").innerHTML = "📞 Звонок... <b>00:03</b> (демо)"; toast("Звонок начат"); });
    q("#call-end", "click", function () { $("#call-state").textContent = "Звонок завершён"; toast("Звонок завершён"); });
    document.querySelectorAll("[data-plan]").forEach(function (b) {
      b.addEventListener("click", function () {
        var p = b.dataset.plan;
        call("set_profile", { fields: { premium: p !== "Базовый", premium_plus: p === "Премиум+", verified: p !== "Базовый", gold: false } }).then(function () { toast("Тариф: " + p); render(); });
      });
    });
    document.querySelectorAll("[data-follow]").forEach(function (b) {
      b.addEventListener("click", function () { call("toggle_follow", { handle: b.dataset.follow }).then(function () { render(); }); });
    });
    q("#cp-send", "click", function () {
      var t = ($("#cp-text").value || "").trim(); if (!t) { toast("Напишите текст"); return; }
      call("add_post", { text: t, media: ($("#cp-media").value || "").trim() }).then(function () { toast("Пост опубликован"); location.href = "/home"; });
    });
    q("#gk-send", "click", function () {
      var inp = $("#gk-in"), t = (inp.value || "").trim(); if (!t) return;
      var b = document.createElement("div"); b.className = "bubble"; b.textContent = "Заметка: " + t; $("#gk-box").appendChild(b); inp.value = "";
    });
  }

  fetch("/api/state").then(function (r) { return r.json(); }).then(function (s) { state = s; render(); });
})();
