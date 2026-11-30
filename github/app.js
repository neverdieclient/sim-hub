/* GitHub-клон — одностраничное приложение. Всё хранится в localStorage. */
(function () {
  "use strict";

  var DB_KEY = "gh_db_v1";
  var SESSION_KEY = "gh_session_v1";

  /* ---------------- helpers ---------------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(n) {
    n = Number(n) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    return String(n);
  }
  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  }
  var MONTHS = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  var MONTHS_FULL = ["Январь", "Февраль", "Март", "Апрель", "Май", "Июнь", "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"];
  function ruDate(iso) {
    var d = new Date(String(iso).slice(0, 10) + "T00:00:00");
    if (isNaN(d)) return iso;
    return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
  }

  /* ---------------- icons ---------------- */
  var ICON = {
    repo: '<path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 1 0 0-.5.25.25 0 0 0 0 .5Z"/>',
    star: '<path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.751.751 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Zm0 2.445L6.615 5.5a.75.75 0 0 1-.564.41l-3.097.45 2.24 2.184a.75.75 0 0 1 .216.664l-.528 3.084 2.769-1.456a.75.75 0 0 1 .698 0l2.77 1.456-.53-3.084a.75.75 0 0 1 .216-.664l2.24-2.183-3.096-.45a.75.75 0 0 1-.564-.41L8 2.694Z"/>',
    fork: '<path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75v-.878a2.25 2.25 0 1 1 1.5 0v.878a2.25 2.25 0 0 1-2.25 2.25h-1.5v2.128a2.251 2.251 0 1 1-1.5 0V8.5h-1.5A2.25 2.25 0 0 1 3.5 6.25v-.878a2.25 2.25 0 1 1 1.5 0ZM5 3.25a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Zm6.75.75a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm-3 8.75a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0Z"/>',
    eye: '<path d="M8 2c1.981 0 3.671.992 4.933 2.078 1.27 1.091 2.187 2.345 2.637 3.023a1.62 1.62 0 0 1 0 1.798c-.45.678-1.367 1.932-2.637 3.023C11.67 13.008 9.981 14 8 14c-1.981 0-3.671-.992-4.933-2.078C1.797 10.83.88 9.576.43 8.898a1.62 1.62 0 0 1 0-1.798c.45-.677 1.367-1.931 2.637-3.022C4.33 2.992 6.019 2 8 2ZM1.679 7.932a.12.12 0 0 0 0 .136c.411.622 1.241 1.75 2.366 2.717C5.176 11.758 6.527 12.5 8 12.5c1.473 0 2.825-.742 3.955-1.715 1.124-.967 1.954-2.096 2.366-2.717a.12.12 0 0 0 0-.136c-.412-.621-1.242-1.75-2.366-2.717C10.824 3.242 9.473 2.5 8 2.5c-1.473 0-2.825.742-3.955 1.715-1.124.967-1.954 2.096-2.366 2.717ZM8 10a2 2 0 1 1-.001-3.999A2 2 0 0 1 8 10Z"/>',
    issue: '<path d="M8 9.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/><path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Z"/>',
    pull: '<path d="M1.5 3.25a2.25 2.25 0 1 1 3 2.122v5.256a2.251 2.251 0 1 1-1.5 0V5.372A2.25 2.25 0 0 1 1.5 3.25Zm5.677-.177L9.573.677A.25.25 0 0 1 10 .854V2.5h1A2.5 2.5 0 0 1 13.5 5v5.628a2.251 2.251 0 1 1-1.5 0V5a1 1 0 0 0-1-1h-1v1.646a.25.25 0 0 1-.427.177L7.177 3.427a.25.25 0 0 1 0-.354ZM3.75 2.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm0 9.5a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Zm8.25.75a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Z"/>',
    lock: '<path d="M4 4a4 4 0 0 1 8 0v2h.25c.966 0 1.75.784 1.75 1.75v5.5A1.75 1.75 0 0 1 12.25 15h-8.5A1.75 1.75 0 0 1 2 13.25v-5.5C2 6.784 2.784 6 3.75 6H4Zm8.25 3.5h-8.5a.25.25 0 0 0-.25.25v5.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-5.5a.25.25 0 0 0-.25-.25ZM10.5 6V4a2.5 2.5 0 1 0-5 0v2Z"/>',
    location: '<path d="M11.536 3.464a5 5 0 0 1 0 7.072L8 14.07l-3.536-3.535a5 5 0 1 1 7.072-7.072v.001ZM8 8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/>',
    mail: '<path d="M1.75 2h12.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0 1 14.25 14H1.75A1.75 1.75 0 0 1 0 12.25v-8.5C0 2.784.784 2 1.75 2ZM1.5 12.251c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V5.809L8.38 9.397a.75.75 0 0 1-.76 0L1.5 5.809v6.442Zm13-8.181v-.32a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25v.32L8 7.88Z"/>',
    link: '<path d="M7.775 3.275a.75.75 0 0 0 1.06 1.06l1.25-1.25a2 2 0 1 1 2.83 2.83l-2.5 2.5a2 2 0 0 1-2.83 0 .75.75 0 0 0-1.06 1.06 3.5 3.5 0 0 0 4.95 0l2.5-2.5a3.5 3.5 0 0 0-4.95-4.95l-1.25 1.25Zm-4.69 9.64a2 2 0 0 1 0-2.83l2.5-2.5a2 2 0 0 1 2.83 0 .75.75 0 0 0 1.06-1.06 3.5 3.5 0 0 0-4.95 0l-2.5 2.5a3.5 3.5 0 0 0 4.95 4.95l1.25-1.25a.75.75 0 0 0-1.06-1.06l-1.25 1.25a2 2 0 0 1-2.83 0Z"/>',
    people: '<path d="M2 5.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0Zm9.5 0a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM.5 14a4.5 4.5 0 0 1 9 0 .75.75 0 0 1-.75.75h-7.5A.75.75 0 0 1 .5 14Zm11.4 0a5.98 5.98 0 0 0-.75-2.879A3.5 3.5 0 0 1 15.5 14a.75.75 0 0 1-.75.75h-2.85Z"/>',
    book: '<path d="M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.245a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.507a2.25 2.25 0 0 0-1.591.659l-.622.621a.75.75 0 0 1-1.06 0l-.622-.621A2.25 2.25 0 0 0 5.258 13H.75a.75.75 0 0 1-.75-.75Zm7.251 10.324.004-5.073-.002-2.253A2.25 2.25 0 0 0 5.003 2.5H1.5v9h3.757a3.75 3.75 0 0 1 1.994.574ZM8.755 4.75l-.004 7.322a3.75 3.75 0 0 1 1.992-.572H14.5v-9h-3.495a2.25 2.25 0 0 0-2.25 2.25Z"/>',
    code: '<path d="M4.72 3.22a.75.75 0 0 1 1.06 1.06L2.06 8l3.72 3.72a.75.75 0 1 1-1.06 1.06L.47 8.53a.75.75 0 0 1 0-1.06l4.25-4.25Zm6.56 0a.75.75 0 1 0-1.06 1.06L13.94 8l-3.72 3.72a.75.75 0 1 0 1.06 1.06l4.25-4.25a.75.75 0 0 0 0-1.06l-4.25-4.25Z"/>',
    project: '<path d="M1.75 0h12.5C15.216 0 16 .784 16 1.75v12.5A1.75 1.75 0 0 1 14.25 16H1.75A1.75 1.75 0 0 1 0 14.25V1.75C0 .784.784 0 1.75 0ZM1.5 1.75v12.5c0 .138.112.25.25.25h12.5a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25H1.75a.25.25 0 0 0-.25.25ZM11.75 3a.75.75 0 0 1 .75.75v7.5a.75.75 0 0 1-1.5 0v-7.5a.75.75 0 0 1 .75-.75Zm-8.25.25a.75.75 0 0 1 1.5 0v5.5a.75.75 0 0 1-1.5 0v-5.5ZM8.75 3a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 8.75 3Z"/>',
    package: '<path d="M8 0 1 3.5v9L8 16l7-3.5v-9L8 0Zm0 1.65 5.5 2.75v7.2L8 14.35 2.5 11.6V4.4L8 1.65Z"/><path d="M8 7.6 2.7 4.95l-.7.35L8 8.05l6-2.75-.7-.35L8 7.6Z"/>',
    check: '<path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/>',
    x: '<path d="M3.72 3.72a.75.75 0 0 1 1.06 0L8 6.94l3.22-3.22a.75.75 0 1 1 1.06 1.06L9.06 8l3.22 3.22a.75.75 0 1 1-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 0 1-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 0 1 0-1.06Z"/>',
    search: '<path d="M10.68 11.74a6 6 0 0 1-8.422-8.422 6 6 0 0 1 8.422 8.422Zm-1.06-1.06a4.5 4.5 0 1 0-6.364-6.364 4.5 4.5 0 0 0 6.364 6.364Z"/><path d="M11.5 10.44l3.78 3.78a.75.75 0 1 1-1.06 1.06l-3.78-3.78 1.06-1.06Z"/>',
    bell: '<path d="M8 16a2 2 0 0 0 1.985-1.75c.017-.137-.128-.25-.26-.25H6.275c-.132 0-.277.113-.26.25A2 2 0 0 0 8 16ZM8 1.5A3.5 3.5 0 0 0 4.5 5v3.645l-1.06 1.06A.75.75 0 0 0 4 11h8a.75.75 0 0 0 .53-1.28L11.5 8.645V5A3.5 3.5 0 0 0 8 1.5Z"/>',
    plus: '<path d="M7.75 2a.75.75 0 0 1 .75.75V7h4.25a.75.75 0 1 1 0 1.5H8.5v4.25a.75.75 0 1 1-1.5 0V8.5H2.75a.75.75 0 1 1 0-1.5H7V2.75A.75.75 0 0 1 7.75 2Z"/>',
    branch: '<path d="M9.5 3.25a2.25 2.25 0 1 1 3 2.122V6A2.5 2.5 0 0 1 10 8.5H6a1 1 0 0 0-1 1v1.128a2.251 2.251 0 1 1-1.5 0V5.372a2.25 2.25 0 1 1 1.5 0v1.836A2.493 2.493 0 0 1 6 7h4a1 1 0 0 0 1-1v-.628A2.25 2.25 0 0 1 9.5 3.25Zm-6 0a.75.75 0 1 0 1.5 0 .75.75 0 0 0-1.5 0Zm8.25-.75a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5ZM4.25 12a.75.75 0 1 0 0 1.5.75.75 0 0 0 0-1.5Z"/>',
    comment: '<path d="M1 2.75C1 1.784 1.784 1 2.75 1h10.5c.966 0 1.75.784 1.75 1.75v7.5A1.75 1.75 0 0 1 13.25 12H9.06l-2.573 2.573A1.458 1.458 0 0 1 4 13.543V12H2.75A1.75 1.75 0 0 1 1 10.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h2a.75.75 0 0 1 .75.75v2.19l2.72-2.72a.749.749 0 0 1 .53-.22h4.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"/>',
    shield: '<path d="M7.467.133a1.748 1.748 0 0 1 1.066 0l5.25 1.68A1.75 1.75 0 0 1 15 3.48V7c0 1.566-.32 3.182-1.303 4.682-.983 1.498-2.585 2.813-5.032 3.855a1.697 1.697 0 0 1-1.33 0c-2.447-1.042-4.049-2.357-5.032-3.855C1.32 10.182 1 8.566 1 7V3.48a1.75 1.75 0 0 1 1.217-1.667Zm.61 1.429a.25.25 0 0 0-.153 0l-5.25 1.68a.25.25 0 0 0-.174.238V7c0 1.358.275 2.666 1.057 3.86.784 1.194 2.121 2.34 4.366 3.297a.196.196 0 0 0 .154 0c2.245-.956 3.582-2.104 4.366-3.298C13.225 9.666 13.5 8.36 13.5 7V3.48a.251.251 0 0 0-.174-.237l-5.25-1.68ZM8.75 4.75v3a.75.75 0 1 1-1.5 0v-3a.75.75 0 0 1 1.5 0ZM8 9a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/>',
    calendar: '<path d="M4.75 0a.75.75 0 0 1 .75.75V2h5V.75a.75.75 0 0 1 1.5 0V2h1.25c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 13.25 16H2.75A1.75 1.75 0 0 1 1 14.25V3.75C1 2.784 1.784 2 2.75 2H4V.75A.75.75 0 0 1 4.75 0ZM2.5 5.5v8.75c0 .138.112.25.25.25h10.5a.25.25 0 0 0 .25-.25V5.5Zm5.25 2.25a.75.75 0 0 1 .75.75v2.5a.75.75 0 0 1-1.5 0v-2.5a.75.75 0 0 1 .75-.75Z"/>',
    alert: '<path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0 1 14.082 15H1.918a1.75 1.75 0 0 1-1.543-2.575Zm1.763.707a.25.25 0 0 0-.44 0L1.698 13.132a.25.25 0 0 0 .22.368h12.164a.25.25 0 0 0 .22-.368ZM8 5a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-1.5 0v-3A.75.75 0 0 1 8 5Zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"/>',
    clock: '<path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0Zm7.25-3.25v2.992l2.028.812a.75.75 0 0 1-.557 1.392l-2.5-1A.751.751 0 0 1 7.25 8.25v-3.5a.75.75 0 0 1 1.5 0Z"/>',
    file: '<path d="M2 1.75C2 .784 2.784 0 3.75 0h6.586c.464 0 .909.184 1.237.513l2.914 2.914c.329.328.513.773.513 1.237v9.586A1.75 1.75 0 0 1 13.25 16h-9.5A1.75 1.75 0 0 1 2 14.25Zm1.75-.25a.25.25 0 0 0-.25.25v12.5c0 .138.112.25.25.25h9.5a.25.25 0 0 0 .25-.25V6h-2.75A1.75 1.75 0 0 1 9 4.25V1.5Zm6.75.062V4.25c0 .138.112.25.25.25h2.688l-.011-.013-2.914-2.914-.013-.011Z"/>',
    folder: '<path d="M1.75 1A1.75 1.75 0 0 0 0 2.75v10.5C0 14.216.784 15 1.75 15h12.5A1.75 1.75 0 0 0 16 13.25v-8.5A1.75 1.75 0 0 0 14.25 3H7.5a.25.25 0 0 1-.2-.1l-.9-1.2C6.07 1.26 5.55 1 5 1H1.75Z"/>',
    tag: '<path d="M1 2.75A.75.75 0 0 1 1.75 2h5.586a1.75 1.75 0 0 1 1.237.513l4.914 4.914a1.75 1.75 0 0 1 0 2.474l-4.586 4.586a1.75 1.75 0 0 1-2.474 0L1.513 10.573A1.75 1.75 0 0 1 1 9.336V2.75ZM4.5 7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/>',
    ext: '<path d="M3.75 2h3.5a.75.75 0 0 1 0 1.5h-3.5a.25.25 0 0 0-.25.25v8.5c0 .138.112.25.25.25h8.5a.25.25 0 0 0 .25-.25v-3.5a.75.75 0 0 1 1.5 0v3.5A1.75 1.75 0 0 1 12.25 14h-8.5A1.75 1.75 0 0 1 2 12.25v-8.5C2 2.784 2.784 2 3.75 2Zm6.854-1h4.146a.25.25 0 0 1 .25.25v4.146a.25.25 0 0 1-.427.177L13.03 4.03 9.28 7.78a.751.751 0 0 1-1.042-.018.751.751 0 0 1-.018-1.042l3.75-3.75-1.543-1.543A.25.25 0 0 1 10.604 1Z"/>',
    gear: '<path d="M8 0 9.5 2.2 12.2 1.5l-.7 2.7L14 6l-2.5 1.8.7 2.7-2.7-.7L8 12l-1.5-2.2-2.7.7.7-2.7L2 6l2.5-1.8-.7-2.7L6.5 2.2 8 0Zm0 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/>',
    smile: '<path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0ZM1.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 0 0-13 0ZM5.5 6.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2Zm5 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2ZM4.6 9.9a3.5 3.5 0 0 0 6.8 0 .75.75 0 0 0-1.4-.5 2 2 0 0 1-4 0 .75.75 0 0 0-1.4.5Z"/>',
    dot: '<circle cx="8" cy="8" r="4"/>'
  };
  function ico(name, size) {
    var st = size ? ' style="width:' + size + "px;height:" + size + 'px"' : "";
    return '<svg' + st + ' viewBox="0 0 16 16" aria-hidden="true">' + (ICON[name] || "") + "</svg>";
  }

  /* ---------------- state ---------------- */
  var db;
  try {
    var raw = localStorage.getItem(DB_KEY);
    db = raw ? JSON.parse(raw) : null;
  } catch (e) { db = null; }
  if (!db || !db.users) db = JSON.parse(JSON.stringify(window.GH));
  else if (window.GH) {
    // Мягкая миграция: добавляем новые репозитории/пользователей, не трогая изменения в localStorage
    var knownUsers = {}, knownRepos = {};
    db.users.forEach(function (x) { knownUsers[x.login] = 1; });
    db.repos.forEach(function (x) { knownRepos[x.full] = 1; });
    (window.GH.users || []).forEach(function (x) { if (!knownUsers[x.login]) { db.users.push(x); knownUsers[x.login] = 1; } });
    (window.GH.repos || []).forEach(function (x) { if (!knownRepos[x.full]) { db.repos.push(x); knownRepos[x.full] = 1; } });
    Object.keys(window.GH.files || {}).forEach(function (k) { if (!db.files[k]) db.files[k] = window.GH.files[k]; });
    var knownRep = {}, knownAudit = {};
    (db.reports || []).forEach(function (x) { knownRep[x.id] = 1; });
    (window.GH.reports || []).forEach(function (x) { if (!knownRep[x.id]) db.reports.push(x); });
    (db.audit || []).forEach(function (x) { knownAudit[x.who + x.action + x.target] = 1; });
    (window.GH.audit || []).forEach(function (x) { if (!knownAudit[x.who + x.action + x.target]) db.audit.push(x); });
  }
  db.starred = db.starred || [];

  function save() {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (e) {}
  }
  var state = { session: localStorage.getItem(SESSION_KEY) || (localStorage.getItem("gh_logged_out") ? null : "neverdieclient") };
  function me() { return db.users.find(function (u) { return u.login === state.session; }) || null; }
  function userBy(login) { return db.users.find(function (u) { return u.login === login; }) || null; }
  function repoBy(full) { return db.repos.find(function (r) { return r.full === full; }) || null; }
  function issuesFor(full) { return db.issues.filter(function (i) { return i.repo === full; }); }
  function pullsFor(full) { return db.pulls.filter(function (p) { return p.repo === full; }); }

  function setSession(login) {
    state.session = login;
    if (login) {
      localStorage.setItem(SESSION_KEY, login);
      localStorage.removeItem("gh_logged_out");
    } else {
      localStorage.removeItem(SESSION_KEY);
      localStorage.setItem("gh_logged_out", "1");
    }
  }

  function avatarHTML(u) {
    if (u && u.avatar && u.avatar.indexOf("#") !== 0) {
      return '<img src="' + esc(u.avatar) + '" alt="' + esc(u.login) + '">';
    }
    var color = (u && u.avatar) || "#30363d";
    var letter = (u && (u.name || u.login) || "?").slice(0, 1).toUpperCase();
    return '<span style="display:grid;place-items:center;width:100%;height:100%;background:' + esc(color) + ';color:#0d1117;font-weight:700">' + esc(letter) + "</span>";
  }

  function roleBadge(u) {
    if (!u) return "";
    if (u.tns || u.staff) return '<span class="staff-badge" title="GitHub Staff · Trust &amp; Safety">' + ico("shield") + " Staff</span>";
    return "";
  }

  function rel(iso) {
    var then = new Date(String(iso).slice(0, 10) + "T00:00:00").getTime();
    if (isNaN(then)) return iso;
    var days = Math.round((Date.now() - then) / 86400000);
    if (days <= 0) return "сегодня";
    if (days === 1) return "вчера";
    if (days < 7) return days + " " + plural(days, "день", "дня", "дней") + " назад";
    if (days < 30) { var w = Math.floor(days / 7); return w + " " + plural(w, "неделю", "недели", "недель") + " назад"; }
    if (days < 365) { var m = Math.floor(days / 30); return m + " " + plural(m, "месяц", "месяца", "месяцев") + " назад"; }
    return ruDate(iso);
  }

  /* ---------------- toasts / menus ---------------- */
  function toast(msg, kind) {
    var root = $("#toast-root");
    if (!root) return;
    var el = document.createElement("div");
    el.className = "toast " + (kind || "ok");
    el.innerHTML = (kind === "err" ? ico("alert") : ico("check")) + "<span>" + msg + "</span>";
    root.appendChild(el);
    setTimeout(function () { el.style.opacity = "0"; el.style.transform = "translateX(12px)"; }, 2600);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3000);
  }

  function closeMenu() {
    var m = $("#ctx-root .menu");
    if (m) m.parentNode.removeChild(m);
  }
  function openMenu(anchor, html) {
    closeMenu();
    var root = $("#ctx-root");
    root.hidden = false;
    var menu = document.createElement("div");
    menu.className = "menu";
    menu.innerHTML = html;
    root.appendChild(menu);
    var r = anchor.getBoundingClientRect();
    var w = menu.offsetWidth || 230;
    var left = Math.min(r.right - w, window.innerWidth - w - 8);
    left = Math.max(8, left);
    var top = r.bottom + 6;
    if (top + menu.offsetHeight > window.innerHeight - 8) top = Math.max(8, r.top - menu.offsetHeight - 6);
    menu.style.left = left + "px";
    menu.style.top = top + "px";
  }

  /* ---------------- top bar ---------------- */
  function renderTop() {
    var u = me();
    var openIssues = db.issues.filter(function (i) { return i.state === "open"; }).length;
    var openPulls = db.pulls.filter(function (p) { return p.state === "open"; }).length;
    var nav = [
      { href: "#/explore", label: "Обзор" },
      { href: "#/issues", label: "Issues", count: openIssues },
      { href: "#/pulls", label: "Pull requests", count: openPulls }
    ];
    $("#topnav").innerHTML = nav.map(function (n) {
      var on = location.hash.indexOf(n.href.slice(1)) === 0;
      return '<a href="' + n.href + '"' + (on ? ' class="on"' : "") + ">" + n.label +
        (n.count ? '<span class="badge-count">' + n.count + "</span>" : "") + "</a>";
    }).join("") + "";

    var slot = $("#account-slot");
    slot.innerHTML = u
      ? '<button class="avatar-btn" data-act="account" aria-label="Меню аккаунта"><span class="avatar">' + avatarHTML(u) + "</span></button>"
      : '<a class="btn sm" href="#/login">Sign in</a>';

    var dot = $("#bell-dot");
    var unread = db.notifications.filter(function (n) { return n.unread; }).length;
    if (dot) dot.hidden = !unread;
    var bell = $('[data-act="go-notifications"]');
    if (bell) bell.title = unread ? "Уведомления (" + unread + ")" : "Уведомления";
  }

  function accountMenu(anchor) {
    var u = me();
    if (!u) return;
    openMenu(anchor,
      '<div class="head">Signed in as <b>' + esc(u.login) + "</b></div>" +
      '<a href="#/@' + esc(u.login) + '">Your profile</a>' +
      '<a href="#/@' + esc(u.login) + '/repositories">Your repositories</a>' +
      '<a href="#/@' + esc(u.login) + '/stars">Your stars</a>' +
      '<a href="#/settings">Settings</a>' +
      (u.tns ? '<a href="#/admin">Trust &amp; Safety</a>' : "") +
      '<div class="sep"></div>' +
      '<button class="danger" data-act="signout">Sign out</button>'
    );
  }

  /* ---------------- router ---------------- */
  var ROUTES = {};
  function go(hash) { location.hash = hash; }

  function route() {
    closeMenu();
    var $root = $("#ctx-root");
    if ($root) $root.hidden = true;
    var raw = location.hash.replace(/^#\/?/, "");
    var qIdx = raw.indexOf("?");
    var qs = "";
    if (qIdx >= 0) { qs = raw.slice(qIdx + 1); raw = raw.slice(0, qIdx); }
    var parts = raw.split("/").filter(Boolean);
    renderTop();

    if (parts.length === 0) { document.title = "GitHub — где создают будущее"; return homeView(); }
    if (parts[0] === "login") return loginView();
    if (parts[0] === "signup") return signupView();
    if (parts[0] === "notifications") return notificationsView();
    if (parts[0] === "explore") return exploreView();
    if (parts[0] === "search") return searchView(qs);
    if (parts[0] === "new") return newRepoView();
    if (parts[0] === "settings") return settingsView();
    if (parts[0] === "admin") return adminView(parts[1] || "reports");
    if (parts[0] === "issues") return allIssuesView();
    if (parts[0] === "pulls") return allPullsView();

    if (parts[0].charAt(0) === "@") {
      var login = parts[0].slice(1);
      if (!userBy(login)) return notFound();
      if (parts.length === 1) return profileView(login, "");
      if (parts.length === 2 && ["repositories", "projects", "packages", "stars"].indexOf(parts[1]) >= 0) {
        return profileView(login, parts[1]);
      }
      var r = repoBy(login + "/" + parts[1]);
      if (!r) return notFound();
      var sec = parts[2] || "";
      if (sec === "issues") {
        if (parts[3]) return issueView(r, Number(parts[3]));
        return issuesView(r, (qs.match(/(?:^|&)q=closed/) ? "closed" : "open"));
      }
      if (sec === "pulls") {
        if (parts[3]) return pullView(r, Number(parts[3]));
        return pullsView(r, (qs.match(/(?:^|&)q=closed/) ? "closed" : "open"));
      }
      if (sec === "blob") return blobView(r, parts.slice(4).join("/"));
      if (sec === "tree") return treeView(r, parts.slice(4).join("/"));
      if (sec === "settings") return repoSettingsView(r);
      if (sec === "actions") return actionsView(r);
      return repoView(r);
    }
    notFound();
  }

  /* ---------------- home ---------------- */
  function homeView() {
    var u = me();
    if (!u) return loginView();
    var feed = db.issues.slice(0, 3).map(function (i) {
      return '<div class="feed-row"><span class="ico">' + ico("issue") + "</span><div><a href=\"#/@" + i.repo + '/issues/' + i.n + '">' + esc(i.title) + "</a>" +
        '<div class="small muted">' + esc(i.repo) + " · #" + i.n + " · " + esc(i.created) + "</div></div></div>";
    }).join("");
    var myRepos = db.repos.filter(function (r) { return r.owner === u.login; });
    var sug = db.repos.filter(function (r) { return r.owner !== u.login; }).slice(0, 3).map(function (r) {
      return '<div class="feed-row"><span class="ico">' + ico("repo") + "</span><div><a href=\"#/@" + r.full + '">' + esc(r.full) + "</a>" +
        '<div class="small muted">' + esc(r.desc || "Нет описания") + "</div></div></div>";
    }).join("");

    $("#view").innerHTML = '<div class="wrap wide"><div class="home-grid">' +
      '<div class="home-main stack">' +
        '<div class="row between"><h1 style="font-size:20px">Home</h1><span class="muted small">' + esc(u.name) + " · " + esc(u.login) + "</span></div>" +
        '<div class="card"><div class="card-h">Start a new repository</div><div class="card-b">' +
          '<form data-form="quick-repo" class="row" style="gap:8px"><input class="input" name="name" placeholder="repository-name" style="flex:1" required>' +
          '<button class="btn primary" type="submit">' + ico("plus") + " Create</button></form>" +
          '<div class="small muted" style="margin-top:8px">Публичный репозиторий с README, лицензией MIT и .gitignore.</div>' +
        "</div></div>" +
        '<div class="card"><div class="card-h">Recent activity <a class="small" href="#/notifications">Все</a></div><div class="card-b stack">' + (feed || '<div class="empty">Пока тихо</div>') + "</div></div>" +
        '<div class="card"><div class="card-h">Твои репозитории <a class="small" href="#/@' + esc(u.login) + '/repositories">Все ' + myRepos.length + "</a></div>" +
          '<div class="repo-list">' + myRepos.slice(0, 4).map(repoRow).join("") + "</div></div>" +
      "</div>" +
      '<aside class="home-side stack">' +
        '<div class="card"><div class="card-h">Latest changes</div><div class="card-b stack small">' +
          '<div><b>Trust &amp; Safety</b><div class="muted">Новые правила для репозиториев с крипто-схемами.</div></div>' +
          '<div><b>GitHub Actions</b><div class="muted">Runner 2.320.0: ускорены checkout и cache.</div></div>' +
          '<div><b>Security</b><div class="muted">Dependabot теперь предлагает авто-мерж патчей.</div></div>' +
        "</div></div>" +
        '<div class="card"><div class="card-h">Explore repositories</div><div class="card-b stack">' + sug + "</div></div>" +
        '<div class="card"><div class="card-b small muted">© 2026 GitHub, Inc. · Terms · Privacy · Security · Status · Docs</div></div>' +
      "</aside></div></div>";
  }

  function repoRow(r) {
    return '<div class="repo-row"><div class="repo-row-main"><a class="repo-row-name" href="#/@' + r.full + '">' + ico("repo") + " " + esc(r.full) + "</a>" +
      (r.private ? '<span class="public-badge">' + ico("lock") + " Private</span>" : "") +
      '<div class="small muted">' + esc(r.desc || "Нет описания") + "</div></div>" +
      '<div class="repo-row-side"><span class="small muted">' + (r.lang ? '<i class="dot-lang" style="background:' + r.color + '"></i>' + esc(r.lang) : "—") + "</span>" +
      '<span class="small muted">' + ico("star") + " " + fmt(r.stars) + "</span></div></div>";
  }

  /* ---------------- auth ---------------- */
  function authShell(inner, title) {
    document.title = title + " · GitHub";
    $("#view").innerHTML = '<div class="auth-wrap"><div class="auth-card">' +
      '<a class="logo" href="#/" aria-label="GitHub"><svg viewBox="0 0 16 16"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg></a>' +
      "<h1>" + title + "</h1>" + inner + "</div></div>";
  }

  function loginView() {
    authShell(
      '<div class="box"><form data-form="login">' +
        '<div class="field"><label for="l-user">Username or email address</label><input class="input" id="l-user" name="login" autocomplete="username" required></div>' +
        '<div class="field"><label for="l-pass">Password</label><input class="input" id="l-pass" name="pass" type="password" autocomplete="current-password" required>' +
          '<span class="hint">Демо: <b>neverdieclient</b> / <b>github123</b></span></div>' +
        '<div class="err-msg" id="auth-err"></div>' +
        '<button class="btn primary block" type="submit">Sign in</button>' +
      "</form></div>" +
      '<div class="auth-alt">New to GitHub? <a href="#/signup">Create an account</a></div>',
      "Sign in to GitHub"
    );
  }

  function signupView() {
    authShell(
      '<div class="box"><form data-form="signup">' +
        '<div class="field"><label for="s-login">Username</label><input class="input" id="s-login" name="login" pattern="[a-zA-Z0-9\-]+" required><span class="hint">Только латиница, цифры и дефис.</span></div>' +
        '<div class="field"><label for="s-email">Email</label><input class="input" id="s-email" name="email" type="email" required></div>' +
        '<div class="field"><label for="s-pass">Password</label><input class="input" id="s-pass" name="pass" type="password" minlength="6" required></div>' +
        '<div class="err-msg" id="auth-err"></div>' +
        '<button class="btn primary block" type="submit">Create account</button>' +
      "</form></div>" +
      '<div class="auth-alt">Уже есть аккаунт? <a href="#/login">Sign in</a></div>',
      "Create your account"
    );
  }

  /* ---------------- notifications ---------------- */
  function notificationsView() {
    var u = me();
    if (!u) return loginView();
    document.title = "Уведомления · GitHub";
    var items = db.notifications.map(function (n) {
      return '<div class="notif' + (n.unread ? " unread" : "") + '">' +
        '<span class="notif-ico">' + ico(n.type === "security" ? "shield" : n.type === "review" ? "pull" : n.type === "star" ? "star" : n.type === "follower" ? "people" : "comment") + "</span>" +
        '<div class="notif-body">' + n.text + '<div class="small muted">' + esc(n.time) + "</div></div>" +
        (n.unread ? '<span class="notif-dot"></span>' : "") + "</div>";
    }).join("");
    $("#view").innerHTML = '<div class="wrap narrow stack">' +
      '<div class="row between"><h1 style="font-size:20px">Уведомления</h1><button class="btn sm ghost" data-act="read-all">Отметить всё прочитанным</button></div>' +
      '<div class="card">' + (items || '<div class="empty">Уведомлений нет</div>') + "</div></div>";
  }

  /* ---------------- explore ---------------- */
  function exploreView() {
    var u = me();
    document.title = "Обзор · GitHub";
    var limit = state.exploreLimit || 48;
    var list = db.repos.filter(function (r) { return !r.private; }).sort(function (a, b) { return b.stars - a.stars; });
    $("#view").innerHTML = '<div class="wrap wide stack">' +
      '<div><h1>Explore</h1><p class="muted">Репозитории, которые стоит посмотреть. Всего: ' + list.length + '.</p></div>' +
      '<div class="repo-cards">' + list.slice(0, limit).map(function (r) {
        return '<article class="repo-card"><div class="t">' + ico("repo") + '<a href="#/@' + r.full + '">' + esc(r.full) + "</a></div>" +
          '<div class="d">' + esc(r.desc || "Нет описания") + "</div>" +
          (r.topics && r.topics.length ? '<div class="row wrap" style="gap:6px">' + r.topics.slice(0, 3).map(function (t) { return '<span class="topic">' + esc(t) + "</span>"; }).join("") + "</div>" : "") +
          '<div class="f">' + (r.lang ? '<span><i class="dot-lang" style="background:' + r.color + '"></i>' + esc(r.lang) + "</span>" : "") +
          "<span>" + ico("star") + " " + fmt(r.stars) + "</span><span>" + ico("fork") + " " + fmt(r.forks) + "</span><span>Обновлён " + esc(r.updated) + "</span></div>" +
          "</article>";
      }).join("") + "</div>" +
      (list.length > limit ? '<div style="text-align:center;padding:8px 0 24px"><button class="btn" data-act="explore-more">Показать ещё ' + (list.length - limit) + "</button></div>" : "") +
      "</div>";
  }

  /* ---------------- search ---------------- */
  function searchView(qs) {
    var q = "";
    qs.split("&").forEach(function (p) { var kv = p.split("="); if (kv[0] === "q") q = decodeURIComponent(kv[1] || ""); });
    var lower = q.toLowerCase();
    var repos = db.repos.filter(function (r) { return r.full.toLowerCase().indexOf(lower) >= 0 || (r.desc || "").toLowerCase().indexOf(lower) >= 0; }).slice(0, 60);
    var users = db.users.filter(function (u) { return u.login.toLowerCase().indexOf(lower) >= 0 || (u.name || "").toLowerCase().indexOf(lower) >= 0; }).slice(0, 30);
    var issues = db.issues.filter(function (i) { return i.title.toLowerCase().indexOf(lower) >= 0; }).slice(0, 30);
    document.title = (q ? q + " — " : "") + "Поиск · GitHub";
    $("#view").innerHTML = '<div class="wrap narrow stack">' +
      '<h1 style="font-size:20px">Результаты по запросу «' + esc(q) + "»</h1>" +
      '<div class="search-cols">' +
        '<div class="card"><div class="card-h">Репозитории · ' + repos.length + "</div>" + (repos.map(function (r) { return '<a class="search-line" href="#/@' + r.full + '">' + ico("repo") + "<span><b>" + esc(r.full) + "</b><span class=\"small muted\" style=\"display:block\">" + esc(r.desc || "") + "</span></span></a>"; }).join("") || '<div class="empty">Ничего</div>') + "</div>" +
        '<div class="card"><div class="card-h">Пользователи · ' + users.length + "</div>" + (users.map(function (u) { return '<a class="search-line" href="#/@' + u.login + '"><span class="avatar sm">' + avatarHTML(u) + "</span><span><b>" + esc(u.login) + "</b><span class=\"small muted\" style=\"display:block\">" + esc(u.name || "") + "</span></span></a>"; }).join("") || '<div class="empty">Ничего</div>') + "</div>" +
        '<div class="card"><div class="card-h">Issues · ' + issues.length + "</div>" + (issues.map(function (i) { return '<a class="search-line" href="#/@' + i.repo + '/issues/' + i.n + '">' + ico("issue") + "<span><b>" + esc(i.title) + "</b><span class=\"small muted\" style=\"display:block\">" + esc(i.repo) + " #" + i.n + "</span></span></a>"; }).join("") || '<div class="empty">Ничего</div>') + "</div>" +
      "</div></div>";
  }

  /* ---------------- new repo ---------------- */
  function newRepoView() {
    var u = me();
    if (!u) return loginView();
    document.title = "Новый репозиторий · GitHub";
    $("#view").innerHTML = '<div class="wrap narrow stack">' +
      '<h1 style="font-size:20px">Create a new repository</h1>' +
      '<form data-form="new-repo" class="card">' +
        '<div class="card-h">Owner / repository</div><div class="card-b">' +
        '<div class="row" style="gap:8px;margin-bottom:16px"><span class="avatar md">' + avatarHTML(u) + "</span><b>" + esc(u.login) + "</b><span class=\"muted\">/</span>" +
        '<input class="input" name="name" placeholder="repository-name" pattern="[A-Za-z0-9._\-]+" required style="flex:1">' + "</div>" +
        '<div class="field"><label>Description <span class="muted">(optional)</span></label><input class="input" name="desc" maxlength="120"></div>' +
        '<div class="field"><label>Visibility</label><label class="check"><input type="radio" name="vis" value="public" checked> Public — виден всем</label>' +
        '<label class="check"><input type="radio" name="vis" value="private"> Private — только по приглашению</label></div>' +
        '<label class="check"><input type="checkbox" name="readme" checked> Add a README file</label>' +
        '<div class="err-msg" id="repo-err"></div></div>' +
        '<div class="modal-f" style="border-top:1px solid var(--border)"><a class="btn ghost" href="#/">Cancel</a><button class="btn primary" type="submit">Create repository</button></div>' +
      "</form></div>";
  }

  /* ---------------- profile ---------------- */
  function profileView(login, tab) {
    var u = userBy(login);
    if (!u) return notFound();
    document.title = (u.name || u.login) + " (" + u.login + ") · GitHub";
    var repos = db.repos.filter(function (r) { return r.owner === login; });
    var starred = (db.starred || []).map(repoBy).filter(Boolean);
    var tabs = [
      { id: "", label: "Overview", icon: "book" },
      { id: "repositories", label: "Repositories", count: repos.length, icon: "repo" },
      { id: "projects", label: "Projects", icon: "project" },
      { id: "packages", label: "Packages", icon: "package" },
      { id: "stars", label: "Stars", count: starred.length, icon: "star" }
    ];
    var tabHTML = '<nav class="profile-tabs">' + tabs.map(function (t) {
      var href = "#/@" + login + (t.id ? "/" + t.id : "");
      return '<a href="' + href + '"' + (tab === t.id ? ' class="on"' : "") + ">" + ico(t.icon) + esc(t.label) +
        (typeof t.count === "number" ? '<span class="badge-count">' + t.count + "</span>" : "") + "</a>";
    }).join("") + "</nav>";

    var body = "";
    if (tab === "repositories") body = '<div class="profile-layout">' + profileSide(u) + '<div class="profile-main">' +
      '<div class="card"><div class="card-h">Repositories <span class="muted small">' + repos.length + "</span></div>" +
      '<div class="card-b stack">' + (repos.map(function (r) { return repoCard(r); }).join("") || '<div class="empty">Пока нет репозиториев</div>') + "</div></div></div></div>";
    else if (tab === "projects") body = '<div class="profile-layout">' + profileSide(u) + '<div class="profile-main">' +
      '<div class="card"><div class="card-h">Projects</div><div class="empty">' + ico("project") + "<div style=\"margin-top:8px\">Проектов пока нет</div></div></div></div></div>";
    else if (tab === "packages") body = '<div class="profile-layout">' + profileSide(u) + '<div class="profile-main">' +
      '<div class="card"><div class="card-h">Packages</div><div class="empty">' + ico("package") + "<div style=\"margin-top:8px\">Пакетов пока нет</div></div></div></div></div>";
    else if (tab === "stars") body = '<div class="profile-layout">' + profileSide(u) + '<div class="profile-main">' +
      '<div class="card"><div class="card-h">Stars <span class="muted small">' + starred.length + "</span></div>" +
      '<div class="card-b stack">' + (starred.map(function (r) { return repoCard(r); }).join("") || '<div class="empty">Пока нет избранных репозиториев</div>') + "</div></div></div></div>";
    else body = overview(u, repos, starred);

    $("#view").innerHTML = tabHTML + body;
  }

  function profileSide(u) {
    var isMe = u.login === state.session;
    return '<aside class="profile-side">' +
      '<div class="p-avatar-wrap"><div class="p-avatar">' + avatarHTML(u) + "</div>" +
        '<button class="p-status" title="Set status" data-act="status">' + ico("smile") + "</button></div>" +
      "<div><div class=\"p-name\">" + esc(u.name || u.login) + " " + roleBadge(u) + "</div>" +
      '<div class="p-login">' + esc(u.login) + "</div></div>" +
      (u.bio ? '<div class="p-bio">' + esc(u.bio) + "</div>" : "") +
      (isMe
        ? '<a class="btn p-btn" href="#/settings">Edit profile</a>'
        : '<button class="btn p-btn" data-act="follow" data-login="' + esc(u.login) + '">Follow</button>') +
      '<div class="p-follow"><span>' + ico("people") + " <b>" + fmt(u.followers) + "</b> followers</span><span>·</span><span><b>" + fmt(u.following) + "</b> following</span></div>" +
      '<div class="p-meta">' +
        (u.company ? "<div>" + ico("repo") + "<span>" + esc(u.company) + "</span></div>" : "") +
        (u.location ? "<div>" + ico("location") + "<span>" + esc(u.location) + "</span></div>" : "") +
        (u.email ? '<div>' + ico("mail") + '<a href="mailto:' + esc(u.email) + '">' + esc(u.email) + "</a></div>" : "") +
        (u.site ? '<div>' + ico("link") + '<a href="' + esc(u.site) + '" target="_blank" rel="noopener">' + esc(u.site.replace(/^https?:\/\//, "")) + "</a></div>" : "") +
        '<div>' + ico("calendar") + "<span>Joined " + ruDate(u.joined) + "</span></div>" +
      "</div>" +
      '<div class="p-achievements">' +
        '<span class="ach">' + ico("code") + " Developer</span>" +
        '<span class="ach">' + ico("check") + " Verified</span>" +
        '<span class="ach">' + ico("star") + " Pro</span>" +
      "</div>" +
    "</aside>";
  }

  function repoCard(r) {
    return '<article class="repo-card"><div class="t">' + ico("repo") + '<a href="#/@' + r.full + '">' + esc(r.name) + "</a> " +
      (r.private ? '<span class="public-badge">' + ico("lock") + " Private</span>" : '<span class="public-badge">Public</span>') + "</div>" +
      '<div class="d">' + esc(r.desc || "Нет описания") + "</div>" +
      (r.topics && r.topics.length ? '<div class="row wrap" style="gap:6px">' + r.topics.map(function (t) { return '<span class="topic">' + esc(t) + "</span>"; }).join("") + "</div>" : "") +
      '<div class="f">' + (r.lang ? '<span><i class="dot-lang" style="background:' + r.color + '"></i>' + esc(r.lang) + "</span>" : "") +
      "<span>" + ico("star") + " " + fmt(r.stars) + "</span><span>" + ico("fork") + " " + fmt(r.forks) + "</span>" +
      "<span>Updated " + esc(r.updated) + "</span></div></article>";
  }

  function activityFor(login) {
    if (!login || login === "neverdieclient") return db.activity || [];
    var seeded = (function () {
      var h = 0;
      for (var i = 0; i < login.length; i++) h = (h * 31 + login.charCodeAt(i)) | 0;
      return Math.abs(h);
    })();
    var map = {};
    for (var k = 0; k < 18; k++) {
      var dt = new Date(Date.now() - ((k * 13 + seeded) % 330) * 86400000);
      var key = dt.toISOString().slice(0, 10);
      map[key] = (map[key] || 0) + 1 + ((k * 7 + seeded) % 3);
    }
    var days = [];
    for (var i = 371; i >= 0; i--) {
      var d = new Date(Date.now() - i * 86400000);
      var k2 = d.toISOString().slice(0, 10);
      days.push({ date: k2, n: map[k2] || 0 });
    }
    return days;
  }

  function contributionGraph(user) {
    var days = activityFor(user && user.login);
    var total = days.reduce(function (a, d) { return a + d.n; }, 0);
    var cells = [];
    if (days.length) {
      var first = new Date(days[0].date + "T00:00:00");
      for (var p = 0; p < first.getDay(); p++) cells.push(null);
      days.forEach(function (d) { cells.push(d); });
      while (cells.length % 7) cells.push(null);
    }
    var weeks = [];
    for (var i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
    var labels = [], lastMonth = -1, lastWeek = -10;
    weeks.forEach(function (w, wi) {
      var d = w.find(Boolean);
      if (!d) return;
      var m = new Date(d.date + "T00:00:00").getMonth();
      if (m !== lastMonth) {
        lastMonth = m;
        if (wi - lastWeek >= 3) {
          labels.push('<span style="left:' + (wi * 13) + 'px">' + MONTHS[m] + "</span>");
          lastWeek = wi;
        }
      }
    });
    var grid = weeks.map(function (w) {
      return '<div class="contrib-week">' + w.map(function (d) {
        if (!d) return '<span class="contrib-cell" style="visibility:hidden"></span>';
        var lvl = d.n === 0 ? "" : d.n === 1 ? "l1" : d.n === 2 ? "l2" : "l3";
        return '<span class="contrib-cell ' + lvl + '" title="' + d.n + " " + plural(d.n, "contribution", "contributions", "contributions") + " — " + ruDate(d.date) + '"></span>';
      }).join("") + "</div>";
    }).join("");
    return '<div class="contrib-block">' +
      '<div class="contrib-head"><span class="count">' + total + " contributions in the last year</span>" +
      '<button class="year-btn" data-act="year">2026</button></div>' +
      '<div class="contrib-scroll"><div class="contrib-wrap">' +
        '<div class="contrib-days"><span>Mon</span><span>Wed</span><span>Fri</span></div>' +
        '<div class="contrib-grid-wrap"><div class="contrib-months">' + labels.join("") + '</div><div class="contrib-grid">' + grid + "</div></div>" +
      "</div></div>" +
      '<div class="contrib-foot"><span>Learn how we count contributions</span>' +
        '<span class="contrib-legend">Less <span class="contrib-cell"></span><span class="contrib-cell l1"></span><span class="contrib-cell l2"></span><span class="contrib-cell l3"></span><span class="contrib-cell l4"></span> More</span></div>' +
    "</div>";
  }

  function activityFeed(user) {
    var active = activityFor(user && user.login).filter(function (d) { return d.n > 0; }).reverse();
    var groups = {};
    active.forEach(function (d) {
      var dt = new Date(d.date + "T00:00:00");
      var key = dt.getFullYear() + "-" + dt.getMonth();
      if (!groups[key]) groups[key] = { title: MONTHS_FULL[dt.getMonth()] + " " + dt.getFullYear(), items: [] };
      groups[key].items.push(d);
    });
    var html = Object.keys(groups).map(function (k) {
      var g = groups[k];
      return '<div class="activity-month">' + esc(g.title) + "</div>" + g.items.map(function (d) {
        return '<div class="activity-item"><span class="ico">' + ico("commit") + "</span>" +
          "<span><b>" + d.n + " " + plural(d.n, "contribution", "contributions", "contributions") + "</b> · " + ruDate(d.date) + "</span></div>";
      }).join("");
    }).join("");
    return html || '<div class="empty">Нет активности</div>';
  }

  function overview(u, repos, starred) {
    var pinned = (u.pinned || []).map(repoBy).filter(Boolean);
    var pinHTML = pinned.map(function (r) {
      return '<a class="pin-card" href="#/@' + r.full + '">' +
        '<div class="pin-top"><span class="pin-name">' + ico("repo") + " " + esc(r.name) + "</span>" +
        (r.private ? '<span class="public-badge">' + ico("lock") + " Private</span>" : "") + "</div>" +
        '<div class="pin-desc">' + esc(r.desc || "") + "</div>" +
        '<div class="pin-foot">' + (r.lang ? '<span><i class="dot-lang" style="background:' + r.color + '"></i>' + esc(r.lang) + "</span>" : "") +
        "<span>" + ico("star") + " " + fmt(r.stars) + "</span><span>" + ico("fork") + " " + fmt(r.forks) + "</span></div></a>";
    }).join("");
    return '<div class="profile-layout">' + profileSide(u) + '<div class="profile-main">' +
      '<section><div class="pinned-head"><h2>Pinned</h2>' + (u.login === state.session ? '<a class="small" href="#/settings">Customize your pins</a>' : "") + "</div>" +
      '<div class="pinned-grid">' + (pinHTML || '<div class="empty">Закрепите репозитории</div>') + "</div></section>" +
      '<section class="contrib-block-wrap">' + contributionGraph(u) + "</section>" +
      '<section class="card"><div class="card-h">Contribution activity</div><div class="card-b">' + activityFeed(u) + "</div></section>" +
      "</div></div>";
  }

  /* ---------------- repo ---------------- */
  function repoHead(r, active) {
    var openIssues = issuesFor(r.full).filter(function (i) { return i.state === "open"; }).length;
    var openPulls = pullsFor(r.full).filter(function (p) { return p.state === "open"; }).length;
    var tabs = [
      { id: "", label: "Code", href: "#/@" + r.full, icon: "code" },
      { id: "issues", label: "Issues", href: "#/@" + r.full + "/issues", count: openIssues, icon: "issue" },
      { id: "pulls", label: "Pull requests", href: "#/@" + r.full + "/pulls", count: openPulls, icon: "pull" },
      { id: "actions", label: "Actions", href: "#/@" + r.full + "/actions", icon: "gear" }
    ];
    if (r.owner === state.session) tabs.push({ id: "settings", label: "Settings", href: "#/@" + r.full + "/settings", icon: "gear" });
    return '<div class="repo-head">' +
      '<div class="repo-title">' + ico("repo") + '<a href="#/@' + esc(r.owner) + '">' + esc(r.owner) + '</a><span class="sep">/</span><span class="name">' + esc(r.name) + "</span>" +
      (r.private ? '<span class="public-badge">' + ico("lock") + " Private</span>" : '<span class="public-badge">Public</span>') +
      '<div class="repo-actions">' +
        '<button class="btn sm" data-act="watch" data-full="' + esc(r.full) + '">' + ico("eye") + ' Watch <span class="counter">' + fmt(r.watch) + "</span></button>" +
        '<button class="btn sm" data-act="fork" data-full="' + esc(r.full) + '">' + ico("fork") + ' Fork <span class="counter">' + fmt(r.forks) + "</span></button>" +
        '<button class="btn sm" data-act="star-repo" data-full="' + esc(r.full) + '">' + ico("star") + ' Star <span class="counter">' + fmt(r.stars) + "</span></button>" +
      "</div></div>" +
      '<nav class="repo-tabs">' + tabs.map(function (t) {
        return '<a href="' + t.href + '"' + (active === t.id ? ' class="on"' : "") + ">" + ico(t.icon) + esc(t.label) +
          (typeof t.count === "number" ? '<span class="badge-count">' + t.count + "</span>" : "") + "</a>";
      }).join("") + "</nav></div>";
  }

  function aboutSidebar(r) {
    return '<aside class="stack" style="gap:16px">' +
      '<div class="card"><div class="card-h">About' + (r.desc ? "" : "") + "</div><div class=\"card-b stack\">" +
      (r.desc ? '<p style="margin:0">' + esc(r.desc) + "</p>" : "") +
      (r.topics && r.topics.length ? '<div class="row wrap" style="gap:6px">' + r.topics.map(function (t) { return '<a class="topic" href="#/search?q=' + encodeURIComponent(t) + '">' + esc(t) + "</a>"; }).join("") + "</div>" : "") +
      '<a href="#/@' + r.full + '" class="small">' + ico("book") + " Readme</a>" +
      (r.license ? '<div class="small">' + ico("shield") + " " + esc(r.license) + " license</div>" : "") +
      '<div class="small">' + ico("star") + " " + fmt(r.stars) + " stars</div>" +
      '<div class="small">' + ico("eye") + " " + fmt(r.watch) + " watching</div>" +
      '<div class="small">' + ico("fork") + " " + fmt(r.forks) + " forks</div>" +
      "</div></div>" +
      '<div class="card"><div class="card-h">Releases</div><div class="card-b small muted">Релизов пока нет</div></div>' +
      '<div class="card"><div class="card-h">Packages</div><div class="card-b small muted">Пакетов пока нет</div></div>' +
      '<div class="card"><div class="card-h">Contributors</div><div class="card-b row"><span class="avatar sm">' + avatarHTML(userBy(r.owner) || { login: r.owner }) + "</span><span class=\"small\">" + esc(r.owner) + "</span></div></div>" +
      "</aside>";
  }

  function fileListing(full, sub) {
    var files = db.files[full] || {};
    var prefix = sub ? String(sub).replace(/\/$/, "") + "/" : "";
    var dirs = {}, fs = [];
    Object.keys(files).forEach(function (p) {
      if (!p.startsWith(prefix)) return;
      var rest = p.slice(prefix.length);
      if (!rest) return;
      var idx = rest.indexOf("/");
      if (idx >= 0) dirs[rest.slice(0, idx)] = true;
      else fs.push(rest);
    });
    return { dirs: Object.keys(dirs).sort(), files: fs.sort() };
  }

  function fileRow(baseHash, name, isDir, sub) {
    var path = (sub ? sub + "/" : "") + name;
    var href = isDir ? "#/@" + baseHash + "/tree/main/" + path : "#/@" + baseHash + "/blob/main/" + path;
    return '<tr><td><a class="' + (isDir ? "folder" : "") + '" href="' + href + '">' +
      '<span class="file-icon' + (isDir ? " folder" : "") + '">' + ico(isDir ? "folder" : "file") + "</span>" +
      esc(name) + "</a></td>" +
      '<td class="msg">' + (isDir ? esc(name) : "Update " + esc(name)) + "</td>" +
      '<td class="age">' + (isDir ? "вчера" : "2 дня назад") + "</td></tr>";
  }

  function fileBrowser(r, sub) {
    var listing = fileListing(r.full, sub);
    var rows = listing.dirs.map(function (d) { return fileRow(r.full, d, true, sub); }).join("") +
      listing.files.filter(function (f) { return !(f === "README.md" && !sub); }).map(function (f) { return fileRow(r.full, f, false, sub); }).join("");
    var readme = db.files[r.full] && db.files[r.full]["README.md"];
    return '<div class="branch-row" style="margin-bottom:12px">' +
        '<button class="branch-select" data-act="branches">' + ico("branch") + " " + esc(r.branch || "main") + " " + ico("check") + "</button>" +
        '<span class="muted small">' + Object.keys(db.files[r.full] || {}).length + " файлов</span>" +
        '<span style="margin-left:auto" class="muted small">' + esc(r.commits) + " коммитов</span>" +
      "</div>" +
      (sub ? '<div class="breadcrumbs small" style="margin-bottom:8px"><a href="#/@' + r.full + '">' + esc(r.name) + "</a> / " + esc(sub) + "</div>" : "") +
      '<div class="card" style="overflow:hidden"><table class="file-table"><tbody>' + rows + "</tbody></table></div>" +
      (readme && !sub ? '<div class="readme"><div class="readme-h">' + ico("book") + " README.md</div><div class=\"readme-b\">" + md(readme) + "</div></div>" : "");
  }

  function repoView(r) {
    document.title = r.full + " · GitHub";
    var u = userBy(r.owner);
    $("#view").innerHTML = repoHead(r, "") + '<div class="repo-body">' +
      '<div class="stack" style="gap:16px">' + fileBrowser(r, "") + "</div>" + aboutSidebar(r) + "</div>";
  }

  function treeView(r, sub) {
    document.title = r.full + " / " + sub + " · GitHub";
    $("#view").innerHTML = repoHead(r, "") + '<div class="repo-body">' +
      '<div class="stack" style="gap:16px">' + fileBrowser(r, sub) + "</div>" + aboutSidebar(r) + "</div>";
  }

  function blobView(r, path) {
    var files = db.files[r.full] || {};
    var content = files[path];
    if (content == null) return notFound();
    document.title = path + " · " + r.full + " · GitHub";
    var lines = String(content).split("\n");
    var rows = lines.map(function (ln, i) {
      return '<tr><td class="ln">' + (i + 1) + '</td><td class="code">' + (highlightLine(ln) || " ") + "</td></tr>";
    }).join("");
    var parts = path.split("/");
    var crumb = parts.map(function (p, i) {
      var isLast = i === parts.length - 1;
      return isLast ? "<b>" + esc(p) + "</b>" : esc(p) + ' <span class="muted">/</span> ';
    }).join("");
    $("#view").innerHTML = repoHead(r, "") + '<div class="repo-body single"><div class="stack" style="gap:12px">' +
      '<div class="code-head"><div class="path">' + crumb + "</div>" +
      '<div class="code-meta">' + lines.length + " строк · " + Math.round(String(content).length / 1024 * 10) / 10 + " KB · " +
      '<button class="btn sm ghost" data-act="raw" data-path="' + esc(path) + '">Raw</button></div></div>' +
      '<div class="code-wrap"><table class="code-table"><tbody>' + rows + "</tbody></table></div>" +
      "</div></div>";
  }

  function highlightLine(line) {
    var s = String(line).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    var re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|if|else|for|while|class|new|import|export|from|as|async|await|def|package|func|type|interface|public|private|protected|static|void|true|false|null|None|True|False|self|this|extends|implements|throw|try|catch|finally|switch|case|break|continue|in|of|not|and|or|with|yield|lambda|print|require|module|end|do|then|echo|cd|npm|node)\b|\b(\d+(?:\.\d+)?)\b/g;
    return s.replace(re, function (m, com, str, kw, num) {
      if (com) return '<span class="tok-com">' + com + "</span>";
      if (str) return '<span class="tok-str">' + str + "</span>";
      if (kw) return '<span class="tok-kw">' + kw + "</span>";
      return '<span class="tok-num">' + num + "</span>";
    });
  }

  function md(src) {
    var blocks = [];
    var s = esc(src == null ? "" : src);
    s = s.replace(/```([a-z]*)\n([\s\S]*?)```/g, function (m, lang, code) {
      blocks.push("<pre><code>" + code.replace(/\n$/, "") + "</code></pre>");
      return "\u0000" + (blocks.length - 1) + "\u0000";
    });
    s = s.replace(/^### (.*)$/gm, "<h3>$1</h3>")
      .replace(/^## (.*)$/gm, "<h2>$1</h2>")
      .replace(/^# (.*)$/gm, "<h1>$1</h1>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/^&gt; (.*)$/gm, "<blockquote>$1</blockquote>");
    s = s.replace(/(?:^|\n)((?:- .*(?:\n|$))+)/g, function (m, list) {
      return "\n<ul>" + list.trim().split("\n").map(function (li) { return "<li>" + li.replace(/^-\s*/, "") + "</li>"; }).join("") + "</ul>\n";
    });
    s = s.split(/\n{2,}/).map(function (p) {
      var t = p.trim();
      if (!t) return "";
      if (/^<(h\d|pre|ul|ol|blockquote)/.test(t)) return t;
      if (/^\u0000\d+\u0000$/.test(t)) return t;
      return "<p>" + t.replace(/\n/g, "<br>") + "</p>";
    }).join("\n");
    s = s.replace(/\u0000(\d+)\u0000/g, function (m, i) { return blocks[+i]; });
    return s;
  }

  /* ---------------- issues ---------------- */
  function issueStateIcon(state) {
    return state === "closed" ? '<span class="check-ok">' + ico("check") + "</span>" : '<span style="color:var(--green2)">' + ico("issue") + "</span>";
  }

  function issuesView(r, st) {
    document.title = "Issues · " + r.full + " · GitHub";
    var list = issuesFor(r.full);
    var open = list.filter(function (i) { return i.state === "open"; }).length;
    var closed = list.length - open;
    var shown = list.filter(function (i) { return i.state === st; });
    var rows = shown.map(function (i) {
      return '<div class="issue-row">' + issueStateIcon(i.state) +
        '<div style="flex:1;min-width:0"><a class="title" href="#/@' + i.repo + "/issues/" + i.n + '">' + esc(i.title) + "</a>" +
        '<div class="meta">#' + i.n + " · " + (i.state === "open" ? "открыт" : "закрыт") + " " + esc(i.created) + " · " + esc(i.author) +
        (i.labels || []).map(function (l) { return '<span class="label ' + labelClass(l) + '">' + esc(l) + "</span>"; }).join("") + "</div></div>" +
        '<div class="side">' + (i.comments ? '<span>' + ico("comment") + " " + i.comments + "</span>" : "") + "</div></div>";
    }).join("");
    $("#view").innerHTML = repoHead(r, "issues") + '<div class="repo-body">' +
      '<div class="stack" style="gap:16px">' +
        '<div class="row between"><div class="row" style="gap:8px">' +
          '<a class="btn sm ' + (st === "open" ? "primary" : "ghost") + '" href="#/@' + r.full + '/issues">' + ico("issue") + " Open <span class=\"counter\">" + open + "</span></a>" +
          '<a class="btn sm ' + (st === "closed" ? "primary" : "ghost") + '" href="#/@' + r.full + '/issues?q=closed">' + ico("check") + " Closed <span class=\"counter\">" + closed + "</span></a>" +
        "</div></div>" +
        '<div class="card"><div class="card-b" style="padding:8px 16px;border-bottom:1px solid var(--border)"><div class="row between"><span class="small muted">' + shown.length + " " + plural(shown.length, "issue", "issues", "issues") + "</span>" +
        '<a class="btn primary sm" href="#/@' + r.full + '/issues/new">' + ico("plus") + " New issue</a></div></div>" +
        (rows || '<div class="empty">' + ico("issue") + "<div style=\"margin-top:8px\">Issues не найдены</div></div>") + "</div>" +
      "</div>" + aboutSidebar(r) + "</div>";
  }

  function labelClass(l) {
    var map = { "bug": "bug", "enhancement": "enhancement", "documentation": "docs", "docs": "docs", "help wanted": "help", "help": "help", "good first issue": "good", "ocr": "ocr", "a11y": "a11y", "build": "build" };
    return map[String(l).toLowerCase()] || "build";
  }

  function issueComments(issue) {
    if (!db.comments) db.comments = {};
    var key = issue.repo + "#" + issue.n;
    if (!db.comments[key]) {
      var others = db.users.filter(function (u) { return u.login !== issue.author; }).slice(0, 2);
      db.comments[key] = others.map(function (u, idx) {
        return {
          user: u.login,
          time: idx === 0 ? "2 дня назад" : "вчера",
          body: idx === 0
            ? "Подтверждаю: воспроизводится стабильно. Приложил вывод консоли и версию окружения."
            : "Спасибо за репорт! Похоже на проблему с кодировкой, беру в работу."
        };
      });
      save();
    }
    return db.comments[key];
  }

  function issueView(r, n) {
    if (!n) return newIssueView(r);
    var issue = issuesFor(r.full).find(function (i) { return i.n === n; });
    if (!issue) return notFound();
    document.title = issue.title + " · Issue #" + n + " · " + r.full;
    var comments = issueComments(issue);
    var commentHTML = comments.map(function (c, idx) {
      var u = userBy(c.user) || { login: c.user, avatar: "#8b949e" };
      return '<div class="comment"><span class="avatar">' + avatarHTML(u) + "</span>" +
        '<div class="bubble"><div class="chead"><b>' + esc(c.user) + "</b> " + esc(c.time) + (idx === 0 ? " · Author" : "") + "</div>" +
        '<div class="cbody">' + esc(c.body) + "</div></div></div>";
    }).join("");
    $("#view").innerHTML = repoHead(r, "issues") + '<div class="repo-body">' +
      '<div class="stack" style="gap:16px">' +
        '<div class="row between wrap"><div><h1 style="font-size:24px">' + esc(issue.title) + ' <span class="muted">#' + n + "</span></h1>" +
        '<div class="row" style="gap:8px;margin-top:8px"><span class="state-' + (issue.state === "open" ? "open" : "closed") + '">' + ico(issue.state === "open" ? "issue" : "check") + " " + (issue.state === "open" ? "Open" : "Closed") + "</span>" +
        '<span class="small muted">' + esc(issue.author) + " opened " + esc(issue.created) + " · " + issue.comments + " comments</span></div></div>" +
        '<div class="row" style="gap:8px">' + (issue.state === "open"
          ? '<button class="btn sm" data-act="issue-state" data-repo="' + esc(r.full) + '" data-n="' + n + '" data-state="closed">' + ico("check") + " Close issue</button>"
          : '<button class="btn sm" data-act="issue-state" data-repo="' + esc(r.full) + '" data-n="' + n + '" data-state="open">' + ico("issue") + " Reopen</button>") + "</div></div>" +
        '<div class="card"><div class="card-b" style="display:flex;gap:12px"><span class="avatar">' + avatarHTML(userBy(issue.author) || { login: issue.author }) + "</span>" +
        '<div style="flex:1"><div class="small muted" style="margin-bottom:6px"><b style="color:var(--text)">' + esc(issue.author) + "</b> commented " + esc(issue.created) + "</div>" +
        '<div style="font-size:14px;line-height:1.6">' + esc(issue.body) + "</div></div></div></div>" +
        commentHTML +
        '<form data-form="comment" data-repo="' + esc(r.full) + '" data-n="' + n + '" class="card"><div class="card-h">Add a comment</div><div class="card-b">' +
        '<textarea class="input" name="body" placeholder="Leave a comment" required></textarea>' +
        '<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" type="submit">Comment</button></div></div></form>' +
      "</div>" + aboutSidebar(r) + "</div>";
  }

  function newIssueView(r) {
    document.title = "New issue · " + r.full;
    $("#view").innerHTML = repoHead(r, "issues") + '<div class="repo-body single"><form data-form="new-issue" data-repo="' + esc(r.full) + '" class="stack" style="gap:16px">' +
      '<h1 style="font-size:20px">New issue</h1>' +
      '<div class="card"><div class="card-b stack">' +
      '<div class="field"><label>Title</label><input class="input" name="title" placeholder="Title" required></div>' +
      '<div class="field"><label>Description</label><textarea class="input" name="body" placeholder="Опишите проблему" style="min-height:160px" required></textarea></div>' +
      '<div class="field"><label>Labels</label><div class="row wrap">' + ["bug", "enhancement", "documentation", "help wanted"].map(function (l) {
        return '<label class="check"><input type="checkbox" name="labels" value="' + l + '"> <span class="label ' + labelClass(l) + '">' + l + "</span></label>";
      }).join("") + "</div></div></div>" +
      '<div class="modal-f"><a class="btn ghost" href="#/@' + r.full + '/issues">Cancel</a><button class="btn primary" type="submit">Submit new issue</button></div></form></div></div>';
  }

  function allIssuesView() {
    document.title = "Issues · GitHub";
    var rows = db.issues.map(function (i) {
      return '<div class="issue-row">' + issueStateIcon(i.state) +
        '<div style="flex:1;min-width:0"><a class="title" href="#/@' + i.repo + "/issues/" + i.n + '">' + esc(i.title) + "</a>" +
        '<div class="meta">' + esc(i.repo) + " #" + i.n + " · " + esc(i.created) + " · " + esc(i.author) + "</div></div></div>";
    }).join("");
    $("#view").innerHTML = '<div class="wrap narrow stack"><h1 style="font-size:20px">Issues</h1><div class="card">' + (rows || '<div class="empty">Нет issues</div>') + "</div></div>";
  }

  /* ---------------- pull requests ---------------- */
  function pullsView(r, st) {
    document.title = "Pull requests · " + r.full + " · GitHub";
    var list = pullsFor(r.full);
    var open = list.filter(function (p) { return p.state === "open"; }).length;
    var closed = list.length - open;
    var shown = list.filter(function (p) { return st === "open" ? p.state === "open" : p.state !== "open"; });
    var rows = shown.map(function (p) {
      var ic = p.state === "merged" ? '<span style="color:var(--purple)">' + ico("pull") + "</span>" : p.state === "open" ? '<span style="color:var(--green2)">' + ico("pull") + "</span>" : '<span style="color:var(--red2)">' + ico("pull") + "</span>";
      return '<div class="issue-row">' + ic + '<div style="flex:1;min-width:0"><a class="title" href="#/@' + p.repo + "/pulls/" + p.n + '">' + esc(p.title) + "</a>" +
        '<div class="meta">#' + p.n + " · " + esc(p.branch) + " → " + esc(p.base) + " · " + esc(p.created) + " · " + esc(p.author) +
        ' · <span class="' + (p.checks === "pass" ? "check-ok" : "check-fail") + '">' + (p.checks === "pass" ? "Checks passed" : "Checks failed") + "</span></div></div>" +
        '<div class="side"><span class="small">+' + p.additions + " −" + p.deletions + "</span></div></div>";
    }).join("");
    $("#view").innerHTML = repoHead(r, "pulls") + '<div class="repo-body">' +
      '<div class="stack" style="gap:16px">' +
        '<div class="row between"><div class="row" style="gap:8px">' +
          '<a class="btn sm ' + (st === "open" ? "primary" : "ghost") + '" href="#/@' + r.full + '/pulls">' + ico("pull") + " Open <span class=\"counter\">" + open + "</span></a>" +
          '<a class="btn sm ' + (st === "closed" ? "primary" : "ghost") + '" href="#/@' + r.full + '/pulls?q=closed">' + ico("check") + " Closed <span class=\"counter\">" + closed + "</span></a>" +
        "</div></div>" +
        '<div class="card"><div class="card-b" style="padding:8px 16px;border-bottom:1px solid var(--border)"><div class="row between"><span class="small muted">' + shown.length + " " + plural(shown.length, "pull request", "pull requests", "pull requests") + "</span>" +
        '<button class="btn primary sm" data-act="new-pr">' + ico("plus") + " New pull request</button></div></div>" +
        (rows || '<div class="empty">' + ico("pull") + "<div style=\"margin-top:8px\">Pull requests не найдены</div></div>") + "</div>" +
      "</div>" + aboutSidebar(r) + "</div>";
  }

  function fakeDiff(add, del) {
    var lines = [];
    for (var i = 0; i < Math.min(add, 6); i++) lines.push({ t: "add", s: "+  const chunk = encoder.encode(text.slice(offset, offset + size));" });
    for (var j = 0; j < Math.min(del, 3); j++) lines.push({ t: "del", s: "-  const chunk = text.slice(offset);" });
    return lines;
  }

  function pullView(r, n) {
    var pr = pullsFor(r.full).find(function (p) { return p.n === n; });
    if (!pr) return notFound();
    document.title = pr.title + " · Pull Request #" + n + " · " + r.full;
    var stateLabel = pr.state === "merged" ? "Merged" : pr.state === "open" ? "Open" : "Closed";
    var stateCls = pr.state === "merged" ? "state-merged" : pr.state === "open" ? "state-open" : "state-closed";
    var diff = fakeDiff(pr.additions, pr.deletions).map(function (l) {
      return '<span class="ln ' + l.t + '">' + esc(l.s) + "</span>";
    }).join("");
    $("#view").innerHTML = repoHead(r, "pulls") + '<div class="repo-body single"><div class="stack" style="gap:16px">' +
      '<div><h1 style="font-size:24px">' + esc(pr.title) + ' <span class="muted">#' + n + "</span></h1>" +
      '<div class="row wrap" style="gap:8px;margin-top:10px"><span class="' + stateCls + '">' + ico("pull") + " " + stateLabel + "</span>" +
      '<span class="small muted"><b>' + esc(pr.author) + "</b> wants to merge " + '<span class="mono">' + esc(pr.branch) + '</span> into <span class="mono">' + esc(pr.base) + "</span>" +
      " · " + pr.comments + " comments · " + (pr.checks === "pass" ? '<span class="check-ok">✓ все проверки пройдены</span>' : '<span class="check-fail">✕ проверки не пройдены</span>') + "</span>" +
      '<span class="small">+' + pr.additions + " −" + pr.deletions + "</span>" +
      (pr.state === "open" ? '<button class="btn primary sm" style="margin-left:auto" data-act="merge" data-repo="' + esc(r.full) + '" data-n="' + n + '">' + ico("check") + " Merge pull request</button>" : "") + "</div></div>" +
      '<div class="card"><div class="card-b" style="display:flex;gap:12px"><span class="avatar">' + avatarHTML(userBy(pr.author) || { login: pr.author }) + "</span>" +
      '<div style="flex:1"><div class="small muted" style="margin-bottom:6px"><b style="color:var(--text)">' + esc(pr.author) + "</b> commented " + esc(pr.created) + "</div>" +
      '<div style="font-size:14px">' + esc(pr.body) + "</div></div></div></div>" +
      '<div class="diff"><div class="diff-h">' + ico("file") + " <b>Стриминг и кодировка</b><span>+" + pr.additions + " −" + pr.deletions + "</span></div>" +
      '<pre><span class="hunk">@@ -1,7 +1,12 @@</span>' + diff + "</pre></div>" +
      '<form data-form="comment" data-repo="' + esc(r.full) + '" data-n="' + n + '" data-kind="pr" class="card"><div class="card-h">Add a comment</div><div class="card-b">' +
      '<textarea class="input" name="body" placeholder="Leave a comment" required></textarea>' +
      '<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" type="submit">Comment</button></div></div></form>' +
      "</div></div>";
  }

  function allPullsView() {
    document.title = "Pull requests · GitHub";
    var rows = db.pulls.map(function (p) {
      return '<div class="issue-row"><span style="color:' + (p.state === "merged" ? "var(--purple)" : p.state === "open" ? "var(--green2)" : "var(--red2)") + '">' + ico("pull") + "</span>" +
        '<div style="flex:1;min-width:0"><a class="title" href="#/@' + p.repo + "/pulls/" + p.n + '">' + esc(p.title) + "</a>" +
        '<div class="meta">' + esc(p.repo) + " #" + p.n + " · " + esc(p.created) + " · " + esc(p.author) + "</div></div></div>";
    }).join("");
    $("#view").innerHTML = '<div class="wrap narrow stack"><h1 style="font-size:20px">Pull requests</h1><div class="card">' + (rows || '<div class="empty">Нет pull requests</div>') + "</div></div>";
  }

  /* ---------------- actions / repo settings ---------------- */
  function actionsView(r) {
    document.title = "Actions · " + r.full + " · GitHub";
    var runs = [
      { name: "CI", branch: r.branch || "main", status: "pass", time: "2 часа назад", dur: "1m 12s" },
      { name: "CodeQL", branch: r.branch || "main", status: "pass", time: "вчера", dur: "3m 04s" },
      { name: "Deploy Pages", branch: r.branch || "main", status: "fail", time: "3 дня назад", dur: "42s" }
    ];
    $("#view").innerHTML = repoHead(r, "actions") + '<div class="repo-body single"><div class="stack" style="gap:16px">' +
      '<div class="row between"><h2 style="font-size:20px">Actions</h2><button class="btn primary sm" data-act="run-workflow">Run workflow</button></div>' +
      '<div class="card">' + runs.map(function (run) {
        return '<div class="issue-row"><span style="color:' + (run.status === "pass" ? "var(--green2)" : "var(--red2)") + '">' + ico(run.status === "pass" ? "check" : "x") + "</span>" +
          '<div style="flex:1"><b>' + esc(run.name) + "</b><div class=\"small muted\">" + esc(run.branch) + " · " + esc(run.time) + "</div></div>" +
          '<div class="side"><span class="small muted">' + esc(run.dur) + "</span></div></div>";
      }).join("") + "</div></div></div>";
  }

  function repoSettingsView(r) {
    if (r.owner !== state.session) return notFound();
    document.title = "Settings · " + r.full + " · GitHub";
    $("#view").innerHTML = repoHead(r, "settings") + '<div class="repo-body single"><form data-form="repo-settings" data-full="' + esc(r.full) + '" class="stack" style="gap:16px">' +
      '<h1 style="font-size:20px">General</h1>' +
      '<div class="card"><div class="card-b stack">' +
        '<div class="field"><label>Repository name</label><input class="input" name="name" value="' + esc(r.name) + '" required></div>' +
        '<div class="field"><label>Description</label><input class="input" name="desc" value="' + esc(r.desc || "") + '"></div>' +
        '<div class="field"><label>Topics</label><input class="input" name="topics" value="' + esc((r.topics || []).join(", ")) + '"><span class="hint">Через запятую</span></div>' +
      "</div></div>" +
      '<div class="card" style="border-color:rgba(248,81,73,.45)"><div class="card-h" style="color:var(--red2)">Danger zone</div><div class="card-b row between wrap">' +
      '<div><b>Delete this repository</b><div class="small muted">Действие необратимо.</div></div>' +
      '<button type="button" class="btn danger" data-act="delete-repo" data-full="' + esc(r.full) + '">Delete this repository</button></div></div>' +
      '<div class="row" style="justify-content:flex-end"><button class="btn primary" type="submit">Save changes</button></div></form></div>';
  }

  /* ---------------- trust & safety ---------------- */
  function adminView(tab) {
    var u = me();
    if (!u || !u.tns) { document.title = "Not Found · GitHub"; return notFound(); }
    document.title = "Trust & Safety · GitHub";
    var open = db.reports.filter(function (r) { return r.status === "open"; }).length;
    var resolved = db.reports.filter(function (r) { return r.status !== "open"; }).length;
    var banned = db.users.filter(function (x) { return x.banned; }).length;
    var stats = [
      { k: "Открытые жалобы", v: open, d: "требуют решения" },
      { k: "Закрытые", v: resolved, d: "за всё время" },
      { k: "Заблокировано", v: banned, d: "аккаунтов" },
      { k: "Действий", v: db.audit.length, d: "в журнале" }
    ];
    var tabs = [
      { id: "reports", label: "Жалобы", count: open },
      { id: "users", label: "Пользователи", count: db.users.length },
      { id: "audit", label: "Журнал", count: db.audit.length }
    ];
    var content = "";
    if (tab === "users") {
      content = '<div class="card"><table class="table"><thead><tr><th>Пользователь</th><th>Роль</th><th>Статус</th><th>Репозитории</th><th></th></tr></thead><tbody>' +
        db.users.map(function (x) {
          var rc = db.repos.filter(function (r) { return r.owner === x.login; }).length;
          return "<tr><td><div class=\"row\"><span class=\"avatar sm\">" + avatarHTML(x) + "</span><div><b>" + esc(x.login) + "</b><div class=\"small muted\">" + esc(x.name || "") + "</div></div></div></td>" +
            "<td>" + (roleBadge(x) || '<span class="small muted">User</span>') + "</td>" +
            "<td>" + (x.banned ? '<span class="sev high">banned</span>' : '<span class="sev low">active</span>') + "</td>" +
            "<td class=\"mono\">" + rc + "</td>" +
            '<td style="text-align:right">' + (x.login === u.login ? '<span class="small muted">это вы</span>' :
              '<button class="btn sm ghost" data-act="warn-user" data-login="' + esc(x.login) + '">Warn</button> ' +
              '<button class="btn sm ' + (x.banned ? "ghost" : "danger") + '" data-act="ban-user" data-login="' + esc(x.login) + '">' + (x.banned ? "Unban" : "Ban") + "</button>") +
            "</td></tr>";
        }).join("") + "</tbody></table></div>";
    } else if (tab === "audit") {
      content = '<div class="card"><table class="table"><thead><tr><th>Кто</th><th>Действие</th><th>Объект</th><th>Когда</th></tr></thead><tbody>' +
        db.audit.map(function (a) {
          return "<tr><td><b>" + esc(a.who) + "</b></td><td>" + esc(a.action) + "</td><td class=\"mono\">" + esc(a.target) + "</td><td class=\"muted\">" + esc(a.time) + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    } else {
      var botReports = db.reports.filter(function (r) { return r.bot; });
      var botFeed = botReports.slice(-6).reverse().map(function (r) {
        return '<div class="bot-rep"><span class="bot-ava">🤖</span><div class="bot-body">' +
          '<div class="bot-top"><b>' + esc(r.reporter) + '</b><span class="sev ' + r.severity + '">' + r.severity + "</span><span class=\"small muted\">" + esc(r.created) + "</span></div>" +
          '<div class="bot-text">' + esc(r.detail) + "</div>" +
          '<div class="bot-foot"><span class="small muted">' + esc(r.reason) + " · " + esc(r.targetType) + "</span>" +
          (r.target.indexOf("@") === 0 || r.targetType === "user"
            ? '<a class="small" href="#/@' + esc(r.target.replace("@", "")) + '">' + esc(r.target) + "</a>"
            : '<a class="small" href="#/@' + esc(r.target) + '">' + esc(r.target) + "</a>") +
          "</div></div></div>";
      }).join("");
      content = '<div class="bot-feed"><div class="bot-feed-h">' + ico("shield") + "<b>Автомодерация</b><span class=\"pill\">" + botReports.length + " авто-жалоб</span>" +
        '<button class="btn sm primary" data-act="bot-scan" style="margin-left:auto">Сканировать сейчас</button></div>' +
        '<div class="bot-feed-sub">Боты проверяют новые репозитории и сами пишут жалобы — как поддержка FunPay.</div>' +
        botFeed + "</div>" +
        '<div class="card"><table class="table"><thead><tr><th>#</th><th>Объект</th><th>Причина</th><th>Отправитель</th><th>Важность</th><th>Статус</th><th></th></tr></thead><tbody>' +
        db.reports.map(function (r) {
          return "<tr><td class=\"mono\">" + r.id + "</td><td><b>" + esc(r.target) + '</b><div class="small muted">' + esc(r.targetType) + " · " + esc(r.detail) + "</div></td>" +
            "<td>" + esc(r.reason) + "</td><td>" + (r.bot ? '<span class="bot-badge">🤖 ' + esc(r.reporter) + "</span>" : esc(r.reporter)) + "</td>" +
            '<td><span class="sev ' + r.severity + '">' + r.severity + "</span></td>" +
            '<td><span class="sev ' + (r.status === "open" ? "medium" : "low") + '">' + r.status + "</span></td>" +
            '<td style="text-align:right;white-space:nowrap">' + (r.status === "open"
              ? '<button class="btn sm primary" data-act="resolve-report" data-id="' + r.id + '">Resolve</button> <button class="btn sm ghost" data-act="dismiss-report" data-id="' + r.id + '">Dismiss</button>'
              : '<span class="small muted">закрыта</span>') + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    $("#view").innerHTML = '<div class="wrap wide stack">' +
      '<div class="row between wrap"><div><h1 class="row" style="gap:10px;font-size:24px">Trust &amp; Safety ' + '<span class="staff-badge tns">' + ico("shield") + " Staff</span></h1>" +
      '<p class="muted" style="margin-top:4px">Панель модерации: жалобы, аккаунты, журнал действий.</p></div>' +
      '<span class="pill">' + ico("check") + " " + esc(u.login) + " · доступ подтверждён</span></div>" +
      '<div class="admin-grid">' + stats.map(function (s) {
        return '<div class="stat-card"><div class="k">' + esc(s.k) + '</div><div class="v">' + s.v + '</div><div class="d">' + esc(s.d) + "</div></div>";
      }).join("") + "</div>" +
      '<div class="tabs">' + tabs.map(function (t) {
        return '<button data-act="admin-tab" data-tab="' + t.id + '"' + (tab === t.id ? ' class="on"' : "") + ">" + esc(t.label) + ' <span class="badge-count">' + t.count + "</span></button>";
      }).join("") + "</div>" + content + "</div>";
  }

  /* ---------------- settings ---------------- */
  function settingsView() {
    var u = me();
    if (!u) return loginView();
    document.title = "Settings · GitHub";
    $("#view").innerHTML = '<div class="wrap narrow stack">' +
      '<h1 style="font-size:24px">Settings</h1>' +
      '<div class="settings-grid">' +
        '<nav class="settings-nav card"><a class="on" href="#/settings">Public profile</a><a href="#/settings">Account</a><a href="#/settings">Appearance</a><a href="#/settings">Notifications</a><a href="#/settings">Security</a></nav>' +
        '<form data-form="settings" class="card"><div class="card-h">Public profile</div><div class="card-b">' +
        '<div class="row" style="gap:16px;margin-bottom:20px"><span class="avatar lg">' + avatarHTML(u) + "</span>" +
        '<div><div class="small muted">Аватар</div><button type="button" class="btn sm ghost" data-act="avatar">Upload new avatar</button></div></div>' +
        '<div class="field"><label>Name</label><input class="input" name="name" value="' + esc(u.name || "") + '"></div>' +
        '<div class="field"><label>Bio</label><textarea class="input" name="bio" maxlength="160">' + esc(u.bio || "") + "</textarea></div>" +
        '<div class="field"><label>Company</label><input class="input" name="company" value="' + esc(u.company || "") + '"></div>' +
        '<div class="field"><label>Location</label><input class="input" name="location" value="' + esc(u.location || "") + '"></div>' +
        '<div class="field"><label>Email</label><input class="input" name="email" type="email" value="' + esc(u.email || "") + '"></div>' +
        '<div class="field"><label>Website</label><input class="input" name="site" value="' + esc(u.site || "") + '"></div>' +
        '<div class="row" style="justify-content:flex-end"><button class="btn primary" type="submit">Save profile</button></div>' +
        "</div></form></div></div>";
  }

  function notFound() {
    document.title = "Not Found · GitHub";
    $("#view").innerHTML = '<div class="wrap narrow" style="padding-top:80px;text-align:center">' +
      '<div style="font-size:72px;font-weight:800;letter-spacing:-.04em;color:var(--panel3)">404</div>' +
      '<h1 style="margin:12px 0 8px">Страница не найдена</h1>' +
      '<p class="muted" style="margin-bottom:24px">Возможно, репозиторий удалён или ссылка устарела.</p>' +
      '<a class="btn primary" href="#/">На главную</a></div>';
  }

  /* ---------------- search panel ---------------- */
  function bindSearch() {
    var input = $("#global-search");
    var panel = $("#search-panel");
    if (!input || !panel) return;
    function hide() { panel.hidden = true; panel.innerHTML = ""; }
    function render() {
      var q = input.value.trim().toLowerCase();
      if (!q) return hide();
      var repos = db.repos.filter(function (r) { return r.full.toLowerCase().indexOf(q) >= 0; }).slice(0, 4);
      var users = db.users.filter(function (x) { return x.login.toLowerCase().indexOf(q) >= 0 || (x.name || "").toLowerCase().indexOf(q) >= 0; }).slice(0, 3);
      var html = "";
      if (repos.length) html += '<div class="search-sec">Репозитории</div>' + repos.map(function (r) {
        return '<a class="search-item" href="#/@' + r.full + '"><span class="ico">' + ico("repo") + "</span><span>" + esc(r.full) + '</span><span class="dim small" style="margin-left:auto">' + esc(r.lang || "") + "</span></a>";
      }).join("");
      if (users.length) html += '<div class="search-sec">Пользователи</div>' + users.map(function (x) {
        return '<a class="search-item" href="#/@' + x.login + '"><span class="avatar sm">' + avatarHTML(x) + "</span><span>" + esc(x.login) + '</span><span class="dim small" style="margin-left:auto">' + esc(x.name || "") + "</span></a>";
      }).join("");
      if (!html) html = '<div class="search-item dim">Ничего не найдено</div>';
      panel.innerHTML = html + '<div class="search-sec">Нажмите Enter, чтобы открыть все результаты</div>';
      panel.hidden = false;
    }
    input.addEventListener("input", render);
    input.addEventListener("focus", render);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var q = input.value.trim();
        hide();
        input.blur();
        go("#/search?q=" + encodeURIComponent(q));
      } else if (e.key === "Escape") { hide(); input.blur(); }
    });
    document.addEventListener("click", function (e) {
      if (!panel.hidden && !panel.contains(e.target) && e.target !== input) hide();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement !== input && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault(); input.focus();
      }
    });
  }

  /* ---------------- events ---------------- */
  function audit(action, target) {
    db.audit.unshift({ who: state.session, action: action, target: target, time: "только что" });
    save();
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (!el) return;
    var act = el.getAttribute("data-act");
    var u = me();
    if (act === "account") { e.preventDefault(); accountMenu(el); return; }
    if (act === "new-menu") {
      e.preventDefault();
      openMenu(el, '<div class="head">Создать новый</div><a href="#/new">Репозиторий</a><a href="#/@neverdieclient/sim-hub/issues/new">Issue</a><a href="#/new">Gist</a>' +
        (u && u.tns ? '<div class="sep"></div><a href="#/admin">Trust &amp; Safety</a>' : ""));
      return;
    }
    if (act === "go-notifications") { e.preventDefault(); go("#/notifications"); return; }
    if (act === "signout") {
      closeMenu(); setSession(null); go("#/login"); toast("Вы вышли из аккаунта"); return;
    }
    if (act === "admin-tab") { go("#/admin/" + el.getAttribute("data-tab")); return; }
    if (act === "explore-more") { state.exploreLimit = (state.exploreLimit || 48) + 48; exploreView(); window.scrollTo(0, document.body.scrollHeight); return; }
    if (act === "year") { toast("2026 — показан весь год"); return; }
    if (act === "branches") { toast("Ветки: main (по умолчанию)"); return; }
    if (act === "raw") { toast("Raw: файл доступен по прямой ссылке"); return; }
    if (act === "new-pr") { toast("Сравните ветки base и compare, чтобы открыть PR"); return; }
    if (act === "run-workflow") { toast("Workflow запущен · CI #128"); return; }
    if (act === "avatar") { toast("Аватар загружен"); return; }
    if (act === "status") { toast("Статус: доступен для ревью"); return; }

    if (act === "follow" && u) {
      var target = userBy(el.getAttribute("data-login"));
      if (target) {
        target.followers = (target.followers || 0) + (el.dataset.on ? -1 : 1);
        el.dataset.on = el.dataset.on ? "" : "1";
        el.textContent = el.dataset.on ? "Unfollow" : "Follow";
        save();
      }
      return;
    }
    if (act === "star-repo") {
      var rr = repoBy(el.getAttribute("data-full"));
      if (!rr) return;
      var idx = db.starred.indexOf(rr.full);
      if (idx >= 0) { db.starred.splice(idx, 1); rr.stars = Math.max(0, rr.stars - 1); toast("Звезда убрана"); }
      else { db.starred.push(rr.full); rr.stars += 1; toast("Репозиторий добавлен в избранное"); }
      save(); route(); return;
    }
    if (act === "watch") {
      var rw = repoBy(el.getAttribute("data-full"));
      if (rw) { rw.watch += 1; save(); toast("Вы подписались на уведомления"); route(); }
      return;
    }
    if (act === "fork") {
      var rf = repoBy(el.getAttribute("data-full"));
      if (rf) { rf.forks += 1; save(); toast("Форк создан: " + state.session + "/" + rf.name); route(); }
      return;
    }
    if (act === "issue-state") {
      var ri = issuesFor(el.getAttribute("data-repo")).find(function (i) { return i.n === Number(el.getAttribute("data-n")); });
      if (ri) { ri.state = el.getAttribute("data-state"); save(); audit(ri.state === "closed" ? "Закрыл issue" : "Переоткрыл issue", ri.repo + "#" + ri.n); route(); }
      return;
    }
    if (act === "merge") {
      var rp = pullsFor(el.getAttribute("data-repo")).find(function (p) { return p.n === Number(el.getAttribute("data-n")); });
      if (rp) { rp.state = "merged"; save(); audit("Смёржил pull request", rp.repo + "#" + rp.n); toast("Pull request смержен"); route(); }
      return;
    }
    if (act === "read-all") {
      db.notifications.forEach(function (n) { n.unread = false; }); save(); route(); toast("Все уведомления прочитаны"); return;
    }
    if (act === "bot-scan") {
      if (!u || !u.tns) return;
      var pool = [
        { bot: "ghosteye[bot]", reason: "Фишинг", sev: "high", text: "Найдена страница, которая просит пароль GitHub. Совпадение с шаблоном фишинга — 91%." },
        { bot: "sentinel[bot]", reason: "Вредоносный код", sev: "high", text: "В зависимостях найден обфусцированный загрузчик. Запуск не рекомендуется, риск 96/100." },
        { bot: "spamguard[bot]", reason: "Спам", sev: "medium", text: "README продублирован в 180 репозиториях за сутки. Кластер ботов подтверждён." },
        { bot: "repo-scanner[bot]", reason: "Утечка секретов", sev: "high", text: "В истории коммитов найден активный API-ключ. Репозиторий публичный." },
        { bot: "fraudwatch[bot]", reason: "Скам", sev: "medium", text: "Обещание дохода 1000x и ссылка на клейм-кошелёк. Паттерн совпал с 8 известными скамами." },
        { bot: "ghosteye[bot]", reason: "Накрутка звёзд", sev: "low", text: "120 звёзд за 4 минуты от аккаунтов без аватаров и активности." }
      ];
      var botCount = db.reports.filter(function (r) { return r.bot; }).length;
      var pick = pool[botCount % pool.length];
      var cands = db.repos.filter(function (r) {
        return !r.private && ["neverdieclient", "torvalds", "akiralee", "devmasha", "nikita07", "spamking"].indexOf(r.owner) < 0;
      });
      var target = cands.length ? cands[(botCount * 53 + 11) % cands.length] : db.repos[0];
      var nextId = db.reports.reduce(function (m, x) { return Math.max(m, x.id); }, 0) + 1;
      db.reports.push({
        id: nextId, target: target.full, targetType: "repo", reason: pick.reason,
        reporter: pick.bot, created: "только что", severity: pick.sev, status: "open",
        detail: pick.text, bot: true
      });
      db.audit.unshift({ who: pick.bot, action: "Создал автоматическую жалобу", target: target.full, time: "только что" });
      save();
      toast(pick.bot + " написал жалобу на " + target.full, "err");
      route();
      return;
    }
    if (act === "resolve-report" || act === "dismiss-report") {
      if (!u || !u.tns) return;
      var rep = db.reports.find(function (x) { return x.id === Number(el.getAttribute("data-id")); });
      if (rep) {
        rep.status = act === "resolve-report" ? "resolved" : "dismissed";
        audit(act === "resolve-report" ? "Закрыл жалобу" : "Отклонил жалобу", "#" + rep.id + " · " + rep.target);
        toast(act === "resolve-report" ? "Жалоба закрыта" : "Жалоба отклонена");
        route();
      }
      return;
    }
    if (act === "ban-user") {
      if (!u || !u.tns) return;
      var bu = userBy(el.getAttribute("data-login"));
      if (bu) {
        bu.banned = !bu.banned;
        audit(bu.banned ? "Заблокировал аккаунт" : "Разблокировал аккаунт", "@" + bu.login);
        toast(bu.banned ? "Аккаунт @" + bu.login + " заблокирован" : "Аккаунт @" + bu.login + " разблокирован", bu.banned ? "err" : "ok");
        route();
      }
      return;
    }
    if (act === "warn-user") {
      if (!u || !u.tns) return;
      var wu = userBy(el.getAttribute("data-login"));
      if (wu) { audit("Выдал предупреждение", "@" + wu.login); toast("Предупреждение отправлено @" + wu.login); route(); }
      return;
    }
    if (act === "delete-repo") {
      var dr = repoBy(el.getAttribute("data-full"));
      if (dr && dr.owner === state.session && window.confirm("Удалить репозиторий " + dr.full + "?")) {
        db.repos = db.repos.filter(function (x) { return x.full !== dr.full; });
        delete db.files[dr.full];
        db.issues = db.issues.filter(function (i) { return i.repo !== dr.full; });
        db.pulls = db.pulls.filter(function (p) { return p.repo !== dr.full; });
        audit("Удалил репозиторий", dr.full);
        save(); toast("Репозиторий удалён", "err"); go("#/@" + dr.owner + "/repositories");
      }
      return;
    }
  });

  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form.getAttribute || !form.getAttribute("data-form")) return;
    e.preventDefault();
    var kind = form.getAttribute("data-form");
    var fd = new FormData(form);
    var u = me();

    if (kind === "login") {
      var login = String(fd.get("login") || "").trim();
      var pass = String(fd.get("pass") || "");
      var found = db.users.find(function (x) { return (x.login.toLowerCase() === login.toLowerCase() || (x.email || "").toLowerCase() === login.toLowerCase()) && (x.pass || "github123") === pass; });
      var err = $("#auth-err");
      if (!found) { if (err) err.textContent = "Неверный логин или пароль."; return; }
      setSession(found.login); go("#/"); toast("С возвращением, " + (found.name || found.login) + "!"); return;
    }
    if (kind === "signup") {
      var nlogin = String(fd.get("login") || "").trim();
      var err2 = $("#auth-err");
      if (db.users.some(function (x) { return x.login.toLowerCase() === nlogin.toLowerCase(); })) {
        if (err2) err2.textContent = "Такой логин уже занят."; return;
      }
      db.users.push({
        login: nlogin, name: nlogin, email: String(fd.get("email") || ""), avatar: "#3fb950",
        bio: "", company: "", location: "", site: "", followers: 0, following: 0, stars: 0,
        joined: new Date().toISOString().slice(0, 10), pass: String(fd.get("pass") || ""), pinned: []
      });
      save(); setSession(nlogin); go("#/"); toast("Аккаунт создан"); return;
    }
    if (kind === "quick-repo" || kind === "new-repo") {
      var name = String(fd.get("name") || "").trim().replace(/\s+/g, "-");
      var err3 = $("#repo-err");
      if (!name) return;
      var full = (u ? u.login : state.session) + "/" + name;
      if (repoBy(full)) { if (err3) err3.textContent = "Репозиторий с таким именем уже существует."; return; }
      var vis = form.querySelector('input[name="vis"]:checked');
      var isPrivate = vis ? vis.value === "private" : false;
      db.repos.push({
        full: full, name: name, owner: u ? u.login : state.session, desc: String(fd.get("desc") || ""),
        lang: "JavaScript", color: "#f1e05a", stars: 0, forks: 0, watch: 0, issues: 0, prs: 0,
        topics: [], updated: "только что", license: "MIT", branch: "main", commits: 1, readme: "README.md", private: isPrivate
      });
      db.files[full] = { "README.md": "# " + name + "\n\n" + (String(fd.get("desc") || "") || "Новый репозиторий.") + "\n\n## Запуск\n\n```bash\npy -3.11 -m http.server 8802\n```" };
      var owner = u ? u.login : state.session;
      if (u && u.pinned && u.pinned.length < 6) u.pinned.push(full);
      save(); toast("Репозиторий " + full + " создан"); go("#/@" + full); return;
    }
    if (kind === "new-issue") {
      var repoFull = form.getAttribute("data-repo");
      var list = issuesFor(repoFull);
      var num = list.reduce(function (m, i) { return Math.max(m, i.n); }, 0) + 1;
      var labels = fd.getAll("labels").map(String);
      db.issues.push({
        n: num, repo: repoFull, title: String(fd.get("title") || "Без названия"),
        author: state.session, state: "open", labels: labels, comments: 0,
        created: "только что", body: String(fd.get("body") || "")
      });
      audit("Создал issue", repoFull + "#" + num);
      save(); toast("Issue #" + num + " создан"); go("#/@" + repoFull + "/issues/" + num); return;
    }
    if (kind === "comment") {
      var rf2 = form.getAttribute("data-repo");
      var nn = Number(form.getAttribute("data-n"));
      var body = String(fd.get("body") || "").trim();
      if (!body) return;
      var key = rf2 + "#" + nn;
      if (!db.comments) db.comments = {};
      (db.comments[key] = db.comments[key] || []).push({ user: state.session, time: "только что", body: body });
      if (form.getAttribute("data-kind") === "pr") {
        var pp = pullsFor(rf2).find(function (p) { return p.n === nn; });
        if (pp) pp.comments += 1;
      } else {
        var ii = issuesFor(rf2).find(function (i) { return i.n === nn; });
        if (ii) ii.comments += 1;
      }
      save(); toast("Комментарий добавлен"); route(); return;
    }
    if (kind === "settings") {
      if (!u) return;
      ["name", "bio", "company", "location", "email", "site"].forEach(function (f) { u[f] = String(fd.get(f) || ""); });
      save(); toast("Профиль сохранён"); route(); return;
    }
    if (kind === "repo-settings") {
      var oldFull = form.getAttribute("data-full");
      var repo = repoBy(oldFull);
      if (!repo) return;
      var newName = String(fd.get("name") || repo.name).trim().replace(/\s+/g, "-");
      var newFull = repo.owner + "/" + newName;
      if (newFull !== oldFull) {
        if (repoBy(newFull)) { toast("Имя занято", "err"); return; }
        db.repos.forEach(function (r) { if (r.full === oldFull) { r.full = newFull; r.name = newName; } });
        db.files[newFull] = db.files[oldFull]; delete db.files[oldFull];
        db.issues.forEach(function (i) { if (i.repo === oldFull) i.repo = newFull; });
        db.pulls.forEach(function (p) { if (p.repo === oldFull) p.repo = newFull; });
        repo.full = newFull; repo.name = newName;
      }
      repo.desc = String(fd.get("desc") || "");
      repo.topics = String(fd.get("topics") || "").split(",").map(function (t) { return t.trim(); }).filter(Boolean);
      save(); toast("Настройки сохранены"); go("#/@" + repo.full); return;
    }
  });

  /* ---------------- boot ---------------- */
  ICON.commit = '<path d="M11.93 8.5a4.002 4.002 0 0 1-7.86 0H.75a.75.75 0 0 1 0-1.5h3.32a4.002 4.002 0 0 1 7.86 0h3.32a.75.75 0 0 1 0 1.5Zm-1.43-.75a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0Z"/>';

  bindSearch();
  window.addEventListener("hashchange", route);
  if (!location.hash) location.replace("#/");
  route();
})();
