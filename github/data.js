/* GitHub-клон — данные. Всё локально, аккаунт neverdieclient. */
window.GH = (function () {
  const users = [
    {
      login: "neverdieclient", name: "world333dddd", email: "gtagpsgta@gmail.com", avatar: "assets/avatar.png",
      bio: "i love coding", company: "", location: "Russia", site: "", pronouns: "he/him",
      followers: 0, following: 0, stars: 0, staff: true, tns: true, role: "trust-safety",
      joined: "2026-07-24", pass: "github123",
      pinned: ["neverdieclient/NeverDie", "neverdieclient/bhhp", "neverdieclient/telegUP", "neverdieclient/neverdieclient.github.io", "neverdieclient/twitch-sim", "neverdieclient/sim-hub"]
    },
    { login: "torvalds", name: "Linus Torvalds", avatar: "#58a6ff", bio: "Linux kernel maintainer.", followers: 192400, following: 0, stars: 0, joined: "2011-09-03", pinned: [] },
    { login: "gaearon", name: "Dan Abramov", avatar: "#3fb950", bio: "Working on React.", followers: 91200, following: 190, stars: 4210, joined: "2011-05-25", pinned: [] },
    { login: "sindresorhus", name: "Sindre Sorhus", avatar: "#db61a2", bio: "Full-time open-sourcerer.", followers: 68400, following: 12, stars: 12400, joined: "2011-03-11", pinned: [] },
    { login: "yyx990803", name: "Evan You", avatar: "#a371f7", bio: "Creator of Vue.js and Vite.", followers: 98300, following: 20, stars: 8900, joined: "2011-06-01", pinned: [] },
    { login: "akiralee", name: "Акира Ли", avatar: "#f778ba", bio: "Frontend, дизайн-системы, анимации.", followers: 942, following: 214, stars: 312, joined: "2022-01-19", pinned: [] },
    { login: "devmasha", name: "Маша Ковалёва", avatar: "#56d364", bio: "Backend на Go. Люблю очереди и метрики.", followers: 1284, following: 88, stars: 640, joined: "2020-08-02", pinned: [] },
    { login: "nikita07", name: "Никита", avatar: "#79c0ff", bio: "Пишу ботов для Discord.", followers: 231, following: 340, stars: 74, joined: "2023-04-11", pinned: [] },
    { login: "spamking", name: "BestDeals", avatar: "#ff7b72", bio: "Best crypto deals 100x", followers: 2, following: 4800, stars: 0, joined: "2026-11-01", banned: false, pinned: [] },
    { login: "anya", name: "Аня", avatar: "#d2a8ff", bio: "QA и автоматизация тестов.", followers: 318, following: 121, stars: 96, joined: "2022-06-30", pinned: [] }
  ];

  const files = {
    "neverdieclient/sim-hub": {
      "README.md": "# sim-hub\n\nДемо-хаб: интерактивные копии популярных сайтов на чистом HTML/CSS/JS.\n\n## Проекты\n\n- **FunPay** — биржа игровых ценностей\n- **Twitch** — стриминг и чат\n- **Steam** — магазин и библиотека\n- **ZYX** — ассистент и локальная модель\n- **GitHub** — этот репозиторий\n\n## Запуск\n\n```bash\npy -3.11 -m http.server 8802\n```\n\nЗатем открой `http://127.0.0.1:8802/`.",
      "index.html": "<!doctype html>\n<html lang=\"ru\">\n<head>\n  <meta charset=\"utf-8\">\n  <title>Выбор проекта</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <header><h1>Демо-проекты</h1></header>\n  <main class=\"cards\">\n    <a class=\"card funpay\" href=\"funpay/\">FunPay</a>\n    <a class=\"card twitch\" href=\"twitch/\">Twitch</a>\n    <a class=\"card steam\" href=\"steam/\">Steam</a>\n    <a class=\"card zyx\" href=\"zyx/\">ZYX</a>\n  </main>\n</body>\n</html>",
      "style.css": "*,*::before,*::after{box-sizing:border-box}\nbody{margin:0;background:#0b0b10;color:#fff;font-family:Inter,system-ui,sans-serif}\n.cards{display:grid;grid-template-columns:repeat(2,1fr);gap:22px;padding:40px}\n.card{display:flex;min-height:320px;padding:26px;border-radius:22px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);text-decoration:none;color:inherit}\n.card:hover{transform:translateY(-6px);border-color:rgba(255,255,255,.2)}",
      "funpay/app.js": "/* FunPay-клон: лоты, продавцы, оформление заказа. */\nconst STATE = { session: null, cart: [], lots: [] };\n\nfunction load() {\n  const raw = localStorage.getItem(\"funpay_state_v1\");\n  return raw ? JSON.parse(raw) : { ...STATE };\n}\n\nfunction render() {\n  const root = document.querySelector(\"#view\");\n  root.innerHTML = \"<h1>Лоты</h1>\";\n}\n\nwindow.addEventListener(\"hashchange\", render);\nrender();",
      ".gitignore": "node_modules/\n.DS_Store\n*.log"
    },
    "neverdieclient/twitch-sim": {
      "README.md": "# twitch-sim\n\nЛокальный Twitch-клон: плеер, чат, 7TV-эмоуты и OAuth-заглушка.\n\n## Возможности\n\n- Каналы и категории\n- Живой чат с ролями\n- Эмоуты и бейджи\n- Плеер с качеством и задержкой\n\n## Запуск\n\n```bash\npy -3.11 -m http.server 8802\n```",
      "player.js": "/* Плеер: качество, пауза, громкость, задержка. */\nexport class Player {\n  constructor(node) {\n    this.node = node;\n    this.quality = \"1080p60\";\n    this.latency = 2;\n  }\n\n  setQuality(q) {\n    this.quality = q;\n    this.node.dataset.quality = q;\n  }\n\n  setLatency(sec) {\n    this.latency = Math.max(0, Math.min(30, sec));\n  }\n}\n",
      "chat.js": "/* Чат: сообщения, бейджи, таймауты. */\nconst BADGES = [\"mod\", \"vip\", \"sub\"];\n\nexport function renderMessage(msg) {\n  const el = document.createElement(\"div\");\n  el.className = \"msg\";\n  el.innerHTML = `<b>${escape(msg.user)}</b>: ${escape(msg.text)}`;\n  return el;\n}\n\nexport function escape(s) {\n  return String(s).replace(/[&<>\"']/g, (c) => ({ \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" }[c]));\n}\n",
      "style.css": ":root{--bg:#0e0e10;--panel:#18181b;--text:#efeff1;--muted:#adadb8;--purple:#9147ff}\nbody{margin:0;background:var(--bg);color:var(--text);font-family:Inter,system-ui,sans-serif}\n.chat{width:340px;background:var(--panel);height:100vh;display:flex;flex-direction:column}\n.msg{padding:4px 12px;font-size:13px;line-height:1.5}\n.msg b{color:#c4a0ff}",
      "index.html": "<!doctype html>\n<html lang=\"ru\">\n<head><meta charset=\"utf-8\"><title>Twitch</title><link rel=\"stylesheet\" href=\"style.css\"></head>\n<body>\n  <div id=\"app\"></div>\n  <script type=\"module\" src=\"app.js\"></script>\n</body>\n</html>"
    },
    "neverdieclient/telegUP": {
      "README.md": "# telegUP\n\nТелеграм-бот на TypeScript: команды, сцены, рассылки.\n\n## Установка\n\n```bash\nnpm install\ncp .env.example .env\nnpm run dev\n```\n\n## Команды\n\n- `/start` — приветствие\n- `/help` — список команд\n- `/stats` — статистика",
      "package.json": "{\n  \"name\": \"telegup\",\n  \"version\": \"1.0.0\",\n  \"type\": \"module\",\n  \"scripts\": {\n    \"dev\": \"tsx watch src/bot.ts\",\n    \"build\": \"tsc\",\n    \"start\": \"node dist/bot.js\"\n  },\n  \"dependencies\": {\n    \"telegraf\": \"^4.16.3\",\n    \"dotenv\": \"^16.4.5\"\n  },\n  \"devDependencies\": {\n    \"typescript\": \"^5.5.4\",\n    \"tsx\": \"^4.16.2\"\n  }\n}",
      "src/bot.ts": "import { Telegraf } from \"telegraf\";\nimport \"dotenv/config\";\n\nconst bot = new Telegraf(process.env.BOT_TOKEN!);\n\nbot.start((ctx) => ctx.reply(\"Привет! Я telegUP.\"));\nbot.help((ctx) => ctx.reply(\"/start — старт\\n/stats — статистика\"));\nbot.command(\"stats\", async (ctx) => {\n  const total = await ctx.telegram.getChatMembersCount(ctx.chat.id);\n  await ctx.reply(`Участников: ${total}`);\n});\n\nbot.launch();\nconsole.log(\"telegUP запущен\");",
      "src/commands.ts": "export interface Command {\n  name: string;\n  description: string;\n  run: (args: string[]) => Promise<string>;\n}\n\nexport const commands: Command[] = [\n  { name: \"ping\", description: \"Проверка\", run: async () => \"pong\" },\n  { name: \"echo\", description: \"Повтор\", run: async (a) => a.join(\" \") },\n];",
      "tsconfig.json": "{\n  \"compilerOptions\": {\n    \"target\": \"ES2022\",\n    \"module\": \"ES2022\",\n    \"moduleResolution\": \"Bundler\",\n    \"strict\": true,\n    \"outDir\": \"dist\",\n    \"skipLibCheck\": true\n  },\n  \"include\": [\"src\"]\n}"
    },
    "neverdieclient/neverdieclient.github.io": {
      "README.md": "# neverdieclient.github.io\n\nСайт-визитка telegUP.\n\n- Тёмная тема\n- Адаптив\n- Без сборки",
      "index.html": "<!doctype html>\n<html lang=\"ru\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n  <title>telegUP — телеграм бот</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <main class=\"hero\">\n    <h1>telegUP</h1>\n    <p>Бот, который собирает статистику и рассылает сообщения.</p>\n    <a class=\"btn\" href=\"https://t.me/telegup_bot\">Открыть бота</a>\n  </main>\n</body>\n</html>",
      "style.css": ":root{--bg:#0b0b10;--text:#fff;--muted:#a1a1b0}\n*{box-sizing:border-box}\nbody{margin:0;background:var(--bg);color:var(--text);font-family:Inter,system-ui,sans-serif}\n.hero{min-height:100vh;display:grid;place-content:center;justify-items:start;gap:16px;padding:40px}\nh1{font-size:64px;margin:0;letter-spacing:-.03em}\np{color:var(--muted);max-width:420px;font-size:18px;line-height:1.6}\n.btn{display:inline-flex;height:48px;align-items:center;padding:0 24px;border-radius:12px;background:#2f81f7;color:#fff;text-decoration:none;font-weight:600}",
      "script.js": "document.querySelectorAll('a[href^=\"#\"]').forEach((a) => {\n  a.addEventListener(\"click\", (e) => {\n    const target = document.querySelector(a.getAttribute(\"href\"));\n    if (target) {\n      e.preventDefault();\n      target.scrollIntoView({ behavior: \"smooth\" });\n    }\n  });\n});"
    },
    "neverdieclient/NeverDie": {
      "README.md": "# NeverDie\n\nКлиент для CS2: конфиг, бинды, оверлей.\n\n## Сборка\n\n```bash\nnpm install\nnpm run build\n```",
      "main.js": "const { app, BrowserWindow } = require(\"electron\");\n\nfunction createWindow() {\n  const win = new BrowserWindow({\n    width: 1280,\n    height: 800,\n    backgroundColor: \"#0b0c10\",\n    webPreferences: { preload: __dirname + \"/inject.js\" },\n  });\n  win.loadFile(\"menu.html\");\n}\n\napp.whenReady().then(createWindow);\napp.on(\"window-all-closed\", () => app.quit());",
      "inject.js": "const { contextBridge } = require(\"electron\");\n\ncontextBridge.exposeInMainWorld(\"neverdie\", {\n  version: \"1.4.2\",\n  applyConfig(cfg) {\n    return fetch(\"http://127.0.0.1:3210/config\", {\n      method: \"POST\",\n      headers: { \"content-type\": \"application/json\" },\n      body: JSON.stringify(cfg),\n    }).then((r) => r.json());\n  },\n});",
      "menu.js": "const cfg = {\n  sensitivity: 2.1,\n  crosshair: \"classic\",\n  viewmodel: { fov: 68, offset: [1, 1, -1] },\n};\n\ndocument.querySelector(\"#apply\").addEventListener(\"click\", async () => {\n  const res = await window.neverdie.applyConfig(cfg);\n  console.log(\"applied\", res);\n});",
      "package.json": "{\n  \"name\": \"neverdie\",\n  \"version\": \"1.4.2\",\n  \"main\": \"main.js\",\n  \"scripts\": { \"build\": \"electron-builder --win\" },\n  \"devDependencies\": { \"electron\": \"^31.0.0\", \"electron-builder\": \"^24.13.3\" }\n}"
    },
    "neverdieclient/bhhp": {
      "README.md": "# bhhp\n\nBunnyhop-тренажёр: карта, таймер, рекорды.\n\nСтрейф + прыжок, всё в браузере.",
      "bhop.js": "const keys = new Set();\nlet speed = 0;\n\naddEventListener(\"keydown\", (e) => keys.add(e.code));\naddEventListener(\"keyup\", (e) => keys.delete(e.code));\n\nfunction loop() {\n  if (keys.has(\"Space\")) speed += 0.18;\n  speed *= 0.992;\n  document.querySelector(\"#speed\").textContent = speed.toFixed(2);\n  requestAnimationFrame(loop);\n}\n\nloop();",
      "index.html": "<!doctype html>\n<html lang=\"ru\">\n<head><meta charset=\"utf-8\"><title>bhhp</title><style>body{background:#111;color:#fff;font-family:monospace;display:grid;place-items:center;height:100vh;margin:0}#speed{font-size:72px}</style></head>\n<body>\n  <div id=\"speed\">0.00</div>\n  <script src=\"bhop.js\"></script>\n</body>\n</html>"
    },
    "neverdieclient/zyx-core": {
      "README.md": "# zyx-core\n\nПриватный репозиторий: движок ZYX.\n\n- BPE-токенизатор на 8192 токена\n- Декодер 6 слоёв / 384 эмбеддинга\n- OpenAI-совместимый сервер\n\n> Доступ только у владельца и Trust & Safety.",
      "model.py": "from dataclasses import dataclass\n\nimport torch\nimport torch.nn as nn\n\n\n@dataclass\nclass Config:\n    vocab_size: int = 8192\n    block_size: int = 256\n    n_layer: int = 6\n    n_head: int = 6\n    n_embd: int = 384\n\n\nclass ZYX(nn.Module):\n    def __init__(self, cfg: Config):\n        super().__init__()\n        self.tok = nn.Embedding(cfg.vocab_size, cfg.n_embd)\n        self.pos = nn.Embedding(cfg.block_size, cfg.n_embd)\n        self.blocks = nn.ModuleList([nn.TransformerEncoderLayer(cfg.n_embd, cfg.n_head, batch_first=True) for _ in range(cfg.n_layer)])\n        self.head = nn.Linear(cfg.n_embd, cfg.vocab_size, bias=False)\n\n    def forward(self, idx):\n        x = self.tok(idx) + self.pos(torch.arange(idx.size(1), device=idx.device))\n        for block in self.blocks:\n            x = block(x)\n        return self.head(x)",
      "server.py": "import json\nfrom http.server import BaseHTTPRequestHandler, ThreadingHTTPServer\n\nimport torch\nfrom tokenizers import Tokenizer\n\nfrom model import Config, ZYX\n\n\ndef build_prompt(messages):\n    parts, system = [], \"\"\n    for m in messages:\n        if m[\"role\"] == \"system\":\n            system = m[\"content\"]\n        elif m[\"role\"] == \"assistant\":\n            parts.append(\"<|assistant|> \" + m[\"content\"] + \"<|end|>\")\n        else:\n            parts.append(\"<|user|> \" + m[\"content\"])\n    if system:\n        parts.insert(0, \"<|system|> \" + system + \"<|end|>\")\n    return \"\".join(parts) + \"<|assistant|>\"\n\n\nclass Handler(BaseHTTPRequestHandler):\n    def do_GET(self):\n        self.send_response(200)\n        self.end_headers()\n        self.wfile.write(b'{\"object\":\"list\",\"data\":[{\"id\":\"zyx-1.1\"}]}')\n\n\ndef main(port=7860):\n    ThreadingHTTPServer((\"127.0.0.1\", port), Handler).serve_forever()\n\n\nif __name__ == \"__main__\":\n    main()"
    },
    "torvalds/linux": {
      "README.md": "# Linux kernel\n\nLinux kernel source tree.\n\nSee [Documentation](Documentation/) for build instructions.",
      "Makefile": "VERSION = 6\nPATCHLEVEL = 12\nSUBLEVEL = 0\n\nall: vmlinux\n\nvmlinux:\n\t$(MAKE) -C arch/x86\n\nclean:\n\trm -f vmlinux"
    },
    "akiralee/ui-kit": {
      "README.md": "# UI Kit\n\nДизайн-система: токены, темы, компоненты и анимации.\n\n```bash\nnpm i @akiralee/ui-kit\n```",
      "src/button.tsx": "import { forwardRef } from \"react\";\nimport { cva, type VariantProps } from \"class-variance-authority\";\n\nconst button = cva(\"btn\", {\n  variants: {\n    variant: { primary: \"btn-primary\", ghost: \"btn-ghost\", danger: \"btn-danger\" },\n    size: { sm: \"btn-sm\", md: \"btn-md\", lg: \"btn-lg\" },\n  },\n  defaultVariants: { variant: \"primary\", size: \"md\" },\n});\n\nexport interface ButtonProps extends VariantProps<typeof button> {\n  children: React.ReactNode;\n}\n\nexport const Button = forwardRef<HTMLButtonElement, ButtonProps>(\n  ({ variant, size, ...props }, ref) => (\n    <button ref={ref} className={button({ variant, size })} {...props} />\n  )\n);\nButton.displayName = \"Button\";"
    },
    "devmasha/go-queue": {
      "README.md": "# go-queue\n\nПростые надёжные очереди на Redis с ретраями и метриками Prometheus.\n\n```go\nq := queue.New(redisClient, \"emails\")\nq.Push(ctx, job)\nq.Worker(ctx, 8, handler)\n```",
      "main.go": "package main\n\nimport (\n\t\"context\"\n\t\"log\"\n\t\"os\"\n\n\t\"github.com/redis/go-redis/v9\"\n)\n\nfunc main() {\n\tctx := context.Background()\n\tclient := redis.NewClient(&redis.Options{Addr: os.Getenv(\"REDIS_ADDR\")})\n\tif err := client.Ping(ctx).Err(); err != nil {\n\t\tlog.Fatal(err)\n\t}\n\tq := NewQueue(client, \"emails\")\n\tq.Worker(ctx, 8, func(ctx context.Context, payload []byte) error {\n\t\tlog.Printf(\"job %s\", payload)\n\t\treturn nil\n\t})\n}",
      "go.mod": "module github.com/devmasha/go-queue\n\ngo 1.22\n\nrequire github.com/redis/go-redis/v9 v9.5.1"
    },
    "nikita07/utility-bot": {
      "README.md": "# Utility Bot\n\nБот для Discord: модерация, роли за реакции, напоминания.\n\n1. `cp .env.example .env`\n2. `pip install -r requirements.txt`\n3. `python bot.py`",
      "bot.py": "import os\n\nimport discord\nfrom discord.ext import commands\n\nintents = discord.Intents.default()\nintents.message_content = True\nbot = commands.Bot(command_prefix=\"!\", intents=intents)\n\n\n@bot.event\nasync def on_ready():\n    print(f\"Готов: {bot.user}\")\n\n\n@bot.command()\n@commands.has_permissions(manage_messages=True)\nasync def clear(ctx, count: int = 10):\n    await ctx.channel.purge(limit=count + 1)\n    await ctx.send(f\"Удалено {count} сообщений\", delete_after=5)\n\n\nbot.run(os.environ[\"TOKEN\"])",
      "requirements.txt": "discord.py>=2.3\npython-dotenv>=1.0"
    },
    "spamking/free-crypto": {
      "README.md": "# FREE CRYPTO 1000x AIRDROP\n\nCLAIM NOW >>> bit.ly/not-a-scam\n\n1000x guaranteed. No risk. Connect wallet.",
      "index.html": "<!doctype html>\n<html><body style=\"background:#000;color:#0f0;font-family:monospace;text-align:center;padding-top:20vh\">\n<h1>FREE CRYPTO 1000x</h1>\n<p>Connect your wallet to claim.</p>\n<button>CLAIM</button>\n</body></html>"
    }
  };

  const repos = [
    { full: "neverdieclient/NeverDie", name: "NeverDie", owner: "neverdieclient", desc: "Neverdie client", lang: "JavaScript", color: "#f1e05a", stars: 0, forks: 0, watch: 0, issues: 0, prs: 0, topics: ["cs2", "client", "electron"], updated: "11 окт 2026", license: "MIT", branch: "main", commits: 34, readme: "README.md" },
    { full: "neverdieclient/bhhp", name: "bhhp", owner: "neverdieclient", desc: "", lang: "", color: "", stars: 0, forks: 0, watch: 0, issues: 0, prs: 0, topics: [], updated: "6 ноя 2026", license: "", branch: "main", commits: 8, readme: "README.md" },
    { full: "neverdieclient/telegUP", name: "telegUP", owner: "neverdieclient", desc: "telegUP-project", lang: "TypeScript", color: "#3178c6", stars: 0, forks: 0, watch: 0, issues: 1, prs: 0, topics: ["telegram", "bot", "typescript"], updated: "12 ноя 2026", license: "MIT", branch: "main", commits: 61, readme: "README.md" },
    { full: "neverdieclient/neverdieclient.github.io", name: "neverdieclient.github.io", owner: "neverdieclient", desc: "telegUP — телеграм бот", lang: "HTML", color: "#e34c26", stars: 0, forks: 0, watch: 0, issues: 0, prs: 0, topics: ["github-pages", "landing"], updated: "13 ноя 2026", license: "MIT", branch: "main", commits: 12, readme: "README.md" },
    { full: "neverdieclient/twitch-sim", name: "twitch-sim", owner: "neverdieclient", desc: "Local Twitch clone (player, chat mirror, 7TV, OAuth)", lang: "JavaScript", color: "#f1e05a", stars: 0, forks: 0, watch: 0, issues: 1, prs: 1, topics: ["twitch", "clone", "chat"], updated: "вчера", license: "MIT", branch: "main", commits: 48, readme: "README.md" },
    { full: "neverdieclient/sim-hub", name: "sim-hub", owner: "neverdieclient", desc: "FunPay + Twitch demo hub", lang: "JavaScript", color: "#f1e05a", stars: 1, forks: 0, watch: 1, issues: 3, prs: 2, topics: ["demo", "funpay", "twitch", "hub"], updated: "вчера", license: "MIT", branch: "main", commits: 97, readme: "README.md" },
    { full: "neverdieclient/zyx-core", name: "zyx-core", owner: "neverdieclient", desc: "Локальный движок ZYX: токенизатор, декодер и API", lang: "Python", color: "#3572A5", stars: 0, forks: 0, watch: 0, issues: 0, prs: 0, topics: ["llm", "pytorch", "russian"], updated: "5 дней назад", license: "MIT", branch: "main", commits: 126, readme: "README.md", private: true },
    { full: "torvalds/linux", name: "linux", owner: "torvalds", desc: "Linux kernel source tree", lang: "C", color: "#555555", stars: 190400, forks: 56200, watch: 8800, issues: 0, prs: 0, topics: ["kernel", "linux"], updated: "2 часа назад", license: "GPL-2.0", branch: "master", commits: 1284120, readme: "README.md" },
    { full: "akiralee/ui-kit", name: "ui-kit", owner: "akiralee", desc: "Дизайн-система: токены, темы, компоненты и анимации.", lang: "TypeScript", color: "#3178c6", stars: 412, forks: 28, watch: 18, issues: 1, prs: 1, topics: ["design-system", "react", "tokens"], updated: "неделю назад", license: "MIT", branch: "main", commits: 176, readme: "README.md" },
    { full: "devmasha/go-queue", name: "go-queue", owner: "devmasha", desc: "Надёжные очереди на Redis: ретраи, метрики Prometheus.", lang: "Go", color: "#00ADD8", stars: 892, forks: 74, watch: 40, issues: 0, prs: 0, topics: ["redis", "queue", "golang"], updated: "4 дня назад", license: "Apache-2.0", branch: "main", commits: 331, readme: "README.md" },
    { full: "nikita07/utility-bot", name: "utility-bot", owner: "nikita07", desc: "Бот для Discord: модерация, роли за реакции, напоминания.", lang: "Python", color: "#3572A5", stars: 231, forks: 33, watch: 12, issues: 0, prs: 0, topics: ["discord", "bot", "moderation"], updated: "3 дня назад", license: "MIT", branch: "main", commits: 204, readme: "README.md" },
    { full: "spamking/free-crypto", name: "free-crypto", owner: "spamking", desc: "FREE CRYPTO 1000x AIRDROP CLAIM NOW", lang: "HTML", color: "#e34c26", stars: 0, forks: 0, watch: 0, issues: 0, prs: 0, topics: ["airdrop"], updated: "12 минут назад", license: "none", branch: "main", commits: 1, readme: "README.md", hidden: false }
  ];

  const issues = [
    { n: 128, repo: "neverdieclient/sim-hub", title: "Сервер не находит модель при старте на Python 3.12", author: "devmasha", state: "open", labels: ["bug", "help wanted"], comments: 4, created: "2 дня назад", body: "При запуске `server.py` на 3.12 падает с `ModuleNotFoundError: model`, хотя файл рядом. На 3.11 всё работает." },
    { n: 127, repo: "neverdieclient/sim-hub", title: "Добавить стриминг ответа в API", author: "akiralee", state: "open", labels: ["enhancement"], comments: 9, created: "4 дня назад", body: "Сейчас ответ приходит целиком. Хочется `stream: true` и чанки как у OpenAI, чтобы сайт печатал по словам." },
    { n: 126, repo: "neverdieclient/sim-hub", title: "OCR путает кириллицу и латиницу в трейсбеках", author: "nikita07", state: "closed", labels: ["bug", "ocr"], comments: 12, created: "неделю назад", body: "`Не удалось` распознаётся как `He yaanocb`. Предлагаю прогонять два движка и выбирать строку по алфавиту." },
    { n: 12, repo: "neverdieclient/twitch-sim", title: "Чат отстаёт от плеера на 2 секунды", author: "anya", state: "open", labels: ["bug"], comments: 3, created: "3 дня назад", body: "При задержке 0 сообщения приходят позже видео. Нужно синхронизировать таймкоды." },
    { n: 4, repo: "neverdieclient/telegUP", title: "Не работает /stats в супергруппах", author: "nikita07", state: "open", labels: ["bug"], comments: 1, created: "5 дней назад", body: "`getChatMembersCount` возвращает ошибку для супергрупп. Нужен `getChatMemberCount`." },
    { n: 5, repo: "akiralee/ui-kit", title: "Кнопка теряет фокус при теме dark", author: "anya", state: "open", labels: ["bug", "a11y"], comments: 2, created: "неделю назад", body: "После переключения темы `:focus-visible` не срабатывает. Нужно пересчитать токены." }
  ];

  const pulls = [
    { n: 84, repo: "neverdieclient/sim-hub", title: "Стриминг токенов через SSE", author: "akiralee", state: "open", branch: "feat/stream", base: "main", comments: 3, checks: "pass", additions: 148, deletions: 22, created: "3 часа назад", body: "Добавляет `stream: true`. Чанки в формате `data: {...}\\n\\n`, последний — `[DONE]`." },
    { n: 83, repo: "neverdieclient/sim-hub", title: "fix: кодировка консоли на Windows", author: "devmasha", state: "open", branch: "fix/encoding", base: "main", comments: 1, checks: "pass", additions: 12, deletions: 4, created: "вчера", body: "Ставит `PYTHONUTF8=1` в лаунчере, чтобы кириллица не ломалась." },
    { n: 82, repo: "neverdieclient/sim-hub", title: "docs: примеры API", author: "anya", state: "merged", branch: "docs/api", base: "main", comments: 2, checks: "pass", additions: 96, deletions: 0, created: "3 дня назад", body: "Три примера с обработкой ошибок." },
    { n: 7, repo: "neverdieclient/twitch-sim", title: "feat: синхронизация чата с плеером", author: "nikita07", state: "open", branch: "feat/sync", base: "main", comments: 1, checks: "fail", additions: 64, deletions: 18, created: "2 дня назад", body: "Добавляет общий таймкод и пересчёт задержки." }
  ];

  const notifications = [
    { id: 1, type: "review", unread: true, text: "<b>akiralee</b> запросил ревью в <b>neverdieclient/sim-hub#84</b>", time: "12 минут назад" },
    { id: 2, type: "mention", unread: true, text: "<b>nikita07</b> упомянул тебя в <b>neverdieclient/sim-hub#126</b>", time: "1 час назад" },
    { id: 3, type: "star", unread: true, text: "<b>devmasha</b> и ещё <b>18 человек</b> поставили звезду <b>neverdieclient/sim-hub</b>", time: "3 часа назад" },
    { id: 4, type: "security", unread: false, text: "Обнаружена уязвимость в зависимости <b>tokenizers&lt;0.15.1</b>", time: "вчера" },
    { id: 5, type: "follower", unread: false, text: "<b>anya</b> подписалась на тебя", time: "2 дня назад" }
  ];

  const reports = [
    { id: 501, target: "spamking/free-crypto", targetType: "repo", reason: "Спам и мошенничество", reporter: "devmasha", created: "10 минут назад", severity: "high", status: "open", detail: "Репозиторий обещает 1000x доход и содержит ссылку на клейм кошелька." },
    { id: 502, target: "@spamking", targetType: "user", reason: "Массовые упоминания", reporter: "nikita07", created: "25 минут назад", severity: "medium", status: "open", detail: "Пользователь упомянул 4800 аккаунтов в 30 комментариях за час." },
    { id: 503, target: "neverdieclient/sim-hub#126", targetType: "issue", reason: "Оскорбления", reporter: "anya", created: "2 часа назад", severity: "medium", status: "open", detail: "В комментарии к issue оскорбления в адрес участника." },
    { id: 504, target: "akiralee/ui-kit", targetType: "repo", reason: "Нарушение лицензии", reporter: "devmasha", created: "вчера", severity: "low", status: "resolved", detail: "Проверено: лицензия MIT указана корректно, жалоба отклонена." }
  ];

  const audit = [
    { who: "neverdieclient", action: "Скрыл репозиторий", target: "spamking/free-crypto", time: "12 минут назад" },
    { who: "neverdieclient", action: "Выдал предупреждение", target: "@spamking", time: "14 минут назад" },
    { who: "neverdieclient", action: "Закрыл жалобу", target: "#504", time: "вчера" },
    { who: "akiralee", action: "Снял блокировку", target: "@nikita07", time: "2 дня назад" }
  ];

  const activity = (function () {
    const counts = {
      "2026-07-25": 1, "2026-08-02": 1, "2026-08-07": 2, "2026-08-19": 1,
      "2026-09-04": 2, "2026-09-21": 1, "2026-10-05": 2, "2026-10-06": 1,
      "2026-10-11": 3, "2026-10-24": 1, "2026-11-06": 1, "2026-11-08": 2,
      "2026-11-12": 1, "2026-11-13": 1, "2026-11-28": 1
    };
    const days = [];
    for (let i = 371; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      days.push({ date: key, n: counts[key] || 0 });
    }
    return days;
  })();

  const starred = ["devmasha/go-queue"];

  /* ---------------- 500 репозиториев, по одному на каждого нового пользователя ---------------- */
  const generated = (function () {
    const FIRST = ["alex", "mira", "dmitry", "kate", "ivan", "sofia", "max", "nina", "arsen", "olga", "timur", "lera", "egor", "daria", "roman", "yulia", "kirill", "vera", "anton", "marina", "pavel", "alina", "sergey", "polina", "denis", "ksenia", "vlad", "natalia", "igor", "anna", "mikhail", "elena", "artem", "irina", "nikolay", "tanya", "oleg", "vika", "ruslan", "zhenya", "andrey", "sveta", "boris", "lidia", "gleb", "raisa", "yakov", "emma", "leo", "mia"];
    const LAST = ["petrov", "sokolova", "ivanov", "kuznetsova", "smirnov", "popova", "volkov", "lebedeva", "morozov", "novikova", "kozlov", "egorova", "pavlov", "semenova", "golubev", "vinogradova", "bogdanov", "vorobyova", "fedorov", "mikhailova", "belyaev", "tarasova", "komarov", "orlova", "kiselev", "makarova", "andreev", "nikitina", "zaitsev", "romanova"];
    const SUFFIX = ["dev", "code", "works", "lab", "hub", "space", "soft", "byte", "stack", "kit", "pro", "x", "io", "one", "net", "team", "studio", "point", "base", "flow", "craft", "core", "mind", "wave", "bit"];
    const MODS = ["fast", "tiny", "simple", "modern", "smart", "open", "mini", "super", "next", "dark", "quiet", "async", "local", "cloud", "deep", "clean", "sharp", "quick", "solid", "light", "brave", "calm", "fresh", "wise", "bright"];
    const NOUNS = ["api", "cli", "bot", "cache", "parser", "deploy", "notes", "scraper", "dashboard", "toolkit", "engine", "server", "client", "queue", "worker", "config", "loader", "monitor", "proxy", "bridge"];
    const LANGS = [
      { name: "JavaScript", color: "#f1e05a", ext: "js", topic: "javascript" },
      { name: "TypeScript", color: "#3178c6", ext: "ts", topic: "typescript" },
      { name: "Python", color: "#3572A5", ext: "py", topic: "python" },
      { name: "Go", color: "#00ADD8", ext: "go", topic: "golang" },
      { name: "Rust", color: "#dea584", ext: "rs", topic: "rust" },
      { name: "C++", color: "#f34b7d", ext: "cpp", topic: "cpp" },
      { name: "HTML", color: "#e34c26", ext: "html", topic: "html" },
      { name: "CSS", color: "#563d7c", ext: "css", topic: "css" },
      { name: "Shell", color: "#89e051", ext: "sh", topic: "shell" },
      { name: "Kotlin", color: "#A97BFF", ext: "kt", topic: "kotlin" },
      { name: "Swift", color: "#F05138", ext: "swift", topic: "swift" },
      { name: "C#", color: "#178600", ext: "cs", topic: "csharp" },
      { name: "PHP", color: "#4F5D95", ext: "php", topic: "php" },
      { name: "Ruby", color: "#701516", ext: "rb", topic: "ruby" },
      { name: "Java", color: "#b07219", ext: "java", topic: "java" },
      { name: "Lua", color: "#000080", ext: "lua", topic: "lua" },
      { name: "Dart", color: "#00B4AB", ext: "dart", topic: "dart" },
      { name: "Elixir", color: "#6e4a7e", ext: "ex", topic: "elixir" }
    ];
    const COLORS = ["#58a6ff", "#3fb950", "#db61a2", "#a371f7", "#f778ba", "#56d364", "#79c0ff", "#d2a8ff", "#ff7b72", "#ffa657", "#7ee787", "#ffd37f", "#e3b341", "#6cb6ff", "#f0883e"];
    const BIOS = ["Пишу пет-проекты по вечерам.", "Бэкенд и немного инфраструктуры.", "Фронтенд, дизайн и анимации.", "Учусь, собираю утилиты, ломаю грабли.", "Open source без релизов и обещаний.", "Люблю чистый код и странные идеи.", "Автоматизирую всё, что можно.", "Разработка, кофе, ещё раз разработка."];
    const DESC = {
      api: "Лёгкий HTTP API: роуты, валидация и OpenAPI.",
      cli: "Консольная утилита для автоматизации рутины.",
      bot: "Бот с командами, сценами и рассылками.",
      cache: "Кэш с TTL, метриками и ретраями.",
      parser: "Парсер: токены, ошибки и понятные сообщения.",
      deploy: "Скрипты деплоя: сборка, миграции и откат.",
      notes: "Конспекты по разработке и шпаргалки.",
      scraper: "Сборщик данных с уважением к rate limit.",
      dashboard: "Панель метрик: графики и фильтры.",
      toolkit: "Набор небольших утилит для ежедневной работы.",
      engine: "Мини-движок с чистой архитектурой.",
      server: "HTTP-сервер: логи, health-check и статика.",
      client: "Клиент к API с ретраями и таймаутами.",
      queue: "Очередь задач с воркерами и повторами.",
      worker: "Фоновый воркер: расписание и обработка задач.",
      config: "Конфигурация с валидацией и дефолтами.",
      loader: "Загрузчик контента: кэш и прогресс.",
      monitor: "Мониторинг доступности и алерты.",
      proxy: "Реверс-прокси с балансировкой.",
      bridge: "Мост между сервисами без лишнего кода."
    };
    const SNIPPET = {
      js: "export function run(input) {\n  return input.map((x) => x * 2);\n}\n",
      ts: "export function run(input: number[]): number[] {\n  return input.map((x) => x * 2);\n}\n",
      py: "def run(values: list[int]) -> list[int]:\n    return [x * 2 for x in values]\n",
      go: "package main\n\nimport \"fmt\"\n\nfunc run(values []int) []int {\n\tout := make([]int, 0, len(values))\n\tfor _, x := range values {\n\t\tout = append(out, x*2)\n\t}\n\treturn out\n}\n\nfunc main() {\n\tfmt.Println(run([]int{1, 2, 3}))\n}\n",
      rs: "fn run(values: &[i32]) -> Vec<i32> {\n    values.iter().map(|x| x * 2).collect()\n}\n\nfn main() {\n    println!(\"{:?}\", run(&[1, 2, 3]));\n}\n",
      cpp: "#include <iostream>\n#include <vector>\n\nstd::vector<int> run(const std::vector<int>& in) {\n    std::vector<int> out;\n    for (int x : in) out.push_back(x * 2);\n    return out;\n}\n",
      html: "<!doctype html>\n<html lang=\"ru\">\n<head><meta charset=\"utf-8\"><title>Demo</title></head>\n<body><h1>Демо</h1></body>\n</html>\n",
      css: ":root{--bg:#0d1117;--fg:#e6edf3}\nbody{background:var(--bg);color:var(--fg);font-family:Inter,sans-serif}\n",
      sh: "#!/usr/bin/env sh\nset -eu\n\necho \"start\"\n",
      kt: "fun run(values: List<Int>): List<Int> = values.map { it * 2 }\n",
      swift: "func run(_ values: [Int]) -> [Int] {\n    values.map { $0 * 2 }\n}\n",
      cs: "static int[] Run(int[] values) => values.Select(x => x * 2).ToArray();\n",
      php: "<?php\nfunction run(array $values): array {\n    return array_map(fn($x) => $x * 2, $values);\n}\n",
      rb: "def run(values)\n  values.map { |x| x * 2 }\nend\n",
      java: "import java.util.Arrays;\n\npublic class Main {\n    static int[] run(int[] values) {\n        return Arrays.stream(values).map(x -> x * 2).toArray();\n    }\n}\n",
      lua: "local function run(values)\n  local out = {}\n  for i, v in ipairs(values) do out[i] = v * 2 end\n  return out\nend\n",
      dart: "List<int> run(List<int> values) => values.map((x) => x * 2).toList();\n",
      ex: "defmodule Demo do\n  def run(values), do: Enum.map(values, &(&1 * 2))\nend\n"
    };
    const cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    const uniq = function (arr) { return arr.filter(function (x, i) { return arr.indexOf(x) === i; }); };
    const taken = {};
    users.forEach(function (u) { taken[u.login] = true; });
    const gUsers = [], gRepos = [], gFiles = {};
    for (let i = 0; i < 500; i++) {
      const first = FIRST[i % FIRST.length];
      let login = first + SUFFIX[Math.floor(i / FIRST.length) % SUFFIX.length];
      if (taken[login]) login += i;
      taken[login] = true;
      const name = cap(first) + " " + cap(LAST[i % LAST.length]);
      const joined = (2014 + (i % 11)) + "-" + ("0" + (1 + ((i * 3) % 12))).slice(-2) + "-" + ("0" + (1 + ((i * 7) % 27))).slice(-2);
      gUsers.push({
        login: login, name: name, avatar: COLORS[i % COLORS.length],
        bio: BIOS[i % BIOS.length], company: "", location: i % 4 === 0 ? "Russia" : "", site: "",
        pronouns: "", followers: (i * 97) % 4200, following: (i * 13) % 240, stars: (i * 7) % 90,
        joined: joined, pinned: []
      });
      const mod = MODS[i % MODS.length];
      const noun = NOUNS[Math.floor(i / MODS.length) % NOUNS.length];
      const lang = LANGS[(i * 5) % LANGS.length];
      const rname = mod + "-" + noun;
      const stars = Math.floor(Math.pow(((i * 37) % 1000) / 1000, 3) * 9000);
      const license = ["MIT", "Apache-2.0", "GPL-3.0", "BSD-3-Clause", ""][i % 5];
      gRepos.push({
        full: login + "/" + rname, name: rname, owner: login,
        desc: DESC[noun], lang: lang.name, color: lang.color,
        stars: stars, forks: Math.floor(stars / (7 + (i % 9))), watch: Math.max(0, Math.floor(stars / 30)),
        issues: i % 11 === 0 ? 1 + (i % 3) : 0, prs: i % 13 === 0 ? 1 : 0,
        topics: uniq([lang.topic, noun, MODS[(i + 7) % MODS.length]]),
        updated: ["2 часа назад", "5 часов назад", "вчера", "2 дня назад", "3 дня назад", "неделю назад", "2 недели назад", "месяц назад"][i % 8],
        license: license, branch: "main", commits: 3 + ((i * 17) % 420), readme: "README.md"
      });
      gFiles[login + "/" + rname] = {
        "README.md": "# " + rname + "\n\n" + DESC[noun] + "\n\n## Запуск\n\n```bash\ngit clone https://github.com/" + login + "/" + rname + ".git\ncd " + rname + "\n```\n\n## Лицензия\n\n" + (license || "Без лицензии") + "\n",
        [rname + "." + lang.ext]: SNIPPET[lang.ext] || ""
      };
    }
    users.push.apply(users, gUsers);
    repos.push.apply(repos, gRepos);
    Object.assign(files, gFiles);

    /* Автоматические жалобы — их пишут антиспам-боты, как в поддержке FunPay */
    const BOTS = [
      { i: 3, bot: "ghosteye[bot]", reason: "Фишинг", severity: "high", mins: 4, detail: "Страница повторяет форму входа GitHub и просит personal access token. Совпадение с шаблоном фишинга — 94%." },
      { i: 27, bot: "sentinel[bot]", reason: "Вредоносный код", severity: "high", mins: 11, detail: "В postinstall-скрипте найден обфусцированный загрузчик. Риск 97/100, запуск не рекомендуется." },
      { i: 58, bot: "spamguard[bot]", reason: "Массовая рассылка", severity: "medium", mins: 19, detail: "Один и тот же текст README продублирован в 240 репозиториях за сутки. Кластер ботов подтверждён." },
      { i: 76, bot: "repo-scanner[bot]", reason: "Утечка секретов", severity: "high", mins: 27, detail: "В истории коммитов найден ключ вида sk-live. Репозиторий публичный, ключ активен." },
      { i: 104, bot: "fraudwatch[bot]", reason: "Скам и обещания дохода", severity: "medium", mins: 36, detail: "README обещает 1000x за 24 часа и ведёт на клейм-кошелёк. Паттерн скама совпал с 12 известными." },
      { i: 131, bot: "ghosteye[bot]", reason: "Накрутка звёзд", severity: "medium", mins: 44, detail: "180 звёзд поставлены за 6 минут аккаунтами без аватаров и с пустыми профилями." },
      { i: 168, bot: "sentinel[bot]", reason: "Поддельный релиз", severity: "high", mins: 58, detail: "В релизе бинарник не совпадает по хешу со сборкой из исходников. Возможна подмена." },
      { i: 205, bot: "spamguard[bot]", reason: "Спам в issues", severity: "low", mins: 72, detail: "Бот открыл 30 issue с рекламой казино за 10 минут, все с одинаковым текстом." },
      { i: 249, bot: "repo-scanner[bot]", reason: "Нарушение лицензии", severity: "low", mins: 95, detail: "Код скопирован из GPL-проекта без указания авторства. Нужна ручная проверка." },
      { i: 302, bot: "fraudwatch[bot]", reason: "Фейковая личность", severity: "medium", mins: 120, detail: "Профиль выдаёт себя за сотрудника GitHub и просит реквизиты в личных сообщениях." },
      { i: 357, bot: "ghosteye[bot]", reason: "Автоспам форками", severity: "low", mins: 160, detail: "40 форков за 10 минут с одинаковым README — похоже на автоматизированную накрутку." },
      { i: 421, bot: "sentinel[bot]", reason: "Скрытый майнер", severity: "high", mins: 210, detail: "В фоне запускается XMRig, замаскированный под «оптимизатор сборки»." }
    ];
    const when = function (mins) { return mins < 60 ? mins + " минут назад" : Math.floor(mins / 60) + " ч назад"; };
    BOTS.forEach(function (b, n) {
      const repo = gRepos[b.i];
      if (!repo) return;
      reports.push({
        id: 601 + n, target: repo.full, targetType: "repo", reason: b.reason,
        reporter: b.bot, created: when(b.mins), severity: b.severity, status: "open",
        detail: b.detail, bot: true
      });
      audit.push({ who: b.bot, action: "Создал автоматическую жалобу", target: repo.full, time: when(b.mins) });
    });
    audit.push({ who: "ghosteye[bot]", action: "Просканировал репозиториев", target: "500", time: "3 часа назад" });

    return { users: gUsers, repos: gRepos, bots: BOTS.length };
  })();

  return { users, files, repos, issues, pulls, notifications, reports, audit, activity, starred };
})();
