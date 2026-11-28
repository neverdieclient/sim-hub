/* FunPay — локальная копия. Реальные ассеты/верстка повторены по funpay.com */
(() => {
  "use strict";

  /* ============================================================
     ДАННЫЕ
     ============================================================ */
  const ADMIN_NAME = "boOorld";

  /* Модераторы-боты поддержки: сами разбирают споры и жалобы */
  const MODS = [
    { login: "FunPay_Support", name: "Служба поддержки",    tag: "Поддержка" },
    { login: "Moderator_Alex", name: "Александр · модератор", tag: "Модератор" },
    { login: "Moderator_Kate", name: "Екатерина · модератор", tag: "Модератор" },
    { login: "Moderator_Igor", name: "Игорь · модератор",     tag: "Модератор" },
  ];

  const LEGACY_SELLERS = [
    { id: 1,  login: "Featherq",    reviews: 10419, stars: 4.9, years: 4, verified: true,  online: true },
    { id: 2,  login: "Vitas1975",   reviews: 25147, stars: 5.0, years: 7, verified: true,  online: true },
    { id: 3,  login: "WermanShop",  reviews: 13612, stars: 4.8, years: 2, verified: true,  online: true },
    { id: 4,  login: "SellingGame", reviews: 57,    stars: 4.6, years: 8, verified: false, online: false },
    { id: 5,  login: "shaer0912",   reviews: 252,   stars: 4.7, years: 2, verified: false, online: true },
    { id: 6,  login: "Wertuoss",    reviews: 168,   stars: 4.4, years: 2, verified: false, online: false },
    { id: 7,  login: "Retrybery",   reviews: 9,     stars: 4.1, years: 1, verified: false, online: true },
    { id: 8,  login: "TopShopGG",   reviews: 6840,  stars: 4.9, years: 5, verified: true,  online: true },
    { id: 9,  login: "GazikPro",    reviews: 42,    stars: 4.3, years: 1, verified: false, online: true },
    { id: 10, login: "KriptoShop",  reviews: 2210,  stars: 4.8, years: 3, verified: true,  online: false },
    { id: 11, login: "Nikitos",     reviews: 3,     stars: 3.8, years: 1, verified: false, online: true },
    { id: 12, login: "SferaMarket", reviews: 913,   stars: 4.9, years: 4, verified: true,  online: true },
    { id: 13, login: "BublikTrade", reviews: 120,   stars: 4.5, years: 2, verified: false, online: false },
    { id: 14, login: "AndreyShop",  reviews: 34500, stars: 5.0, years: 8, verified: true,  online: true },
  ];
  const REAL_DATA = (typeof window !== "undefined" && window.FUNPAY_REAL) || null;
  const SELLERS = (REAL_DATA && Array.isArray(REAL_DATA.sellers) && REAL_DATA.sellers.length) ? REAL_DATA.sellers : LEGACY_SELLERS;

  const BUYERS = ["MaxKupets", "Lolka2010", "Zveno", "Artem_1337", "KotBegemot", "Sanych", "DimaPro", "Vladik", "Pchelka", "Toha"];

  const GAMES = [
    { id: "cs2", title: "Counter-Strike 2", short: "CS2", subs: ["Аккаунты","Prime","FACEIT Premium","Арсенал","Скины","Кейсы","Буст","Обучение","Прочее"], cover: "linear-gradient(135deg,#12233b,#2b5f8f)" },
    { id: "gta5", title: "GTA 5 Online", short: "GTA 5", subs: ["Деньги","Аккаунты","Ключи","Оффлайн активации","Услуги","GTA+","Game Pass","Twitch Drops","Прочее"], cover: "linear-gradient(135deg,#20303f,#3f6b57)" },
    { id: "minecraft", title: "Minecraft", short: "Minecraft", subs: ["Аккаунты","Ключи","Minecoins","Валюта","Донат","Предметы","Плащи","Коды","Услуги","Game Pass","Конфиги","Гайды","Ресурс-паки","Twitch Drops","Онлайн активации","Прочее"], cover: "linear-gradient(135deg,#2e4a2b,#5c8a4f)" },
    { id: "tg", title: "Telegram", short: "Telegram", subs: ["Каналы","Звёзды","Подарки","Услуги","Premium","Юзернеймы","Стикеры","Прочее"], cover: "linear-gradient(135deg,#1f6fa0,#39a7dd)" },
    { id: "steam", title: "Steam", short: "Steam", subs: ["Пополнение","Аккаунты с играми","Ключи","Подарки (Gifts)","Предметы","Услуги","Оффлайн активации","Смена региона"], cover: "linear-gradient(135deg,#16202c,#3b5873)" },
    { id: "pubg", title: "PUBG Mobile", short: "PUBG M", subs: ["Аккаунты","UC","Донат","WOW Coins","Брейнроты","Буст","Достижения","Metro Royale","Популярность","Карточки","Прочее"], cover: "linear-gradient(135deg,#3c2b12,#8a6a26)" },
    { id: "alanwake2", title: "Alan Wake 2", short: "Alan Wake 2", subs: ["Аккаунты","Ключи","Оффлайн активации","Game Pass","Прочее"], cover: "linear-gradient(135deg,#1b1b2b,#43335c)" },
    { id: "claude", title: "Claude", short: "Claude", subs: ["Аккаунты","Подписка","Токены","Услуги","Прочее"], cover: "linear-gradient(135deg,#3a2620,#8a5a44)" },
    { id: "deepseek", title: "DeepSeek", short: "DeepSeek", subs: ["Аккаунты","Пополнение баланса","API","API-ключ","Услуги"], cover: "linear-gradient(135deg,#122a3f,#2f6f9e)" },
    { id: "apex", title: "Apex Legends", short: "Apex", subs: ["Аккаунты","Coins","Top Up","Exotic shards","Battle Pass","Boosting","Achievements","Coaching","Twitch Drops","Other"], cover: "linear-gradient(135deg,#3a1a1a,#a3352f)" },
    { id: "valorant", title: "Valorant", short: "Valorant", subs: ["Аккаунты","VP","Скины","Буст","Ranked","Обучение","Прочее"], cover: "linear-gradient(135deg,#2a1b2e,#b4557a)" },
    { id: "roblox", title: "Roblox", short: "Roblox", subs: ["Robux","Аккаунты","Подарки","Услуги","Прочее"], cover: "linear-gradient(135deg,#2b2b2b,#6a6a6a)" },
  ];

  const EDITIONS = {
    alanwake2: ["Standard Edition", "Deluxe Edition"],
    cs2: ["Prime", "No Prime"],
    gta5: ["Enhanced", "Legacy"],
    minecraft: ["Java Edition", "Bedrock Edition"],
    tg: ["Premium", "Обычный"],
    steam: ["RU", "Global"],
    pubg: ["Global", "KR"],
    claude: ["Pro", "Team"],
    deepseek: ["V4.1", "V4"],
    apex: ["Standard", "Ultimate"],
    valorant: ["RU", "EU"],
    roblox: ["Global", "RU"],
  };

  const LOT_TEMPLATES = {
    "cs2": [
      { sub: "Prime", title: "🟡 CS2 PRIME STATUS ✅ МГНОВЕННАЯ ВЫДАЧА ⚡ ЛЮБОЙ РЕГИОН 🌍", base: 899 },
      { sub: "Скины", title: "🔫 Скины CS2 от 1₽ | AK-47 / AWP / НОЖИ | АВТО-ВЫДАЧА 24/7", base: 45 },
      { sub: "Аккаунты", title: "🎯 АККАУНТ CS2 | SC 20 000+ | ПРАЙМ | FACEIT 10 LVL | БЫСТРО", base: 5490 },
      { sub: "Обучение", title: "🎓 ПЕРСОНАЛЬНОЕ ОБУЧЕНИЕ CS2 | ПОДНЯТИЕ ЗВАНИЯ | РАЗБОР ДЕМОК", base: 700 },
      { sub: "Буст", title: "🚀 БУСТ РАНГА CS2 | ЛЮБОЕ ЗВАНИЕ | ОНЛАЙН 24/7 | ГАРАНТИЯ", base: 1200 },
    ],
    "gta5": [
      { sub: "Деньги", title: "💰 GTA 5 ONLINE | ДЕНЬГИ | 100М – 2МЛРД | БЫСТРО И БЕЗОПАСНО", base: 199 },
      { sub: "Аккаунты", title: "🎮 GTA 5 ONLINE | АККАУНТ С ДЕНЬГАМИ | 1-8000 LVL | GARANT", base: 1450 },
      { sub: "Оффлайн активации", title: "📀 GTA 5 | ОФФЛАЙН АКТИВАЦИЯ | STEAM/EPIC | НАВСЕГДА | ИНСТРУКЦИЯ", base: 299 },
      { sub: "Услуги", title: "🛠 ПОМОЩЬ С GTA ONLINE | RANK / MONEY / UNLOCK | ОТ 10 МИНУТ", base: 250 },
    ],
    "minecraft": [
      { sub: "Аккаунты", title: "🟩 MINECRAFT: JAVA EDITION | ПОЛНЫЙ ДОСТУП | СМЕНА ПОЧТЫ ✅", base: 890 },
      { sub: "Minecoins", title: "🪙 MINECCONS | ЛЮБОЙ НОМИНАЛ | МГНОВЕННО | БЕЗ ВХОДА", base: 159 },
      { sub: "Плащи", title: "🧥 ПЛАЩИ И СКИНЫ MINECRAFT | BATMAN / 2026 | МОМЕНТАЛЬНО", base: 99 },
      { sub: "Донат", title: "💎 ДОНАТ НА ЛЮБОЙ СЕРВЕР | OP / VIP / CREATIVE | ВЫДАЧА 5 МИН", base: 349 },
    ],
    "tg": [
      { sub: "Звёзды", title: "⭐ TELEGRAM STARS | 50–100 000 | ОФИЦИАЛЬНО | МОМЕНТАЛЬНО", base: 89 },
      { sub: "Premium", title: "💠 TELEGRAM PREMIUM | 3/6/12 МЕСЯЦЕВ | СО СВОЕГО АККАУНТА", base: 1990 },
      { sub: "Каналы", title: "📢 ПРОКАЧКА КАНАЛА TELEGRAM | ПОДПИСЧИКИ | РЕАЛЬНЫЕ", base: 500 },
      { sub: "Подарки", title: "🎁 ПОДАРОК TELEGRAM | NFT | ЛЮБОЙ НА ВЫБОР | БЫСТРО", base: 350 },
    ],
    "steam": [
      { sub: "Смена региона", title: "🩸【STEAM】🩸【СМЕНА РЕГИОНА】 🩸 【КАЗАХСТАН】🩸 【ЛЮБОЙ АККАУНТ】🩸【БЫСТРО】🩸", base: 159 },
      { sub: "Пополнение", title: "⭐ STEAM ПОПОЛНЕНИЕ БАЛАНСА ⭐ ЛЮБАЯ СУММА ⭐ СВОЙ РЕГИОН 🌍", base: 100 },
      { sub: "Услуги", title: "【📌📌】STEAM: ПОЛНАЯ ОПТИМИЗАЦИЯ PC【⭐️⭐️】FPS BOOST ДЛЯ ВСЕХ ИГР【🌀🌀】", base: 298 },
      { sub: "Предметы", title: "💠 STEAM ЛАЙКИ И КОММЕНТАРИИ ПРОФИЛЯ | 1 шт = 10 ед | АВТО", base: 20 },
    ],
    "pubg": [
      { sub: "UC", title: "🔫 PUBG MOBILE | UC | ЛЮБОЕ КОЛИЧЕСТВО | ID АККАУНТ | МОМЕНТ", base: 249 },
      { sub: "Аккаунты", title: "👑 PUBG MOBILE АККАУНТ | МИФИКИ / СКИНЫ | ПРИВЯЗКА | ГАРАНТ", base: 3900 },
      { sub: "Буст", title: "🚀 БУСТ PUBG MOBILE | КОНКЕР / ВЫЖИВАНИЕ | ЛЮБОЙ РАНГ", base: 1500 },
    ],
    "alanwake2": [
      { sub: "Ключи", title: "🔑 ALAN WAKE 2 DELUXE | STEAM КЛЮЧ | РЕГИОН FREE | НАВСЕГДА", base: 2190 },
      { sub: "Оффлайн активации", title: "📀 ALAN WAKE 2 | ОФФЛАЙН АКТИВАЦИЯ | ИНСТРУКЦИЯ | 30 ДНЕЙ", base: 490 },
    ],
    "claude": [
      { sub: "Подписка", title: "🤖 CLAUDE PRO | 1 / 3 / 6 МЕСЯЦЕВ | СО СВОЕГО АККАУНТА | МОМЕНТ", base: 3300 },
      { sub: "Токены", title: "⚡ CLAUDE API ТОКЕНЫ | ЛЮБОЙ ОБЪЁМ | БЫСТРАЯ ВЫДАЧА", base: 700 },
    ],
    "deepseek": [
      { sub: "Пополнение баланса", title: "🧠 DEEPSEEK ПОПОЛНЕНИЕ БАЛАНСА | API | ЛЮБАЯ СУММА ⚡", base: 300 },
      { sub: "API-ключ", title: "🔑 DEEPSEEK API-КЛЮЧ | ЛИМИТЫ 500K | АВТОВЫДАЧА 24/7", base: 450 },
    ],
    "apex": [
      { sub: "Coins", title: "💰 APEX LEGENDS COINS | ЛЮБОЙ НАБОР | ID | МОМЕНТАЛЬНО", base: 1190 },
      { sub: "Boosting", title: "🚀 БУСТ APEX | ДО PREDATOR | ОНЛАЙН | ГАРАНТ", base: 4500 },
    ],
    "valorant": [
      { sub: "VP", title: "🎯 VALORANT VP | ЛЮБОЙ РЕГИОН | ID | МОМЕНТАЛЬНО", base: 990 },
      { sub: "Скины", title: "🔫 СКИНЫ VALORANT | REAVER / PRIME | НА ВЫБОР | БЫСТРО", base: 1250 },
    ],
    "roblox": [
      { sub: "Robux", title: "🔴 ROBLOX ROBUX | МГНОВЕННАЯ ВЫДАЧА | ГРУППА ИЛИ ИГРА", base: 79 },
      { sub: "Аккаунты", title: "🎮 ROBLOX АККАУНТ | LIMITED / RARE | ПОЧТА В КОМПЛЕКТЕ", base: 650 },
    ],
  };

  const TICKET_SCENARIOS = [
    { subj: "Продавец не выдал товар после оплаты", buyer: "MaxKupets", against: "Featherq", amount: 899, want: "refund" },
    { subj: "Аккаунт не соответствует описанию", buyer: "Lolka2010", against: "GazikPro", amount: 5490, want: "refund" },
    { subj: "Продавец требует доплату после оформления", buyer: "Zveno", against: "Nikitos", amount: 1450, want: "warn" },
    { subj: "Не могу зайти в аккаунт, продавец игнорирует", buyer: "Artem_1337", against: "BublikTrade", amount: 890, want: "refund" },
    { subj: "Отменил заказ, продавец отказывается возвращать деньги", buyer: "KotBegemot", against: "Wertuoss", amount: 490, want: "refund" },
    { subj: "Покупатель оформил возврат без причины", buyer: "Sanych", against: "AndreyShop", amount: 2190, want: "seller" },
    { subj: "Продавец затягивает выдачу более 3 часов", buyer: "DimaPro", against: "SellingGame", amount: 299, want: "warn" },
    { subj: "Оскорбления в чате со стороны покупателя", buyer: "Vladik", against: "SferaMarket", amount: 700, want: "buyer" },
    { subj: "Жалоба: продавец оскорбляет покупателей в чате", buyer: "Pchelka", against: "Nikitos", amount: 0, want: "warn" },
    { subj: "Жалоба: фейковые отзывы у продавца", buyer: "Toha", against: "TopShopGG", amount: 0, want: "warn" },
    { subj: "Жалоба: продавец продаёт украденные аккаунты", buyer: "Zveno", against: "Retrybery", amount: 3900, want: "ban" },
    { subj: "Жалоба: продавец сливает данные покупателей", buyer: "DimaPro", against: "GazikPro", amount: 0, want: "ban" },
    { subj: "Купил подписку — не активировалась", buyer: "MaxKupets", against: "TopShopGG", amount: 1990, want: "refund" },
    { subj: "Продавец удалил лот после оплаты", buyer: "Lolka2010", against: "SferaMarket", amount: 3200, want: "refund" },
    { subj: "Не пришёл платёж на баланс игры", buyer: "Zveno", against: "SferaMarket", amount: 750, want: "refund" },
    { subj: "Пароль от аккаунта не подходит", buyer: "Artem_1337", against: "WermanShop", amount: 2450, want: "refund" },
    { subj: "Продавец обещал бонус и пропал", buyer: "KotBegemot", against: "SellingGame", amount: 600, want: "warn" },
    { subj: "Ключ уже был активирован", buyer: "Sanych", against: "WermanShop", amount: 1290, want: "refund" },
    { subj: "Заказ выполнен не полностью", buyer: "DimaPro", against: "shaer0912", amount: 980, want: "refund" },
    { subj: "Продавец грубит в переписке", buyer: "Vladik", against: "BublikTrade", amount: 0, want: "warn" },
    { subj: "Долгая выдача — более суток", buyer: "Pchelka", against: "Wertuoss", amount: 410, want: "warn" },
    { subj: "Списание денег дважды за один заказ", buyer: "Toha", against: "AndreyShop", amount: 1580, want: "refund" },
    { subj: "Аккаунт заблокирован после покупки", buyer: "MaxKupets", against: "Retrybery", amount: 5200, want: "refund" },
    { subj: "Продавец изменил цену после оформления", buyer: "Lolka2010", against: "Nikitos", amount: 340, want: "warn" },
    { subj: "Не выдали товар, хотя статус «выполнен»", buyer: "Zveno", against: "Featherq", amount: 2670, want: "refund" },
    { subj: "Жалоба: продавец требует перевести деньги напрямую", buyer: "Artem_1337", against: "GazikPro", amount: 1150, want: "ban" },
    { subj: "Жалоба: накрутка отзывов", buyer: "KotBegemot", against: "TopShopGG", amount: 0, want: "warn" },
    { subj: "Купленная валюта не зачислена", buyer: "Sanych", against: "BublikTrade", amount: 2300, want: "refund" },
    { subj: "Продавец не отвечает вторые сутки", buyer: "DimaPro", against: "SferaMarket", amount: 870, want: "warn" },
    { subj: "Вернул товар — продавец не возвращает деньги", buyer: "Vladik", against: "WermanShop", amount: 1490, want: "refund" },
  ];
  const recentScenarios = [];
  function pickScenario() {
    const fresh = TICKET_SCENARIOS.filter(s => !recentScenarios.includes(s.subj));
    const pool = fresh.length ? fresh : TICKET_SCENARIOS;
    const sc = pool[Math.floor(Math.random() * pool.length)];
    recentScenarios.push(sc.subj);
    if (recentScenarios.length > 9) recentScenarios.shift();
    return sc;
  }

  /* ============================================================
     СОСТОЯНИЕ
     ============================================================ */
  const LS = {
    tickets: "funpaysim.tickets.v1",
    chats: "funpaysim.chats.v1",
    purchases: "funpaysim.purchases.v2",
    sales: "funpaysim.sales.v2",
    finance: "funpaysim.finance.v2",
    users: "funpaysim.users.v1",
    stats: "funpaysim.stats.v1",
    userLots: "funpaysim.userlots.v1",
  };

  const state = {
    route: { name: "home", params: {} },
    sellers: SELLERS.map(s => ({ ...s, warns: 0, banned: false })),
    lots: [],
    tickets: [],
    chats: [],
    purchases: [],
    sales: [],
    finance: { balance: 4820, hold: 0, usd: 0, eur: 0, transactions: [] },
    stats: { resolved: 0, refunded: 0, warned: 0, banned: 0, earned: 0 },
    activeTicket: null,
    activeChat: null,
    activeOrder: null,
    unread: 0,
  };
  let orderSeq = 1000;

  const ORDER_CODES = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
  function orderCode() { let s = ""; for (let i = 0; i < 8; i++) s += ORDER_CODES[Math.floor(Math.random() * ORDER_CODES.length)]; return s; }

  function makeOrder(o) {
    return {
      num: orderSeq++,
      code: orderCode(),
      game: o.game, sub: o.sub, title: o.title,
      seller: o.seller, buyer: o.buyer || ADMIN_NAME,
      price: o.price,
      status: o.status || "paid",
      created: o.created || (Date.now() - Math.floor(Math.random() * 6) * 86400000),
      delivered: !!o.delivered,
      messages: o.messages || [],
    };
  }

  function seedOrders() {
    const P = [
      { game: "DeepSeek", sub: "API-ключ", title: "🔷 NeuroGate ▸ DeepSeek V4.1 Flash ▸ Безлимит · 3 дня ▸ ключ сразу ⚡", seller: "RAAAHHH", price: 199.31, status: "paid", delivered: true },
      { game: "GTA 5 Online", sub: "Оффлайн активации", title: "💙 GTA 5 Legacy+Enhanced+SOCIAL CLUB💙 ОФФЛАЙН АКТИВАЦИЯ 💙 НАВСЕГДА 💙 STEAM", seller: "WermanShop", price: 349, status: "closed", delivered: true, created: Date.now() - 10 * 86400000 },
      { game: "Minecraft", sub: "Аккаунты", title: "🟩 MINECRAFT: JAVA EDITION | ПОЛНЫЙ ДОСТУП | СМЕНА ПОЧТЫ ✅ MSC", seller: "Featherq", price: 890, status: "paid", delivered: false },
      { game: "Steam", sub: "Пополнение", title: "⭐ STEAM ПОПОЛНЕНИЕ БАЛАНСА ⭐ ЛЮБАЯ СУММА ⭐ СВОЙ РЕГИОН 🌍", seller: "Featherq", price: 500, status: "closed", delivered: true, created: Date.now() - 20 * 86400000 },
      { game: "Telegram", sub: "Звёзды", title: "⭐ TELEGRAM STARS | 50–100 000 | ОФИЦИАЛЬНО | МОМЕНТАЛЬНО", seller: "TopShopGG", price: 890, status: "refunded", delivered: false, created: Date.now() - 30 * 86400000 },
    ];
    state.purchases = P.map(o => makeOrder(o));

    const S = [
      { game: "Minecraft", sub: "Аккаунты", title: "[Free] ReallyWorld, Аккаунт [Д.Модер] | Копия ReallyWorld DreamWorld", seller: ADMIN_NAME, buyer: "lopai123g", price: 250, status: "closed", delivered: true, created: Date.now() - 95 * 86400000 },
      { game: "PUBG Mobile", sub: "UC", title: "🔫 PUBG MOBILE | UC | ЛЮБОЕ КОЛИЧЕСТВО | ID АККАУНТ | МОМЕНТ", seller: ADMIN_NAME, buyer: "Zveno", price: 249, status: "paid", delivered: false },
    ];
    state.sales = S.map(o => makeOrder(o));

    const txs = [
      { kind: "order", title: `Заказ #${state.purchases[0].code}`, v: -199.31, status: "waiting", ts: Date.now() - 23 * 3600000 },
      { kind: "payment", title: "Пополнение баланса", v: 5000, status: "success", ts: Date.now() - 2 * 86400000 },
      { kind: "order", title: `Заказ #${state.purchases[1].code}`, v: -349, status: "success", ts: Date.now() - 10 * 86400000 },
    ];
    state.finance.transactions = txs;
    state.finance.balance = 4820;
  }

  const rank = (reviews) => {
    if (reviews >= 1000) return { lvl: 5, label: "Легендарный продавец" };
    if (reviews >= 200) return { lvl: 4, label: "Профессиональный продавец" };
    if (reviews >= 50) return { lvl: 3, label: "Опытный продавец" };
    if (reviews >= 10) return { lvl: 2, label: "Продавец" };
    return { lvl: 1, label: "Новичок" };
  };

  const sellerById = (id) => state.sellers.find(s => s.id === Number(id));
  const sellerByLogin = (login) => state.sellers.find(s => s.login === login);
  const sellerOrAdmin = (login) => sellerByLogin(login) || { login, reviews: 24, stars: 5, years: 1, verified: true, online: true, warns: 0, banned: false };

  /* ============================================================
     ГЕНЕРАЦИЯ ЛОТОВ
     ============================================================ */
  let lotSeq = 1;
  function realLotDesc(g, sub, r) {
    return [
      r.title,
      "",
      `Платформа: ${r.plat || "PC"}${r.edition ? " · Издание: " + r.edition : ""}`,
      `Тип предложения: ${r.deal || "Продажа"}${r.auto ? " · Автоматическая выдача" : ""}`,
      "",
      "🛡 Сделка защищена гарантом FunPay: продавец получает оплату только после подтверждения заказа.",
      "Если товар не соответствует описанию — откройте спор, поддержка разберёт обращение в течение 15 минут.",
      "После оплаты продавец пришлёт данные в чат заказа.",
    ].join("\n");
  }

  function buildLots() {
    const real = REAL_DATA && REAL_DATA.games ? REAL_DATA.games : null;
    for (const g of GAMES) {
      const bySub = real && real[g.id] ? real[g.id] : null;
      for (const sub of g.subs) {
        const rows = bySub && Array.isArray(bySub[sub]) ? bySub[sub] : [];
        if (rows.length) {
          rows.forEach((r, i) => {
            state.lots.push({
              id: lotSeq++,
              game: g.id,
              sub,
              title: r.title,
              desc: realLotDesc(g, sub, r),
              price: r.price,
              seller: r.seller,
              stock: 1 + (hashStr("st" + g.id + sub + r.title + i) % 90),
              auto: !!r.auto,
              plat: r.plat || "PC",
              edition: r.edition || "",
              deal: r.deal || "Продажа",
              real: true,
            });
          });
          continue;
        }
        // резервная генерация, если для этого раздела нет реальных данных
        const exact = (LOT_TEMPLATES[g.id] || []).find(t => t.sub === sub);
        const title = exact ? exact.title : `${g.title} — ${sub} | БЫСТРАЯ ВЫДАЧА | ГАРАНТ`;
        const base = exact ? exact.base : 300 + (hashStr(g.id + sub) % 2200);
        const n = 16 + (hashStr(g.id + sub) % 10);
        const elist = EDITIONS[g.id] || [];
        const plats = ["PC", "PC", "PC", "PS", "Xbox"];
        for (let i = 0; i < n; i++) {
          const s = state.sellers[hashStr(g.id + sub + i) % state.sellers.length];
          const price = base * (0.78 + ((hashStr(title + i) % 44) / 100));
          state.lots.push({
            id: lotSeq++,
            game: g.id,
            sub,
            title,
            desc: makeLotDesc(sub),
            price: Math.round(price * 100) / 100,
            seller: s.login,
            stock: 1 + (hashStr("st" + title + i) % 60),
            auto: hashStr("a" + title + i) % 3 !== 0,
            plat: plats[hashStr("p" + title + i) % plats.length],
            edition: elist.length ? elist[hashStr("e" + title + i) % elist.length] : "",
            deal: hashStr("d" + title + i) % 6 === 0 ? "Аренда" : "Продажа",
          });
        }
      }
    }
  }
  function makeLotDesc(sub) {
    return [
      "━━━━━━━━━━━━━━━━━━━━━━",
      `✅ ${sub.toUpperCase()} — БЫСТРО И БЕЗОПАСНО`,
      "« " + "На нашем сайте продавцы получают оплату только после выполнения заказов. "
        + "Все операции проходят через гаранта: деньги замораживаются до подтверждения покупателем. "
        + "Если что-то пошло не так — открывай спор, поддержка решит в течение 15 минут.",
      "━━━━━━━━━━━━━━━━━━━━━━",
      "▶️ После оплаты напишите в чат — отвечаю мгновенно.",
      "🕐 Работаю 24/7, среднее время выдачи — 3 минуты.",
      "🛡️ Гарантия 30 дней на все позиции.",
      "⭐ Более 10 000 довольных покупателей.",
      "━━━━━━━━━━━━━━━━━━━━━━",
      "❗ Важно: заказ считается выполненным после подтверждения покупателем.",
    ].join("\n");
  }
  function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

  /* ============================================================
     УТИЛИТЫ
     ============================================================ */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PALETTE = ["#2b7cd3","#2f8f57","#7b4fd6","#e05252","#e08a2b","#1f8fe0","#c0392b","#16a085","#8e44ad","#d35400"];
  const colorOf = (s) => PALETTE[hashStr(s) % PALETTE.length];
  const fmtPrice = (n) => Number(n).toLocaleString("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " ₽";
  const fmtCount = (n) => Number(n).toLocaleString("ru-RU");
  const fmtCompact = (n) => n >= 1e6 ? (n / 1e6).toLocaleString("ru-RU", { maximumFractionDigits: 1 }) + " млн" : n >= 1000 ? (n / 1000).toLocaleString("ru-RU", { maximumFractionDigits: 1 }) + " тыс." : String(n);
  const fmtTime = (ts) => new Date(ts).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  const fmtDate = (ts) => new Date(ts).toLocaleDateString("ru-RU");

  function avatar(name, cls = "avatar-42") {
    return `<span class="avatar ${cls}" style="background:${colorOf(name)}">${esc(String(name).slice(0, 1).toUpperCase())}</span>`;
  }
  function starsHtml(stars) {
    const full = Math.round(stars);
    let h = '<span class="stars">';
    for (let i = 1; i <= 5; i++) h += i <= full ? "★" : '<span class="off">★</span>';
    return h + "</span>";
  }
  function rankHtml(reviews) {
    const r = rank(reviews);
    return `<span class="rank rank-${r.lvl}">${r.label}</span>`;
  }
  function toast(text, kind) {
    const n = document.createElement("div");
    n.className = "toast" + (kind ? " " + kind : "");
    n.textContent = text;
    $("#toasts").appendChild(n);
    setTimeout(() => { n.style.opacity = "0"; n.style.transition = ".3s"; setTimeout(() => n.remove(), 300); }, 3600);
  }
  function save(key, val) { try { localStorage.setItem(LS[key], JSON.stringify(val)); } catch (e) { /* ignore */ } }
  function load(key, def) { try { const v = localStorage.getItem(LS[key]); return v ? JSON.parse(v) : def; } catch (e) { return def; } }

  /* ============================================================
     РОУТЕР
     ============================================================ */
  function parseHash() {
    const raw = location.hash.replace(/^#/, "") || "/";
    const parts = raw.split("/").filter(Boolean);
    if (!parts.length) return { name: "home", params: {} };
    return { name: parts[0], params: { id: parts[1], sub: parts[2] ? decodeURIComponent(parts[2]) : null, q: parts[2] ? decodeURIComponent(parts[2]) : null } };
  }
  function go(path) { location.hash = path; }
  window.addEventListener("hashchange", () => { state.route = parseHash(); render(); window.scrollTo(0, 0); });

  /* ============================================================
     РЕНДЕР: HOME
     ============================================================ */
  function gameItem(g, short) {
    return `
      <div class="promo-game-item">
        <div class="game-title"><a href="#/game/${g.id}">${esc(g.title)}</a></div>
        <ul class="subs">${g.subs.slice(0, short ? 6 : 16).map(s => `<li><a href="#/game/${g.id}/${encodeURIComponent(s)}">${esc(s)}</a></li>`).join("")}</ul>
      </div>`;
  }

  function renderHome() {
    const featured = ["alanwake2", "claude", "cs2", "deepseek", "gta5", "minecraft", "pubg", "tg"];
    const list = featured.map(id => GAMES.find(g => g.id === id)).filter(Boolean);
    const grid = list.map(g => gameItem(g, false)).join("");

    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
    const byLetter = {};
    GAMES.forEach(g => { const c = g.title[0].toUpperCase(); (byLetter[c] = byLetter[c] || []).push(g); });
    const usedLetters = Object.keys(byLetter).sort();
    const navAbc = letters.map(c => `<li><a href="#letter${c}">${c}</a></li>`).join("");
    const all = usedLetters.map(c => `
      <div class="alpha-letter" id="letter${c}">${c}</div>
      ${byLetter[c].map(g => gameItem(g, true)).join("")}`).join("");

    return `
      <div class="promo-cd">
        <div class="cd-container">
          <div class="cd">
            <div class="spacer"></div>
            <img src="assets/gta6.jpg" alt="GTA VI">
            <a href="#/game/gta5" class="cd-click" aria-label="GTA VI"></a>
          </div>
          <a class="cd-satellite" href="#/game/gta5">Ключи GTA 6</a>
          <div class="cd-social">
            <a href="#/support" aria-label="Telegram">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.3l-3 14.2c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6 8.4-7.6c.4-.3-.1-.5-.6-.2L7.4 12.9 3 11.5c-1-.3-1-1 .2-1.5l17-6.6c.8-.3 1.5.2 1.7.9z"/></svg>
              <span>Новости<br>и мемы</span>
            </a>
            <a href="#/support" aria-label="ВКонтакте">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 17.5c-5 0-8-3.4-8.1-9.1h2.5c.1 4.2 2 6 3.5 6.4V8.4h2.4v3.7c1.5-.2 3-1.8 3.5-3.7h2.4c-.4 2.3-1.9 3.9-3 4.6 1.1.5 2.8 2 3.5 4.5h-2.6c-.5-1.7-1.8-3-3.4-3.2v3.2H13z"/></svg>
              <span>42 803<br>отзыва</span>
            </a>
          </div>
        </div>
        <div class="promo-games">
          <div class="container">
            <div class="content-with-cd">
              <div class="promo-game-list-header"><div class="title-mini">Ваши игры</div></div>
              <div class="promo-game-list"><div class="promo-grid">${grid}</div></div>
            </div>
          </div>
        </div>
      </div>
      <div class="promo-games-all">
        <div class="container">
          <div class="content-with-cd">
            <div class="promo-game-list-header">
              <nav class="nav-abc"><ul>${navAbc}</ul></nav>
            </div>
            <div class="promo-game-list"><div class="promo-grid">${all}</div></div>
          </div>
        </div>
      </div>`;
  }

  function renderSearch(q) {
    const res = GAMES.filter(g => g.title.toLowerCase().includes(q.toLowerCase()) || g.subs.some(s => s.toLowerCase().includes(q.toLowerCase())));
    return `
      <div class="promo-games">
        <div class="promo-game-list-header"><div class="title-mini">Поиск</div></div>
        <div class="promo-game-list">
          <h1 class="page-title">Поиск: «${esc(q)}»</h1>
          <p class="page-sub">Найдено ${res.length} ${res.length === 1 ? "игра" : "игр"}</p>
          <div class="promo-grid" style="grid-template-columns:repeat(4,1fr)">${res.map(g => gameItem(g, true)).join("")}</div>
        </div>
      </div>`;
  }

  /* ============================================================
     РЕНДЕР: КАТЕГОРИЯ
     ============================================================ */
  const gameDesc = (g, sub) =>
    `Предлагаем купить ${sub ? sub.toLowerCase() : g.title} прямо от игроков, без посредников и переплат. Все сделки проходят через гаранта FunPay: продавец получает оплату только после выполнения заказа. Если что-то пошло не так — открывайте спор, поддержка разберёт обращение в течение 15 минут.`;

  function renderGame(id, sub) {
    const g = GAMES.find(x => x.id === id);
    if (!g) return notFound();
    let lots = state.lots.filter(l => l.game === id);
    if (sub) lots = lots.filter(l => l.sub === sub);
    lots.sort((a, b) => a.price - b.price);

    const counts = {};
    g.subs.forEach(s => counts[s] = state.lots.filter(l => l.game === id && l.sub === s).length);
    const total = state.lots.filter(l => l.game === id).length;
    const maxC = Math.max(1, total, ...Object.values(counts));
    const sizeFor = (c) => Math.round(104 + 84 * Math.sqrt(c / maxC));
    const editions = EDITIONS[g.id] || [];
    const title = sub ? `${sub} ${g.title}` : g.title;
    const rows = lots.length ? lots.map(lotRow).join("") : `<div class="empty"><div class="eicon">📦</div>Пока нет предложений в этой категории</div>`;
    const circleId = "cdp_" + g.id;
    const circleSubs = g.subs.map(s => esc(s) + "&nbsp;").join("");

    return `
      <div class="promo-cd">
        <div class="page-content-full pb0">
          <div class="content-with-cd">
            <h1>${esc(title)}</h1>
            <div class="block-info"><p>${esc(gameDesc(g, sub))}</p></div>
          </div>
        </div>
        <div class="cd-container"><div class="cd" style="background:${g.cover}">
          <div class="spacer"></div>
          <svg viewBox="0 0 200 200">
            <defs><path id="${circleId}" d="M 10, 100 a 90,90 0 1,0 180,0 a 90,90 0 1,0 -180,0"></path></defs>
            <g class="cd-txt-top" font-size="13"><text text-anchor="end" class="no-select"><textPath xlink:href="#${circleId}" startOffset="100%">${esc(g.title)}</textPath></text></g>
            <g class="cd-txt-bottom" font-size="4.5"><text text-anchor="start" class="no-select"><textPath xlink:href="#${circleId}" startOffset="1%">${circleSubs}</textPath></text></g>
          </svg>
        </div></div>
        <div class="cd-forward">
          <div class="counter-list counter-list-circles">
            <a href="#/game/${g.id}" class="counter-item ${!sub ? "active" : ""}" style="width:${sizeFor(total)}px;height:${sizeFor(total)}px">
              <div class="inside"><div class="counter-param">Все</div><div class="counter-value">${total}</div></div>
            </a>
            ${g.subs.map(s => `<a href="#/game/${g.id}/${encodeURIComponent(s)}" class="counter-item ${sub === s ? "active" : ""}" style="width:${sizeFor(counts[s] || 1)}px;height:${sizeFor(counts[s] || 1)}px">
              <div class="inside"><div class="counter-param">${esc(s)}</div><div class="counter-value">${counts[s] || 0}</div></div>
            </a>`).join("")}
          </div>
          <div class="content-with-cd-wide showcase">
            <div class="filter-container">
              <div class="showcase-filters">
                <form class="form-inline form-inline-long form-inline-margins" autocomplete="off">
                  <div class="lot-fields">
                    <div class="form-group lot-field">
                      <select class="form-control lot-field-input" id="fType"><option value="">Тип предложения</option><option>Продажа</option><option>Аренда</option></select>
                    </div>
                    <div class="form-group lot-field">
                      <select class="form-control lot-field-input" id="fPlat"><option value="">Платформа</option><option>PC</option><option>PS</option><option>Xbox</option></select>
                    </div>
                    <div class="form-group lot-field">
                      <div class="lot-field-radio-box" id="fEdition">
                        <button type="button" class="btn btn-dark" data-ed="">Все</button>
                        ${editions.map(e => `<button type="button" class="btn btn-gray" data-ed="${esc(e)}">${esc(e)}</button>`).join("")}
                      </div>
                    </div>
                  </div>
                  <label class="toggle-inline"><input type="checkbox" id="fOnline"> Только продавцы онлайн</label>
                  <label class="toggle-inline"><input type="checkbox" id="fAuto"> Автоматическая доставка</label>
                  <input class="form-control filter-search" id="fSearch" placeholder="Поиск по описанию">
                </form>
              </div>
              <div class="offer-btn"><button type="button" class="btn btn-default" id="fSell">Продать ${esc(sub || g.short.toLowerCase())}</button></div>
            </div>
            <div class="tc table-hover table-clickable showcase-table" id="lotsTable">
              <div class="tc-header text-bold">
                <div class="tc-desc">Описание</div><div class="tc-user">Продавец</div><div class="tc-price">Цена</div>
              </div>
              <div class="dyn-table-body" id="lotsBody">${rows}</div>
            </div>
          </div>
        </div>
      </div>`;
  }

  const miniStars = (stars) => {
    const full = Math.round(stars);
    let h = '<div class="rating-stars rating-' + full + '">';
    for (let i = 0; i < 5; i++) h += i < full ? "★" : "☆";
    return h + "</div>";
  };

  function lotRow(l) {
    const s = sellerOrAdmin(l.seller);
    const desc = l.real ? l.title : l.title + (l.plat ? ", " + l.plat : "") + (l.edition ? ", " + l.edition : "");
    const autoTag = l.real ? "" : (l.auto ? " ⚡" : "");
    return `
      <a class="tc-item" href="#/checkout/${l.id}" data-lot="${l.id}" data-online="${s.online ? "1" : "0"}"
         data-sub="${esc(l.sub)}" data-plat="${esc(l.plat || "")}" data-edition="${esc(l.edition || "")}" data-auto="${l.auto ? "1" : "0"}" data-deal="${esc(l.deal || "Продажа")}">
        <div class="tc-desc"><div class="tc-desc-text">${esc(desc)}${autoTag}</div></div>
        <div class="tc-user"><div class="media media-user style-circle ${s.online ? "online" : "offline"}">
          <div class="media-left"><div class="avatar-photo" style="background:${colorOf(s.login)};display:grid;place-items:center;color:#fff;font-weight:700;font-size:15px">${esc(s.login.slice(0, 1).toUpperCase())}</div></div>
          <div class="media-body">
            <div class="media-user-name"><span class="pseudo-a">${esc(s.login)}</span></div>
            <div class="media-user-reviews">${miniStars(s.stars)}<span class="rating-mini-count">${fmtCompact(s.reviews)}</span></div>
            <div class="media-user-info">на сайте ${s.years} ${yearWord(s.years)}</div>
          </div>
        </div></div>
        <div class="tc-price"><div>${fmtMoney(l.price)} <span class="unit">₽</span></div></div>
      </a>`;
  }
  const yearWord = (n) => { const m = n % 10, h = n % 100; return (m === 1 && h !== 11) ? "год" : (m >= 2 && m <= 4 && (h < 10 || h >= 20)) ? "года" : "лет"; };

  /* ============================================================
     РЕНДЕР: ОФОРМЛЕНИЕ ЗАКАЗА (1:1 FunPay)
     ============================================================ */
  function renderCheckout(id) {
    const l = state.lots.find(x => x.id === Number(id));
    if (!l) return notFound();
    const g = GAMES.find(x => x.id === l.game);
    const s = sellerOrAdmin(l.seller);
    const descLines = esc(l.desc).replace(/\n/g, "<br>");
    return `
      <div class="product-page product-page-with-chat">
        <div class="back-link">
          <a href="#/game/${g.id}/${encodeURIComponent(l.sub)}">‹&nbsp; ${esc(l.sub)} ${esc(g.title)}</a>
        </div>
        <div class="product-grid">
          <div class="product-main">
            <div class="page-content">
              <div class="page-header page-header-no-hr page-header-params"><h1>Оформление заказа</h1></div>
              <div class="param-list">
                <div class="param-cols">
                  <div class="param-item"><h5>Платформа</h5><div class="text-bold">${esc(l.plat || "PC")}</div></div>
                  <div class="param-item"><h5>Тип издания</h5><div class="text-bold">${esc(l.edition || "Стандартное")}</div></div>
                </div>
                <div class="param-item"><h5>Краткое описание</h5><div>${esc(l.title)}</div></div>
                <div class="param-item"><h5>Подробное описание</h5><div class="pre-line">${descLines}</div></div>
              </div>
            </div>
            <form class="checkout-form mb40" id="checkoutForm" autocomplete="off">
              <div class="form-group">
                <label class="control-label payment-method">Способ оплаты<span></span></label>
                <select class="form-control input-lg" id="payMethod">
                  <option value="0">Не выбран — от ${fmtMoney(l.price)} ₽</option>
                  <option value="7">Банковская карта RU — ${fmtMoney(Math.round(l.price * 1.06))} ₽</option>
                  <option value="21">СБП (оплата по QR) — ${fmtMoney(l.price)} ₽</option>
                  <option value="41">USDT TRC20 — ${fmtMoney(Math.round(l.price / 88))} USDT</option>
                  <option value="30">ЮMoney — ${fmtMoney(Math.round(l.price * 1.02))} ₽</option>
                </select>
              </div>
              <div class="checkout-multi"><a href="javascript:void(0)">Купить несколько штук</a></div>
              <button type="submit" class="btn btn-primary btn-buy-full" id="buyNow">Купить</button>
              <div class="checkout-note">Продавец не сможет получить оплату до тех пор, пока вы не подтвердите выполнение им всех обязательств.</div>
            </form>
          </div>
          <div class="product-side">
            <div class="chat-float">
              <div class="chat-header">
                <div class="media media-user ${s.online ? "online" : "offline"}">
                  <div class="media-left"><div class="avatar-photo" style="width:50px;height:50px;background:${colorOf(s.login)};display:grid;place-items:center;color:#fff;font-weight:700;font-size:22px">${esc(s.login.slice(0,1).toUpperCase())}</div></div>
                  <div class="media-body">
                    <div class="media-user-name"><span class="pseudo-a">${esc(s.login)}</span> ${s.verified ? '<span class="verified">✓</span>' : ""}</div>
                    <div class="media-user-status">${s.online ? "Онлайн" : "Был(а) недавно"}</div>
                  </div>
                </div>
                <div class="chat-header-controls">
                  <span class="chat-control chat-control-gray" title="Уведомления">🔔</span>
                  <span class="chat-control chat-control-green" title="Включены оповещения">✓ Оповещения</span>
                  <span class="chat-control chat-control-gray" title="Пожаловаться">⚠</span>
                </div>
              </div>
              <div class="chat-message-container">
                <div class="chat-empty">
                  <div class="seller-promo">
                    ${miniStars(s.stars).replace('class="rating-stars', 'class="rating-stars big')}
                    <div class="seller-promo-desc"><a href="#/seller/${esc(s.login)}">${fmtCompact(s.reviews)} отзывов за ${s.years} ${yearWord(s.years)}</a></div>
                    <div class="seller-promo-note">Напишите продавцу<br>перед оплатой</div>
                  </div>
                </div>
              </div>
              <div class="chat-form">
                <form id="checkoutChatForm">
                  <textarea id="checkoutChatText" placeholder="Написать..."></textarea>
                  <button type="submit" class="btn btn-gray btn-round" aria-label="Отправить">→</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }
  function sampleReviews(s) {
    const texts = [
      "Всё быстро и чётко, выдали за 2 минуты. Рекомендую!",
      "Продавец на связи, помог с настройкой. Спасибо!",
      "Заказ выполнен, всё соответствует описанию.",
      "Немного задержали выдачу, но в целом норм.",
      "Отличный сервис, буду заказывать ещё.",
    ];
    const authors = ["MaxKupets", "Artem_1337", "Lolka2010", "Sanych", "KotBegemot", "DimaPro"];
    return Array.from({ length: 4 }).map((_, i) => ({
      author: authors[(hashStr(s.login + i) % authors.length)],
      stars: i === 3 ? 4 : 5,
      date: `${1 + (hashStr(s.login + "d" + i) % 27)}.11.2026`,
      text: texts[(hashStr(s.login + "t" + i) % texts.length)],
    }));
  }

  /* ============================================================
     РЕНДЕР: ПРОФИЛЬ ПРОДАВЦА
     ============================================================ */
  function renderSeller(login) {
    const s = sellerByLogin(login);
    if (!s) return notFound();
    const lots = state.lots.filter(l => l.seller === s.login).slice(0, 10);
    const reviews = sampleReviews(s);
    return `
      <div class="crumbs"><a href="#/">FunPay</a> / Продавец ${esc(s.login)}</div>
      <div class="panel" style="margin-bottom:18px">
        <div class="seller-card" style="padding:22px">
          ${avatar(s.login, "avatar-56")}
          <div class="sc-meta">
            <div class="sc-name" style="font-size:20px">${esc(s.login)} ${s.verified ? '<span class="verified">✓</span>' : ""}</div>
            <div class="sc-sub" style="margin-top:5px">${s.online ? '<span class="online-dot"></span> онлайн' : '<span class="offline-dot"></span> не в сети'} · на сайте ${s.years} ${yearWord(s.years)} · ${starsHtml(s.stars)} ${s.stars}</div>
            <div style="margin-top:10px">${rankHtml(s.reviews)}</div>
          </div>
          <button class="btn btn-primary" data-chat="${esc(s.login)}">Написать</button>
        </div>
        <div class="sc-stats" style="padding:14px 22px">
          <div><b>${fmtCount(s.reviews)}</b>отзывов</div>
          <div><b>${fmtCompact(s.reviews * 3)}</b>заказов</div>
          <div><b>${s.warns}</b>предупреждений</div>
        </div>
      </div>
      <div class="panel" style="margin-bottom:18px">
        <div class="list-head">Активные предложения</div>
        ${lots.map(l => `
          <div class="review" style="cursor:pointer" onclick="location.hash='#/checkout/${l.id}'">
            <div class="review-text" style="font-weight:600;color:var(--text)">${esc(l.title.slice(0, 80))}</div>
            <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:12px;color:var(--muted)">
              <span>${esc(GAMES.find(g => g.id === l.game).title)} · ${esc(l.sub)}</span><b style="color:var(--text)">${fmtPrice(l.price)}</b>
            </div>
          </div>`).join("") || '<div class="empty">Нет активных лотов</div>'}
      </div>
      <div class="panel">
        <div class="list-head">Отзывы</div>
        ${reviews.map(r => `<div class="review"><div class="review-top">${avatar(r.author, "avatar-24")}<span class="rn">${esc(r.author)}</span>${starsHtml(r.stars)}<span class="rd">${r.date}</span></div><div class="review-text">${esc(r.text)}</div></div>`).join("")}
      </div>`;
  }

  /* ============================================================
     СООБЩЕНИЯ (покупатель ↔ продавец)
     ============================================================ */
  function ensureChat(login) {
    let c = state.chats.find(x => x.with === login);
    if (!c) {
      c = { id: login, with: login, messages: [], unread: 0 };
      c.messages.push({ from: "them", name: login, text: "Здравствуйте! Чем могу помочь? 😊", ts: Date.now() - 60000 });
      state.chats.push(c);
      save("chats", state.chats);
    }
    return c;
  }
  function renderMessages() {
    if (!state.chats.length) state.chats = [ensureChat("WermanShop")];
    const active = state.activeChat && state.chats.find(c => c.with === state.activeChat) || state.chats[0];
    state.activeChat = active.with;
    const s = sellerByLogin(active.with);
    return `
      <div class="chat-wrap">
        <div class="chat-list">
          <div class="chat-list-head">Сообщения <button class="btn btn-default btn-sm" id="newChat">+</button></div>
          <div class="chat-list-scroll">
            ${state.chats.map(c => {
              const last = c.messages[c.messages.length - 1];
              return `<div class="chat-item ${c.with === active.with ? "active" : ""}" data-chat-open="${esc(c.with)}">
                ${avatarPhoto(c.with, 40)}
                <div class="ci-meta" style="min-width:0;flex:1">
                  <div class="ci-name">${esc(c.with)}${c.unread ? ` <span class="badge-count hot">${c.unread}</span>` : ""}</div>
                  <div class="ci-last">${esc(last ? last.text : "")}</div>
                </div>
                <div class="ci-time">${last ? fmtTime(last.ts) : ""}</div>
              </div>`;
            }).join("")}
          </div>
        </div>
        <div class="chat-main">
          <div class="chat-main-head">
            ${avatarPhoto(active.with, 40)}
            <div style="flex:1">
              <div class="cm-name">${esc(active.with)} ${s && s.verified ? '<span class="verified">✓</span>' : ""}</div>
              <div class="cm-sub">${s ? (s.online ? "онлайн" : "не в сети") : "пользователь"}${s ? " · " + fmtCompact(s.reviews) + " отзывов" : ""}</div>
            </div>
            ${s ? `<button class="btn btn-default btn-sm" onclick="location.hash='#/seller/${esc(s.login)}'">Профиль</button>` : ""}
          </div>
          <div class="chat-thread" id="chatScroll">${active.messages.map(m => msgHtml(m)).join("")}</div>
          <form class="chat-compose" id="chatForm">
            <textarea id="chatText" placeholder="Введите сообщение…"></textarea>
            <button class="btn btn-primary" type="submit">Отправить</button>
          </form>
        </div>
      </div>`;
  }
  function msgHtml(m) {
    if (m.sys) return `<div class="msg sys">${esc(m.text)}<span class="msg-time">${fmtTime(m.ts)}</span></div>`;
    const cls = m.from === "me" ? "me" : "them";
    const tag = m.from === "mod" ? '<span class="msg-tag">Поддержка</span> ' : "";
    return `<div class="msg ${cls}">${tag}${esc(m.text)}<span class="msg-time">${fmtTime(m.ts)}</span></div>`;
  }
  const bubble = msgHtml;

  /* ============================================================
     ПОДДЕРЖКА (тикеты) + АДМИН
     ============================================================ */
  function renderSupport() {
    const open = state.tickets.filter(t => t.status !== "resolved");
    const active = state.activeTicket && state.tickets.find(t => t.id === state.activeTicket) || open[0] || state.tickets[0];
    state.activeTicket = active ? active.id : null;
    const load = {}; state.tickets.forEach(t => { if (t.status !== "resolved" && t.agent != null) load[t.agent] = (load[t.agent] || 0) + 1; });
    return `
      <h1 class="page-header page-header-no-hr">Поддержка FunPay · Споры и жалобы</h1>
      <div class="support-hint">Боты-модераторы разбирают каждое обращение автоматически: запрашивают доказательства, проверяют заказ и выносят решение. Вы можете вмешаться и решить спор сами — выберите обращение слева.</div>
      <div class="mods-bar">
        <span class="mods-label">Модераторы на линии:</span>
        ${MODS.map((m, i) => `<span class="mod-chip"><span class="mod-dot"></span>${esc(m.name)}${load[i] ? ` · ${load[i]}` : ""}</span>`).join("")}
        <span class="mod-chip self"><span class="mod-dot admin"></span>${esc(ADMIN_NAME)} · вы</span>
      </div>
      <div class="split">
        <div class="list-panel">
          <div class="list-head">Обращения <span class="pill-new">${open.length}</span></div>
          <div class="list-scroll" id="ticketList">
            ${state.tickets.length ? state.tickets.map(t => {
              const last = t.messages[t.messages.length - 1];
              const mod = t.agent != null ? modByIndex(t.agent) : null;
              const tag = t.status === "resolved" ? "" : (t.auto === false ? `<span class="mod-mini admin">${esc(ADMIN_NAME)}</span>` : mod ? `<span class="mod-mini">${esc(mod.name.split(" ")[0])}</span>` : "");
              return `<div class="list-item ${active && t.id === active.id ? "active" : ""}" data-ticket="${t.id}">
                ${avatar(t.buyer, "avatar-42")}
                <div class="li-meta">
                  <div class="ticket-head"><span class="tid">#${t.num}</span>
                    <span class="status ${t.status}">${statusLabel(t.status)}</span>
                    ${t.priority === "high" && t.status !== "resolved" ? '<span class="priority high">СРОЧНО</span>' : ""}
                    ${tag}
                  </div>
                  <div class="li-name" style="font-size:12.5px">${esc(t.subject)}</div>
                  <div class="li-sub">${esc(last ? last.text : "")}</div>
                </div>
                <div class="li-time">${last ? fmtTime(last.ts) : ""}</div>
              </div>`;
            }).join("") : '<div class="empty"><div class="eicon">🛡</div>Обращений нет — всё спокойно</div>'}
          </div>
        </div>
        ${active ? ticketView(active) : `<div class="chat-panel"><div class="empty"><div class="eicon">🛡</div>Выбери обращение слева</div></div>`}
      </div>`;
  }
  const statusLabel = (s) => s === "open" ? "Открыт" : s === "pending" ? "В работе" : "Решён";

  function ticketView(t) {
    const buyer = t.buyer, seller = t.against;
    const mod = t.agent != null ? modByIndex(t.agent) : null;
    const lead = t.auto === false
      ? `<span class="lead-chip admin">${esc(ADMIN_NAME)} · Администратор</span>`
      : mod ? `<span class="lead-chip mod">${esc(mod.name)}</span>` : `<span class="lead-chip">ожидает модератора</span>`;
    return `
      <div class="chat-panel">
        <div class="chat-head">
          ${avatar(buyer, "avatar-42")}
          <div class="ch-meta">
            <div class="ch-name">#${t.num} · ${esc(t.subject)}</div>
            <div class="ch-sub">Покупатель: <b>${esc(buyer)}</b> · Продавец: <b>${esc(seller)}</b></div>
          </div>
          <select class="role-select" id="tPriority">
            <option value="normal"${t.priority !== "high" ? " selected" : ""}>Обычный</option>
            <option value="high"${t.priority === "high" ? " selected" : ""}>Срочный</option>
          </select>
        </div>
        <div class="ticket-info">
          <div>Ведёт: ${lead}</div>
          <div>Сумма: <b>${fmtPrice(t.amount)}</b></div>
          <div>Создан: <b>${fmtDate(t.created)} ${fmtTime(t.created)}</b></div>
          <div>Статус: <b>${statusLabel(t.status)}</b></div>
          ${t.resolution ? `<div>Решение: <b>${esc(t.resolution)}</b></div>` : ""}
        </div>
        <div class="chat-scroll" id="ticketScroll">
          ${t.messages.map(m => ticketMsgHtml(m)).join("")}
        </div>
        ${t.status === "resolved"
          ? `<div class="admin-actions"><div style="color:var(--muted);font-size:12.5px">Обращение закрыто. Решение: ${esc(t.resolution || "—")}</div></div>`
          : `<form class="chat-input" id="ticketForm" style="border-top:1px solid var(--border)">
               <textarea id="ticketText" placeholder="Ответ от лица администрации…"></textarea>
               <button class="btn btn-primary" type="submit">Ответить</button>
             </form>
             <div class="admin-actions">
               <button class="btn btn-ghost" data-act="warn">⚠ Предупредить продавца</button>
               <button class="btn btn-ghost" data-act="warnbuyer">⚠ Предупредить покупателя</button>
               <button class="btn btn-primary" data-act="refund">💸 Вернуть деньги покупателю</button>
               <button class="btn btn-primary" data-act="payout">✅ Выплатить продавцу</button>
               <button class="btn btn-danger" data-act="ban">⛔ Забанить продавца</button>
               <button class="btn btn-ghost" data-act="resolve">Закрыть тикет</button>
             </div>`}
      </div>`;
  }

  /* ============================================================
     ПОКУПКИ / ПРОДАЖИ / ФИНАНСЫ  (реальные таблицы FunPay .tc)
     ============================================================ */
  function fmtMoney(n) {
    const [i, d] = Number(n || 0).toFixed(2).split(".");
    return i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + "." + d;
  }
  function plural(n, a, b, c) { const m = n % 10, h = n % 100; return (m === 1 && h !== 11) ? a : (m >= 2 && m <= 4 && (h < 10 || h >= 20)) ? b : c; }
  function fmtDateTime(ts) {
    const d = new Date(ts), now = new Date();
    const time = d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    if (d.toDateString() === now.toDateString()) return `сегодня, ${time}`;
    if (d.toDateString() === new Date(Date.now() - 86400000).toDateString()) return `вчера, ${time}`;
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long" }) + ", " + time;
  }
  function fmtAgo(ts) {
    const m = Math.floor((Date.now() - ts) / 60000);
    if (m < 1) return "только что";
    if (m < 60) return `${m} ${plural(m, "минуту", "минуты", "минут")} назад`;
    const h = Math.floor(m / 60); if (h < 24) return `${h} ${plural(h, "час", "часа", "часов")} назад`;
    const d = Math.floor(h / 24); if (d < 31) return `${d} ${plural(d, "день", "дня", "дней")} назад`;
    const mo = Math.floor(d / 30); return `${mo} ${plural(mo, "месяц", "месяца", "месяцев")} назад`;
  }
  const orderStatus = (s) => s === "paid" ? { t: "Оплачен", c: "text-primary", row: "info" }
    : s === "refunded" ? { t: "Возврат", c: "text-danger", row: "danger" }
    : s === "disputed" ? { t: "Спор", c: "text-warning", row: "warning" }
    : { t: "Закрыт", c: "text-success", row: "" };
  function avatarPhoto(login, size) {
    const sz = size || 32;
    return `<div class="avatar-photo" style="width:${sz}px;height:${sz}px;background:${colorOf(login)};display:grid;place-items:center;color:#fff;font-weight:700;font-size:${Math.round(sz/2.6)}px">${esc(String(login).slice(0, 1).toUpperCase())}</div>`;
  }
  function userCell(login) {
    const st = sellerByLogin(login);
    const online = st ? st.online : (hashStr(login) % 3 !== 0);
    return `<div class="tc-user"><div class="media media-user ${online ? "online" : "offline"}">
      <div class="media-left">${avatarPhoto(login, 32)}</div>
      <div class="media-body"><div class="media-user-name"><span class="pseudo-a">${esc(login)}</span></div>
      <div class="media-user-status">${online ? "онлайн" : "был(а) недавно"}</div></div></div></div>`;
  }
  function orderRow(o, role) {
    const st = orderStatus(o.status);
    const who = role === "buy" ? o.seller : o.buyer;
    return `<a href="#/order/${o.num}" class="tc-item ${st.row}">
      <div class="tc-date"><div class="tc-date-time">${fmtDateTime(o.created)}</div><div class="tc-date-left">${fmtAgo(o.created)}</div></div>
      <div class="tc-order">#${o.code}</div>
      <div class="order-desc"><div>${esc(o.title)}</div><div class="text-muted">${esc(o.game)}, ${esc(o.sub)}</div></div>
      ${userCell(who)}
      <div class="tc-status ${st.c}">${st.t}</div>
      <div class="tc-price ${role === "buy" ? "tc-buyer-sum" : "tc-seller-sum"}">${fmtMoney(o.price)} <span class="unit">₽</span></div>
    </a>`;
  }

  function renderPurchases() {
    return `
      <h1 class="page-header page-header-no-hr">Мои покупки
        <button type="button" class="btn btn-default pull-right" data-export="1" title="Выгрузить">Выгрузить</button>
      </h1>
      <form class="orders-filter" id="ordersFilter" autocomplete="off" data-role="buy">
        <div class="form-group"><input class="form-control" name="id" placeholder="Номер заказа"></div>
        <div class="form-group"><input class="form-control" name="seller" placeholder="Продавец"></div>
        <div class="form-group"><select class="form-control" name="state">
          <option value="">Статус</option><option value="paid">Оплачен</option><option value="closed">Закрыт</option><option value="refunded">Возврат</option>
        </select></div>
      </form>
      <div class="tc tc-finance table-hover table-clickable dyn-table orders-table">
        <div class="tc-header text-bold">
          <div class="hidden-xs mw150">Дата</div><div class="hidden-xs">Заказ</div><div>Описание</div>
          <div class="hidden-xs mw150">Продавец</div><div class="hidden-xs">Статус</div><div class="tc-price">Сумма</div>
        </div>
        <div class="dyn-table-body">${state.purchases.map(o => orderRow(o, "buy")).join("") || '<div style="padding:24px;color:#a6a6a6">Заказов нет</div>'}</div>
      </div>`;
  }

  function renderSales() {
    return `
      <h1 class="page-header page-header-no-hr">Мои продажи</h1>
      <form class="orders-filter" id="ordersFilter" autocomplete="off" data-role="sell">
        <div class="form-group"><input class="form-control" name="id" placeholder="Номер заказа"></div>
        <div class="form-group"><input class="form-control" name="buyer" placeholder="Покупатель"></div>
        <div class="form-group"><select class="form-control" name="state">
          <option value="">Статус</option><option value="paid">Оплачен</option><option value="closed">Закрыт</option><option value="refunded">Возврат</option>
        </select></div>
      </form>
      <div class="tc tc-finance table-hover table-clickable dyn-table orders-table">
        <div class="tc-header text-bold">
          <div class="hidden-xs mw150">Дата</div><div class="hidden-xs">Заказ</div><div>Описание</div>
          <div class="hidden-xs mw150">Покупатель</div><div class="hidden-xs">Статус</div><div class="tc-price">Сумма</div>
        </div>
        <div class="dyn-table-body">${state.sales.map(o => orderRow(o, "sell")).join("") || '<div style="padding:24px;color:#a6a6a6">Продаж нет</div>'}</div>
      </div>`;
  }

  function renderFinance() {
    const f = state.finance;
    const rev = f.transactions.slice().reverse();
    const rows = rev.map((t, i) => {
      const waiting = t.status === "waiting";
      return `<div class="tc-item ${waiting ? "transaction-status-waiting" : "transaction-status-success"}" data-tx-index="${i}" data-kind="${t.kind || "other"}">
        <div class="tc-date"><div class="tc-date-time">${fmtDateTime(t.ts)}</div><div class="tc-date-left">${fmtAgo(t.ts)}</div></div>
        <div class="tc-desc"><span class="tc-title">${esc(t.title)}</span></div>
        <div class="tc-status transaction-status">${waiting ? "В процессе…" : "Выполнено"}</div>
        <div class="tc-price">${t.v >= 0 ? "+" : "−"} ${fmtMoney(Math.abs(t.v))} <span class="unit">₽</span></div>
        <div class="hidden-xs"></div>
      </div>`;
    }).join("");
    return `
      <h1 class="page-header balances-header page-header-no-hr">Финансы
        <span class="balances-list"><span class="balances-delimiter">·</span><span class="balances-value">${fmtMoney(f.balance)} ₽</span><span class="balances-delimiter">·</span><span class="balances-value">${fmtMoney(f.usd)} $</span><span class="balances-delimiter">·</span><span class="balances-value">${fmtMoney(f.eur)} €</span></span>
      </h1>
      <div class="alert-container"><div class="alert-info"><span class="alert-icon">!</span><span>Операции по выводу USD и EUR проводятся в национальной валюте по курсу, близкому к биржевому.</span></div></div>
      <div class="finance-controls">
        <div class="btn-group">
          <button type="button" class="btn btn-default" id="txFilterBtn"><span class="filter-text">Все операции</span> <span class="caret"></span></button>
          <ul class="dropdown-menu">
            <li><a data-tx="">Все операции</a></li><li><a data-tx="payment">Пополнения</a></li>
            <li><a data-tx="withdraw">Выводы</a></li><li><a data-tx="order">Заказы</a></li><li><a data-tx="other">Другое</a></li>
          </ul>
        </div>
        <button class="btn btn-primary btn-wide" id="withdrawBtn" style="margin-left:8px">Вывести деньги</button>
        <button class="btn btn-default btn-wide" id="topupBtn" style="margin-left:8px">Пополнить баланс</button>
      </div>
      <div class="tc tc-finance table-hover table-clickable dyn-table transactions">
        <div class="tc-header text-bold">
          <div class="col-sm-3 hidden-xs">Дата</div><div class="col-md-6 col-sm-5">Описание</div>
          <div class="hidden-xs">Статус</div><div class="tc-price">Сумма</div><div class="hidden-xs"></div>
        </div>
        <div class="dyn-table-body">${rows || '<div style="padding:24px;color:#a6a6a6">Операций нет</div>'}</div>
      </div>`;
  }

  /* ============================================================
     ПОПОЛНЕНИЕ БАЛАНСА
     ============================================================ */
  function renderTopup() {
    return `
      <div class="crumbs"><a href="#/finance">Финансы</a> / Пополнение баланса</div>
      <div class="topup-wrap">
        <div class="panel panel-pad">
          <h1 class="page-header page-header-no-hr" style="font-size:22px;margin-bottom:16px">Пополнение баланса</h1>
          <form id="topupForm" autocomplete="off">
            <label class="modal-label">Сумма пополнения, ₽</label>
            <input class="form-control" id="topupAmount" type="number" min="1" step="1" placeholder="1000" required>
            <div class="topup-quick">
              ${[500, 1000, 2000, 5000].map(v => `<button type="button" class="btn btn-gray" data-sum="${v}">${fmtMoney(v)} ₽</button>`).join("")}
            </div>
            <label class="modal-label">Номер карты</label>
            <input class="form-control" id="topupCard" placeholder="0000 0000 0000 0000" maxlength="19" inputmode="numeric">
            <div class="modal-row">
              <div><label class="modal-label">Срок действия</label><input class="form-control" id="topupExp" placeholder="MM/YY" maxlength="5"></div>
              <div><label class="modal-label">CVV</label><input class="form-control" id="topupCvv" placeholder="•••" maxlength="3" inputmode="numeric"></div>
            </div>
            <button class="btn btn-primary btn-buy-full" type="submit" style="margin-top:18px">Пополнить</button>
            <div class="checkout-note">Средства зачисляются на баланс мгновенно.</div>
          </form>
        </div>
      </div>`;
  }
  function doTopup(amount) {
    const sum = Math.round(Number(amount) * 100) / 100;
    if (!sum || sum <= 0) { toast("Введите сумму пополнения", "err"); return; }
    const f = state.finance;
    f.balance = Math.round((f.balance + sum) * 100) / 100;
    f.transactions.push({ kind: "payment", title: "Пополнение баланса картой", v: sum, status: "success", ts: Date.now() });
    save("finance", f);
    toast(`Баланс пополнен на ${fmtMoney(sum)} ₽`, "ok");
    go("#/finance");
  }


  function findOrder(num) {
    return state.purchases.find(o => o.num === Number(num)) || state.sales.find(o => o.num === Number(num));
  }
  function renderOrder(id) {
    const o = findOrder(id);
    if (!o) return notFound();
    const mine = state.purchases.includes(o);
    const st = orderStatus(o.status);
    const s = sellerByLogin(o.seller) || {};
    const canConfirm = mine && o.status === "paid";
    return `
      <div class="crumbs"><a href="#/">FunPay</a> / <a href="${mine ? "#/purchases" : "#/sales"}">${mine ? "Мои покупки" : "Мои продажи"}</a> / Заказ #${o.code}</div>
      <div class="lot-page">
        <div>
          <div class="panel panel-pad">
            <h1 class="page-header page-header-no-hr" style="font-size:20px">Заказ #${o.code} <span class="tc-status ${st.c}" style="font-size:13px">${st.t}</span></h1>
            <div class="lot-text" style="white-space:normal">${esc(o.title)}</div>
            <div class="lot-tags"><span class="tag">${esc(o.game)}</span><span class="tag">${esc(o.sub)}</span><span class="tag">${mine ? "Покупка" : "Продажа"}</span><span class="tag">${fmtDateTime(o.created)}</span></div>
          </div>
          <div class="panel" style="margin-top:18px">
            <div class="list-head">${mine ? "Продавец" : "Покупатель"}</div>
            <div class="seller-card">
              ${avatarPhoto(mine ? o.seller : o.buyer, 56)}
              <div class="sc-meta">
                <div class="sc-name">${esc(mine ? o.seller : o.buyer)} ${s.verified ? '<span class="verified">✓</span>' : ""}</div>
                <div class="sc-sub">${s.online === false ? "не в сети" : "онлайн"}${s.reviews ? " · " + fmtCount(s.reviews) + " отзывов" : ""}</div>
              </div>
              <button class="btn btn-outline" data-chat="${esc(mine ? o.seller : o.buyer)}">Написать</button>
            </div>
          </div>
          <div class="panel" style="margin-top:18px">
            <div class="list-head">Переписка по заказу</div>
            <div class="chat-thread" style="height:240px" id="orderThread"></div>
            <form class="chat-compose" id="orderForm">
              <textarea id="orderText" placeholder="Сообщение по заказу…"></textarea>
              <button class="btn btn-primary" type="submit">Отправить</button>
            </form>
          </div>
        </div>
        <div>
          <div class="panel buy-box">
            <div class="panel-pad">
              <div class="price">${fmtMoney(o.price)} <small>₽</small></div>
              ${canConfirm
                ? `<button class="btn btn-primary" style="width:100%;margin-top:14px" id="confirmOrder">Подтвердить выполнение заказа</button>
                   <button class="btn btn-default" style="width:100%;margin-top:9px" id="disputeOrder">Открыть спор</button>
                   <div class="buy-note">Нажмите «Подтвердить», если заказ выполнен. Деньги перейдут продавцу. Если есть проблема — откройте спор, подключится поддержка.</div>`
                : o.status === "closed"
                  ? `<div class="buy-note" style="margin-top:12px"><span style="color:#5fae1e;font-weight:700">✓ Заказ закрыт</span></div>`
                  : o.status === "disputed"
                    ? `<div class="buy-note" style="margin-top:12px"><span style="color:#e0a02b;font-weight:700">⚠ Открыт спор</span><br>Обращение разбирает поддержка. Решение придёт в чат спора.</div>`
                    : `<div class="buy-note" style="margin-top:12px"><span style="color:#e05252;font-weight:700">Возврат средств выполнен</span></div>`}
            </div>
          </div>
          <div class="panel" style="margin-top:18px">
            <div class="list-head">Детали</div>
            <div class="ticket-info" style="flex-direction:column;gap:8px">
              <div>Номер заказа: <b>#${o.code}</b></div>
              <div>Игра: <b>${esc(o.game)}</b></div>
              <div>Раздел: <b>${esc(o.sub)}</b></div>
              <div>Оплачено: <b>${fmtMoney(o.price)} ₽</b></div>
              <div>Дата: <b>${fmtDateTime(o.created)}</b></div>
            </div>
          </div>
        </div>
      </div>`;
  }

  /* ============================================================
     АДМИН-ПАНЕЛЬ
     ============================================================ */
  function renderAdmin() {
    const open = state.tickets.filter(t => t.status !== "resolved").length;
    const s = state.stats;
    const users = [{ login: ADMIN_NAME, role: "Администратор", reviews: "-" }]
      .concat(state.sellers.map(x => ({ login: x.login, role: x.banned ? "Заблокирован" : "Продавец", reviews: fmtCount(x.reviews), banned: x.banned })));
    return `
      <h1 class="page-title">Админ-панель</h1>
      <p class="page-sub">Вы вошли как <b>${ADMIN_NAME}</b> · Администратор. Разбирайте споры и управляйте пользователями.</p>
      <div class="stat-grid">
        <div class="stat-card"><div class="sc-label">Открытых споров</div><div class="sc-val red">${open}</div></div>
        <div class="stat-card"><div class="sc-label">Решено</div><div class="sc-val green">${s.resolved}</div></div>
        <div class="stat-card"><div class="sc-label">Возвращено</div><div class="sc-val blue">${fmtPrice(s.refunded)}</div></div>
        <div class="stat-card"><div class="sc-label">Забанено</div><div class="sc-val">${s.banned}</div></div>
      </div>
      <h2 style="font-size:18px;font-weight:800;margin:0 0 12px">Пользователи</h2>
      <table class="table">
        <thead><tr><th>Пользователь</th><th>Роль</th><th>Отзывы</th><th>Действия</th></tr></thead>
        <tbody>${users.map(u => `
          <tr>
            <td><div class="u-cell">${avatar(u.login, "avatar-24")}${esc(u.login)}</div></td>
            <td>
              ${u.login === ADMIN_NAME ? '<span class="pill-new">Администратор</span>' :
                `<select class="role-select" data-user="${esc(u.login)}">
                  ${["Продавец","Модератор","Покупатель","Заблокирован"].map(r => `<option ${u.role === r ? "selected" : ""}>${r}</option>`).join("")}
                </select>`}
            </td>
            <td>${esc(u.reviews)}</td>
            <td>
              ${u.login === ADMIN_NAME ? "—" :
                (u.banned
                  ? `<button class="btn btn-ghost btn-sm" data-unban="${esc(u.login)}">Разблокировать</button>`
                  : `<button class="btn btn-danger btn-sm" data-banuser="${esc(u.login)}">Забанить</button>`)}
            </td>
          </tr>`).join("")}
        </tbody>
      </table>
      <h2 style="font-size:18px;font-weight:800;margin:26px 0 12px">Последние обращения</h2>
      <table class="table">
        <thead><tr><th>№</th><th>Тема</th><th>Покупатель</th><th>Продавец</th><th>Сумма</th><th>Статус</th></tr></thead>
        <tbody>${state.tickets.slice(0, 12).map(t => `
          <tr style="cursor:pointer" data-goto-ticket="${t.id}">
            <td>#${t.num}</td><td>${esc(t.subject)}</td><td>${esc(t.buyer)}</td><td>${esc(t.against)}</td>
            <td><b>${fmtPrice(t.amount)}</b></td><td><span class="status ${t.status}">${statusLabel(t.status)}</span></td>
          </tr>`).join("") || '<tr><td colspan="6" style="color:var(--muted)">Обращений пока нет</td></tr>'}
        </tbody>
      </table>`;
  }

  function notFound() { return `<div class="empty"><div class="eicon">😕</div>Страница не найдена</div>`; }

  /* ============================================================
     ГЛАВНЫЙ РЕНДЕР
     ============================================================ */
  const content = () => $("#content");
  function render() {
    captureScroll();
    const r = state.route;
    let html = "";
    switch (r.name) {
      case "home": html = renderHome(); break;
      case "all": html = renderHome(); break;
      case "search": html = renderSearch(r.params.q || ""); break;
      case "game": html = renderGame(r.params.id, r.params.sub); break;
      case "lot": html = renderCheckout(r.params.id); break;
      case "checkout": html = renderCheckout(r.params.id); break;
      case "seller": html = renderSeller(r.params.id); break;
      case "messages": html = renderMessages(); break;
      case "support": html = renderSupport(); break;
      case "admin": html = renderAdmin(); break;
      case "purchases": html = renderPurchases(); break;
      case "sales": html = renderSales(); break;
      case "finance": html = renderFinance(); break;
      case "topup": html = renderTopup(); break;
      case "order": html = renderOrder(r.params.id); break;
      default: html = notFound();
    }
    content().innerHTML = (r.name === "home" || r.name === "all") ? html : `<div class="container">${html}</div>`;
    markNav(r.name);
    updateBadges();
    bindPage();
    // сохраняем позицию прокрутки, чтобы авто-обновления не «дёргали» страницу
    if (r.name === "support") {
      const ts = $("#ticketScroll"), tl = $("#ticketList");
      if (ts && savedScroll.ticket != null) ts.scrollTop = savedScroll.ticket;
      if (tl && savedScroll.ticketList != null) tl.scrollTop = savedScroll.ticketList;
    }
    if (r.name === "messages") {
      const cs = $("#chatScroll");
      if (cs && savedScroll.chat != null) cs.scrollTop = savedScroll.chat;
    }
  }
  let savedScroll = {};
  function captureScroll() {
    const ts = $("#ticketScroll"), tl = $("#ticketList"), cs = $("#chatScroll");
    savedScroll = { ticket: ts ? ts.scrollTop : null, ticketList: tl ? tl.scrollTop : null, chat: cs ? cs.scrollTop : null };
  }

  function markNav(name) {
    $$(".nav-link[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === name));
  }
  function updateBadges() {
    const open = state.tickets.filter(t => t.status !== "resolved").length;
    const mb = $("#msgBadge");
    if (mb) { mb.textContent = state.unread; mb.classList.toggle("hidden", !state.unread); mb.classList.toggle("hot", state.unread > 0); }
  }

  /* ============================================================
     КУПИТЬ
     ============================================================ */
  function orderConfirm() {
    const o = findOrder(state.route.params.id);
    if (!o || o.status !== "paid" || !state.purchases.includes(o)) return;
    o.status = "closed";
    o.delivered = true;
    const tx = state.finance.transactions.find(t => t.title === `Заказ #${o.code}`);
    if (tx) { tx.status = "success"; }
    o.messages.push({ from: "sys", name: "Система", text: `Вы подтвердили выполнение заказа. Средства ${fmtMoney(o.price)} ₽ переведены продавцу ${o.seller}.`, ts: Date.now(), sys: true });
    o.messages.push({ from: "them", name: o.seller, text: "Спасибо за покупку! Обращайтесь ещё 🤝", ts: Date.now() });
    save("purchases", state.purchases); save("sales", state.sales); save("finance", state.finance);
    toast(`Заказ #${o.code} закрыт, деньги переведены продавцу`, "ok");
    render();
  }
  function orderDispute() {
    const o = findOrder(state.route.params.id);
    if (!o || o.status !== "paid" || !state.purchases.includes(o)) return;
    const sc = {
      subj: `Спор по заказу #${o.code}: товар не соответствует описанию`,
      buyer: ADMIN_NAME, against: o.seller, amount: o.price, want: "buyer",
    };
    const t = {
      id: ticketUid++, num: nextTicketNum(),
      subject: sc.subj, buyer: sc.buyer, against: sc.against, amount: sc.amount, want: sc.want,
      status: "open", priority: "high", created: Date.now(), messages: [], resolution: null,
      agent: null, stage: 0, auto: true, botNext: Date.now() + 2000,
    };
    t.messages.push({ from: "bot", name: ADMIN_NAME, text: `Открываю спор по заказу #${o.code} на ${fmtMoney(o.price)} ₽. Продавец ${o.seller}, нужна проверка.`, ts: Date.now() });
    state.tickets.unshift(t);
    save("tickets", state.tickets);
    o.status = "disputed";
    o.messages.push({ from: "sys", name: "Система", text: `Открыт спор по заказу. Поддержка подключилась и разбирает обращение #${t.num}.`, ts: Date.now(), sys: true });
    save("purchases", state.purchases);
    toast(`Спор #${t.num} открыт, подключена поддержка`, "err");
    go("#/support");
  }
  function loadOrderThread() {
    const sc = $("#orderThread");
    if (!sc) return;
    const o = findOrder(state.route.params.id);
    if (!o) return;
    sc.innerHTML = o.messages.map(m => m.sys
      ? `<div class="msg sys">${esc(m.text)}<span class="msg-time">${fmtTime(m.ts)}</span></div>`
      : `<div class="msg ${m.from === "me" ? "me" : "them"}"><span class="msg-tag">${esc(m.name)}</span>${esc(m.text)}<span class="msg-time">${fmtTime(m.ts)}</span></div>`).join("") || `<div class="msg them">Переписка по заказу начнётся после выдачи товара.</div>`;
    sc.scrollTop = sc.scrollHeight;
  }
  function orderBotReply(o, login) {
    const texts = [
      `Привет! По заказу #${o.code}: выдал данные сразу после оплаты, всё в силе.`,
      `Проверяю заказ #${o.code}. Если что-то не так — напишите, помогу.`,
      `По заказу #${o.code} могу отправить инструкцию повторно.`,
    ];
    o.messages.push({ from: "them", name: login, text: texts[Math.floor(Math.random() * texts.length)], ts: Date.now() });
    save("purchases", state.purchases); save("sales", state.sales);
    if (state.route.name === "order" && findOrder(state.route.params.id) === o) loadOrderThread();
  }
  function exportOrders() {
    const mine = state.route.name === "purchases";
    const list = mine ? state.purchases : state.sales;
    const head = "Номер;Дата;Описание;Игра;Раздел;" + (mine ? "Продавец" : "Покупатель") + ";Сумма;Статус";
    const rows = list.map(o => [o.code, fmtDateTime(o.created), o.title.replace(/;/g, ","), o.game, o.sub, mine ? o.seller : o.buyer, fmtMoney(o.price).replace(/\s/g, ""), orderStatus(o.status).t].join(";"));
    const blob = new Blob(["\uFEFF" + [head].concat(rows).join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (mine ? "funpay-orders" : "funpay-sales") + ".csv";
    a.click();
    toast("Заказы выгружены в CSV", "ok");
  }
  function withdrawMoney() {
    const f = state.finance;
    if (f.balance <= 0) { toast("Недостаточно средств для вывода", "err"); return; }
    const sum = Math.round(f.balance);
    f.balance = Math.round((f.balance - sum) * 100) / 100;
    f.transactions.push({ kind: "withdraw", title: "Вывод средств на карту", v: -sum, status: "success", ts: Date.now() });
    save("finance", f);
    toast(`Вывод ${fmtMoney(sum)} ₽ отправлен на вашу карту`, "ok");
    render();
  }

  const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function rndStr(n, chars) {
    const C = chars || "abcdefghijkmnpqrstuvwxyz23456789";
    let s = ""; for (let i = 0; i < n; i++) s += C[Math.floor(Math.random() * C.length)]; return s;
  }
  function genKey() {
    const C = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const seg = () => { let s = ""; for (let i = 0; i < 5; i++) s += C[Math.floor(Math.random() * C.length)]; return s; };
    return [seg(), seg(), seg(), seg()].join("-");
  }
  function generateDelivery(l) {
    const sub = (l.sub || "").toLowerCase();
    const login = "user_" + rndStr(7);
    const pass = rndStr(11, "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789");
    const email = login + "@" + rnd(["gmail.com", "outlook.com", "mail.ru", "yandex.ru", "proton.me"]);
    if (/оффлайн|активац/.test(sub)) {
      return `Данные для оффлайн-активации:\nЛогин: ${email}\nПароль: ${pass}\nКлюч: ${genKey()}\n\nИнструкция: войдите в Steam под этими данными, запустите игру и включите оффлайн-режим.`;
    }
    if (/ключ|код|key/.test(sub)) {
      return `Ваш ключ активации:\n${genKey()}\n\nАктивируйте в Steam: Библиотека → «Активировать через Steam».`;
    }
    if (/аккаунт/.test(sub)) {
      return `Данные аккаунта:\nЛогин (почта): ${email}\nПароль: ${pass}\n\nСмените пароль и привяжите свою почту сразу после входа.`;
    }
    if (/пополн|деньг|валют|uc|robux|vp|coins|звёзд|звезд|minecoin|подар|подписк|токен|token|api/.test(sub)) {
      return `Заказ выполнен ✅\nЗачислено на ваш аккаунт (ID: ${Math.floor(1e8 + Math.random() * 9e8)}).\nПроверьте баланс в игре через 1–2 минуты. Если сумма не пришла — напишите в чат.`;
    }
    return `Заказ выполнен ✅\nВаш код: ${genKey()}\nЧек и гарантия сохранены в заказе.`;
  }
  function deliverOrder(o, l) {
    if (!o || o.status !== "paid") return;
    const text = generateDelivery(l);
    o.messages.push({ from: "them", name: l.seller, text, ts: Date.now() });
    o.messages.push({ from: "sys", name: "Система", text: "Продавец выдал товар. Проверьте данные и нажмите «Подтвердить выполнение заказа».", ts: Date.now(), sys: true });
    const chat = ensureChat(l.seller);
    chat.messages.push({ from: "them", name: l.seller, text, ts: Date.now() });
    save("purchases", state.purchases); save("chats", state.chats);
    if (state.route.name === "order" && findOrder(state.route.params.id) === o) loadOrderThread();
    toast("Продавец выдал данные заказа", "ok");
  }

  function buyLot(id) {
    const l = state.lots.find(x => x.id === Number(id));
    if (!l) return;
    if (state.finance.balance < l.price) { toast("Недостаточно средств на балансе. Пополните баланс в разделе «Финансы»", "err"); return; }
    state.finance.balance = Math.round((state.finance.balance - l.price) * 100) / 100;
    const order = makeOrder({ game: (GAMES.find(g => g.id === l.game) || {}).title || l.game, sub: l.sub, title: l.title, seller: l.seller, price: l.price, status: "paid", delivered: false });
    state.purchases.unshift(order);
    state.finance.transactions.push({ kind: "order", title: `Заказ #${order.code}`, v: -l.price, status: "waiting", ts: Date.now() });
    order.messages.push({ from: "me", name: ADMIN_NAME, text: `Оплатил заказ «${l.title.slice(0, 45)}» на ${fmtMoney(l.price)} ₽. Жду выдачу.`, ts: Date.now() });
    save("finance", state.finance); save("purchases", state.purchases);
    const chat = ensureChat(l.seller);
    chat.messages.push({ from: "me", name: ADMIN_NAME, text: `Оплатил заказ «${l.title.slice(0, 40)}» на ${fmtMoney(l.price)} ₽. Жду выдачу 🙌`, ts: Date.now() });
    save("chats", state.chats);
    toast(`Заказ #${order.code} оформлен! Продавец получил уведомление`, "ok");
    setTimeout(() => botSellerReply(l.seller, true), 1500 + Math.random() * 1500);
    setTimeout(() => deliverOrder(order, l), 3000 + Math.random() * 2500);
    go(`#/order/${order.num}`);
  }

  function botSellerReply(login, purchase) {
    const c = ensureChat(login);
    const texts = purchase
      ? ["Спасибо за заказ! Выдаю прямо сейчас, 1–2 минуты 🙌", "Заказ принят, отправил данные в чат ниже ✅"]
      : ["Да, всё в наличии. Оформляйте — выдам моментально 👍", "Здравствуйте! Да, цена актуальна. Что именно интересует?",
         "Добрый! Отвечаю быстро, среднее время выдачи — 3 минуты ⚡", "Могу предложить скидку при заказе от 2 шт. 😉"];
    c.messages.push({ from: "them", name: login, text: texts[Math.floor(Math.random() * texts.length)], ts: Date.now() });
    if (state.activeChat !== login) state.unread++;
    save("chats", state.chats);
    if (state.route.name === "messages" && state.activeChat === login) { const sc = $("#chatScroll"); if (sc) { sc.innerHTML = state.chats.find(x => x.with === login).messages.map(bubble).join(""); sc.scrollTop = sc.scrollHeight; } }
    updateBadges();
  }

  /* ============================================================
     БОТЫ: ТИКЕТЫ
     ============================================================ */
  let ticketSeq = 100;
  let ticketUid = 1;
  function nextTicketNum() {
    if (ticketSeq > 110) ticketSeq = 100;
    const n = ticketSeq++;
    const old = state.tickets.find(t => t.num === n);
    if (old) {
      state.tickets = state.tickets.filter(t => t !== old);
      if (state.activeTicket === old.id) state.activeTicket = null;
    }
    return n;
  }
  function newBotTicket() {
    const sc = pickScenario();
    const t = {
      id: ticketUid++,
      num: nextTicketNum(),
      subject: sc.subj,
      buyer: sc.buyer,
      against: sc.against,
      amount: sc.amount,
      want: sc.want,
      status: "open",
      priority: Math.random() < 0.3 ? "high" : "normal",
      created: Date.now(),
      messages: [],
      resolution: null,
      agent: null,          // назначенный модератор (индекс MODS)
      stage: 0,             // стадия авторазбора
      auto: true,           // true — спор ведут боты; false — вмешался админ
      botNext: Date.now() + 4000 + Math.random() * 5000,
    };
    t.messages.push({ from: "bot", name: t.buyer, text: openingLine(sc), ts: Date.now() });
    state.tickets.unshift(t);
    save("tickets", state.tickets);
    if (state.route.name === "support" || state.route.name === "admin") render();
    toast(`🛡 Новое обращение #${t.num}: ${t.subject}`, "err");
  }
  function openingLine(sc) {
    const map = [
      `Оплатил заказ на ${fmtPrice(sc.amount)} у продавца ${sc.against}, товар так и не выдали. Верните деньги или заставьте выдать!`,
      `Товар не соответствует описанию. Покупал у ${sc.against} за ${fmtPrice(sc.amount)}. Требую разобраться.`,
      `Продавец ${sc.against} требует доплату ${fmtPrice(sc.amount)} после оформления заказа. Это нарушение правил!`,
      `Не могу зайти в аккаунт, купленный у ${sc.against} за ${fmtPrice(sc.amount)}. Продавец игнорирует сообщения.`,
      `Отменил заказ у ${sc.against} на ${fmtPrice(sc.amount)}, деньги не вернули. Прошу помощи администрации.`,
      `Продавец ${sc.against} затягивает выдачу более 3 часов. Заказ на ${fmtPrice(sc.amount)}.`,
    ];
    return map[hashStr(sc.subj) % map.length];
  }
  function sellerLine(sc) {
    const map = [
      "Заказ был выдан корректно, покупатель просто не проверил. Готов помочь ещё раз.",
      "Я не требую доплату, это стандартные условия. Покупатель сам согласился при заказе.",
      "Аккаунт рабочий, данные выданы. Могу прислать доказательство выдачи в чат.",
      "Возврат оформлен быть не может, товар доставлен. Прошу рассмотреть в мою пользу.",
      "Покупатель сам нарушил правила: сменил данные и требует возврат.",
      "Приношу извинения за задержку, выдаю в течение 10 минут.",
    ];
    return map[hashStr(sc.against + sc.subj) % map.length];
  }
  function refreshTicketScroll(t) {
    const sc = $("#ticketScroll");
    if (!sc || !t) return;
    const nearBottom = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 160;
    sc.innerHTML = t.messages.map(m => ticketMsgHtml(m)).join("");
    if (nearBottom) sc.scrollTop = sc.scrollHeight;
  }
  /* ============================================================
     МОДЕРАТОРЫ-БОТЫ: сами разбирают споры и жалобы
     ============================================================ */
  const modByIndex = (i) => MODS[i] || MODS[0];

  function ticketMsgHtml(m) {
    if (m.sys) return `<div class="bubble sys">${esc(m.text)}<span class="b-time">${fmtTime(m.ts)}</span></div>`;
    const cls = m.from === "admin" ? "me" : (m.from === "mod" ? "them mod" : "them");
    const tag = m.from === "mod" ? '<span class="mod-tag">Поддержка</span> ' : "";
    return `<div class="bubble ${cls}">${tag}<b style="font-size:11px;opacity:.75">${esc(m.name)}</b><br>${esc(m.text)}<span class="b-time">${fmtTime(m.ts)}</span></div>`;
  }
  function modPush(t, mod, text, sys) {
    t.messages.push({ from: "mod", name: mod.name, text, ts: Date.now(), sys: !!sys, agent: mod.login });
  }
  function partyPush(t, name, text) {
    t.messages.push({ from: "bot", name, text, ts: Date.now() });
  }
  function afterTicketChange(t) {
    save("tickets", state.tickets);
    if (state.route.name === "support" && state.activeTicket === t.id) refreshTicketScroll(t);
    if (state.route.name === "admin") render();
  }
  function partyProofBuyer(t) {
    const map = [
      "Прикладываю чек оплаты и скриншот переписки. Продавец перестал отвечать после оплаты.",
      "Вот чек и лог чата. Прошу вернуть деньги, товар так и не выдали.",
      "Скриншот заказа прикрепил, оплата прошла. Продавец игнорирует сообщения.",
    ];
    return map[hashStr(t.num + "b") % map.length];
  }
  function partyProofSeller(t) {
    const map = [
      "Данные выдал сразу после оплаты, вот скриншот выдачи. Покупатель не проверил.",
      "Прикладываю лог чата и инструкцию, которую отправил покупателю. Всё в силе.",
      "Товар соответствует описанию, готов помочь ещё раз и повторить инструкцию.",
      "Не согласен с претензией: покупатель сам сменил данные и требует возврат.",
    ];
    return map[hashStr(t.num + "s") % map.length];
  }

  /* Один шаг авторазбора спора модератором-ботом */
  function runBotStage(t) {
    const mod = modByIndex(t.agent);
    switch (t.stage) {
      case 0:
        modPush(t, mod, `Здравствуйте! Обращение #${t.num} («${t.subject}») принято в работу. Я ${mod.name}, изучу детали и вынесу решение.`);
        break;
      case 1:
        modPush(t, mod, `${t.buyer}, пришлите, пожалуйста, чек оплаты и переписку с продавцом — проверю историю заказа.`);
        break;
      case 2:
        partyPush(t, t.buyer, partyProofBuyer(t));
        break;
      case 3:
        modPush(t, mod, `${t.against}, подтвердите, пожалуйста, факт выдачи и приложите доказательства.`);
        break;
      case 4:
        partyPush(t, t.against, partyProofSeller(t));
        break;
      case 5:
        modPush(t, mod, "Спасибо, доказательства получены. Проверяю лог выдачи и историю платежа…");
        break;
      default:
        return decideByBot(t, mod);
    }
    t.stage += 1;
    t.botNext = Date.now() + 4000 + Math.random() * 6000;
    afterTicketChange(t);
  }

  function decideByBot(t, mod) {
    // часть споров модератор передаёт старшему администратору — решает игрок
    if (Math.random() < 0.3) {
      modPush(t, mod, "По этому обращению требуется решение старшего администратора. Передаю дело.", true);
      t.auto = false;
      t.escalated = true;
      t.status = "pending";
      t.priority = "high";
      save("tickets", state.tickets);
      toast(`#${t.num} передан администратору`, "err");
      afterTicketChange(t);
      if (state.route.name === "support") render();
      return;
    }
    const table = {
      refund: { refund: 6, warn: 3, resolve: 1 },
      warn:   { warn: 7, ban: 2, resolve: 1 },
      ban:    { ban: 5, warn: 4, resolve: 1 },
      seller: { payout: 5, resolve: 3, warnbuyer: 2 },
      buyer:  { warnbuyer: 5, resolve: 3, payout: 2 },
    }[t.want] || { resolve: 1 };
    const decision = weightedPick(table);
    modPush(t, mod, "Решение по обращению принято. Оформляю.", true);
    applyDecision(t, decision, { from: "mod", name: mod.name, tag: "Модератор" });
  }

  function weightedPick(table) {
    const entries = Object.entries(table);
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let r = Math.random() * total;
    for (const [k, w] of entries) { r -= w; if (r <= 0) return k; }
    return entries[0][0];
  }

  /* Тик модераторов: разбирают открытые споры сами */
  function moderatorTick() {
    const now = Date.now();
    for (const t of state.tickets) {
      if (t.status === "resolved" || t.auto === false) continue;
      if (t.agent == null) t.agent = Math.floor(Math.random() * MODS.length);
      if (t.botNext && now < t.botNext) continue;
      runBotStage(t);
      break; // не больше одного шага за тик
    }
  }

  /* Живой чат в спорах, которые ждут решения администратора */
  function botTicketChatter() {
    const open = state.tickets.filter(t => t.status !== "resolved" && (t.auto === false || t.escalated));
    if (!open.length) return;
    const t = open[Math.floor(Math.random() * open.length)];
    const fromBuyer = Math.random() < 0.55;
    const name = fromBuyer ? t.buyer : t.against;
    const texts = fromBuyer
      ? ["Есть продвижения по спору? Жду уже больше часа…", "Администратор, посмотрите, пожалуйста, обращение.", "Продавец опять не отвечает. Сколько можно ждать?"]
      : ["Я на связи, готов предоставить любые доказательства.", "Проверил — данные выданы корректно, могу повторить инструкцию.", "Прошу закрыть спор в мою пользу, лот был доставлен."];
    partyPush(t, name, texts[Math.floor(Math.random() * texts.length)]);
    afterTicketChange(t);
  }

  /* ============================================================
     ДЕЙСТВИЯ АДМИНА
     ============================================================ */
  function adminTakeover(t) {
    if (t.auto !== false) {
      t.auto = false;
      t.agent = t.agent == null ? 0 : t.agent;
      t.messages.push({ from: "admin", name: `${ADMIN_NAME} (Администратор)`, text: `К обращению #${t.num} подключился администратор ${ADMIN_NAME}. Беру разбор на себя.`, ts: Date.now(), sys: true });
    }
  }

  /* Единое вынесение решения: используют и админ, и модераторы-боты */
  function applyDecision(t, decision, actor) {
    const seller = sellerByLogin(t.against);
    const who = actor.name + (actor.tag ? ` · ${actor.tag}` : "");
    const from = actor.from === "admin" ? "admin" : "mod";
    const push = (text, sys) => t.messages.push({ from, name: who, text, ts: Date.now(), sys: !!sys });

    if (decision === "warn") {
      if (seller) seller.warns++;
      state.stats.warned++;
      push(`Продавцу ${t.against} вынесено предупреждение за нарушение правил.`);
      push(`⚠ ${t.against} получил предупреждение. Повторное нарушение — блокировка.`, true);
      t.status = "resolved"; t.resolution = "Предупреждение продавцу";
    } else if (decision === "warnbuyer") {
      push(`Покупателю ${t.buyer} вынесено предупреждение за нарушение правил торговли.`);
      push(`⚠ ${t.buyer} предупреждён администрацией.`, true);
      t.status = "resolved"; t.resolution = "Предупреждение покупателю";
    } else if (decision === "refund") {
      state.finance.balance = Math.round((state.finance.balance + t.amount) * 100) / 100;
      state.finance.transactions.push({ kind: "order", title: `Возврат по спору #${t.num}`, v: t.amount, status: "success", ts: Date.now() });
      state.stats.refunded += t.amount;
      save("finance", state.finance);
      push(`Спор решён в пользу покупателя. ${t.buyer} возвращено ${fmtPrice(t.amount)}.`);
      push(`💸 Возврат ${fmtPrice(t.amount)} зачислен покупателю. Продавцу вынесено предупреждение.`, true);
      if (seller) seller.warns++;
      t.status = "resolved"; t.resolution = `Возврат ${fmtPrice(t.amount)} покупателю`;
    } else if (decision === "payout") {
      push(`Спор решён в пользу продавца. Средства ${fmtPrice(t.amount)} переведены ${t.against}.`);
      push(`✅ Средства выплачены продавцу ${t.against}. Спор закрыт.`, true);
      t.status = "resolved"; t.resolution = `Выплата продавцу ${fmtPrice(t.amount)}`;
      state.stats.earned += t.amount;
    } else if (decision === "ban") {
      if (seller) { seller.banned = true; seller.online = false; }
      state.stats.banned++;
      push(`Продавец ${t.against} заблокирован за нарушение правил FunPay.`);
      push(`⛔ Аккаунт ${t.against} заблокирован. Все лоты скрыты.`, true);
      if (t.amount) {
        state.finance.balance = Math.round((state.finance.balance + t.amount) * 100) / 100;
        state.finance.transactions.push({ kind: "order", title: `Возврат по спору #${t.num} (бан продавца)`, v: t.amount, status: "success", ts: Date.now() });
        state.stats.refunded += t.amount;
        save("finance", state.finance);
      }
      t.status = "resolved"; t.resolution = "Бан продавца" + (t.amount ? ` + возврат ${fmtPrice(t.amount)}` : "");
    } else {
      push(`Спор закрыт без взысканий. Стороны пришли к соглашению.`);
      push(`✅ Обращение #${t.num} закрыто.`, true);
      t.status = "resolved"; t.resolution = "Закрыт без взысканий";
    }
    state.stats.resolved++;
    t.auto = false;
    save("tickets", state.tickets);
    save("stats", state.stats);
    toast(`Обращение #${t.num}: ${t.resolution}`, from === "mod" ? "" : "ok");
    if (state.route.name === "support" || state.route.name === "admin") render();
    setTimeout(() => botThanks(t), 1500 + Math.random() * 1800);
  }

  function ticketAct(act) {
    const t = state.tickets.find(x => x.id === state.activeTicket);
    if (!t || t.status === "resolved") return;
    adminTakeover(t);
    applyDecision(t, act, { from: "admin", name: ADMIN_NAME, tag: "Администратор" });
  }
  function botThanks(t) {
    if (t.status !== "resolved") return;
    const who = t.resolution && t.resolution.startsWith("Выплата") ? t.against : t.buyer;
    const text = (t.resolution && t.resolution.startsWith("Выплата"))
      ? "Спасибо за оперативное решение! 👍"
      : "Спасибо большое, вопрос решён! 🙏";
    t.messages.push({ from: "bot", name: who, text, ts: Date.now() });
    save("tickets", state.tickets);
    if (state.route.name === "support" && state.activeTicket === t.id) refreshTicketScroll(t);
  }

  /* ============================================================
     СОБЫТИЯ СТРАНИЦЫ
     ============================================================ */
  function bindPage() {
    const c = content();
    // круги подкатегорий и всё остальное — навигация через <a>, ссылки работают сами
    // фильтры каталога
    const fOnline = $("#fOnline"), fSearch = $("#fSearch"), fType = $("#fType"), fPlat = $("#fPlat"), fAuto = $("#fAuto");
    let edFilter = "";
    const applyFilters = () => {
      const onl = fOnline && fOnline.checked;
      const dAuto = fAuto && fAuto.checked;
      const q = fSearch ? fSearch.value.trim().toLowerCase() : "";
      const tp = fType ? fType.value : "";
      const pl = fPlat ? fPlat.value : "";
      $$("#lotsBody .tc-item").forEach(row => {
        let ok = true;
        if (onl && row.dataset.online !== "1") ok = false;
        if (dAuto && row.dataset.auto !== "1") ok = false;
        if (pl && row.dataset.plat !== pl) ok = false;
        if (tp && row.dataset.deal !== tp) ok = false;
        if (edFilter && row.dataset.edition !== edFilter) ok = false;
        if (q && !row.querySelector(".tc-desc-text").textContent.toLowerCase().includes(q)) ok = false;
        row.style.display = ok ? "" : "none";
      });
      const body = $("#lotsBody");
      if (body) {
        const shown = $$("#lotsBody .tc-item").filter(r => r.style.display !== "none").length;
        const em = $("#lotsEmpty");
        if (!shown && !em) body.insertAdjacentHTML("beforeend", `<div class="empty" id="lotsEmpty"><div class="eicon">🔍</div>Ничего не найдено по фильтрам</div>`);
        if (shown && em) em.remove();
      }
    };
    ["change", "input"].forEach(ev => {
      if (fOnline) fOnline.addEventListener(ev, applyFilters);
      if (fAuto) fAuto.addEventListener(ev, applyFilters);
      if (fSearch) fSearch.addEventListener(ev, applyFilters);
      if (fType) fType.addEventListener(ev, applyFilters);
      if (fPlat) fPlat.addEventListener(ev, applyFilters);
    });
    c.querySelectorAll("#fEdition button").forEach(b => b.addEventListener("click", () => {
      edFilter = b.dataset.ed;
      c.querySelectorAll("#fEdition button").forEach(x => { x.classList.toggle("btn-dark", x === b); x.classList.toggle("btn-gray", x !== b); });
      applyFilters();
    }));
    const fSell = $("#fSell");
    if (fSell) fSell.addEventListener("click", () => openSellModal());

    // кнопки чата
    c.querySelectorAll("[data-chat]").forEach(b => b.addEventListener("click", (e) => { e.stopPropagation(); openChatWith(b.dataset.chat); }));
    // купить сразу на странице оформления заказа
    const buyNow = $("#buyNow");
    if (buyNow) buyNow.addEventListener("click", () => buyLot(state.route.params.id));
    const checkoutForm = $("#checkoutForm");
    if (checkoutForm) checkoutForm.addEventListener("submit", (e) => { e.preventDefault(); buyLot(state.route.params.id); });
    const checkoutChat = $("#checkoutChatText");
    if (checkoutChat) {
      const cf = $("#checkoutChatForm");
      cf.addEventListener("submit", (e) => { e.preventDefault(); const v = checkoutChat.value.trim(); if (!v) return; const o = state.lots.find(x => x.id === Number(state.route.params.id)); checkoutChat.value = ""; toast("Сообщение продавцу отправлено", "ok"); if (o) openChatWith(o.seller); });
    }

    // страница заказа: подтверждение / спор / переписка
    const confirmBtn = $("#confirmOrder");
    if (confirmBtn) confirmBtn.addEventListener("click", () => orderConfirm());
    const disputeBtn = $("#disputeOrder");
    if (disputeBtn) disputeBtn.addEventListener("click", () => orderDispute());
    const orderForm = $("#orderForm");
    if (orderForm) {
      loadOrderThread();
      orderForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const ta = $("#orderText");
        const text = ta.value.trim();
        if (!text) return;
        const o = findOrder(state.route.params.id);
        if (!o) return;
        o.messages.push({ from: "me", name: ADMIN_NAME, text, ts: Date.now() });
        ta.value = "";
        save("purchases", state.purchases); save("sales", state.sales);
        loadOrderThread();
        const other = state.purchases.includes(o) ? o.seller : o.buyer;
        setTimeout(() => orderBotReply(o, other), 1600 + Math.random() * 2200);
      });
    }

    // фильтр заказов
    const ordersFilter = $("#ordersFilter");
    if (ordersFilter) {
      const role = ordersFilter.dataset.role;
      const apply = () => {
        const q = (ordersFilter.querySelector('[name="id"]').value || "").trim().toUpperCase();
        const who = (ordersFilter.querySelector('[name="' + (role === "buy" ? "seller" : "buyer") + '"]').value || "").trim().toLowerCase();
        const st = ordersFilter.querySelector('[name="state"]').value;
        $$(".orders-table .tc-item").forEach(row => {
          let ok = true;
          if (q && !row.querySelector(".tc-order").textContent.toUpperCase().includes(q.replace(/^#/, ""))) ok = false;
          if (who && !row.querySelector(".media-user-name").textContent.toLowerCase().includes(who)) ok = false;
          if (st && !row.classList.contains({ paid: "info", closed: "success", refunded: "danger" }[st])) ok = false;
          row.style.display = ok ? "" : "none";
        });
      };
      ordersFilter.querySelectorAll("input,select").forEach(el => { el.addEventListener("input", apply); el.addEventListener("change", apply); });
    }
    const exportBtn = $("[data-export]");
    if (exportBtn) exportBtn.addEventListener("click", () => exportOrders());

    // финансы: фильтр операций и вывод
    const txBtn = $("#txFilterBtn");
    if (txBtn) {
      txBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const menu = txBtn.parentElement.querySelector(".dropdown-menu");
        if (menu) menu.classList.toggle("open");
      });
      document.addEventListener("click", () => { const m = txBtn.parentElement.querySelector(".dropdown-menu"); if (m) m.classList.remove("open"); }, { once: true });
    }
    c.querySelectorAll("[data-tx]").forEach(a => a.addEventListener("click", () => {
      const kind = a.dataset.tx;
      const label = { "": "Все операции", payment: "Пополнения", withdraw: "Выводы", order: "Заказы", other: "Другое" }[kind] || "Все операции";
      const ft = $(".filter-text"); if (ft) ft.textContent = label;
      const menu = a.closest(".dropdown-menu"); if (menu) menu.classList.remove("open");
      $$(".transactions .tc-item").forEach(row => {
        const kind = row.dataset.kind;
        const show = !a.dataset.tx ? true
          : a.dataset.tx === "order" ? kind === "order"
          : a.dataset.tx === "payment" ? kind === "payment"
          : a.dataset.tx === "withdraw" ? kind === "withdraw"
          : (kind !== "order" && kind !== "payment" && kind !== "withdraw");
        row.style.display = show ? "" : "none";
      });
    }));
    const withdrawBtn = $("#withdrawBtn");
    if (withdrawBtn) withdrawBtn.addEventListener("click", () => withdrawMoney());
    const topupBtn = $("#topupBtn");
    if (topupBtn) topupBtn.addEventListener("click", () => go("#/topup"));
    const topupForm = $("#topupForm");
    if (topupForm) {
      c.querySelectorAll("[data-sum]").forEach(b => b.addEventListener("click", () => { const a = $("#topupAmount"); if (a) a.value = b.dataset.sum; }));
      topupForm.addEventListener("submit", (e) => { e.preventDefault(); doTopup($("#topupAmount").value); });
    }

    // список сообщений
    c.querySelectorAll("[data-chat-open]").forEach(el => el.addEventListener("click", () => { state.activeChat = el.dataset.chatOpen; markChatRead(el.dataset.chatOpen); render(); }));
    const chatForm = $("#chatForm");
    if (chatForm) {
      chatForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const ta = $("#chatText");
        const text = ta.value.trim();
        if (!text) return;
        const ch = state.chats.find(x => x.with === state.activeChat);
        ch.messages.push({ from: "me", name: ADMIN_NAME, text, ts: Date.now() });
        ta.value = "";
        save("chats", state.chats);
        const sc = $("#chatScroll"); sc.innerHTML = ch.messages.map(bubble).join(""); sc.scrollTop = sc.scrollHeight;
        setTimeout(() => botSellerReply(state.activeChat, false), 1500 + Math.random() * 2500);
      });
    }
    // тикеты
    c.querySelectorAll("[data-ticket]").forEach(el => el.addEventListener("click", () => { state.activeTicket = Number(el.dataset.ticket); render(); const sc = $("#ticketScroll"); if (sc) sc.scrollTop = sc.scrollHeight; }));
    c.querySelectorAll("[data-goto-ticket]").forEach(el => el.addEventListener("click", () => { state.activeTicket = Number(el.dataset.gotoTicket); go("#/support"); }));
    const tp = $("#tPriority");
    if (tp) tp.addEventListener("change", () => {
      const t = state.tickets.find(x => x.id === state.activeTicket);
      if (t) { t.priority = tp.value; save("tickets", state.tickets); toast(tp.value === "high" ? "Помечено как срочное" : "Обычный приоритет"); }
    });
    const tForm = $("#ticketForm");
    if (tForm) tForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const ta = $("#ticketText");
      const text = ta.value.trim();
      if (!text) return;
      const t = state.tickets.find(x => x.id === state.activeTicket);
      t.messages.push({ from: "admin", name: `${ADMIN_NAME} (Администратор)`, text, ts: Date.now() });
      ta.value = "";
      save("tickets", state.tickets);
      refreshTicketScroll(t);
      setTimeout(() => botTicketChatter(), 2500 + Math.random() * 2500);
    });
    c.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", () => ticketAct(b.dataset.act)));
    // админ таблица
    c.querySelectorAll("[data-banuser]").forEach(b => b.addEventListener("click", () => { adminBan(b.dataset.banuser, true); }));
    c.querySelectorAll("[data-unban]").forEach(b => b.addEventListener("click", () => { adminBan(b.dataset.unban, false); }));
    c.querySelectorAll(".role-select[data-user]").forEach(sel => sel.addEventListener("change", () => {
      toast(`Роль ${sel.dataset.user} изменена на «${sel.value}»`, "ok");
      if (sel.value === "Заблокирован") adminBan(sel.dataset.user, true, true);
    }));
  }
  function adminBan(login, banned, silent) {
    const s = sellerByLogin(login);
    if (s) { s.banned = banned; if (banned) s.online = false; }
    if (!silent) { state.stats.banned += banned ? 1 : 0; save("stats", state.stats); }
    toast(`${login} ${banned ? "заблокирован" : "разблокирован"}`, banned ? "err" : "ok");
    render();
  }
  function openSellModal() {
    const g = GAMES.find(x => x.id === state.route.params.id);
    if (!g) return;
    const m = $("#modal"), card = $("#modalCard");
    card.innerHTML = `
      <div class="modal-head"><span>Продать лот · ${esc(g.title)}</span><button type="button" class="modal-x" id="sellCancel">×</button></div>
      <form id="sellForm">
        <div class="modal-body">
          <label class="modal-label">Описание лота</label>
          <input class="form-control" name="title" placeholder="Например: ${esc(g.title)} — аккаунт, пароль в комплекте" required>
          <div class="modal-row">
            <div><label class="modal-label">Раздел</label><select class="form-control" name="sub">${g.subs.map(s => `<option>${esc(s)}</option>`).join("")}</select></div>
            <div><label class="modal-label">Цена, ₽</label><input class="form-control" name="price" type="number" min="1" step="0.01" placeholder="500" required></div>
          </div>
          <div class="modal-row">
            <div><label class="modal-label">Платформа</label><select class="form-control" name="plat"><option>PC</option><option>PS</option><option>Xbox</option></select></div>
            <div><label class="modal-label">В наличии, шт.</label><input class="form-control" name="stock" type="number" min="1" value="1"></div>
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-default" id="sellCancel2">Отмена</button>
          <button type="submit" class="btn btn-primary">Выставить лот</button>
        </div>
      </form>`;
    m.classList.remove("hidden");
    const close = () => m.classList.add("hidden");
    card.querySelector("#sellCancel").onclick = close;
    card.querySelector("#sellCancel2").onclick = close;
    card.querySelector("#sellForm").onsubmit = (e) => {
      e.preventDefault();
      const f = e.target;
      state.lots.unshift({
        id: lotSeq++, game: g.id, sub: f.sub.value, title: f.title.value.trim(), desc: makeLotDesc(f.sub.value),
        price: Math.round((Number(f.price.value) || 0) * 100) / 100, seller: ADMIN_NAME, mine: true,
        stock: Math.max(1, Number(f.stock.value) || 1), auto: false, plat: f.plat.value, edition: "", deal: "Продажа",
      });
      close();
      save("userLots", state.lots.filter(x => x.mine));
      toast("Лот выставлен на продажу", "ok");
      render();
    };
  }
  function openChatWith(login) { ensureChat(login); state.activeChat = login; markChatRead(login); go("#/messages"); }
  function markChatRead(login) { const c = state.chats.find(x => x.with === login); if (c) c.unread = 0; state.unread = Math.max(0, state.unread - (c ? c.unread : 0)); updateBadges(); }

  /* ============================================================
     HEADER
     ============================================================ */
  function bindHeader() {
    $("#topSearch").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = $("#topSearchInput").value.trim();
      if (q) { go(`#/search/${encodeURIComponent(q)}`); $("#topSearchInput").value = ""; }
    });
    $$("[data-dd]").forEach(a => a.addEventListener("click", (e) => {
      e.preventDefault();
      const kind = a.dataset.dd;
      const id = kind === "help" ? "helpMenu" : "userMenu";
      const menu = document.getElementById(id);
      const existing = menu.querySelector(".dropdown-menu");
      if (existing) { existing.classList.toggle("open"); return; }
      const dm = document.createElement("div");
      dm.className = "dropdown-menu open";
      dm.innerHTML = kind === "help"
        ? `<a href="#/support">Правила торговли</a><a href="#/support">Центр поддержки</a><a href="#/support">Открыть спор</a>`
        : `<div class="dd-head">${esc(ADMIN_NAME)} · Администратор</div>
           <a href="#/purchases">Мои покупки</a>
           <a href="#/sales">Мои продажи</a>
           <a href="#/messages">Сообщения</a>
           <a href="#/finance">Финансы</a>
           <div class="dd-sep"></div>
           <a href="#/admin">Админ-панель</a>
           <button data-role="mod">Переключить на «Модератор»</button>`;
      menu.appendChild(dm);
      dm.addEventListener("click", (e) => {
        if (e.target.dataset.role === "mod") { toast("Вы вошли как Модератор · споры доступны", "ok"); dm.classList.remove("open"); }
        else if (e.target.tagName === "A") dm.classList.remove("open");
      });
    }));
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-item")) $$(".dropdown-menu").forEach(m => m.classList.remove("open"));
    });
  }

  /* ============================================================
     СТАРТ
     ============================================================ */
  function init() {
    buildLots();
    const savedLots = load("userLots", null);
    if (Array.isArray(savedLots) && savedLots.length) {
      const restored = savedLots.map(l => ({ ...l, id: lotSeq++, mine: true }));
      state.lots.unshift(...restored);
    }
    seedOrders();
    state.chats = load("chats", []);
    state.tickets = load("tickets", []);
    const seenNums = new Set();
    state.tickets = state.tickets
      .filter(t => t && t.num >= 100 && t.num <= 110)
      .sort((a, b) => b.created - a.created)
      .filter(t => seenNums.has(t.num) ? false : (seenNums.add(t.num), true));
    save("tickets", state.tickets);
    ticketSeq = 100;
    while (ticketSeq <= 110 && state.tickets.some(t => t.num === ticketSeq)) ticketSeq++;
    if (ticketSeq > 110) ticketSeq = 100;
    ticketUid = Math.max(1, ...state.tickets.map(t => Number(t.id) || 0)) + 1;
    if (state.activeTicket && !state.tickets.some(t => t.id === state.activeTicket)) state.activeTicket = null;
    const savedPurchases = load("purchases", null);
    if (Array.isArray(savedPurchases) && savedPurchases.length) state.purchases = savedPurchases;
    const savedSales = load("sales", null);
    if (Array.isArray(savedSales) && savedSales.length) state.sales = savedSales;
    const savedFinance = load("finance", null);
    if (savedFinance && typeof savedFinance.balance === "number" && Array.isArray(savedFinance.transactions)) state.finance = savedFinance;
    state.stats = load("stats", state.stats);
    const banned = load("users", null);
    if (banned) state.sellers.forEach(s => { if (banned[s.login]) { s.banned = true; s.online = false; } });

    if (!state.tickets.length) { newBotTicket(); setTimeout(newBotTicket, 3000); }
    $("#topAvatar").textContent = ADMIN_NAME.slice(0, 1).toUpperCase();

    bindHeader();
    state.route = parseHash();
    render();
    if (!location.hash) go("#/");

    // боты: модераторы разбирают споры
    setInterval(() => { if (state.tickets.filter(t => t.status !== "resolved").length < 10) newBotTicket(); }, 24000 + Math.random() * 14000);
    setInterval(moderatorTick, 4500);
    setInterval(botTicketChatter, 11000 + Math.random() * 7000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
