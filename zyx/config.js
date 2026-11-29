/* ZYX deployment config.
 * Local-only build: accounts and chats live in this browser.
 * The optional model server (ZYX Code / train/server.py) runs on this PC.
 */
window.ZYX_SUPABASE = null;

/* Local model server. Empty = built-in demo engine. */
window.ZYX_LOCAL_API = "http://127.0.0.1:7860/v1";
