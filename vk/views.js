/* ВКонтакте — экраны и действия. */
window.VKViews = (function () {
  "use strict";
  var V = window.VK, D = V.D;

  var state = { feedCount: 14, friendTab: "all", friendFilter: "", groupPostsCount: 20, activeDialog: null };
  var cmShown = {};
  var CM_PAGE = 8;

  /* ---------- helpers ---------- */

  function e(s) { return V.esc(s); }
  function liked(p) { return !!V.db.liked[String(p.id)]; }
  function likeCount(p) { return (p.likes || 0) + (liked(p) ? 1 : 0); }

  function metric(p) {
    var n = likeCount(p);
    return n ? '<span style="font-size:12px" class="muted">' + n + " " + V.plural(n, "отметка «Нравится»", "отметки «Нравится»", "отметок «Нравится»") + "</span>" : "";
  }

  function commentHtml(c, postId) {
    var u = V.userById(c.author) || { name: c.name || "Пользователь", color: "#5c9cff" };
    if (c.name) u = { name: c.name, color: "#5c9cff" };
    var av = c.photo
      ? '<img class="c-av" src="' + e(c.photo) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">'
      : V.userAv(u, "av-28");
    return '<div class="comment" data-cid="' + c.id + '">' + av +
      '<div class="cbody"><div class="cname">' + e(u.name) + V.tick(u) + '<span>' + V.timeAgo(c.ts) + "</span></div>" +
      '<div class="ctext">' + V.linkify(c.text) + "</div>" +
      '<div class="cactions"><button data-act="c-like" data-id="' + c.id + '">Нравится</button><button data-act="c-reply" data-id="' + postId + '">Ответить</button></div>' +
      "</div></div>";
  }

  function commentsInner(p, open) {
    var all = p.comments || [];
    var shown = Math.min(cmShown[p.id] || CM_PAGE, all.length);
    var cs = all.slice(0, shown).map(function (c) { return commentHtml(c, p.id); }).join("");
    var left = all.length - shown;
    var more = left > 0
      ? '<button class="c-more" data-act="more-comments" data-id="' + p.id + '">Показать ещё ' + Math.min(CM_PAGE, left) + " " + V.plural(Math.min(CM_PAGE, left), "комментарий", "комментария", "комментариев") + "</button>"
      : "";
    return cs + more +
      '<form class="comment-form" data-post="' + p.id + '">' + V.userAv(V.me(), "av-28") +
      '<input class="inp" name="c" placeholder="Написать комментарий…" autocomplete="off">' +
      '<button class="cf-send" type="submit" aria-label="Отправить">' + V.icon("send") + "</button></form>";
  }

  function commentsHtml(p, open) {
    return '<div class="comments' + (open ? " open" : "") + '" id="comments-' + p.id + '">' + commentsInner(p, open) + "</div>";
  }

  function postHtml(p, opts) {
    opts = opts || {};
    var a = V.author(p);
    var isPinned = V.db.pinned != null && String(V.db.pinned) === String(p.id);
    var body = V.linkify(p.text || "");
    var img = "";
    if (p.img) {
      img = '<div class="post-photo" data-act="photo" data-id="' + p.id + '"><img src="' + e(p.img) + '" alt="" style="width:100%;height:100%;object-fit:cover" loading="lazy" onerror="this.parentNode.style.display=\'none\'"></div>';
    } else if (p.grad) {
      img = '<div class="post-photo" style="' + V.coverStyle(p.grad) + '" data-act="photo" data-id="' + p.id + '"><span class="em">' + (p.emoji || "🖼️") + "</span></div>";
    }
    var nCom = p.commentsCount || p.genN || (p.comments || []).length;
    return '<article class="post" data-post="' + p.id + '">' +
      (isPinned ? '<div class="pinned-label">' + V.icon("pin") + "Закреплённая запись</div>" : "") +
      '<div class="post-h">' + a.avatar +
      '<div class="who"><b data-act="open-post" data-id="' + p.id + '">' + e(a.name) + "</b>" + V.tick(a.user) + V.tick(a.club) +
      (a.user && a.user.role ? '<span class="role-badge sm">' + V.icon("shield") + e(a.user.role) + "</span>" : "") +
      '<div class="meta"><span>' + V.timeAgo(p.ts) + "</span></div></div>" +
      (p.community && !V.db.joined[p.community] && !(V.clubById(p.community) || {}).source ? '<button class="sub-btn" data-act="join" data-id="' + p.community + '">Подписаться</button>' : "") +
      '<button class="post-menu-btn" data-act="postmenu" data-id="' + p.id + '" aria-label="Действия">' + V.icon("more") + "</button></div>" +
      '<div class="post-body">' + body + "</div>" + img +
      '<div class="post-actions">' +
      '<button class="p-act like' + (liked(p) ? " liked" : "") + '" data-act="like" data-id="' + p.id + '">' + V.icon("like") + '<span class="pc">' + (likeCount(p) || "") + "</span></button>" +
      '<button class="p-act" data-act="comments" data-id="' + p.id + '">' + V.icon("comment") + '<span class="pc">' + (nCom || "") + "</span></button>" +
      '<button class="p-act" data-act="share" data-id="' + p.id + '">' + V.icon("share") + '<span class="pc">' + (p.shares || "") + "</span></button>" +
      (p.views ? '<span class="p-act views">' + V.icon("views") + "<span>" + V.num(p.views) + "</span></span>" : "") +
      "</div>" + commentsHtml(p, opts.openComments) + "</article>";
  }

  function storiesHtml() {
    var h = '<div class="stories">';
    h += '<div class="story add" data-act="story-add"><div class="sring">+</div><span class="sname">Своя</span></div>';
    V.db.stories.forEach(function (s) {
      var u = V.userById(s.user);
      if (!u) return;
      h += '<div class="story' + (s.seen ? " seen" : "") + '" data-act="story" data-id="' + s.id + '">' +
        '<div class="sring">' + V.userAv(u, "av-40") + "</div>" +
        '<span class="sname">' + e((u.name || "").split(" ")[0]) + "</span></div>";
    });
    return h + "</div>";
  }

  function emptyBox(title, sub) {
    return '<div class="empty"><b>' + e(title) + "</b>" + e(sub || "") + "</div>";
  }

  /* ---------- feed ---------- */

  function storyCards() {
    var me = V.me();
    var h = '<div class="story-row">' +
      '<div class="story-card add" data-act="story-add">' +
      '<div class="sc-img" style="background-image:url(img/cover.jpg)"></div>' +
      '<span class="sc-plus">+</span><span class="sc-ava">' + V.userAv(me, "av-28") + "</span>" +
      '<span class="sc-label">История</span></div>';
    (V.db.stories || []).forEach(function (st) {
      var u = V.userById(st.user);
      if (!u) return;
      h += '<div class="story-card' + (st.seen ? " seen" : "") + '" data-act="story" data-id="' + st.id + '">' +
        '<div class="sc-img" style="background-image:url(' + (st.img || "img/p1.jpg") + ')"></div>' +
        '<span class="sc-ava">' + V.userAv(u, "av-28") + "</span>" +
        '<span class="sc-label">' + e((u.name || "").split(" ")[0]) + "</span></div>";
    });
    return h + "</div>";
  }

  function feedStream() {
    var pin = V.db.pinned;
    return V.stream().filter(function (p) { return p.pool || p.user === D.meId; })
      .filter(function (p) { return pin == null || String(p.id) !== String(pin); });
  }

  function pinnedPost() {
    var pin = V.db.pinned;
    if (pin == null) return null;
    var found = null;
    (V.db.posts || []).forEach(function (p) { if (String(p.id) === String(pin) && p.user === D.meId) found = p; });
    return found;
  }

  function feed() {
    var u = V.me();
    var count = state.feedCount;
    ensurePool(count + 10);
    var pinned = pinnedPost();
    var list = (pinned ? postHtml(pinned) : "") +
      feedStream().slice(0, count).map(function (p) { return postHtml(p); }).join("");
    return storyCards() +
      '<div class="composer-card"><button class="composer-create" data-act="compose">' +
      '<span class="cc-plus">' + V.icon("plus") + "</span><span>Создать</span>" + V.icon("chevron") + "</button></div>" +
      '<div class="card feed-card" id="feedList">' + (list || emptyBox("Пока пусто", "Подпишитесь на сообщества")) + "</div>" +
      '<div id="feedSentinel" style="height:1px"></div>' +
      '<div class="center muted small" style="padding:14px">Лента подгружается автоматически</div>';
  }

  function ensurePool() {
    /* вся лента берётся из реального пула ВКонтакте, догрузка идёт порциями */
  }

  function appendMore() {
    var list = document.getElementById("feedList");
    if (!list) return;
    var from = state.feedCount;
    state.feedCount += 8;
    var all = feedStream();
    var slice = all.slice(from, state.feedCount);
    if (!slice.length) return;
    list.insertAdjacentHTML("beforeend", slice.map(function (p) { return postHtml(p); }).join(""));
  }

  /* ---------- profile ---------- */

  function profile(id) {
    var u = V.userById(id);
    if (!u) return emptyBox("Пользователь не найден", "Возможно, страница удалена");
    var isMe = id === D.meId;
    var r = V.parseHash();
    var tab = r.query.get("tab") || "wall";
    var wall = V.db.posts.filter(function (p) { return p.user === id; });
    var photos = V.db.photos.filter(function (p) { return p.owner === id; });
    var friends = V.db.friends.map(V.userById).filter(Boolean);

    var h = '<div class="card" style="overflow:hidden">' +
      '<div class="profile-cover" style="' + V.coverStyle(u.cover) + '">' +
      (u.coverImg ? '<img class="cover-img" src="' + e(u.coverImg) + '" alt="">' : "") + "</div>" +
      '<div class="profile-main"><div class="pm-top"><div class="pm-av">' + V.userAv(u, "av-120") +
      (u.online ? '<span class="online-dot"></span>' : "") +
      (isMe ? '<button class="pm-av-edit" data-act="pick-avatar" title="Изменить фото">' + V.icon("camera") + "</button>" : "") + "</div>" +
      '<div class="pm-id"><div class="pm-name-row"><span class="pm-name">' + e(u.name) + "</span>" + V.tick(u) +
      (u.role ? '<span class="role-badge">' + V.icon("shield") + e(u.role) + "</span>" : "") + "</div>" +
      '<div class="pm-status">' + e(u.status || "") + "</div></div>" +
      '<div class="pm-actions">' +
      (isMe ? '<a class="btn primary" href="#/settings">Редактировать</a>' :
        '<button class="btn primary" data-act="write" data-id="' + id + '">Написать сообщение</button>' +
        '<button class="btn outline" data-act="' + (V.db.friends.indexOf(id) >= 0 ? "unfriend" : "addfriend") + '" data-id="' + id + '">' +
        (V.db.friends.indexOf(id) >= 0 ? "Удалить из друзей" : "Добавить в друзья") + "</button>") +
      "</div></div>" +
      '<div class="pm-bio">' + e(u.bio || "") + "</div>" +
      '<div class="pm-info">' +
      (u.city ? '<div class="row"><span class="k">Город:</span><span class="v">' + e(u.city) + "</span></div>" : "") +
      (u.birth ? '<div class="row"><span class="k">День рождения:</span><span class="v">' + e(u.birth) + "</span></div>" : "") +
      (u.edu ? '<div class="row"><span class="k">Образование:</span><span class="v">' + e(u.edu) + "</span></div>" : "") +
      (u.site ? '<div class="row"><span class="k">Сайт:</span><span class="v"><a href="https://' + e(u.site) + '" target="_blank" rel="noopener">' + e(u.site) + "</a></span></div>" : "") +
      (u.phone && (isMe || u.phoneVisible === "all" || (u.phoneVisible === "friends" && V.db.friends.indexOf(id) >= 0))
        ? '<div class="row"><span class="k">Телефон:</span><span class="v">' + e(isMe ? u.phone : u.phone) + "</span></div>" : "") +
      "</div>" +
      '<div class="pm-counters">' +
      '<a class="pm-counter" href="#/friends"><b>' + friends.length + "</b>друзей</a>" +
      '<a class="pm-counter" href="#/groups"><b>' + Object.keys(V.db.joined).length + "</b>сообществ</a>" +
      '<a class="pm-counter" href="#/photos"><b>' + photos.length + "</b>фотографий</a>" +
      '<span class="pm-counter"><b>' + wall.length + "</b>записей</span>" +
      "</div></div>" +
      '<div class="profile-tabs">' +
      '<a class="ptab' + (tab === "wall" ? " on" : "") + '" href="#/profile">Записи<span class="c">' + wall.length + "</span></a>" +
      '<a class="ptab' + (tab === "friends" ? " on" : "") + '" href="#/profile?tab=friends">Друзья<span class="c">' + friends.length + "</span></a>" +
      '<a class="ptab' + (tab === "photos" ? " on" : "") + '" href="#/profile?tab=photos">Фотографии<span class="c">' + photos.length + "</span></a>" +
      "</div></div>";

    if (tab === "friends") {
      h += '<div class="card" style="margin-top:10px"><div class="card-h">Друзья <span class="more">' + friends.length + "</span></div>" +
        '<div class="people-grid">' + friends.slice(0, 12).map(personCard).join("") + "</div></div>";
    } else if (tab === "photos") {
      h += '<div class="card" style="margin-top:10px"><div class="card-h">Фотографии <span class="more">' + photos.length + "</span></div>" +
        '<div class="photos-wrap"><div class="photos-grid">' + photos.map(photoCell).join("") + "</div></div></div>";
    } else {
      h += '<div class="profile-wall" style="margin-top:10px">' +
        (wall.length ? '<div class="card">' + wall.map(function (p) { return postHtml(p); }).join("") + "</div>"
          : '<div class="card">' + emptyBox("Здесь пока нет записей", isMe ? "Поделитесь чем-нибудь в ленте" : "") + "</div>") + "</div>";
    }
    return h;
  }

  function personCard(u) {
    return '<div class="person">' + V.userAv(u, "av-64") +
      '<div class="pinfo"><b data-act="open-user" data-id="' + u.id + '">' + e(u.name) + "</b>" +
      '<span class="sub">' + e(u.status || "") + "</span>" +
      '<span class="city">' + e(u.city || "") + (u.online ? ' · <span style="color:var(--green)">online</span>' : "") + "</span>" +
      '<div class="pactions"><button class="btn sm" data-act="write" data-id="' + u.id + '">Написать</button></div></div></div>';
  }

  /* ---------- friends ---------- */

  function friends(tab) {
    if (tab) state.friendTab = tab;
    var all = V.db.friends.map(V.userById).filter(Boolean);
    var online = all.filter(function (u) { return u.online; });
    var reqs = V.db.requests.map(V.userById).filter(Boolean);
    var list = state.friendTab === "online" ? online : all;
    var q = state.friendFilter.toLowerCase();
    if (q) list = list.filter(function (u) { return (u.name + " " + (u.city || "")).toLowerCase().indexOf(q) >= 0; });

    var h = '<div class="friends-tabs">' +
      '<a class="ftab' + (state.friendTab === "all" ? " on" : "") + '" href="#/friends?tab=all">Все друзья<span class="c">' + all.length + "</span></a>" +
      '<a class="ftab' + (state.friendTab === "online" ? " on" : "") + '" href="#/friends?tab=online">Онлайн<span class="c">' + online.length + "</span></a>" +
      '<a class="ftab' + (state.friendTab === "requests" ? " on" : "") + '" href="#/friends?tab=requests">Заявки<span class="c">' + reqs.length + "</span></a>" +
      "</div>";
    if (state.friendTab === "requests") {
      h += '<div class="requests-head"><h3>Заявки в друзья</h3><span class="muted small">' + reqs.length + "</span></div>";
      h += reqs.length ? '<div class="people-grid requests">' + reqs.map(function (u) {
        return '<div class="person">' + V.userAv(u, "av-64") + '<div class="pinfo"><b>' + e(u.name) + "</b>" +
          '<span class="sub">' + e(u.city || "") + '</span><div class="req-actions">' +
          '<button class="btn primary sm" data-act="accept" data-id="' + u.id + '">Принять</button>' +
          '<button class="btn sm" data-act="decline" data-id="' + u.id + '">Отклонить</button></div></div></div>';
      }).join("") + "</div>" : emptyBox("Заявок нет", "Новые заявки появятся здесь");
      return h;
    }
    h += '<div class="filter-row"><input class="inp" id="friendFilter" placeholder="Поиск по друзьям" value="' + e(state.friendFilter) + '">' +
      '<span class="muted small">' + list.length + "</span></div>";
    h += list.length ? '<div class="people-grid">' + list.map(personCard).join("") + "</div>"
      : emptyBox("Никого не найдено", "Попробуйте другой запрос");
    return h;
  }

  /* ---------- communities ---------- */

  function groups() {
    var list = V.db.communities.filter(function (c) { return !c.source; });
    var h = '<div class="feed-head"><h1>Сообщества</h1><span class="muted small">' + list.length + " подписок</span></div>";
    h += '<div class="clubs-grid">' + list.map(function (c) {
      var joined = !!V.db.joined[c.id];
      var cov = c.photo ? "background-image:url(" + c.photo + ");background-size:cover;background-position:center" : V.coverStyle([c.c1, c.c2, c.c1]);
      return '<div class="club">' +
        '<div class="club-cover" style="' + cov + '">' + (c.photo ? "" : (c.emoji || "👥")) + "</div>" +
        '<div class="club-body"><a class="club-name" href="#/group/' + c.id + '">' + e(c.name) + "</a>" +
        '<div class="club-type">' + e(c.type || "Сообщество") + "</div>" +
        '<div class="club-desc">' + e(c.desc || "") + "</div>" +
        '<div class="club-f"><span class="club-members">' + V.num(c.members) + " подписчиков</span>" +
        '<button class="btn ' + (joined ? "" : "primary") + '" data-act="' + (joined ? "leave" : "join") + '" data-id="' + c.id + '">' +
        (joined ? "Вы подписаны" : "Подписаться") + "</button></div></div></div>";
    }).join("") + "</div>";
    return h;
  }

  function group(id) {
    var c = V.clubById(id);
    if (!c) return emptyBox("Сообщество не найдено", "");
    var joined = !!V.db.joined[c.id];
    var posts = V.stream().filter(function (p) { return p.community == c.id; }).slice(0, state.groupPostsCount);
    var heroStyle = c.photo ? "background-image:url(" + c.photo + ");background-size:cover;background-position:center" : V.coverStyle([c.c1, c.c2, c.c2]);
    var h = '<div class="group-hero" style="' + heroStyle + '"><div class="shade"></div>' +
      '<div class="gh-in"><div class="gh-em">' + (c.photo ? '<img class="gh-photo" src="' + c.photo + '" alt="">' : (c.emoji || "👥")) + "</div>" +
      "<div><h1>" + e(c.name) + "</h1>" +
      '<div class="gmeta">' + V.num(c.members) + " подписчиков · " + e(c.type || "") + "</div></div>" +
      (c.source ? "" : '<button class="btn ' + (joined ? "outline" : "primary") + '" data-act="' + (joined ? "leave" : "join") + '" data-id="' + c.id + '">' +
      (joined ? "Вы подписаны" : "Подписаться") + "</button>") + "</div></div>";

    h += '<div class="card group-about" style="margin-top:10px"><p>' + V.linkify(c.desc || "") + "</p>" +
      '<div class="group-info"><span class="chip">' + e(c.type || "Сообщество") + '</span><span class="chip">' + V.num(c.members) + " подписчиков</span>" +
      (c.site ? '<span class="chip">' + e(c.site) + "</span>" : "") + "</div>" +
      '<div style="margin-top:12px;display:flex;gap:8px"><button class="btn primary" data-act="write" data-id="' + communityOwner(id) + '">Написать сообщение</button>' +
      '<button class="btn outline" data-act="share-club" data-id="' + c.id + '">Поделиться</button></div></div>';

    h += '<div class="section-title" style="margin-top:14px">Записи</div>' +
      '<div class="card" id="groupPosts">' + (posts.length ? posts.map(function (p) { return postHtml(p); }).join("") : emptyBox("Пока нет записей", "")) +
      (posts.length >= state.groupPostsCount ? '<button class="link-more" data-act="group-more" data-id="' + c.id + '">Показать ещё</button>' : "") + "</div>";
    return h;
  }

  function communityOwner(id) {
    var i = V.db.communities.findIndex(function (c) { return c.id === id; });
    return V.db.users[2 + (i % 20)].id;
  }

  /* ---------- messages ---------- */

  function messages(dlgId) {
    var dialogs = V.db.dialogs.slice().sort(function (a, b) {
      var la = a.messages.length ? a.messages[a.messages.length - 1].ts : 0;
      var lb = b.messages.length ? b.messages[b.messages.length - 1].ts : 0;
      return lb - la;
    });
    if (dlgId == null && dialogs.length) dlgId = dialogs[0].id;
    state.activeDialog = dlgId;

    var h = '<div class="msgs' + (dlgId ? "" : "") + '"><div class="dlg-list">' +
      '<div class="dlg-search"><input class="inp" id="dlgFilter" placeholder="Поиск"></div><div class="dlg-list-body">';
    dialogs.forEach(function (d) {
      var u = V.userById(d.user); if (!u) return;
      var last = d.messages[d.messages.length - 1] || { text: "", ts: 0 };
      var unread = d.messages.some(function (m) { return m.from !== D.meId && !m.read; });
      h += '<div class="dlg' + (d.id === dlgId ? " on" : "") + (unread ? " unread" : "") + '" data-act="open-dialog" data-id="' + d.id + '">' +
        '<span class="' + (u.online ? "dot-on" : "") + '">' + V.userAv(u, "av-48") + "</span>" +
        '<div class="dbody"><div class="dn"><span>' + e(u.name) + '</span><span class="t">' + V.timeAgo(last.ts) + "</span></div>" +
        '<div class="dt">' + (last.from === D.meId ? "Вы: " : "") + e(last.text || "") + "</div></div>" +
        (unread ? '<span class="unread-dot"></span>' : "") + "</div>";
    });
    h += "</div></div>";

    var d = V.dialogById(dlgId);
    if (!d) {
      h += '<div class="chat"><div class="chat-empty">Выберите диалог, чтобы начать переписку</div></div></div>';
      return h;
    }
    var u = V.userById(d.user);
    d.messages.forEach(function (m) { if (m.from !== D.meId) m.read = true; });
    V.save();

    h += '<div class="chat"><div class="chat-h">' + V.userAv(u, "av-40") +
      '<div class="ch-name"><b>' + e(u.name) + "</b><span>" + (u.online ? "online" : "был(а) " + e(u.lastSeen || "недавно")) + "</span></div>" +
      '<div class="ch-actions"><button class="btn-icon" data-act="open-user" data-id="' + u.id + '" aria-label="Профиль">' + V.icon("user") + "</button>" +
      '<button class="btn-icon" data-act="dlg-more" aria-label="Ещё">' + V.icon("more") + "</button></div></div>" +
      '<div class="chat-body" id="chatBody">';
    var lastDay = "";
    d.messages.forEach(function (m) {
      var day = new Date(m.ts).toDateString();
      if (day !== lastDay) {
        var dd = new Date(m.ts), today = new Date(), yest = new Date(Date.now() - 86400000);
        var lbl = day === today.toDateString() ? "Сегодня" : day === yest.toDateString() ? "Вчера" : dd.getDate() + " " + ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"][dd.getMonth()];
        h += '<div class="day-sep">' + lbl + "</div>";
        lastDay = day;
      }
      h += '<div class="bubble' + (m.from === D.meId ? " mine" : "") + '">' + V.linkify(m.text) +
        '<span class="bt">' + V.timeAgo(m.ts) + "</span></div>";
    });
    h += '</div><form class="chat-form" data-dialog="' + d.id + '">' +
      '<button class="btn-icon" type="button" data-act="chat-emoji">' + V.icon("smile") + "</button>" +
      '<input class="inp" name="msg" placeholder="Напишите сообщение…" autocomplete="off">' +
      '<button class="cf-send" type="submit" aria-label="Отправить">' + V.icon("send") + "</button></form></div></div>";
    return h;
  }

  /* ---------- photos ---------- */

  function photoCell(p) {
    return '<button class="ph" data-act="open-photo" data-id="' + p.id + '" aria-label="' + e(p.title || "Фотография") + '">' +
      (p.img ? '<img src="' + e(p.img) + '" alt="' + e(p.title || "") + '" loading="lazy">' : "") +
      "</button>";
  }

  function photos() {
    var mine = V.db.photos.filter(function (p) { return p.owner === D.meId; });
    var others = V.db.photos.filter(function (p) { return p.owner !== D.meId; });
    var h = '<div class="feed-head"><h1>Фотографии</h1><span class="muted small">' + V.db.photos.length + "</span></div>";
    h += '<div class="card"><div class="card-h">Мои фотографии <span class="more">' + mine.length + "</span></div>" +
      '<div class="photos-wrap"><div class="photos-grid">' + mine.map(photoCell).join("") +
      '<div class="ph-add" data-act="compose-photo">' + V.icon("plus") + "Добавить</div></div></div></div>";
    h += '<div class="card" style="margin-top:10px"><div class="card-h">Фотографии друзей <span class="more">' + others.length + "</span></div>" +
      '<div class="photos-wrap"><div class="photos-grid">' + others.map(photoCell).join("") + "</div></div></div>";
    return h;
  }

  /* ---------- notifications ---------- */

  function notifications() {
    var h = '<div class="nhead"><h1>Уведомления</h1><button data-act="read-all">Прочитать все</button></div>';
    h += '<div class="card">';
    V.db.notifications.forEach(function (n) {
      h += '<div class="notif' + (n.read ? "" : " unread") + '" data-act="notif" data-id="' + n.id + '">' +
        '<div class="ico">' + notifIcon(n.icon) + "</div>" +
        '<div class="nt">' + n.text + '<div class="nw">' + V.timeAgo(n.ts) + "</div></div>" +
        (n.read ? "" : '<span class="ndot"></span>') + "</div>";
    });
    h += "</div>";
    return h;
  }
  function notifIcon(t) {
    var m = { comment: "comment", photo: "photos", group: "groups", friend: "friends", like: "like", message: "messages", video: "video" };
    return V.icon(m[t] || "notifications");
  }

  /* ---------- settings ---------- */

  function settings() {
    var u = V.me();
    var s = V.db.settings || (V.db.settings = { notify: true, sound: false, autoplay: true, private: false });
    function row(title, sub, key) {
      return '<div class="set-row"><div class="t"><b>' + title + "</b><span>" + sub + "</span></div>" +
        '<span class="switch' + (s[key] ? " on" : "") + '" data-act="toggle" data-id="' + key + '" role="switch" aria-checked="' + !!s[key] + '"></span></div>';
    }
    return '<div class="feed-head"><h1>Настройки</h1></div>' +
      '<div class="set-grid"><div class="settings-nav">' +
      '<a class="on" href="#/settings">Основные</a><a href="#/settings">Уведомления</a><a href="#/settings">Приватность</a>' +
      '<a href="#/settings">Внешний вид</a><a href="#/settings">Платежи</a></div><div class="stack">' +
      '<div class="set-card"><h2>Внешний вид</h2><div class="sub">Тема оформления применяется сразу</div>' +
      '<div class="theme-opt"><div class="theme-card' + (V.db.theme === "dark" ? " on" : "") + '" data-act="theme" data-id="dark"><div class="prev dark"></div>Тёмная</div>' +
      '<div class="theme-card' + (V.db.theme === "light" ? " on" : "") + '" data-act="theme" data-id="light"><div class="prev light"></div>Светлая</div></div></div>' +

      '<div class="set-card"><h2>Уведомления</h2><div class="sub">Как сообщать о событиях</div>' +
      row("Уведомления", "Новые записи, комментарии и отметки", "notify") +
      row("Звук", "Звуковой сигнал при новом сообщении", "sound") +
      row("Автовоспроизведение", "Видео в ленте запускаются сами", "autoplay") +
      row("Закрытый профиль", "Страницу видят только друзья", "private") + "</div>" +

      '<div class="set-card"><h2>Аватар и обложка</h2><div class="sub">Фото хранится только в этом браузере</div>' +
      '<div class="ava-upload"><span class="avatar av-80 av-photo" style="background-image:url(' + (u.photo || "") + ')"></span>' +
      '<div class="grow"><b>Фото профиля</b><div class="sub">Квадратное изображение, JPG или PNG</div>' +
      '<button class="btn sm" data-act="pick-avatar">Загрузить фото</button></div></div>' +
      '<div class="cover-upload"><span class="cu-prev">' + (u.coverImg ? '<img src="' + e(u.coverImg) + '" alt="">' : "") + "</span>" +
      '<div class="grow"><b>Обложка</b><div class="sub">Горизонтальное фото, лучше 1200×400</div>' +
      '<button class="btn sm" data-act="pick-cover">Изменить обложку</button></div></div>' +
      '<input type="file" id="avaFile" accept="image/*" hidden><input type="file" id="coverFile" accept="image/*" hidden></div>' +

      '<div class="set-card"><h2>Основная информация</h2><div class="sub">Имя, статус и город видны всем</div>' +
      '<div class="field"><label>Имя и фамилия</label><input class="inp" id="setName" value="' + e(u.name) + '"></div>' +
      '<div class="field"><label>Статус</label><input class="inp" id="setStatus" value="' + e(u.status || "") + '"></div>' +
      '<div class="field"><label>Город</label><input class="inp" id="setCity" value="' + e(u.city || "") + '"></div>' +
      '<div class="field"><label>Сайт</label><input class="inp" id="setSite" value="' + e(u.site || "") + '"></div>' +
      '<button class="btn primary" data-act="save-profile">Сохранить</button></div>' +

      '<div class="set-card"><h2>Аккаунт</h2><div class="sub">' + e(u.phone || "") + " · " + e(u.email || "") + "</div>" +
      '<div class="field"><label>Номер телефона</label><input class="inp" id="setPhone" value="' + e(u.phone || "") + '" placeholder="+7 900 000-00-00"></div>' +
      '<div class="field"><label>Кто видит номер телефона</label><select class="inp" id="setPhoneVis">' +
      '<option value="all"' + ((u.phoneVisible || "friends") === "all" ? " selected" : "") + ">Все пользователи</option>" +
      '<option value="friends"' + ((u.phoneVisible || "friends") === "friends" ? " selected" : "") + ">Только друзья</option>" +
      '<option value="me"' + ((u.phoneVisible || "friends") === "me" ? " selected" : "") + ">Только я</option>" +
      "</select></div>" +
      '<div class="field"><label>Email</label><input class="inp" id="setEmail" value="' + e(u.email || "") + '" placeholder="mail@example.com"></div>' +
      '<div style="display:flex;gap:8px"><button class="btn primary" data-act="save-phone">Сохранить контакты</button></div>' +
      '<div class="set-row"><div class="t"><b>Выйти из аккаунта</b><span>Понадобится ввести пароль снова</span></div>' +
      '<button class="btn outline" data-act="logout">Выйти</button></div></div>' +

      '<div class="set-card danger-zone"><h2>Удаление данных</h2><div class="sub">Сбросить клон к исходному состоянию</div>' +
      '<button class="btn danger" data-act="reset-data">Удалить все данные</button></div>' +
      "</div></div>";
  }

  /* ---------- search ---------- */

  function search(q) {
    q = (q || "").trim();
    if (!q) return '<div class="card pad"><div class="search-h">Поиск</div><div class="muted small">Введите запрос: люди, сообщества, записи</div></div>';
    var lq = q.toLowerCase().replace(/^#/, "");
    var users = V.db.users.filter(function (u) { return (u.name + " " + (u.city || "") + " " + (u.login || "")).toLowerCase().indexOf(lq) >= 0; });
    var clubs = V.db.communities.filter(function (c) { return (c.name + " " + (c.desc || "")).toLowerCase().indexOf(lq) >= 0; });
    var posts = V.stream().filter(function (p) { return (p.text || "").toLowerCase().indexOf(lq) >= 0; }).slice(0, 12);
    var h = '<div class="card pad"><div class="search-h">Поиск <span>«' + e(q) + "»</span></div>";
    h += '<div class="search-tabs"><span class="ftab on">Всё</span><span class="ftab">Люди</span><span class="ftab">Сообщества</span><span class="ftab">Записи</span></div>';

    if (users.length) {
      h += '<div class="sd-head">Люди</div>' + users.slice(0, 6).map(function (u) {
        return '<div class="sres-row" data-act="open-user" data-id="' + u.id + '" style="cursor:pointer">' + V.userAv(u, "av-48") +
          '<div class="grow"><b>' + e(u.name) + '</b><div class="sub">' + e(u.city || "") + "</div></div></div>";
      }).join("");
    }
    if (clubs.length) {
      h += '<div class="sd-head">Сообщества</div>' + clubs.map(function (c) {
        return '<a class="sres-row" href="#/group/' + c.id + '">' + V.clubAv(c, "av-48") +
          '<div class="grow"><b>' + e(c.name) + '</b><div class="sub">' + V.num(c.members) + " подписчиков</div></div></a>";
      }).join("");
    }
    if (posts.length) {
      h += '<div class="sd-head">Записи</div>' + posts.map(function (p) {
        var a = V.author(p);
        var t = (p.text || "").replace(/\s+/g, " ");
        return '<div class="sres-row" data-act="open-post" data-id="' + p.id + '" style="cursor:pointer">' + a.avatar +
          '<div class="grow"><b>' + e(a.name) + '</b><div class="snippet">' + e(t.slice(0, 180)) + "</div></div></div>";
      }).join("");
    }
    if (!users.length && !clubs.length && !posts.length) h += emptyBox("Ничего не найдено", "Попробуйте другой запрос");
    return h + "</div>";
  }

  /* ---------- service pages ---------- */

  function stub(kind) {
    var titles = {
      calls: "Звонки", music: "Музыка", video: "Видео", clips: "Клипы", games: "Игры",
      stickers: "Стикеры", market: "Маркет", bookmarks: "Закладки", ads: "Реклама", help: "Помощь",
      services: "Сервисы", voices: "Голоса"
    };
    var title = titles[kind] || "Раздел";
    var h = '<div class="feed-head"><h1>' + title + "</h1></div>";

    if (kind === "music") {
      var tracks = [
        ["Ночной эфир", "Молчат дома", "#2b1b3a,#7b3fb0", "3:42"],
        ["Пятница", "Дельфин", "#1b2b3a,#3f8ab0", "4:05"],
        ["Город", "Мумий Тролль", "#3a2b1b,#b08a3f", "3:18"],
        ["Тишина", "Kino", "#1b3a2d,#3fb08a", "5:01"],
        ["Осколки", "Сплин", "#3a1b1b,#b03f3f", "4:27"],
        ["Ветер", "Земфира", "#2b2b3a,#6b6bb0", "3:55"]
      ];
      h += '<div class="card pad"><div class="stub-list">' + tracks.map(function (t, i) {
        return '<button class="track" data-act="toast-music"><span class="tr-c" style="background:linear-gradient(135deg,' + t[2] + ')">' + (i + 1) + "</span>" +
          '<span class="tr-n"><b>' + t[0] + "</b><span>" + t[1] + "</span></span><span class=\"tr-t\">" + t[3] + "</span></button>";
      }).join("") + "</div></div>";
      return h;
    }

    if (kind === "video" || kind === "clips") {
      var vids = ["habr-house", "kinopoisk-starwars", "lentach-starwars", "rhymes-mchs", "lifehacker-phone", "semga-meme"];
      h += '<div class="card pad"><div class="vid-grid">' + vids.map(function (v, i) {
        return '<button class="vid" data-act="toast-music"><span class="vid-img" style="background-image:url(img/' + v + '.jpg)"><span class="vid-play">▶</span></span>' +
          '<span class="vid-n">' + ["Обзор", "Трейлер", "Новости", "Клип", "Лайфхак", "Мем дня"][i] + " · " + (i + 1) + ":" + (10 + i) + "</span></button>";
      }).join("") + "</div></div>";
      return h;
    }

    if (kind === "games") {
      var games = ["🎮 Дурак", "🧩 Пазл", "♟️ Шахматы", "🎲 Кости", "🃏 Козёл", "🏎️ Гонки"];
      h += '<div class="card pad"><div class="game-grid">' + games.map(function (g) {
        return '<button class="game" data-act="toast-music"><span class="gm-em">' + g.split(" ")[0] + '</span><b>' + g.split(" ")[1] + "</b><span class=\"muted small\">Играть</span></button>";
      }).join("") + "</div></div>";
      return h;
    }

    if (kind === "stickers") {
      h += '<div class="card pad"><div class="sticker-grid">' + (D.stickers || ["😀"]).map(function (s) {
        return '<button class="sticker" data-act="toast-music">' + s + "</button>";
      }).join("") + "</div></div>";
      return h;
    }

    if (kind === "market") {
      var items = [["Наушники", "2 490 ₽", "#1b2b3a,#3f8ab0"], ["Клавиатура", "4 990 ₽", "#2b1b3a,#7b3fb0"], ["Кружка", "690 ₽", "#3a2b1b,#b08a3f"], ["Рюкзак", "3 200 ₽", "#1b3a2d,#3fb08a"]];
      h += '<div class="card pad"><div class="market-grid">' + items.map(function (m) {
        return '<button class="prod" data-act="toast-music"><span class="prod-img" style="background:linear-gradient(135deg,' + m[2] + ')">🛍️</span><b>' + m[0] + "</b><span>" + m[1] + "</span></button>";
      }).join("") + "</div></div>";
      return h;
    }

    if (kind === "help") {
      var qs = ["Как сменить тему оформления?", "Где посмотреть свои закладки?", "Как скрыть страницу из поиска?", "Что такое галочка рядом с именем?", "Как пожаловаться на запись?"];
      h += '<div class="card pad"><div class="stub-list">' + qs.map(function (q) {
        return '<button class="help-row" data-act="toast-music"><span>' + q + "</span><span class=\"muted\">›</span></button>";
      }).join("") + "</div></div>";
      return h;
    }

    var sub = {
      calls: "Здесь появятся ваши звонки.",
      bookmarks: "Сохраняйте записи, чтобы вернуться к ним позже.",
      ads: "Реклама в демо-версии недоступна.",
      help: "Ответы на частые вопросы."
    }[kind] || "";
    h += '<div class="card pad"><div class="empty"><b>' + title + "</b>" + sub + "</div></div>";
    return h;
  }

  /* ---------- single post ---------- */

  function postPage(id) {
    var p = V.postById(id);
    if (!p) return emptyBox("Запись не найдена", "Возможно, она была удалена");
    if (V.fillComments) V.fillComments(p);
    return '<div class="post-page"><a class="back-link" href="#/feed">' + V.icon("back") + "Вернуться в ленту</a>" +
      '<div class="card">' + postHtml(p, { openComments: true }) + "</div></div>";
  }

  /* ---------- actions ---------- */

  function updateLike(btn, p) {
    btn.classList.toggle("liked", liked(p));
    var c = btn.querySelector(".pc");
    if (c) c.textContent = likeCount(p) || "";
  }

  var actions = {
    like: function (el, id) {
      var p = V.postById(id); if (!p) return;
      var k = String(id);
      if (V.db.liked[k]) delete V.db.liked[k];
      else V.db.liked[k] = true;
      V.save();
      document.querySelectorAll('[data-act="like"][data-id="' + id + '"]').forEach(function (b) { updateLike(b, p); });
    },
    comments: function (el, id) {
      var p = V.postById(id);
      var box = document.getElementById("comments-" + id);
      if (!box) return;
      box.classList.toggle("open");
      if (box.classList.contains("open") && p) {
        if (V.fillComments) V.fillComments(p);
        box.innerHTML = commentsInner(p, true);
        var inp = box.querySelector("input");
        if (inp) setTimeout(function () { inp.focus(); }, 30);
      }
    },
    "more-comments": function (el, id) {
      var p = V.postById(id);
      if (!p) return;
      cmShown[id] = (cmShown[id] || CM_PAGE) + CM_PAGE;
      var box = document.getElementById("comments-" + id);
      if (box) box.innerHTML = commentsInner(p, box.classList.contains("open"));
    },
    share: function (el, id) {
      var p = V.postById(id);
      V.modal({
        title: "Поделиться записью",
        body: '<div class="field"><label>Ссылка на запись</label><input class="inp" id="shareLink" readonly value="' + location.origin + location.pathname + '#/post/' + id + '"></div>' +
          '<div class="field"><label>Комментарий</label><textarea class="inp" id="shareText" placeholder="Добавьте комментарий…"></textarea></div>' +
          '<div class="field"><label>Куда</label><div class="chip">На свою страницу</div></div>',
        footer: '<button class="btn" data-act="close-modal">Отмена</button><button class="btn primary" data-act="do-share" data-id="' + id + '">Опубликовать</button>'
      });
    },
    "do-share": function (el, id) {
      var p = V.postById(id); if (!p) return;
      var txt = (document.getElementById("shareText") || {}).value || "";
      V.db.posts.unshift({
        id: Date.now(), user: D.meId, ts: Date.now(), text: (txt ? txt + "\n\n" : "") + "Репост записи " + V.author(p).name,
        likes: 0, shares: 0, views: 1, comments: []
      });
      V.save(); V.closeModal(); V.render(); V.toast("Запись опубликована на вашей странице");
    },
    postmenu: function (el, id) {
      var p = V.postById(id); if (!p) return;
      var mine = p.user === D.meId;
      V.modal({
        title: "Действия с записью",
        body: '<div class="stack">' +
          (mine ? '<button class="btn block" data-act="' + (String(V.db.pinned) === String(id) ? "unpin-post" : "pin-post") + '" data-id="' + id + '">' + V.icon("pin") + (String(V.db.pinned) === String(id) ? "Открепить запись" : "Закрепить запись") + "</button>" : "") +
          '<button class="btn block" data-act="copy-link" data-id="' + id + '">' + V.icon("link") + "Скопировать ссылку</button>" +
          '<button class="btn block" data-act="toast-saved">' + V.icon("check") + "Сохранить в закладки</button>" +
          '<button class="btn block" data-act="toast-report">' + V.icon("shield") + "Пожаловаться</button>" +
          (mine ? '<button class="btn block danger" data-act="delete-post" data-id="' + id + '">' + V.icon("trash") + "Удалить запись</button>" : "") +
          "</div>"
      });
    },
    "pin-post": function (el, id) {
      V.db.pinned = id;
      V.save(); V.closeModal(); V.render(); V.toast("Запись закреплена");
    },
    "unpin-post": function (el, id) {
      V.db.pinned = null;
      V.save(); V.closeModal(); V.render(); V.toast("Запись откреплена");
    },
    "copy-link": function (el, id) {
      var url = location.origin + location.pathname + "#/post/" + id;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).catch(function () {});
      V.closeModal(); V.toast("Ссылка скопирована");
    },
    "toast-saved": function () { V.closeModal(); V.toast("Добавлено в закладки"); },
    "toast-report": function () { V.closeModal(); V.toast("Жалоба отправлена. Спасибо!"); },
    "delete-post": function (el, id) {
      V.db.posts = V.db.posts.filter(function (p) { return p.id !== id; });
      if (String(V.db.pinned) === String(id)) V.db.pinned = null;
      V.save(); V.closeModal(); V.render(); V.toast("Запись удалена");
    },
    compose: function () {
      V.modal({
        title: "Новая запись",
        body: '<div style="display:flex;gap:10px">' + V.userAv(V.me(), "av-40") +
          '<div style="flex:1"><textarea class="inp" id="newPostText" style="min-height:120px" placeholder="Что у вас нового?"></textarea>' +
          '<div class="composer-f"><button class="cf-btn">' + V.icon("camera") + "Фото</button>" +
          '<button class="cf-btn">' + V.icon("smile") + 'Эмоции</button></div></div></div>',
        footer: '<button class="btn" data-act="close-modal">Отмена</button><button class="btn primary" data-act="publish">Опубликовать</button>'
      });
      setTimeout(function () { var t = document.getElementById("newPostText"); if (t) t.focus(); }, 50);
    },
    "compose-photo": function () {
      V.modal({
        title: "Новая фотография",
        body: '<div class="field"><label>Название</label><input class="inp" id="phTitle" placeholder="Например: Закат на набережной"></div>' +
          '<div class="field"><label>Эмодзи</label><input class="inp" id="phEmoji" value="📷" maxlength="4"></div>',
        footer: '<button class="btn" data-act="close-modal">Отмена</button><button class="btn primary" data-act="add-photo">Добавить</button>'
      });
    },
    "add-photo": function () {
      var t = (document.getElementById("phTitle") || {}).value || "Без названия";
      var em = (document.getElementById("phEmoji") || {}).value || "📷";
      var cols = [["#1b4b6b", "#7fd4ff"], ["#5b1b52", "#e646b6"], ["#1b3a2b", "#79c49a"], ["#5c3a0d", "#ffc04a"], ["#2b2d5c", "#cf7a8a"]];
      var c = cols[Math.floor(Math.random() * cols.length)];
      V.db.photos.unshift({ id: Date.now(), owner: D.meId, title: t, c1: c[0], c2: c[1], emoji: em, likes: 0, likedBy: [] });
      V.save(); V.closeModal(); V.render(); V.toast("Фотография добавлена");
    },
    publish: function () {
      var t = (document.getElementById("newPostText") || {}).value || "";
      if (!t.trim()) { V.toast("Напишите что-нибудь"); return; }
      var pics = ["img/p1.jpg", "img/p2.jpg", "img/p3.jpg", "img/p4.jpg", "img/p5.jpg", "img/p7.jpg", "img/p12.jpg", "img/p18.jpg", "img/p20.jpg"];
      var pic = Math.random() < 0.5 ? pics[Math.floor(Math.random() * pics.length)] : null;
      var np = {
        id: Date.now(), user: D.meId, ts: Date.now(), text: t.trim(),
        likes: 220 + Math.floor(Math.random() * 380),
        shares: 12 + Math.floor(Math.random() * 40),
        views: 180000 + Math.floor(Math.random() * 900000),
        comments: [],
        img: pic
      };
      V.db.posts.unshift(np);
      if (V.seedComments) V.seedComments(np, 60 + Math.floor(Math.random() * 140));
      else np.commentsCount = np.comments.length;
      V.save(); V.closeModal(); V.go("/feed"); V.render(); V.toast("Запись опубликована");
    },
    story: function (el, id) {
      var s = V.db.stories.filter(function (x) { return x.id === id; })[0];
      if (!s) return;
      s.seen = true; V.save();
      var u = V.userById(s.user);
      var ov = document.createElement("div");
      ov.className = "story-view";
      ov.innerHTML = '<div class="sv-prog"><i></i></div>' +
        '<div class="sv-top">' + V.userAv(u, "av-32") + '<span class="sv-name">' + e(u.name) + '</span><span class="sv-time">' + V.timeAgo(Date.now() - 3600000) + "</span>" +
        '<button class="x" data-act="close-story">×</button></div>' +
        '<div class="sv-stage"><div class="sv-card" style="' + (s.img ? "background-image:url(" + s.img + ");background-size:cover;background-position:center" : V.coverStyle([s.c1, s.c2, s.c1])) + '">' + (s.img ? "" : '<span class="em">' + (s.emoji || "✨") + "</span>") + '<span class="txt">' + e(s.text || "") + "</span></div></div>" +
        '<div class="sv-hit l" data-act="close-story"></div><div class="sv-hit r" data-act="close-story"></div>';
      document.body.appendChild(ov);
      ov.addEventListener("click", function (ev) {
        if (ev.target.closest('[data-act="close-story"]')) {
          clearTimeout(ov._t);
          ov.remove();
          V.render();
        }
      });
      ov._t = setTimeout(function () { ov.remove(); V.render(); }, 4000);
    },
    "story-add": function () { V.toast("Истории можно добавлять с телефона"); },
    "group-more": function (el, id) {
      var c = V.clubById(id);
      if (!c) return;
      var all = V.stream().filter(function (p) { return p.community == c.id; });
      var from = state.groupPostsCount;
      state.groupPostsCount += 20;
      var slice = all.slice(from, state.groupPostsCount);
      var box = document.getElementById("groupPosts");
      var btn = box && box.querySelector('[data-act="group-more"]');
      if (box && btn && slice.length) {
        btn.insertAdjacentHTML("beforebegin", slice.map(function (p) { return postHtml(p); }).join(""));
        if (state.groupPostsCount >= all.length) btn.remove();
      }
    },
    join: function (el, id) {
      V.db.joined[id] = true; V.save();
      var c = V.clubById(id);
      if (c) c.members += 1;
      V.save(); V.render(); V.toast("Вы подписались на «" + (c ? c.name : "") + "»");
    },
    leave: function (el, id) {
      delete V.db.joined[id];
      var c = V.clubById(id);
      if (c) c.members = Math.max(0, c.members - 1);
      V.save(); V.render(); V.toast("Вы отписались");
    },
    "share-club": function (el, id) {
      var c = V.clubById(id);
      if (navigator.clipboard) navigator.clipboard.writeText(location.origin + location.pathname + "#/group/" + id).catch(function () {});
      V.toast("Ссылка на «" + (c ? c.name : "") + "» скопирована");
    },
    addfriend: function (el, id) {
      if (V.db.friends.indexOf(id) < 0) V.db.friends.push(id);
      V.save(); V.render(); V.toast("Заявка в друзья отправлена");
    },
    unfriend: function (el, id) {
      V.db.friends = V.db.friends.filter(function (x) { return x !== id; });
      V.save(); V.render(); V.toast("Пользователь удалён из друзей");
    },
    accept: function (el, id) {
      V.db.requests = V.db.requests.filter(function (x) { return x !== id; });
      if (V.db.friends.indexOf(id) < 0) V.db.friends.push(id);
      V.save(); V.render(); V.toast("Заявка принята");
    },
    decline: function (el, id) {
      V.db.requests = V.db.requests.filter(function (x) { return x !== id; });
      V.save(); V.render(); V.toast("Заявка отклонена");
    },
    write: function (el, id) {
      var d = V.db.dialogs.filter(function (x) { return x.user === id; })[0];
      if (!d) {
        d = { id: Date.now(), user: id, messages: [] };
        V.db.dialogs.push(d);
        V.save();
      }
      V.go("/messages/" + d.id);
    },
    "open-dialog": function (el, id) {
      V.go("/messages/" + id);
    },
    "dlg-more": function () { V.toast("Здесь можно очистить историю или пожаловаться"); },
    "chat-emoji": function () {
      var pop = document.querySelector(".emoji-pop");
      if (pop) { pop.remove(); return; }
      var form = document.querySelector(".chat-form");
      if (!form) return;
      pop = document.createElement("div");
      pop.className = "emoji-pop";
      pop.innerHTML = V.D.stickers.map(function (s) { return "<button>" + s + "</button>"; }).join("");
      pop.addEventListener("click", function (ev) {
        var b = ev.target.closest("button"); if (!b) return;
        var inp = form.querySelector("input");
        inp.value += b.textContent;
        inp.focus();
      });
      form.appendChild(pop);
    },
    notif: function (el, id) {
      var n = V.db.notifications.filter(function (x) { return x.id === id; })[0];
      if (!n) return;
      n.read = true; V.save();
      if (n.link) V.go(n.link.replace(/^#/, ""));
      else V.render();
    },
    "read-all": function () {
      V.db.notifications.forEach(function (n) { n.read = true; });
      V.save(); V.render(); V.toast("Все уведомления прочитаны");
    },
    theme: function (el, t) { V.setTheme(t); },
    toggle: function (el, key) {
      var s = V.db.settings || (V.db.settings = {});
      s[key] = !s[key];
      V.save();
      el.classList.toggle("on", !!s[key]);
      el.setAttribute("aria-checked", !!s[key]);
    },
    "save-profile": function () {
      var u = V.me();
      u.name = (document.getElementById("setName") || {}).value || u.name;
      u.status = (document.getElementById("setStatus") || {}).value || "";
      u.city = (document.getElementById("setCity") || {}).value || "";
      u.site = (document.getElementById("setSite") || {}).value || "";
      V.save(); V.render(); V.toast("Изменения сохранены");
    },
    "pick-avatar": function () {
      var f = document.getElementById("avaFile");
      if (f) f.click();
    },
    "pick-cover": function () {
      var f = document.getElementById("coverFile");
      if (f) f.click();
    },
    "save-phone": function () {
      var u = V.me();
      var phone = ((document.getElementById("setPhone") || {}).value || "").trim();
      var email = ((document.getElementById("setEmail") || {}).value || "").trim();
      if (!phone) { V.toast("Введите номер телефона"); return; }
      if (!/^\+?[\d\s()\-]{5,24}$/.test(phone)) { V.toast("Проверьте номер телефона"); return; }
      u.phone = phone;
      if (email) u.email = email;
      var vis = document.getElementById("setPhoneVis");
      if (vis) u.phoneVisible = vis.value;
      V.save(); V.render(); V.toast("Номер сохранён: " + phone);
    },
    logout: function () { V.logout(); },
    "reset-data": function () {
      V.modal({
        title: "Удалить все данные?",
        body: '<div class="muted">Будут сброшены записи, лайки, друзья, сообщения и настройки. Это действие нельзя отменить.</div>',
        footer: '<button class="btn" data-act="close-modal">Отмена</button><button class="btn primary" data-act="confirm-reset">Удалить</button>'
      });
    },
    "confirm-reset": function () {
      localStorage.removeItem("vk_db_v6");
      localStorage.removeItem("vk_session_v3");
      location.reload();
    },
    "open-post": function (el, id) { V.go("/post/" + id); },
    "open-user": function (el, id) { V.go(id === D.meId ? "/profile" : "/user/" + id); },
    "close-modal": function () { V.closeModal(); },
    "close-story": function () {},
    photo: function (el, id) {
      var p = V.postById(id);
      if (!p) return;
      lightbox(p.img, (p.text || "").slice(0, 80), p.id);
    },
    "open-photo": function (el, id) {
      var p = V.photoById(id);
      if (!p) return;
      var ov = document.createElement("div");
      ov.className = "lightbox";
      ov.innerHTML = '<div class="lb-top"><div><div class="lb-name">' + e(p.title || "") + '</div><div class="lb-sub">' + V.timeAgo(Date.now() - 7200000) + "</div></div>" +
        '<button class="x" data-act="lb-close">×</button></div>' +
        '<div class="lb-stage"><div class="lb-img" style="background:#000"><img src="' + e(p.img || "") + '" alt="' + e(p.title || "") + '" style="max-width:100%;max-height:100%;object-fit:contain"></div></div>' +
        '<div class="lb-foot"><button class="lb-like' + ((p.likedBy || []).indexOf(D.meId) >= 0 ? " on" : "") + '" data-act="lb-like" data-id="' + p.id + '">' + V.icon("like") + "<span>" + (p.likes || 0) + "</span></button>" +
        '<button class="lb-like" data-act="toast-report">' + V.icon("shield") + "Пожаловаться</button></div>";
      document.body.appendChild(ov);
      ov.addEventListener("click", function (ev) {
        if (ev.target.closest('[data-act="lb-close"]') || ev.target === ov) { ov.remove(); return; }
        var b = ev.target.closest('[data-act="lb-like"]');
        if (b) {
          p.likedBy = p.likedBy || [];
          var i = p.likedBy.indexOf(D.meId);
          if (i >= 0) { p.likedBy.splice(i, 1); p.likes = Math.max(0, (p.likes || 0) - 1); b.classList.remove("on"); }
          else { p.likedBy.push(D.meId); p.likes = (p.likes || 0) + 1; b.classList.add("on"); }
          b.querySelector("span").textContent = p.likes;
          V.save();
        }
      });
    },
    "lb-close": function () {
      var lb = document.querySelector(".lightbox"); if (lb) lb.remove();
    },
    c_like: function () { V.toast("Комментарий понравился"); },
    "c-like": function (el) { el.style.color = "var(--red)"; },
    "c-reply": function (el, id) {
      var box = document.getElementById("comments-" + id);
      if (box) { box.classList.add("open"); var i = box.querySelector("input"); if (i) i.focus(); }
    }
  };

  function lightbox(src, cap, id) {
    if (!src) return;
    var ov = document.createElement("div");
    ov.className = "lightbox";
    ov.innerHTML = '<div class="lb-top"><div><div class="lb-name">Фотография</div><div class="lb-sub">' + V.timeAgo(Date.now() - 3600000) + "</div></div>" +
      '<button class="x" data-act="lb-close">×</button></div>' +
      '<div class="lb-stage"><div class="lb-img" style="background:#000"><img src="' + e(src) + '" style="max-width:100%;max-height:100%;object-fit:contain" alt=""></div></div>';
    document.body.appendChild(ov);
    ov.addEventListener("click", function (ev) {
      if (ev.target.closest('[data-act="lb-close"]') || ev.target === ov || ev.target.tagName === "IMG") ov.remove();
    });
  }

  function pickImage(file, w, h, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        var ctx = c.getContext("2d");
        var s = Math.max(w / img.width, h / img.height);
        var sw = w / s;
        var sh = h / s;
        ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, w, h);
        try {
          cb(c.toDataURL("image/jpeg", 0.85));
        } catch (err) {
          V.toast("Не удалось обработать фото");
        }
      };
      img.onerror = function () { V.toast("Это не изображение"); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function bindImages() {
    var av = document.getElementById("avaFile");
    if (av && !av._bound) {
      av._bound = true;
      av.addEventListener("change", function () {
        if (!av.files || !av.files[0]) return;
        pickImage(av.files[0], 400, 400, function (url) {
          V.me().photo = url;
          V.save();
          V.render();
          V.toast("Аватар обновлён");
        });
      });
    }
    var cv = document.getElementById("coverFile");
    if (cv && !cv._bound) {
      cv._bound = true;
      cv.addEventListener("change", function () {
        if (!cv.files || !cv.files[0]) return;
        pickImage(cv.files[0], 1200, 400, function (url) {
          V.me().coverImg = url;
          V.save();
          V.render();
          V.toast("Обложка обновлена");
        });
      });
    }
  }

  /* ---------- after render ---------- */

  function afterRender(r) {
    bindImages();
    var u = V.me();
    /* infinite scroll */
    if (r.parts[0] === "feed" || r.parts[0] === "group") {
      var sentinel = document.getElementById("feedSentinel");
      if (sentinel && "IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (es) {
          if (es[0].isIntersecting) { io.disconnect(); appendMore(); afterRender(r); }
        }, { rootMargin: "400px" });
        io.observe(sentinel);
      }
    }
    /* friends filter */
    var ff = document.getElementById("friendFilter");
    if (ff) {
      ff.addEventListener("input", function () {
        state.friendFilter = ff.value;
        var all = V.db.friends.map(V.userById).filter(Boolean);
        var list = state.friendTab === "online" ? all.filter(function (u) { return u.online; }) : all;
        var q = ff.value.toLowerCase();
        list = list.filter(function (x) { return (x.name + " " + (x.city || "")).toLowerCase().indexOf(q) >= 0; });
        var grid = document.querySelector(".people-grid");
        if (grid) grid.innerHTML = list.length ? list.map(personCard).join("") : '<div class="empty"><b>Никого не найдено</b>Попробуйте другой запрос</div>';
      });
    }
    /* dialog filter */
    var df = document.getElementById("dlgFilter");
    if (df) {
      df.addEventListener("input", function () {
        var q = df.value.toLowerCase();
        document.querySelectorAll(".dlg").forEach(function (d) {
          d.style.display = d.textContent.toLowerCase().indexOf(q) >= 0 ? "" : "none";
        });
      });
    }
    /* chat scroll */
    var cb = document.getElementById("chatBody");
    if (cb) cb.scrollTop = cb.scrollHeight;
    /* forms */
    document.querySelectorAll(".comment-form").forEach(function (f) {
      f.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var p = V.postById(f.getAttribute("data-post"));
        var inp = f.querySelector("input");
        var t = (inp.value || "").trim();
        if (!p || !t) return;
        if (V.fillComments) V.fillComments(p);
        p.comments = p.comments || [];
        var c = { id: Date.now(), author: D.meId, ts: Date.now(), text: t };
        p.comments.push(c);
        p.commentsCount = p.comments.length;
        cmShown[p.id] = p.comments.length;
        V.save();
        inp.value = "";
        var box = document.getElementById("comments-" + p.id);
        if (box) {
          box.innerHTML = commentsInner(p, box.classList.contains("open"));
          var ni = box.querySelector("input");
          if (ni) ni.focus();
        }
        var btn = document.querySelector('[data-act="comments"][data-id="' + p.id + '"] .pc');
        if (btn) btn.textContent = p.comments.length;
      });
    });
    document.querySelectorAll(".chat-form").forEach(function (f) {
      f.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var d = V.dialogById(+f.getAttribute("data-dialog"));
        var inp = f.querySelector("input");
        var t = (inp.value || "").trim();
        if (!d || !t) return;
        d.messages.push({ id: Date.now(), from: D.meId, ts: Date.now(), text: t, read: true });
        inp.value = "";
        V.save();
        V.render();
        autoReply(d.id);
      });
    });
    /* settings inputs live-save not needed */
  }

  function autoReply(dialogId) {
    var d = V.dialogById(dialogId);
    if (!d) return;
    var u = V.userById(d.user);
    var replies = ["Ага, понял 👍", "Хорошо, договорились", "Сейчас посмотрю", "Спасибо!", "Да, именно так", "Ок, напишу позже", "Круто, давай"];
    setTimeout(function () {
      var dd = V.dialogById(dialogId);
      if (!dd || !V.session || V.parseHash().parts[0] !== "messages") return;
      dd.messages.push({ id: Date.now(), from: d.user, ts: Date.now(), text: replies[Math.floor(Math.random() * replies.length)], read: false });
      V.save();
      if (V.parseHash().parts[1] === String(dialogId)) V.render();
    }, 1600 + Math.random() * 1800);
  }

  return {
    feed: feed, profile: profile, friends: friends, groups: groups, group: group,
    messages: messages, photos: photos, notifications: notifications, settings: settings,
    search: search, postPage: postPage, stub: stub, actions: actions, afterRender: afterRender,
    postHtml: postHtml, commentHtml: commentHtml, appendMore: appendMore,
    state: state, ensurePool: ensurePool
  };
})();
window.VK.setViews(window.VKViews);
