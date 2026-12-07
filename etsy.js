// Etsy pages: keyword check on search pages, listing audit on listing pages, shop check on shop pages.
// Nothing runs (and no credits are used) until the user presses a button.
(async () => {
  const s = await RL.settings();
  if (!s.on || document.getElementById("rl-etsy")) return;
  const path = location.pathname;
  const q = new URLSearchParams(location.search).get("q");
  const isSearch = /^\/(c\/|search)/.test(path) && q;
  const listingId = (path.match(/^\/listing\/(\d+)/) || [])[1];
  const shopName = (path.match(/^\/shop\/([A-Za-z0-9]+)/) || [])[1];
  if ((isSearch && !s.eSearch) || (listingId && !s.eListing) || (!isSearch && !listingId && !shopName)) return;

  const panel = RL.el("div", "rl-etsy");
  panel.id = "rl-etsy";
  const head = (title) => `<div class="rl-side-head">${RL.logo}<b>${title}</b><button class="rl-min" title="Minimise">–</button></div>`;
  const ring = (v) => `<div class="rl-ring ${v < 60 ? "rl-weak-r" : v < 85 ? "rl-mid-r" : "rl-strong-r"}"><b>${v}</b><span>/100</span></div>`;
  const copyBtn = (text, label) => { const b = RL.el("button", "rl-btn rl-small rl-ghost", label); b.onclick = () => { navigator.clipboard.writeText(text); b.textContent = "Copied ✓"; }; return b; };
  function body(html) { panel.querySelector(".rl-body").innerHTML = html; }
  function fail(r) {
    if (r.error === "signin") { body(""); panel.querySelector(".rl-body").appendChild(RL.signinBox(r.base)); return true; }
    if (r.error) { body(`<p class="rl-err">${RL.esc(r.error)}</p>`); return true; }
    return false;
  }

  if (isSearch) {
    // free: summary strip above the results and a stats row under every listing card
    (async () => {
      const cards = [...document.querySelectorAll("[data-listing-id]")].filter((c) => c.offsetParent !== null);
      const byId = new Map();
      for (const c of cards) { const id = Number(c.getAttribute("data-listing-id")); if (id && !byId.has(id)) byId.set(id, c); }
      if (!byId.size) return;
      const first = byId.values().next().value;
      const strip = RL.el("div", "rl-strip rl-etsy-strip", `${RL.logo}<b>${RL.esc(q)}</b><span class="rl-dim">RankLens is reading ${byId.size} listings…</span>`);
      const host = first.closest("ol, ul") || first.parentElement;
      host.parentElement.insertBefore(strip, host);
      const d = await RL.api("/api/etsy", { action: "cards", keyword: q, ids: [...byId.keys()] });
      if (d.error === "signin") { strip.innerHTML = ""; strip.appendChild(RL.signinBox(d.base)); return; }
      if (d.error) { strip.innerHTML = `${RL.logo}<span class="rl-err">${RL.esc(d.error)}</span>`; return; }
      const kdT = d.kd === null ? "" : d.kd < 35 ? "rl-weak" : d.kd < 60 ? "rl-mid" : "rl-strong";
      const sum = (f) => d.cards.reduce((n, c) => n + f(c), 0);
      strip.innerHTML = `${RL.logo}<b>${RL.esc(q)}</b>
        <span class="rl-pill">Listings <b>${RL.num(d.count)}</b></span>
        <span class="rl-pill ${kdT}">Competition <b>${RL.esc(d.competition || "?")}</b></span>
        <span class="rl-pill ${kdT}">KD <b>${d.kd ?? "?"}</b></span>
        <span class="rl-pill">Avg price <b>$${d.avgPrice ?? "?"}</b></span>
        <span class="rl-pill">Page sales <b>~${RL.num(sum((c) => c.monthly))}/mo</b></span>
        <span class="rl-pill">Page revenue <b>~$${RL.num(sum((c) => c.revenue))}</b></span>
        <span class="rl-pill rl-pro">Google volume ${RL.lock}</span>`;
      const age = (n) => (n < 31 ? n + "d" : n < 365 ? Math.round(n / 30) + "mo" : (n / 365).toFixed(1) + "y");
      for (const c of d.cards) {
        const card = byId.get(c.id);
        if (!card || card.querySelector(".rl-card")) continue;
        const hot = c.monthly >= 10;
        card.appendChild(RL.el("div", `rl-card${hot ? " rl-hot" : ""}`, `
          <span title="Published">🗓 <b>${age(c.days)}</b></span>
          <span title="Admirers (favourites)">♥ <b>${RL.num(c.favs)}</b></span>
          <span title="Views">👁 <b>${RL.num(c.views)}</b></span>
          <span title="Estimated sales (≈ favourites ÷ 4)">🛒 <b>~${RL.num(c.sales)}</b></span>
          <span title="Estimated sales per month">📈 <b>~${c.monthly}/mo</b></span>
          <span title="Estimated revenue">💵 <b>~$${RL.num(c.revenue)}</b></span>
          <span title="Last updated">✎ <b>${age(c.updatedDays)}</b></span>`));
      }
    })();
    panel.innerHTML = head("Keyword check") + `<div class="rl-body"><p class="rl-dim">“${RL.esc(q)}”: stats are under every listing. For tags, views per month and the full picture:</p><button class="rl-btn rl-go">Full keyword analysis (2 credits)</button></div>`;
    panel.querySelector(".rl-go").onclick = async () => {
      body(`<p class="rl-dim">Reading Etsy search and the top listings…</p>`);
      const d = await RL.api("/api/etsy", { action: "keyword", keyword: q });
      if (fail(d)) return;
      const kdT = d.kd < 35 ? "rl-weak" : d.kd < 60 ? "rl-mid" : "rl-strong";
      body(`<div class="rl-kv"><span>Etsy competition</span><b>${RL.num(d.count)}</b></div>
        <div class="rl-kv"><span>Keyword difficulty</span><b class="rl-pill ${kdT}">KD ${d.kd}</b></div>
        <div class="rl-kv"><span>Avg views / month</span><b>${RL.num(d.stats && d.stats.perMonth)}</b></div>
        <div class="rl-kv"><span>Average price</span><b>$${(d.stats ? d.stats.avgPrice : d.price.median).toFixed(2)}</b></div>
        <div class="rl-kv"><span>Google searches</span><b class="rl-pro">${RL.lock} Pro</b></div>
        ${d.count > 50000 ? `<p class="rl-err">Over 50,000 listings: pick a longer keyword.</p>` : ""}
        <h4>Top tags sellers use</h4><div class="rl-tags">${d.topTags.slice(0, 13).map((t) => `<span>${RL.esc(t.tag)} <i>${t.share}%</i></span>`).join("")}</div>
        <div class="rl-actions"></div>`);
      const act = panel.querySelector(".rl-actions");
      act.appendChild(copyBtn(d.topTags.slice(0, 13).map((t) => t.tag).join(", "), "Copy 13 tags"));
      const o = RL.el("button", "rl-btn rl-small", "Full research →"); o.onclick = () => RL.open("/?view=etsy-keywords"); act.appendChild(o);
    };
  } else if (listingId) {
    panel.innerHTML = head("Listing audit") + `<div class="rl-body"><p class="rl-dim">Score this listing against the top 20 for its keyword.</p><button class="rl-btn rl-go">Audit this listing (1 credit)</button></div>`;
    panel.querySelector(".rl-go").onclick = async () => {
      body(`<p class="rl-dim">Checking title, 13 tags, description, photos and price…</p>`);
      const d = await RL.api("/api/etsy", { action: "audit", listing: location.href.split("?")[0] });
      if (fail(d)) return;
      const fixes = d.checks.filter((c) => !c.ok).sort((a, b) => b.weight - a.weight).slice(0, 4);
      body(`<div class="rl-top">${ring(d.score)}<div><b>${RL.esc(d.keyword)}</b><span class="rl-dim">${d.position ? "Rank #" + d.position : "Not in top 100"} · ${RL.num(d.count)} listings</span></div></div>
        ${fixes.length ? `<h4>Fix these first</h4>${fixes.map((c) => `<div class="rl-fix"><b>✗ ${RL.esc(c.title)}</b><span>→ ${RL.esc(c.fix)}</span>${c.gain ? `<em>✓ ${RL.esc(c.gain)}</em>` : ""}</div>`).join("")}` : `<p class="rl-ok">Strong listing: keep it as it is.</p>`}
        <h4>Best 13 tags</h4><div class="rl-tags">${d.suggestTags.map((t) => `<span class="${d.listing.tags.map((x) => x.toLowerCase()).includes(t) ? "rl-have" : ""}">${RL.esc(t)}</span>`).join("")}</div>
        <div class="rl-actions"></div>`);
      const act = panel.querySelector(".rl-actions");
      act.appendChild(copyBtn(d.suggestTags.join(", "), "Copy 13 tags"));
      const o = RL.el("button", "rl-btn rl-small", "Full audit →"); o.onclick = () => RL.open("/?view=etsy-listing"); act.appendChild(o);
    };
  } else if (shopName) {
    panel.innerHTML = head("Shop check") + `<div class="rl-body"><p class="rl-dim">${RL.esc(shopName)}</p><button class="rl-btn rl-go">Analyse this shop (1 credit)</button></div>`;
    panel.querySelector(".rl-go").onclick = async () => {
      body(`<p class="rl-dim">Reading the shop and all its listings…</p>`);
      const d = await RL.api("/api/etsy", { action: "shop", shop: shopName });
      if (fail(d)) return;
      const score = Math.round(d.listings.reduce((n, l) => n + (l.score || 0), 0) / Math.max(1, d.listings.length));
      body(`<div class="rl-top">${ring(score)}<div><b>${RL.esc(d.shop.name)}</b><span class="rl-dim">${RL.num(d.shop.sales)} sales · ${d.listings.length} listings</span></div></div>
        <div class="rl-kv"><span>Sales per year</span><b>~${RL.num(d.perYear)}</b></div>
        <div class="rl-kv"><span>Total views</span><b>${RL.num(d.totalViews)}</b></div>
        <div class="rl-kv"><span>Listings with 0 views</span><b>${d.zeroViews}</b></div>
        <h4>Best sellers</h4>${d.listings.slice(0, 3).map((l) => `<div class="rl-fix"><b>${RL.esc(l.title.slice(0, 60))}</b><span>${RL.num(l.views)} views · ${RL.num(l.favs)} favs · ~${l.estMonthly} sales/mo</span></div>`).join("")}
        <h4>Their top tags</h4><div class="rl-tags">${d.tags.slice(0, 12).map((t) => `<span>${RL.esc(t.tag)}</span>`).join("")}</div>
        <div class="rl-actions"></div>`);
      const o = RL.el("button", "rl-btn rl-small", "Full analysis →"); o.onclick = () => RL.open("/?view=etsy-shop"); panel.querySelector(".rl-actions").appendChild(o);
    };
  }
  panel.querySelector(".rl-min").onclick = () => panel.classList.toggle("rl-collapsed");
  document.body.appendChild(panel);
})();
