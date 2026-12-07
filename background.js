// RankLens extension: every call to the RankLens app goes through here, so the user's
// RankLens sign-in (cookie) is used and content scripts never talk to the app directly.
const DEFAULTS = { on: true, gBar: true, gSide: true, eSearch: true, eListing: true, base: "https://ranklens.store" };

async function settings() {
  const s = await chrome.storage.local.get(DEFAULTS);
  return { ...DEFAULTS, ...s };
}

async function call(path, body) {
  const { base } = await settings();
  const r = await fetch(base + path, {
    method: body === undefined ? "GET" : "POST",
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "include",
  });
  let j = {};
  try { j = await r.json(); } catch { j = { error: "RankLens returned an unexpected answer." }; }
  if (r.status === 401) return { error: "signin", base };
  if (!r.ok) return { error: j.error || "Error " + r.status, status: r.status };
  return j;
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  (async () => {
    if (msg.type === "settings") return reply(await settings());
    if (msg.type === "api") return reply(await call(msg.path, msg.body));
    if (msg.type === "open") { const { base } = await settings(); chrome.tabs.create({ url: base + (msg.path || "/") }); return reply({ ok: true }); }
    reply({ error: "unknown message" });
  })().catch((e) => reply({ error: String(e && e.message || e) }));
  return true; // async reply
});
