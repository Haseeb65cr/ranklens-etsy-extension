const DEFAULTS = { on: true, gBar: true, gSide: true, eSearch: true, eListing: true, base: "https://ranklens.store" };
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const api = (path, body) => new Promise((ok) => chrome.runtime.sendMessage({ type: "api", path, body }, (r) => ok(r || { error: "No answer." })));
const open = (path) => chrome.runtime.sendMessage({ type: "open", path });

(async () => {
  const s = { ...DEFAULTS, ...(await chrome.storage.local.get(DEFAULTS)) };

  // power
  const power = $("#power");
  const paint = () => { power.textContent = s.on ? "ON" : "OFF"; power.setAttribute("aria-pressed", String(s.on)); };
  paint();
  power.onclick = async () => { s.on = !s.on; await chrome.storage.local.set({ on: s.on }); paint(); };

  // tabs
  for (const b of document.querySelectorAll(".tabs button")) b.onclick = () => {
    for (const x of document.querySelectorAll(".tabs button")) x.setAttribute("aria-selected", String(x === b));
    for (const t of document.querySelectorAll(".tab")) t.hidden = t.id !== "tab-" + b.dataset.tab;
  };

  // settings
  for (const i of document.querySelectorAll("[data-key]")) { i.checked = !!s[i.dataset.key]; i.onchange = () => chrome.storage.local.set({ [i.dataset.key]: i.checked }); }
  $("#base").value = s.base;
  $("#base").onchange = () => chrome.storage.local.set({ base: $("#base").value.replace(/\/$/, "") || DEFAULTS.base });

  // tools
  for (const t of document.querySelectorAll("[data-open]")) t.onclick = () => open(t.dataset.open);
  const me = await api("/api/auth");
  $("#acct").innerHTML = me.error === "signin" || !me.user
    ? `You are not signed in. <a href="#" id="signin">Sign in to RankLens</a> to use the tools.`
    : `Signed in as <b>${esc(me.user.name)}</b> · ${me.user.trial ? `Pro trial, ${me.user.daysLeft} days left` : esc(me.user.plan) + " plan"}`;
  const si = $("#signin"); if (si) si.onclick = (e) => { e.preventDefault(); open("/login"); };

  // page audit for the current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const url = tab && tab.url || "";
  $("#url").textContent = url;
  if (!/^https?:\/\//.test(url) || /localhost|127\.0\.0\.1/.test(url)) { $("#run").disabled = true; $("#run").textContent = "Open a website to audit it"; return; }
  $("#run").onclick = async () => {
    $("#run").disabled = true; $("#run").textContent = "Auditing…";
    const d = await api("/api/audit", { url });
    $("#run").disabled = false; $("#run").textContent = "Audit again";
    if (d.error === "signin") { $("#result").innerHTML = `<p class="err">Sign in to RankLens first.</p><button class="btn wide" id="si2">Sign in</button>`; $("#si2").onclick = () => open("/login"); return; }
    if (d.error) { $("#result").innerHTML = `<p class="err">${esc(d.error)}</p>`; return; }
    const sc = d.scores || {}, o = sc.overall ?? 0, tone = o >= 80 ? "good" : o >= 55 ? "mid" : "bad";
    const rank = { critical: 0, warning: 1 };
    const fixes = (d.checks || []).filter((c) => c.severity === "critical" || c.severity === "warning").sort((a, b) => rank[a.severity] - rank[b.severity]).slice(0, 6);
    $("#result").innerHTML = `
      <div class="score"><div class="ring ${tone}"><b>${o}</b><small>/100</small></div>
        <div class="cats">${Object.entries(sc).filter(([k]) => k !== "overall").slice(0, 6).map(([k, v]) => `<span>${esc(k.toUpperCase())}<b>${v}</b></span>`).join("")}</div></div>
      ${fixes.length ? `<h4>Fix these</h4>${fixes.map((f) => `<div class="fix"><b>${esc(f.title || f.check || f.label)}</b><span>${esc(f.fix || f.how || f.detail || "")}</span></div>`).join("")}` : `<p class="hint">No problems found.</p>`}
      <button class="btn wide" id="full">Open the full report</button>`;
    $("#full").onclick = () => open("/?url=" + encodeURIComponent(url));
  };
})();
