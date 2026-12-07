// Google results: a signals bar under every result, a keyword strip under the search box,
// and a "Difficulty by RankLens" panel with the page-one summary.
(async () => {
  const s = await RL.settings();
  if (!s.on || document.getElementById("rl-strip")) return;
  const q = new URLSearchParams(location.search).get("q") || "";

  // organic results: an h3 inside a link
  const results = [];
  for (const h3 of document.querySelectorAll("#search a h3")) {
    const a = h3.closest("a");
    if (!a || !/^https?:/.test(a.href) || /google\./.test(new URL(a.href).hostname)) continue;
    const block = h3.closest("div.MjjYud, div.g, div[data-hveid]") || a.parentElement;
    if (results.some((r) => r.block === block)) continue;
    results.push({ url: a.href, title: h3.textContent, block });
    if (results.length >= 10) break;
  }
  if (!results.length) return;

  // keyword strip under the search box
  const strip = RL.el("div", "rl-strip");
  strip.id = "rl-strip";
  strip.innerHTML = `${RL.logo}<b>${RL.esc(q)}</b>
    <span class="rl-pill rl-pro" title="Pro">Volume ${RL.lock}</span><span class="rl-pill rl-pro">CPC ${RL.lock}</span><span class="rl-pill rl-pro">Trend ${RL.lock}</span>
    <span class="rl-pill" id="rl-kd-pill">Difficulty …</span><span class="rl-pill" id="rl-weak-pill">Weak sites …</span>`;
  const anchor = document.querySelector("#rcnt") || document.querySelector("#search");
  anchor.parentElement.insertBefore(strip, anchor);

  // placeholders under each result
  if (s.gBar) for (const r of results) { r.bar = RL.el("div", "rl-bar", `${RL.logo}<span class="rl-dim">RankLens is reading this page…</span>`); r.block.appendChild(r.bar); }

  const d = await RL.api("/api/ext/signals", { urls: results.map((r) => r.url) });
  if (d.error === "signin") { strip.appendChild(RL.signinBox(d.base)); results.forEach((r) => r.bar && r.bar.remove()); return; }
  if (d.error) { strip.appendChild(RL.el("span", "rl-err", RL.esc(d.error))); return; }
  const by = Object.fromEntries(d.results.map((x) => [x.url, x]));
  const tone = (v) => (v >= 60 ? "rl-strong" : v >= 45 ? "rl-mid" : "rl-weak");

  if (s.gBar) for (const r of results) {
    const x = by[r.url];
    if (!x || !r.bar) continue;
    r.bar.className = `rl-bar ${tone(x.strength)}`;
    const pro = (label) => `<span class="rl-chip rl-pro" title="RankLens Pro">${label} ${RL.lock}</span>`;
    const sc = (label, v) => `<span class="rl-chip rl-mini ${v >= 70 ? "rl-g" : v >= 45 ? "rl-v" : "rl-r"}" title="${label} score">${label} <b>${v}</b></span>`;
    const days = (d) => (d === null ? "?" : d < 31 ? d + "d ago" : d < 365 ? Math.round(d / 30) + "mo ago" : (d / 365).toFixed(1) + "y ago");
    const big = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n));
    r.bar.innerHTML = `${RL.logo}
      <span class="rl-chip rl-score" title="RankLens strength: green = weaker site you can beat, red = strong site">Strength <b>${x.strength}</b></span>
      ${x.authority !== null ? `<span class="rl-chip" title="Authority 0-100 (Open PageRank)">Authority <b>${x.authority}</b></span>` : pro("DR")}
      ${pro("DA")}${pro("Spam")}
      ${x.traffic !== null ? `<span class="rl-chip" title="Estimated monthly Google visits">Traffic <b>${big(x.traffic)}</b></span><span class="rl-chip" title="Keywords it ranks for">KWs <b>${big(x.keywords)}</b></span>` : pro("Traffic") + pro("KWs")}
      ${sc("SEO", x.seo)}${sc("AEO", x.aeo)}${sc("GEO", x.geo)}
      <span class="rl-chip">Age <b>${x.age === null ? "?" : x.age + "y"}</b></span>
      <span class="rl-chip" title="Pages in the sitemap">Pages <b>${x.pages === null ? "?" : big(x.pages)}</b></span>
      <span class="rl-chip" title="Last update">Updated <b>${days(x.updatedDays)}</b></span>
      <span class="rl-chip">Words <b>${RL.num(x.words)}</b></span>
      <span class="rl-chip">CMS <b>${RL.esc(x.cms)}</b></span>
      <span class="rl-chip rl-money" title="How the site makes money">💰 <b>${x.money.length ? RL.esc(x.money.slice(0, 3).join(", ")) : "None found"}</b></span>
      <span class="rl-chip" title="${RL.esc(x.schema.join(", "))}">Schema <b>${x.schema.length ? RL.esc(x.schema.slice(0, 2).join(", ")) : "none"}</b></span>
      <span class="rl-chip">Links <b>${x.links.int}/${x.links.ext}</b></span>
      <span class="rl-chip">HTTPS <b>${x.https ? "✓" : "✗"}</b></span>
      <span class="rl-chip">Load <b>${x.ms === null ? "?" : (x.ms / 1000).toFixed(1) + "s"}</b></span>`;
  }

  const kdTone = d.kd.overall < 35 ? "rl-weak" : d.kd.overall < 60 ? "rl-mid" : "rl-strong";
  document.getElementById("rl-kd-pill").outerHTML = `<span class="rl-pill ${kdTone}">Difficulty <b>${d.kd.overall}</b>/100</span>`;
  document.getElementById("rl-weak-pill").outerHTML = `<span class="rl-pill">Weak sites <b>${d.weak}</b>/${d.results.length}</span>`;

  if (!s.gSide) return;
  // page-one panel
  const paa = [...document.querySelectorAll("[data-q]")].map((e) => e.getAttribute("data-q")).filter(Boolean).slice(0, 6);
  const meter = (label, v) => `<div class="rl-meter"><span>${label}</span><div><i style="width:${v}%" class="${v < 35 ? "rl-weak" : v < 60 ? "rl-mid" : "rl-strong"}"></i></div><b>${v}</b></div>`;
  const side = RL.el("div", "rl-side");
  side.innerHTML = `
    <div class="rl-side-head">${RL.logo}<b>Difficulty by RankLens</b><button class="rl-x" title="Hide">×</button></div>
    <div class="rl-gauge ${kdTone}"><b>${d.kd.overall}</b><span>${d.kd.overall < 35 ? "Easy: you can rank" : d.kd.overall < 60 ? "Medium: needs a strong page" : "Hard: strong sites rank here"}</span></div>
    ${meter("On-page", d.kd.onPage)}${meter("Authority", d.kd.offPage)}
    <h4>Top ${d.results.length} results</h4>
    <table><thead><tr><th>#</th><th>Site</th><th>Str.</th><th>${d.has.authority ? "Auth." : "Age"}</th><th>SEO</th><th>Words</th><th>💰</th></tr></thead><tbody>
      ${results.map((r, i) => { const x = by[r.url] || {}; return `<tr class="${x.strength < 45 ? "rl-row-weak" : ""}"><td>${i + 1}</td><td title="${RL.esc(r.url)}">${RL.esc(x.domain || "")}</td><td>${x.strength ?? "?"}</td><td>${d.has.authority ? x.authority ?? "?" : x.age ?? "?"}</td><td>${x.seo ?? "?"}</td><td>${RL.num(x.words)}</td><td title="${RL.esc((x.money || []).join(", "))}">${x.money && x.money.length ? "✓" : "—"}</td></tr>`; }).join("")}
    </tbody></table>
    <div class="rl-avg"><span>Avg words <b>${RL.num(Math.round(d.results.reduce((n, x) => n + x.words, 0) / d.results.length))}</b></span><span>Monetized <b>${d.results.filter((x) => x.money.length).length}/${d.results.length}</b></span><span>With FAQ schema <b>${d.results.filter((x) => x.schema.includes("FAQPage")).length}</b></span></div>
    <p class="rl-note">Green rows = weaker sites you can outrank.</p>
    ${paa.length ? `<h4>People also ask</h4><ul>${paa.map((p) => `<li>${RL.esc(p)}</li>`).join("")}</ul>` : ""}
    <div class="rl-pro-box">${RL.lock} Search volume, CPC, DR and backlinks are in RankLens Pro. <button class="rl-btn rl-small">Upgrade</button></div>`;
  side.querySelector(".rl-x").onclick = () => side.remove();
  side.querySelector(".rl-pro-box button").onclick = () => RL.open("/?view=pricing");
  const rhs = document.querySelector("#rhs");
  if (rhs) rhs.prepend(side); else { side.classList.add("rl-float"); document.body.appendChild(side); }
})();
