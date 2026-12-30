/* X clone settings page */
(function () {
  "use strict";
  var API = "/api/local";
  var state = null, sec = "account";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]); }); }
  function toast(t) { var e = $("#toast"); if (!e) { e = document.createElement("div"); e.id = "toast"; e.className = "toast"; document.body.appendChild(e); } e.textContent = t || "Сохранено"; e.classList.add("show"); clearTimeout(e._h); e._h = setTimeout(function () { e.classList.remove("show"); }, 1400); }
  function call(action, payload) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ action: action }, payload || {})) })
      .then(function (r) { return r.json(); }).then(function (res) { if (res && res.state) state = res.state; toast(); render(); });
  }
  var SECS = [["account", "Аккаунт"], ["display", "Отображение"], ["notifications", "Уведомления"], ["privacy", "Конфиденциальность"], ["access", "Доступность"], ["language", "Язык"], ["advanced", "Админка"]];
  function tog(key, label, sub, on) { return '<div class="tog"><div><b>' + label + '</b><small>' + (sub || "") + '</small></div><button class="sw ' + (on ? "on" : "") + '" data-toggle="' + key + '"></button></div>'; }
  function fld(name, label, val, area) { return '<label class="fld"><span>' + label + '</span>' + (area ? '<textarea data-field="' + name + '">' + esc(val) + '</textarea>' : '<input type="text" data-field="' + name + '" value="' + esc(val) + '">') + '</label>'; }
  function render() {
    document.documentElement.setAttribute("data-theme", state.profile.theme || "light");
    $("#side").innerHTML = SECS.map(function (s) { return '<button class="' + (sec === s[0] ? "on" : "") + '" data-sec="' + s[0] + '">' + s[1] + '</button>'; }).join("") +
      '<button data-sec="home">← На главную</button>';
    $$("#side button").forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.sec === "home") { location.href = "/home"; return; } sec = b.dataset.sec; render(); }); });
    var m = $("#main"), p = state.profile, f = state.flags || {};
    if (sec === "account") {
      m.innerHTML = '<h1>Аккаунт</h1>' +
        '<div class="card"><h3>Профиль</h3><p>Имя, ник и био — как они показываются на сайте.</p>' +
        fld("name", "Имя", p.name) + fld("handle", "Имя пользователя", p.handle) + fld("bio", "Био", p.bio, true) +
        fld("location", "Местоположение", p.location) + fld("website", "Сайт", p.website) +
        '<div class="row"><button class="btn acc" id="save">Сохранить</button></div></div>' +
        '<div class="card"><h3>Аватар и обложка</h3><div class="row" style="margin-bottom:12px">' +
          (p.avatar ? '<img class="avatar" src="' + esc(p.avatar) + '">' : '<div class="avatar"></div>') +
          '<input type="file" id="up-avatar" accept="image/*"><button class="btn ghost" id="clr-avatar">Убрать</button></div>' +
          '<p>Обложка профиля</p>' + (p.banner ? '<img src="' + esc(p.banner) + '" style="max-width:100%;border-radius:10px;margin-bottom:8px">' : "") +
          '<div class="row"><input type="file" id="up-banner" accept="image/*"><button class="btn ghost" id="clr-banner">Убрать</button></div></div>' +
        '<div class="card"><h3>Статус</h3>' + tog("protected", "Закрытый аккаунт", "посты видны только подписчикам", p.protected) +
          tog("locked", "Заблокировать аккаунт", "запретить вход", p.locked) +
          '<p style="margin-top:10px">Галочка: ' + (p.gold ? "золотая" : p.verified ? "синяя" : "нет") + ' · Премиум: ' + (p.premium_plus ? "Премиум+" : p.premium ? "да" : "нет") + '</p></div>';
    } else if (sec === "display") {
      m.innerHTML = '<h1>Отображение</h1><div class="card"><h3>Тема</h3><div class="chips">' +
        [["light", "Светлая"], ["dim", "Тёмно-синяя"], ["dark", "Тёмная"]].map(function (t) { return '<button class="chip ' + (p.theme === t[0] ? "on" : "") + '" data-set="theme" data-val="' + t[0] + '">' + t[1] + '</button>'; }).join("") + '</div></div>' +
        '<div class="card"><h3>Акцентный цвет</h3><div class="chips">' +
        [["blue", "Синий"], ["yellow", "Жёлтый"], ["pink", "Розовый"], ["purple", "Фиолетовый"], ["orange", "Оранжевый"], ["green", "Зелёный"]].map(function (a) { return '<button class="chip ' + (p.accent === a[0] ? "on" : "") + '" data-set="accent" data-val="' + a[0] + '">' + a[1] + '</button>'; }).join("") + '</div></div>' +
        '<div class="card"><h3>Размер шрифта</h3><div class="chips">' +
        [["xSmall", "Мельче"], ["small", "Мелкий"], ["normal", "Обычный"], ["large", "Крупный"], ["xLarge", "Очень крупный"]].map(function (s) { return '<button class="chip ' + (p.font_scale === s[0] ? "on" : "") + '" data-set="font_scale" data-val="' + s[0] + '">' + s[1] + '</button>'; }).join("") + '</div></div>';
    } else if (sec === "notifications") {
      m.innerHTML = '<h1>Уведомления</h1><div class="card"><p>Как в X: лайки, репосты, ответы, подписки.</p>' +
        tog("show_news", "Новости дня", "блок News в ленте", f.show_news) + tog("show_trends", "Тренды", "блок «Что происходит»", f.show_trends) +
        tog("show_suggestions", "Рекомендации", "блок «Кого читать»", f.show_suggestions) + tog("show_ads", "Реклама", "продвигаемые посты", f.show_ads) + '</div>';
    } else if (sec === "privacy") {
      m.innerHTML = '<h1>Конфиденциальность и безопасность</h1><div class="card">' +
        tog("protected", "Закрытый аккаунт", "только подписчики", p.protected) +
        tog("protected_tweets", "Скрыть посты от поиска", "исключить из поиска", p.protected_tweets) +
        tog("hide_counts", "Скрывать счётчики", "лайки и репосты", p.hide_counts) +
        tog("verified_only", "Только подтверждённые", "доп. проверка", f.verified_only) +
        tog("read_only", "Только чтение", "запретить публикации", f.read_only) +
        tog("maintenance", "Тех. работы", "заглушка на сайте", f.maintenance) + '</div>';
    } else if (sec === "access") {
      m.innerHTML = '<h1>Доступность, отображение и языки</h1><div class="card">' +
        tog("reduce_motion", "Уменьшить движение", "меньше анимаций", p.reduce_motion) +
        tog("high_contrast", "Высокая контрастность", "контрастные границы", p.high_contrast) +
        tog("sidebar_labels", "Показывать подписи в меню", "подписи у иконок", p.sidebar_labels) + '</div>';
    } else if (sec === "language") {
      m.innerHTML = '<h1>Язык</h1><div class="card"><h3>Язык интерфейса</h3><div class="chips">' +
        [["ru", "Русский"], ["en", "English"]].map(function (l) { return '<button class="chip ' + (p.language === l[0] ? "on" : "") + '" data-lang="' + l[0] + '">' + l[1] + '</button>'; }).join("") + '</div></div>';
    } else if (sec === "advanced") {
      m.innerHTML = '<h1>Админка</h1><div class="card"><p>Полная панель управления: галочки, премиум, ранг, контент, модерация, темы и ещё 50+ функций.</p>' +
        '<div class="row"><a class="btn acc" href="/admin" style="text-decoration:none">Открыть админ-панель</a></div></div>';
    }
    bind();
  }
  function bind() {
    var q = function (s, fn) { var e = $(s); if (e) e.addEventListener("click", fn); };
    q("#save", function () { var fields = {}; $$("[data-field]").forEach(function (el) { fields[el.dataset.field] = el.value; }); call("set_profile", { fields: fields }); });
    $$("[data-toggle]").forEach(function (b) { b.addEventListener("click", function () { call("toggle_setting", { key: b.dataset.toggle }); }); });
    $$("[data-set]").forEach(function (b) { b.addEventListener("click", function () {
      var k = b.dataset.set, v = b.dataset.val;
      if (k === "theme") call("set_theme", { value: v });
      else if (k === "accent") call("set_accent", { value: v });
      else if (k === "font_scale") call("set_font_scale", { value: v });
    }); });
    $$("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { call("set_profile", { fields: { language: b.dataset.lang } }); }); });
    var up = function (sel, field) { var e = $(sel); if (!e) return; e.addEventListener("change", function () { var f = e.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { var o = {}; o[field] = r.result; call("set_profile", { fields: o }); }; r.readAsDataURL(f); }); };
    up("#up-avatar", "avatar"); up("#up-banner", "banner");
    q("#clr-avatar", function () { call("set_profile", { fields: { avatar: "" } }); });
    q("#clr-banner", function () { call("set_profile", { fields: { banner: "" } }); });
  }
  fetch("/api/state").then(function (r) { return r.json(); }).then(function (s) { state = s; render(); });
})();
