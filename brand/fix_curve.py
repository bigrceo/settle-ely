# One-off: hero chart paints instantly (cached candles / loading line), fades at the edges, preconnects.
import os
P = os.path.expanduser("~/prop-ely/public")
s = open(f"{P}/site.js").read()
i = s.index("async function curve()"); j = s.index("async function plans()")
s = s[:i] + '''// Hero chart: paint instantly from the last session's candles, show a loading line on a first visit, then refresh live.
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
''' + s[j:]
open(f"{P}/site.js", "w").write(s)
c = open(f"{P}/style.css").read() + '''
/* hero chart bleeds into the page: no frame, edges fade out */
.curve svg{overflow:visible;-webkit-mask-image:linear-gradient(to right,transparent,#000 14%,#000 92%,transparent);mask-image:linear-gradient(to right,transparent,#000 14%,#000 92%,transparent)}
.curve .loading{stroke-dasharray:.25 .75;animation:load 1.4s linear infinite;opacity:.6}
@keyframes load{to{stroke-dashoffset:-1}}
.curve .pulse{animation:pulse2 1.6s ease-in-out infinite}
@keyframes pulse2{50%{opacity:.35}}
'''
open(f"{P}/style.css", "w").write(c)
p = open(f"{P}/index.html").read()
if "preconnect" not in p:
    p = p.replace('<link rel="icon"', '<link rel="preconnect" href="https://api.hyperliquid.xyz" crossorigin><link rel="preconnect" href="https://settle.qubit-web.workers.dev" crossorigin><link rel="icon"', 1)
open(f"{P}/index.html", "w").write(p)
print("ok")
