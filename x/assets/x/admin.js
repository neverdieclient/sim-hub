/* X clone admin panel: 50+ functions, all local, all live-applied to the clone. */
(function () {
  "use strict";
  var API = "api/local";
  var state = null;
  var tab = "overview";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]); }); }

  function toast(text) {
    var t = $("#toast"); if (!t) return;
    t.textContent = text || "Сохранено"; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 1400);
  }

  function call(action, payload, msg) {
    return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ action: action }, payload || {})) })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (res && res.state) state = res.state; if (msg !== false) toast(msg || "Готово"); render(); return res; })
      .catch(function (e) { toast("Ошибка: " + e); });
  }

  // ---------------------------------------------------------------- tabs
  var TABS = [
    ["overview", "📊 Обзор"], ["profile", "👤 Профиль"], ["badges", "✅ Галочки и ранги"], ["auto", "🤖 Автолайки и аудитория"], ["content", "✍️ Контент"],
    ["theme", "🎨 Оформление"], ["settings", "⚙️ Настройки"], ["moderation", "🛡️ Модерация"], ["tools", "🧰 Инструменты"],
  ];

  function renderTabs() {
    $("#tabs").innerHTML = TABS.map(function (t) {
      return '<button data-tab="' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '"><span>' + t[1] + '</span></button>';
    }).join("");
    $$("#tabs button").forEach(function (b) { b.addEventListener("click", function () { tab = b.dataset.tab; render(); }); });
  }

  function tog(key, label, sub, on) {
    return '<div class="tog"><div><b>' + label + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>' +
      '<button class="sw ' + (on ? "on" : "") + '" data-toggle="' + key + '"></button></div>';
  }
  function fld(name, label, val, type) {
    if (type === "area") return '<label class="fld"><span>' + label + '</span><textarea data-field="' + name + '">' + esc(val || "") + '</textarea></label>';
    return '<label class="fld"><span>' + label + '</span><input type="' + (type || "text") + '" data-field="' + name + '" value="' + esc(val == null ? "" : val) + '"></label>';
  }
  function statBox(v, l) { return '<div class="stat"><b>' + v + '</b><span>' + l + '</span></div>'; }

  // ---------------------------------------------------------------- panels
  function panelOverview() {
    var p = state.profile, st = state.stats || {};
    var active = [];
    if (p.verified) active.push("Галочка");
    if (p.gold) active.push("Золотая галочка");
    if (p.premium) active.push("Премиум");
    if (p.premium_plus) active.push("Премиум+");
    if (p.protected) active.push("Закрытый аккаунт");
    if (p.verified_org) active.push("Организация");
    if (p.locked) active.push("Аккаунт заблокирован");
    return '<h2>Обзор</h2><p class="sub">Всё, что вы меняете в админке, сразу применяется на страницах клона (Главная, Поиск, Уведомления, Профиль).</p>' +
      '<div class="stats" style="margin-bottom:16px">' +
        statBox(esc(p.name), "Имя") + statBox("@" + esc(p.handle), "Ник") +
        statBox(st.visits || 0, "Заходов") + statBox(st.actions || 0, "Действий") +
        statBox(st.posts || 0, "Постов создано") + statBox(st.likes || 0, "Лайков поставлено") +
        statBox(st.follows || 0, "Подписок сделано") + statBox((state.posts || []).length, "Локальных постов") +
      '</div>' +
      '<div class="card" style="margin-bottom:12px"><h3>Активные функции</h3><div class="chips">' +
        (active.length ? active.map(function (a) { return '<span class="chip on">' + a + '</span>'; }).join("") : '<span style="color:#8b98a5">пока ничего не включено</span>') +
      '</div></div>' +
      '<div class="card"><h3>Быстрые действия</h3><div class="row" style="margin-top:8px">' +
        '<button class="btn sm" data-quick="verified">Галочка</button>' +
        '<button class="btn sm green" data-quick="premium">Премиум</button>' +
        '<button class="btn sm ghost" data-quick="dark">Тёмная тема</button>' +
        '<button class="btn sm ghost" data-quick="light">Светлая тема</button>' +
        '<button class="btn sm ghost" data-quick="ru">Русский</button>' +
        '<button class="btn sm ghost" data-quick="en">English</button>' +
        '<a class="btn sm ghost" href="/home" style="text-decoration:none">Открыть главную →</a>' +
      '</div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Журнал действий</h3><div class="log">' +
        (state.logs || []).map(function (l) { return '[' + l.t + '] ' + esc(l.text); }).join("\n") + '</div></div>';
  }

  function panelProfile() {
    var p = state.profile;
    return '<h2>Профиль</h2><p class="sub">Имя, ник, био, аватар и обложка — отображаются в шапке, в профиле и в постах.</p>' +
      '<div class="split">' +
        '<div class="card"><h3>Основное</h3>' +
          fld("name", "Отображаемое имя", p.name) + fld("handle", "Имя пользователя (без @)", p.handle) +
          fld("bio", "Био", p.bio, "area") + fld("location", "Местоположение", p.location) + fld("website", "Сайт", p.website) +
          '<div class="row"><button class="btn" id="btn-save-profile">Сохранить профиль</button></div>' +
        '</div>' +
        '<div class="card"><h3>Внешний вид</h3>' +
          fld("avatar", "Ссылка или загрузить аватар", p.avatar) +
          '<div class="row" style="margin-bottom:12px"><input type="file" id="up-avatar" accept="image/*"><button class="btn sm ghost" id="clr-avatar">Сбросить</button></div>' +
          fld("banner", "Ссылка или загрузить обложку", p.banner) +
          '<div class="row" style="margin-bottom:12px"><input type="file" id="up-banner" accept="image/*"><button class="btn sm ghost" id="clr-banner">Сбросить</button></div>' +
          fld("joined", "Дата регистрации (текст)", p.joined) + fld("birth", "Дата рождения (текст)", p.birth) +
          '<div class="row"><button class="btn" id="btn-save-profile2">Сохранить</button></div>' +
        '</div>' +
      '</div>';
  }


  function panelAuto() {
    var p = state.profile || {};
    var on = p.auto_likes !== false;
    var mn = p.auto_likes_min != null ? p.auto_likes_min : 30000;
    var mx = p.auto_likes_max != null ? p.auto_likes_max : 2000000;
    return '<h2>Автолайки и аудитория</h2><p class="sub">Лайки, которые автоматически начисляются вашим постам при публикации, и подписчики.</p>' +
      '<div class="split">' +
        '<div class="card"><h3>Автолайки</h3>' +
          '<div class="tog"><div><b>Включить автолайки</b><small>каждый новый пост получает случайное число лайков</small></div><button class="sw ' + (on ? "on" : "") + '" data-autolikes="toggle"></button></div>' +
          '<div class="row"><label class="fld" style="width:48%"><span>Минимум</span><input type="number" id="al-min" value="' + esc(mn) + '" min="0" step="1000"></label>' +
          '<label class="fld" style="width:48%"><span>Максимум</span><input type="number" id="al-max" value="' + esc(mx) + '" min="0" step="1000"></label></div>' +
          '<div class="row"><button class="btn" id="al-save">Сохранить</button>' +
          '<span style="color:#8b98a5;font-size:12px">Сейчас: ' + (on ? "вкл" : "выкл") + ', ' + esc(mn) + ' – ' + esc(mx) + '</span></div>' +
        '</div>' +
        '<div class="card"><h3>Подписчики</h3>' +
          '<div class="row"><label class="fld" style="width:180px"><span>Подписчиков</span><input type="number" id="al-followers" value="' + esc(p.followers || 0) + '" min="0"></label>' +
          '<button class="btn" id="al-followers-save">Применить</button></div>' +
          '<small style="color:#8b98a5">Число подписчиков в профиле (показывается на странице профиля).</small>' +
        '</div>' +
      '</div>';
  }

  function panelBadges() {
    var p = state.profile;
    var aff = [["", "Обычная (синяя)"], ["business", "Бизнес"], ["government", "Госаккаунт"]];
    return '<h2>Галочки, ранги и премиум</h2><p class="sub">Меняют бейджи на профиле и в постах, отношения к другим функциям не имеют.</p>' +
      '<div class="grid">' +
        '<div class="card"><h3>Синяя галочка</h3><small>Подтверждённый аккаунт</small><div class="chips" style="margin:10px 0">' +
          aff.map(function (a) { return '<button class="chip ' + (p.verified && (p.affiliate || "") === a[0] ? "on" : "") + '" data-aff="' + a[0] + '">' + a[1] + '</button>'; }).join("") +
        '</div><div class="row"><button class="btn ' + (p.verified ? "ghost" : "") + '" id="btn-verified">' + (p.verified ? "Выключить галочку" : "Включить галочку") + '</button></div></div>' +
        '<div class="card"><h3>Золотая галочка</h3><small>Золотая отметка организации</small><div class="row" style="margin-top:10px"><button class="btn ' + (p.gold ? "ghost" : "green") + '" id="btn-gold">' + (p.gold ? "Выключить" : "Включить") + '</button></div></div>' +
        '<div class="card"><h3>Премиум</h3><small>Подписка X Premium</small><div class="row" style="margin-top:10px"><button class="btn ' + (p.premium ? "ghost" : "green") + '" id="btn-premium">' + (p.premium ? "Выключить" : "Включить") + '</button></div></div>' +
        '<div class="card"><h3>Премиум+</h3><small>Расширенная подписка</small><div class="row" style="margin-top:10px"><button class="btn ' + (p.premium_plus ? "ghost" : "green") + '" id="btn-premiumplus">' + (p.premium_plus ? "Выключить" : "Включить") + '</button></div></div>' +
        '<div class="card"><h3>Организация</h3><small>Галочка бизнес-аккаунта</small><div class="row" style="margin-top:10px"><button class="btn ' + (p.verified_org ? "ghost" : "green") + '" id="btn-org">' + (p.verified_org ? "Выключить" : "Включить") + '</button></div></div>' +
        '<div class="card"><h3>Ранг</h3><small>Текст ранга в профиле</small><div class="row" style="margin-top:10px">' +
          ["", "Новичок", "Участник", "Постоянный", "Ветеран", "Легенда"].map(function (r) { return '<button class="chip ' + (p.rank === r ? "on" : "") + '" data-rank="' + r + '">' + (r || "нет") + '</button>'; }).join("") +
        '</div></div>' +
      '</div>' +
      '<div class="card" style="margin-top:14px"><h3>Статистика профиля</h3><div class="row">' +
        '<label class="fld" style="width:160px"><span>Подписчики</span><input type="number" id="st-followers" value="' + (p.followers || 0) + '"></label>' +
        '<label class="fld" style="width:160px"><span>Подписки</span><input type="number" id="st-following" value="' + (p.following || 0) + '"></label>' +
        '<button class="btn" id="btn-save-stats" style="align-self:flex-end;margin-bottom:12px">Применить</button>' +
      '</div></div>';
  }

  function panelContent() {
    var posts = state.posts || [];
    return '<h2>Контент</h2><p class="sub">Создавайте посты в ленте, закрепляйте их, управляйте списком.</p>' +
      '<div class="card" style="margin-bottom:14px"><h3>Новый пост</h3>' +
        '<label class="fld"><span>Текст поста</span><textarea id="post-text" placeholder="Что происходит?!"></textarea></label>' +
        '<label class="fld"><span>Картинка (ссылка, необязательно)</span><input type="text" id="post-media" placeholder="assets/media/..."></label>' +
        '<div class="row"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="post-pin"> Закрепить</label>' +
        '<button class="btn" id="btn-add-post">Опубликовать</button></div></div>' +
      '<div class="grid">' +
        posts.map(function (p) {
          return '<div class="card"><div style="white-space:pre-wrap">' + esc(p.text) + '</div>' +
            (p.media ? '<img src="' + esc(p.media) + '" style="max-width:100%;border-radius:8px;margin-top:8px">' : '') +
            '<div class="row" style="margin-top:10px"><button class="btn sm ghost" data-pin="' + p.id + '">' + (p.pinned ? "Открепить" : "Закрепить") + '</button>' +
            '<button class="btn sm danger" data-del="' + p.id + '">Удалить</button></div></div>';
        }).join("") +
        (posts.length ? "" : '<div class="card" style="color:#8b98a5">Постов пока нет — создайте первый выше.</div>') +
      '</div>';
  }

  function panelTheme() {
    var p = state.profile;
    var themes = [["light", "Светлая"], ["dim", "Тёмно-синяя"], ["dark", "Тёмная"]];
    var accents = [["blue", "Синий"], ["yellow", "Жёлтый"], ["pink", "Розовый"], ["purple", "Фиолетовый"], ["orange", "Оранжевый"], ["green", "Зелёный"]];
    var sizes = [["xSmall", "Мельче"], ["small", "Мелкий"], ["normal", "Обычный"], ["large", "Крупный"], ["xLarge", "Очень крупный"]];
    var langs = [["ru", "Русский"], ["en", "English"]];
    return '<h2>Оформление</h2><p class="sub">Тема, акцентный цвет, размер шрифта и язык интерфейса.</p>' +
      '<div class="card"><h3>Тема</h3><div class="chips">' + themes.map(function (t) { return '<button class="chip ' + (p.theme === t[0] ? "on" : "") + '" data-theme="' + t[0] + '">' + t[1] + '</button>'; }).join("") + '</div></div>' +
      '<div class="card" style="margin-top:12px"><h3>Акцентный цвет</h3><div class="chips">' + accents.map(function (a) { return '<button class="chip ' + (p.accent === a[0] ? "on" : "") + '" data-accent="' + a[0] + '">' + a[1] + '</button>'; }).join("") + '</div></div>' +
      '<div class="card" style="margin-top:12px"><h3>Размер шрифта</h3><div class="chips">' + sizes.map(function (s) { return '<button class="chip ' + (p.font_scale === s[0] ? "on" : "") + '" data-size="' + s[0] + '">' + s[1] + '</button>'; }).join("") + '</div></div>' +
      '<div class="card" style="margin-top:12px"><h3>Язык интерфейса</h3><div class="chips">' + langs.map(function (l) { return '<button class="chip ' + (p.language === l[0] ? "on" : "") + '" data-lang="' + l[0] + '">' + l[1] + '</button>'; }).join("") + '</div></div>' +
      '<div class="card" style="margin-top:12px"><h3>Доступность</h3>' +
        tog("reduce_motion", "Уменьшить движение", "меньше анимаций", p.reduce_motion) +
        tog("high_contrast", "Высокая контрастность", "контрастные границы и текст", p.high_contrast) +
        tog("sidebar_labels", "Показывать подписи в меню", "подписи у иконок", p.sidebar_labels) +
      '</div>';
  }

  function panelSettings() {
    var p = state.profile, f = state.flags || {}, a = state.announcement || {};
    return '<h2>Настройки</h2><p class="sub">Поведение клона: приватность, уведомления, флаги ленты и объявление.</p>' +
      '<div class="split">' +
        '<div class="card"><h3>Приватность</h3>' +
          tog("protected", "Закрытый аккаунт", "посты видны только подписчикам", p.protected) +
          tog("protected_tweets", "Скрыть посты от поиска", "исключить из поиска", p.protected_tweets) +
          tog("hide_counts", "Скрывать счётчики", "лайки/репосты", p.hide_counts) +
          tog("locked", "Заблокировать аккаунт", "запретить вход", p.locked) +
        '</div>' +
        '<div class="card"><h3>Лента</h3>' +
          tog("show_ads", "Реклама", "показывать продвигаемые посты", f.show_ads) +
          tog("show_grok", "Grok", "пункт Grok в меню", f.show_grok) +
          tog("show_trends", "Тренды", "блок «Что происходит»", f.show_trends) +
          tog("show_suggestions", "Рекомендации", "блок «Кого читать»", f.show_suggestions) +
          tog("show_news", "Новости дня", "блок News", f.show_news) +
          tog("auto_translate", "Автоперевод", "переводить посты", f.auto_translate) +
        '</div>' +
      '</div>' +
      '<div class="split" style="margin-top:12px">' +
        '<div class="card"><h3>Флаги (режим работы)</h3>' +
          tog("slow_mode", "Медленный режим", "все действия с задержкой", f.slow_mode) +
          tog("read_only", "Только чтение", "запрет публикаций", f.read_only) +
          tog("maintenance", "Тех. работы", "заглушка на сайте", f.maintenance) +
          tog("verified_only", "Только для подтверждённых", "доп. проверка", f.verified_only) +
        '</div>' +
        '<div class="card"><h3>Объявление</h3>' +
          fld("announce_text", "Текст объявления", a.text, "area") +
          tog("announce_on", "Показать баннер", "вверху страниц", a.enabled) +
          '<div class="row"><button class="btn" id="btn-announce">Сохранить объявление</button></div>' +
        '</div>' +
      '</div>';
  }

  function panelModeration() {
    var p = state.profile;
    return '<h2>Модерация</h2><p class="sub">Скрытие постов из ленты, мьюты, блокировки, список исключений.</p>' +
      '<div class="split">' +
        '<div class="card"><h3>Лента</h3>' +
          '<p style="color:#8b98a5;margin-top:0">Скрытых постов: <b>' + ((state.deleted || []).length) + '</b></p>' +
          '<div class="row"><button class="btn ghost" id="btn-hide-all">Скрыть все посты ленты</button>' +
          '<button class="btn ghost" id="btn-show-all">Показать все снова</button></div>' +
          '<div style="margin-top:10px;color:#8b98a5;font-size:12px">' + ((state.deleted || []).slice(0, 20).map(function (d) { return d; }).join(", ") || "—") + '</div>' +
        '</div>' +
        '<div class="card"><h3>Списки</h3>' +
          '<p style="color:#8b98a5;margin-top:0">Подписки: ' + ((state.follows || []).length) + ' · Мьюты: ' + ((state.muted || []).length) + ' · Блоки: ' + ((state.blocked || []).length) + '</p>' +
          '<div class="row" style="margin-bottom:8px"><input type="text" id="mod-handle" placeholder="@handle" style="width:180px"><button class="btn sm ghost" id="btn-mod-mute">Замьютить</button><button class="btn sm danger" id="btn-mod-block">Заблокировать</button><button class="btn sm ghost" id="btn-mod-follow">Подписаться</button></div>' +
          '<div style="color:#8b98a5;font-size:12px">Подписки: ' + ((state.follows || []).join(", ") || "—") + '</div>' +
          '<div style="color:#8b98a5;font-size:12px">Мьюты: ' + ((state.muted || []).join(", ") || "—") + '</div>' +
          '<div style="color:#8b98a5;font-size:12px">Блоки: ' + ((state.blocked || []).join(", ") || "—") + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:12px"><h3>Ограничения аккаунта</h3>' +
        tog("locked", "Аккаунт заблокирован", "доступ к странице закрыт", p.locked) +
        tog("verified_only", "Только подтверждённые", "доп. проверка при входе", (state.flags || {}).verified_only) +
      '</div>';
  }

  function panelTools() {
    return '<h2>Инструменты</h2><p class="sub">Экспорт/импорт состояния и сброс.</p>' +
      '<div class="grid">' +
        '<div class="card"><h3>Экспорт</h3><small>Скачать всё состояние админки в JSON</small><div class="row" style="margin-top:10px"><button class="btn" id="btn-export">Скачать JSON</button></div></div>' +
        '<div class="card"><h3>Импорт</h3><small>Загрузить ранее сохранённый JSON</small><div class="row" style="margin-top:10px"><input type="file" id="imp-file" accept="application/json"></div></div>' +
        '<div class="card"><h3>Сброс</h3><small>Вернуть всё к исходному состоянию</small><div class="row" style="margin-top:10px"><button class="btn danger" id="btn-reset2">Сбросить всё</button></div></div>' +
        '<div class="card"><h3>Страницы клона</h3><div class="row" style="margin-top:10px">' +
          '<a class="btn sm ghost" href="/home" style="text-decoration:none">Главная</a>' +
          '<a class="btn sm ghost" href="/explore" style="text-decoration:none">Поиск</a>' +
          '<a class="btn sm ghost" href="/notifications" style="text-decoration:none">Уведомления</a>' +
          '<a class="btn sm ghost" href="/zyxteam1" style="text-decoration:none">Профиль</a>' +
          '<a class="btn sm ghost" href="/settings" style="text-decoration:none">Настройки</a>' +
        '</div></div>' +
      '</div>';
  }

  // ---------------------------------------------------------------- render
  function render() {
    renderTabs();
    var v = $("#view");
    if (tab === "overview") v.innerHTML = panelOverview();
    else if (tab === "profile") v.innerHTML = panelProfile();
    else if (tab === "badges") v.innerHTML = panelBadges();
    else if (tab === "auto") v.innerHTML = panelAuto();
    else if (tab === "content") v.innerHTML = panelContent();
    else if (tab === "theme") v.innerHTML = panelTheme();
    else if (tab === "settings") v.innerHTML = panelSettings();
    else if (tab === "moderation") v.innerHTML = panelModeration();
    else if (tab === "tools") v.innerHTML = panelTools();
    bind();
    var mode = (state.flags || {}).maintenance ? "тех. работы" : (state.flags || {}).read_only ? "только чтение" : "обычный";
    var m = $("#st-mode"); if (m) m.textContent = "режим: " + mode;
  }

  function bind() {
    // toggles
    $$("[data-toggle]").forEach(function (b) { b.addEventListener("click", function () { call("toggle_setting", { key: b.dataset.toggle }); }); });
    // chips
    $$("[data-aff]").forEach(function (b) { b.addEventListener("click", function () {
      var a = b.dataset.aff;
      call("set_profile", { fields: { affiliate: a, verified: true } });
    }); });
    $$("[data-rank]").forEach(function (b) { b.addEventListener("click", function () { call("set_profile", { fields: { rank: b.dataset.rank } }); }); });
    $$("[data-theme]").forEach(function (b) { b.addEventListener("click", function () { call("set_theme", { value: b.dataset.theme }); }); });
    $$("[data-accent]").forEach(function (b) { b.addEventListener("click", function () { call("set_accent", { value: b.dataset.accent }); }); });
    $$("[data-size]").forEach(function (b) { b.addEventListener("click", function () { call("set_font_scale", { value: b.dataset.size }); }); });
    $$("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { call("set_profile", { fields: { language: b.dataset.lang } }); }); });

    var q = function (sel, fn) { var e = $(sel); if (e) e.addEventListener("click", fn); };
    q("#btn-verified", function () { call("toggle_verified", { affiliate: state.profile.affiliate || "" }); });
    q("#btn-gold", function () { call("toggle_gold"); });
    q("#btn-premium", function () { call("toggle_premium"); });
    q("#btn-premiumplus", function () { call("toggle_premium_plus"); });
    q("#btn-org", function () { call("toggle_org"); });
    q("#btn-save-stats", function () {
      call("set_stat", { key: "followers", value: $("#st-followers").value }, false).then(function () { return call("set_stat", { key: "following", value: $("#st-following").value }); });
    });
    q("#btn-save-profile", function () { saveProfile(); });
    q("#btn-save-profile2", function () { saveProfile(); });
    q("#btn-add-post", function () {
      call("add_post", { text: $("#post-text").value, media: $("#post-media").value, pinned: $("#post-pin").checked });
    });
    q("#btn-announce", function () {
      call("set_announcement", { text: $("#announce_text").value, enabled: !!((state.announcement || {}).enabled) });
    });
    $$("[data-pin]").forEach(function (b) { b.addEventListener("click", function () { call("pin_post", { id: b.dataset.pin }); }); });
    $$("[data-del]").forEach(function (b) { b.addEventListener("click", function () { call("delete_post", { id: b.dataset.del }); }); });
    q("#btn-hide-all", function () { call("clear_feed", { ids: ["__all__"] }); });
    q("#btn-show-all", function () { call("clear_feed", { ids: [] }); });
    q("#btn-mod-mute", function () { var h = ($("#mod-handle").value || "").replace(/^@/, ""); if (h) call("toggle_mute", { handle: h }); });
    q("#btn-mod-block", function () { var h = ($("#mod-handle").value || "").replace(/^@/, ""); if (h) call("toggle_block", { handle: h }); });
    q("#btn-mod-follow", function () { var h = ($("#mod-handle").value || "").replace(/^@/, ""); if (h) call("toggle_follow", { handle: h }); });
    q("#btn-export", function () { download(); });
    var imp = $("#imp-file"); if (imp) imp.addEventListener("change", function () { importJson(imp.files[0]); });
    q("#btn-reset2", function () { if (confirm("Сбросить всё состояние?")) call("reset"); });
    // avatar / banner upload
    bindUpload("#up-avatar", "avatar");
    bindUpload("#up-banner", "banner");
    q("#clr-avatar", function () { call("set_profile", { fields: { avatar: "" } }); });
    q("#clr-banner", function () { call("set_profile", { fields: { banner: "" } }); });
    var alTog = $$("[data-autolikes]");
    alTog.forEach(function (b) { b.addEventListener("click", function () { call("set_profile", { fields: { auto_likes: !(state.profile.auto_likes !== false) } }); }); });
    var alSave = $("#al-save");
    if (alSave) alSave.addEventListener("click", function () { call("set_profile", { fields: { auto_likes: true, auto_likes_min: +($("#al-min").value || 0), auto_likes_max: +($("#al-max").value || 0) } }, "Автолайки сохранены"); });
    var alFl = $("#al-followers-save");
    if (alFl) alFl.addEventListener("click", function () { call("set_stat", { key: "followers", value: $("#al-followers").value }, "Подписчики обновлены"); });
    // quick actions on overview
    $$("[data-quick]").forEach(function (b) { b.addEventListener("click", function () {
      var k = b.dataset.quick;
      if (k === "verified") call("toggle_verified");
      else if (k === "premium") call("toggle_premium");
      else if (k === "dark") call("set_theme", { value: "dark" });
      else if (k === "light") call("set_theme", { value: "light" });
      else if (k === "ru") call("set_profile", { fields: { language: "ru" } });
      else if (k === "en") call("set_profile", { fields: { language: "en" } });
    }); });
  }

  function saveProfile() {
    var fields = {};
    $$("[data-field]").forEach(function (el) { fields[el.dataset.field] = el.value; });
    call("set_profile", { fields: fields }, "Профиль сохранён");
  }

  function bindUpload(sel, field) {
    var el = $(sel); if (!el) return;
    el.addEventListener("change", function () {
      var f = el.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { call("set_profile", { fields: (field === "avatar" ? { avatar: r.result } : { banner: r.result }) }, "Загружено"); };
      r.readAsDataURL(f);
    });
  }

  function download() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "x-admin-state.json"; a.click();
  }
  function importJson(f) {
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result);
        fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "import_state", state: d }) })
          .then(function (x) { return x.json(); }).then(function (res) { if (res.state) state = res.state; render(); toast("Импортировано"); });
      } catch (e) { toast("Некорректный JSON"); }
    };
    r.readAsText(f);
  }

  function init() {
    fetch("api/state").then(function (r) { return r.json(); }).then(function (s) { state = s; render(); });
    var rst = $("#btn-reset");
    if (rst) rst.addEventListener("click", function () { if (confirm("Сбросить всё состояние?")) call("reset"); });
    // support hash tabs
    if (location.hash) { var t = location.hash.slice(1); if (TABS.some(function (x) { return x[0] === t; })) tab = t; }
  }

  
  // ---- offline fallback (static GitHub Pages build): no backend -> local store via fetch shim
  function __xcLocalState() {
    try { if (window.XC && window.XC.state) return window.XC.state; } catch (e) {}
    return { profile: { name: "Пользователь", handle: "user", language: "ru", followers: 0, following: 0, theme: "light", accent: "blue", font_scale: "normal" }, posts: [], likes: [], bookmarks: [], reposts: [], follows: [], muted: [], blocked: [], deleted: [], pinned: [], banned: [], logs: [], stats: { visits: 0, actions: 0, posts: 0, likes: 0, follows: 0 }, flags: {}, announcement: { text: "", enabled: false } };
  }
  window.__xcAdminInit = function (st) { if (st) state = st; render(); };
  try { window.addEventListener("xc-admin-change", function () { if (state) { render(); } }); } catch (e) {}
  if (!state && (!location.pathname || location.protocol === "file:" || /(^|\/)admin\.html$/.test(location.pathname))) { state = __xcLocalState(); try { render(); } catch (e) { console.error("xc admin boot:", e); } }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
