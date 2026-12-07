// Fills preview.html with the same markup the content scripts build, using data from a real test run.
const logo = '<svg viewBox="0 0 40 40" width="18" height="18" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="11" fill="#059669"/><circle cx="20" cy="20" r="10" fill="none" stroke="#fff" stroke-width="2.6" stroke-dasharray="40 23" stroke-linecap="round"/><circle cx="20" cy="20" r="3" fill="#fff"/><path d="M27 27l5 5" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
const lock = '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
document.getElementById("logo1").innerHTML = logo;
document.querySelectorAll(".lk").forEach((e) => (e.outerHTML = lock));

const R = [
  { d: "nerdwallet.com", t: "Best Credit Cards of 2026 – NerdWallet", p: "Compare the best credit cards for travel, cash back and balance transfers.", s: 90, age: 17.8, cms: "Custom", w: 2616, sc: ["Organization", "Article"], ms: 0.7, seo: 60, aeo: 40, geo: 50, pages: "48.2K", upd: "2d ago", money: "Affiliate", auth: 74, tr: "12.4M", kw: "1.9M" },
  { d: "healthline.com", t: "Green Tea and Weight Loss: What the Research Says", p: "Green tea is loaded with antioxidants. Here is what studies say about weight loss.", s: 61, age: 27.1, cms: "Next.js", w: 2060, sc: ["MedicalWebPage", "FAQPage"], ms: 1.1, seo: 90, aeo: 100, geo: 65, pages: "730", upd: "1mo ago", money: "Amazon affiliate", auth: 81, tr: "48.7M", kw: "6.2M" },
  { d: "textrepeattool.com", t: "Text Repeater – Repeat Text Online Free", p: "Repeat any text or emoji up to 10,000 times in one click.", s: 41, age: 0.4, cms: "Next.js", w: 2650, sc: ["WebApplication", "FAQPage"], ms: 1.0, seo: 100, aeo: 100, geo: 70, pages: "77", upd: "5d ago", money: "Pop ads", auth: null, tr: null, kw: null },
];
const tone = (v) => (v >= 60 ? "rl-strong" : v >= 45 ? "rl-mid" : "rl-weak");
const mini = (l, v) => `<span class="rl-chip rl-mini ${v >= 70 ? "rl-g" : v >= 45 ? "rl-v" : "rl-r"}">${l} <b>${v}</b></span>`;
const pro = (l) => `<span class="rl-chip rl-pro">${l} ${lock}</span>`;
document.getElementById("results").innerHTML = R.map((x) => `
  <div class="res"><div class="cite"><span>${x.d[0].toUpperCase()}</span>${x.d}</div><h3>${x.t}</h3><p>${x.p}</p>
  <div class="rl-bar ${tone(x.s)}">${logo}
    <span class="rl-chip rl-score">Strength <b>${x.s}</b></span>
    ${x.auth !== null ? `<span class="rl-chip">Authority <b>${x.auth}</b></span>` : pro("DR")}${pro("DA")}${pro("Spam")}
    ${x.tr ? `<span class="rl-chip">Traffic <b>${x.tr}</b></span><span class="rl-chip">KWs <b>${x.kw}</b></span>` : pro("Traffic") + pro("KWs")}
    ${mini("SEO", x.seo)}${mini("AEO", x.aeo)}${mini("GEO", x.geo)}
    <span class="rl-chip">Age <b>${x.age}y</b></span><span class="rl-chip">Pages <b>${x.pages}</b></span><span class="rl-chip">Updated <b>${x.upd}</b></span>
    <span class="rl-chip">Words <b>${x.w.toLocaleString()}</b></span><span class="rl-chip">CMS <b>${x.cms}</b></span>
    <span class="rl-chip rl-money">💰 <b>${x.money}</b></span><span class="rl-chip">Schema <b>${x.sc.join(", ")}</b></span><span class="rl-chip">Load <b>${x.ms}s</b></span>
  </div></div>`).join("");

const meter = (l, v) => `<div class="rl-meter"><span>${l}</span><div><i style="width:${v}%" class="${v < 35 ? "rl-weak" : v < 60 ? "rl-mid" : "rl-strong"}"></i></div><b>${v}</b></div>`;
document.getElementById("side").innerHTML = `<div class="rl-side">
  <div class="rl-side-head">${logo}<b>Difficulty by RankLens</b><button class="rl-x">×</button></div>
  <div class="rl-gauge rl-strong"><b>62</b><span>Hard: strong sites rank here</span></div>
  ${meter("On-page", 57)}${meter("Authority", 67)}
  <h4>Top 3 results</h4>
  <table><thead><tr><th>#</th><th>Site</th><th>Str.</th><th>Auth.</th><th>SEO</th><th>Words</th><th>💰</th></tr></thead><tbody>
  ${R.map((x, i) => `<tr class="${x.s < 45 ? "rl-row-weak" : ""}"><td>${i + 1}</td><td>${x.d}</td><td>${x.s}</td><td>${x.auth ?? "?"}</td><td>${x.seo}</td><td>${x.w.toLocaleString()}</td><td>✓</td></tr>`).join("")}
  </tbody></table>
  <p class="rl-note">Green rows = weaker sites you can outrank.</p>
  <h4>People also ask</h4><ul><li>How do I repeat text 100 times?</li><li>Is there a text repeater for WhatsApp?</li><li>How do I copy text multiple times?</li></ul>
  <div class="rl-pro-box">${lock} Search volume, CPC, DR and backlinks are in RankLens Pro. <button class="rl-btn rl-small">Upgrade</button></div></div>`;

const tags = ["crochet bookmark", "bookmark pattern", "crochet pattern pdf", "bookish crochet", "crochet pattern", "easy crochet pattern", "beginner crochet", "crochet gift idea", "handmade bookmark", "crochet bookmark pdf", "diy bookmark", "flower bookmark", "tassel bookmark"];
document.getElementById("etsy").innerHTML = `
  <div class="rl-side-head">${logo}<b>Listing audit</b><button class="rl-min">–</button></div>
  <div class="rl-body">
    <div class="rl-top"><div class="rl-ring rl-strong-r"><b>91</b><span>/100</span></div><div><b>crochet bookmark</b><span class="rl-dim">Rank #14 · 12,480 listings</span></div></div>
    <h4>Fix these first</h4>
    <div class="rl-fix"><b>✗ 10+ photos</b><span>→ Use 10 photos: thumbnail, what's inside, mockups, size/format, reviews.</span><em>✓ More photos = more time on the listing and more sales.</em></div>
    <div class="rl-fix"><b>✗ Video</b><span>→ Add a 5–15 second video; Etsy favours listings with video.</span><em>✓ Etsy promotes listings with video; it also lifts conversion.</em></div>
    <h4>Best 13 tags</h4><div class="rl-tags">${tags.map((t, i) => `<span class="${i !== 4 ? "rl-have" : ""}">${t}</span>`).join("")}</div>
    <div class="rl-actions"><button class="rl-btn rl-small rl-ghost">Copy 13 tags</button><button class="rl-btn rl-small">Full audit →</button></div>
  </div>`;

document.getElementById("popup").innerHTML = `
  <header><div class="brand"><img src="icons/32.png" alt="" width="26" height="26"><div><b>RankLens</b><small>SEO Signals &amp; Etsy Toolkit</small></div></div><button class="power" aria-pressed="true">ON</button></header>
  <nav class="tabs"><button aria-selected="true">Page audit</button><button aria-selected="false">Tools</button><button aria-selected="false">Settings</button></nav>
  <section class="tab"><p class="url">https://textrepeattool.com/</p><button class="btn wide">Audit again</button>
    <div class="score"><div class="ring good"><b>86</b><small>/100</small></div><div class="cats"><span>SEO<b>91</b></span><span>AEO<b>82</b></span><span>GEO<b>78</b></span><span>TECH<b>94</b></span><span>CONTENT<b>88</b></span><span>SPEED<b>81</b></span></div></div>
    <h4>Fix these</h4>
    <div class="fix"><b>Meta description is too long</b><span>Keep it between 120 and 160 characters.</span></div>
    <div class="fix"><b>No llms.txt file</b><span>Add /llms.txt so AI search engines understand your site.</span></div>
    <button class="btn wide">Open the full report</button></section>`;

const cards = [["Crochet Bookmark Pattern PDF", "24d", 2, 24, 1, 1, 4, "1d", false], ["Easy Crochet Bookmark Tutorial, Beginner", "1.3y", 1840, 22560, 460, 29, 2289, "12d", true], ["Flower Bookmark Crochet Pattern", "8mo", 312, 4120, 78, 9, 390, "3mo", false], ["Bookish Gift Crochet Bookmark Set", "2.1y", 5230, 61200, 1308, 52, 7834, "20d", true]];
document.getElementById("cards").innerHTML = cards.map(([t, age, fav, v, s, m, rev, up, hot]) => `<div class="ecard"><div class="eimg">${t.split(" ").slice(0, 2).join(" ")}</div><p>${t}</p><b>$${(rev / Math.max(1, s)).toFixed(2)}</b>
  <div class="rl-card${hot ? " rl-hot" : ""}"><span>🗓 <b>${age}</b></span><span>♥ <b>${fav.toLocaleString()}</b></span><span>👁 <b>${v.toLocaleString()}</b></span><span>🛒 <b>~${s.toLocaleString()}</b></span><span>📈 <b>~${m}/mo</b></span><span>💵 <b>~$${rev.toLocaleString()}</b></span><span>✎ <b>${up}</b></span></div></div>`).join("");
document.getElementById("estrip").innerHTML = `${logo}<b>crochet bookmark</b><span class="rl-pill">Listings <b>11,775</b></span><span class="rl-pill rl-mid">Competition <b>Medium</b></span><span class="rl-pill rl-strong">KD <b>71</b></span><span class="rl-pill">Avg price <b>$4.15</b></span><span class="rl-pill">Page sales <b>~91/mo</b></span><span class="rl-pill">Page revenue <b>~$10,517</b></span><span class="rl-pill rl-pro">Google volume ${lock}</span>`;
