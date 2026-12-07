// Shared helpers for the RankLens content scripts.
window.RL = {
  send(msg) { return new Promise((ok) => chrome.runtime.sendMessage(msg, (r) => ok(r || { error: "No answer from RankLens." }))); },
  api(path, body) { return RL.send({ type: "api", path, body }); },
  open(path) { return RL.send({ type: "open", path }); },
  settings() { return RL.send({ type: "settings" }); },
  el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; },
  esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); },
  num(n) { return n === null || n === undefined ? "—" : Number(n).toLocaleString(); },
  logo: '<svg viewBox="0 0 40 40" width="18" height="18" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="11" fill="#059669"/><circle cx="20" cy="20" r="10" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray="40 23" stroke-linecap="round"/><circle cx="20" cy="20" r="3" fill="#fff"/><path d="M27 27l5 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  signinBox(base) {
    const b = RL.el("div", "rl-signin", `${RL.logo}<span>Sign in to RankLens to see this data.</span>`);
    const a = RL.el("button", "rl-btn", "Sign in");
    a.onclick = () => RL.open("/login");
    b.appendChild(a);
    return b;
  },
};
