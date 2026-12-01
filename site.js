const $ = (s) => document.querySelector(s);
const fmt = (n, d = 2) => n >= 1000 ? n.toLocaleString("en-US", { maximumFractionDigits: n > 100 ? 0 : d }) : (+n).toPrecision(5);
const ago = (t) => { const s = (Date.now() - t) / 1000; return s < 60 ? "now" : s < 3600 ? Math.floor(s / 60) + "m" : s < 86400 ? Math.floor(s / 3600) + "h" : Math.floor(s / 86400) + "d"; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function tape() {
  const m = await fetch(API + "/api/mids").then((r) => r.json());
  const h = Object.entries(m).map(([c, p]) => `<span><b>${c}-PERP</b>${fmt(p)}</span>`).join("");
  $("#tape").innerHTML = h + h;
}
// Hero chart: paint instantly from the last session's candles, show a loading line on a first visit, then refresh live.
function drawCurve(ys, anim) {
  const lo = Math.min(...ys), hi = Math.max(...ys);
  const pts = ys.map((y, i) => [(i / (ys.length - 1)) * 400, 370 - ((y - lo) / (hi - lo || 1)) * 350]);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const up = ys.at(-1) >= ys[0], col = up ? "#3df5a0" : "#f08a7a";
  $("#curve").innerHTML = `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".2"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
    <path d="${d} L400 380 L0 380Z" fill="url(#g)"/><path class="${anim ? "draw" : ""}" pathLength="1" d="${d}" fill="none" stroke="${col}" stroke-width="1.8"/>
    <circle class="pulse" cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="3.5" fill="${col}"/>`;
  $("#curvepx").innerHTML = `$${fmt(ys.at(-1))} <span class="${up ? "up" : "down"}">${up ? "+" : ""}${((ys.at(-1) / ys[0] - 1) * 100).toFixed(2)}%</span>`;
}
async function curve() {
  let cached = null;
  try { cached = JSON.parse(localStorage.settleCurve || "null"); } catch {}
  if (cached && cached.length > 10) drawCurve(cached, true);
  else $("#curve").innerHTML = `<path class="loading" d="M0 200 C60 150 100 260 160 210 S260 120 320 170 S380 140 400 120" fill="none" stroke="#3df5a0" stroke-width="1.8" pathLength="1"/>`;
  const now = Date.now();
  const c = await fetch("https://api.hyperliquid.xyz/info", { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: "candleSnapshot", req: { coin: "BTC", interval: "15m", startTime: now - 864e5, endTime: now } }) }).then((r) => r.json());
  const ys = c.map((k) => +k.c);
  try { localStorage.settleCurve = JSON.stringify(ys); } catch {}
  drawCurve(ys, !cached);
}
async function plans() {
  const c = await fetch(API + "/api/config").then((r) => r.json());
  $("#plantable").innerHTML = Object.entries(c.plans).map(([k, p]) => `<tr><td>$${p.size / 1000}K</td><td>${p.fee} USDC</td><td>$${fmt(p.size * c.rules.target)}</td><td>$${fmt(p.size * c.rules.maxDD)}</td><td>80 → 90%</td><td style="text-align:right"><a class="btn ghost" href="/desk#buy=${k}">Start</a></td></tr>`).join("");
}
async function board() {
  const b = await fetch(API + "/api/board").then((r) => r.json());
  const s = b.stats, best = b.rows[0];
  const mid = (await fetch(API + "/api/mids").then((r) => r.json())).BTC;
  $("#livetxt").innerHTML = best && best.ret > 0.0005
    ? `${s.n} challenges on the desk · top account <span class="${best.ret >= 0 ? "up" : "down"}">${best.ret >= 0 ? "+" : ""}${(best.ret * 100).toFixed(2)}%</span> live · BTC $${fmt(mid)}`
    : `Desk live on HyperCore · BTC-PERP $${fmt(mid)} · ${s.n || 0} challenges opened`;
  $("#board").style.display = b.rows.length ? "" : "none";
  $("#stats").textContent = `${s.n || 0} accounts opened, ${s.fu || 0} funded, ${s.fills || 0} fills, ${fmt(s.paid || 0)} USDC settled.`;
  $("#boardrows").innerHTML = b.rows.length ? b.rows.slice(0, 10).map((r) => `<tr><td>${r.id}${r.trial ? ' <span class="dim">trial</span>' : ""}</td><td class="dim">${r.phase === "funded" ? "Funded" : r.status === "passed" ? "Passed" : "Challenge"} · $${r.size / 1000}K</td><td style="text-align:right" class="${r.ret >= 0 ? "up" : "down"}">${r.ret >= 0 ? "+" : ""}${(r.ret * 100).toFixed(2)}%</td></tr>`).join("")
    : `<tr><td class="dim" colspan="3">No accounts yet. The first one sets the bar.</td></tr>`;
  $("#feed").innerHTML = b.feed.slice(0, 9).map((e) => `<li class="${e.kind}"><time>${ago(e.t)}</time><span>${esc(e.text)}</span></li>`).join("") || `<li>Waiting for the first fill.</li>`;
}
function token() {
  const t = window.SETTLE || {};
  $("#token").innerHTML = t.ca
    ? `Optional: ${esc(t.ticker)} is the desk's community token on Elysium. The desk runs on USDC without it. <code>${esc(t.ca)}</code>${t.buy ? ` · <a href="${esc(t.buy)}" target="_blank" rel="noopener" style="color:var(--ink)">Trade it</a>` : ""}`
    : `Optional: a ${esc(t.ticker || "$SETTLE")} community token may launch on Elysium. The desk runs on USDC either way.`;
}
token(); plans(); tape(); curve(); board(); setInterval(board, 15000); setInterval(tape, 20000);
