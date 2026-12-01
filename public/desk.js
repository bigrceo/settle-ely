const $ = (s) => document.querySelector(s);
const fmt = (n) => Math.abs(n) >= 1000 ? (+n).toLocaleString("en-US", { maximumFractionDigits: 2 }) : (+n).toPrecision(5);
const usd = (n) => (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const store = { get: () => { try { return JSON.parse(localStorage.settle || "[]"); } catch { return []; } }, set: (v) => { try { localStorage.settle = JSON.stringify(v); } catch {} } };
let cfg, mids = {}, coin = "BTC", side = "buy", acct = null, cur = store.get()[0]?.id;

const api = (p, body, key) => fetch(API + "/api/" + p, { method: body ? "POST" : "GET", headers: { "content-type": "application/json", ...(key ? { "x-desk-key": key } : {}) }, body: body && JSON.stringify(body) }).then((r) => r.json());
const keyOf = (id) => store.get().find((a) => a.id === id)?.key;
function remember(id, key) { const l = store.get().filter((a) => a.id !== id); l.unshift({ id, key }); store.set(l); cur = id; }

function markets() {
  $("#markets").innerHTML = cfg.markets.filter((c) => mids[c]).map((c) => `<div class="mk ${c === coin ? "on" : ""}" data-c="${c}"><span>${c}</span><span class="dim">${fmt(mids[c])}</span></div>`).join("");
  $("#px").textContent = mids[coin] ? fmt(mids[coin]) : "—";
}
$("#markets").onclick = (e) => { const c = e.target.closest(".mk")?.dataset.c; if (c) { coin = c; $("#coin").textContent = c; markets(); chart(); } };

async function chart() {
  const now = Date.now();
  const k = await fetch("https://api.hyperliquid.xyz/info", { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: "candleSnapshot", req: { coin, interval: "5m", startTime: now - 864e5 / 2, endTime: now } }) }).then((r) => r.json());
  const lo = Math.min(...k.map((x) => +x.l)), hi = Math.max(...k.map((x) => +x.h)), y = (v) => 290 - ((v - lo) / (hi - lo || 1)) * 280, w = 800 / k.length;
  $("#chart").innerHTML = k.map((x, i) => { const o = +x.o, c = +x.c, col = c >= o ? "#8fe3b4" : "#f08a7a";
    return `<line x1="${i * w + w / 2}" x2="${i * w + w / 2}" y1="${y(+x.h)}" y2="${y(+x.l)}" stroke="${col}" stroke-width="1" opacity=".6"/><rect x="${i * w + w * 0.15}" width="${w * 0.7}" y="${y(Math.max(o, c))}" height="${Math.max(1, Math.abs(y(o) - y(c)))}" fill="${col}"/>`; }).join("");
}

function meter(label, val, txt, cls = "") { return `<div style="margin-top:14px"><div class="row"><span class="dim">${label}</span><span class="${cls}">${txt}</span></div><div class="meter"><i style="width:${Math.max(0, Math.min(100, val * 100))}%"></i></div></div>`; }

function render() {
  const list = store.get();
  $("#accts").innerHTML = list.map((a) => `<a href="#" data-id="${a.id}" style="${a.id === cur ? "color:var(--ink)" : ""}">${a.id}</a>`).join("");
  if (!acct || acct.err) { $("#ticket").style.display = "none"; return; }
  const a = acct, pnl = a.equity - a.size, r = a.rules;
  const stage = a.phase === "funded" ? `Funded · ${Math.round(a.split * 100)}% split` : a.trial ? "Free trial" : "Challenge";
  const status = { active: "Live", funded: "Live", passed: "Passed, funded account opened", failed: "Closed, rule breached" }[a.status];
  $("#acctpanel").innerHTML = `<div class="dim" style="font-size:13px">${a.id} · ${stage} · $${a.size / 1000}K</div>
    <div class="big num" style="margin:8px 0 2px">${usd(a.equity)}</div><div class="num ${pnl >= 0 ? "up" : "down"}">${pnl >= 0 ? "+" : ""}${usd(pnl)} · ${((a.equity / a.size - 1) * 100).toFixed(2)}%</div>
    <div class="dim" style="margin:6px 0 4px">${status}</div>
    ${a.phase === "challenge" ? meter("Profit target", (a.balance - a.size) / (r.target - a.size), `${usd(a.balance - a.size)} / ${usd(r.target - a.size)}`) : ""}
    ${meter("Drawdown room", (a.equity - r.floor) / (a.size - r.floor), usd(a.equity - r.floor), a.equity - r.floor < a.size * 0.02 ? "down" : "")}
    ${meter("Daily loss room", (a.equity - r.dailyFloor) / (a.size * 0.04), usd(a.equity - r.dailyFloor))}
    <div class="row num" style="margin-top:12px"><span class="dim">Trading days</span><span>${a.days} / ${r.minDays}</span></div>
    <div class="row num"><span class="dim">Leverage</span><span>${a.lev.toFixed(2)}x / ${r.maxLev}x</span></div>
    ${a.phase === "funded" && !a.trial ? `<div class="row num"><span class="dim">Settled to you</span><span>${usd(a.paidOut)}</span></div><button class="btn ghost" id="payout" style="margin-top:10px">Request USDC payout</button>` : ""}
    ${a.linked.length > 1 ? `<div class="dim" style="font-size:13px;margin-top:12px">Linked: ${a.linked.map((l) => `<a href="#" data-id="${l.id}" style="color:var(--ink)">${l.id}</a>`).join(" · ")}</div>` : ""}`;
  $("#ticket").style.display = a.status === "active" || a.status === "funded" ? "" : "none";
  $("#pos").innerHTML = a.positions.map((p) => `<tr><td>${p.coin}</td><td class="${p.sz > 0 ? "up" : "down"}">${p.sz > 0 ? "Long" : "Short"} ${usd(p.notional)}</td><td>${fmt(p.entry)}</td><td>${fmt(p.mark)}</td><td class="${p.upnl >= 0 ? "up" : "down"}">${usd(p.upnl)}</td><td style="text-align:right"><a href="#" data-close="${p.coin}" class="dim">Close</a></td></tr>`).join("") || `<tr><td class="dim" colspan="6">Flat.</td></tr>`;
  $("#fills").innerHTML = a.fills.map((f) => `<tr><td class="dim">${new Date(f.t).toLocaleTimeString()}</td><td>${f.coin}</td><td class="${f.sz > 0 ? "up" : "down"}">${f.sz > 0 ? "Buy" : "Sell"}</td><td>${usd(Math.abs(f.sz * f.px))}</td><td>${fmt(f.px)}</td><td class="${f.pnl >= 0 ? "up" : "down"}">${f.pnl ? usd(f.pnl) : "—"}</td></tr>`).join("") || `<tr><td class="dim" colspan="6">No fills yet.</td></tr>`;
  levafter();
}
function levafter() { if (!acct?.equity) return; const v = +$("#usd").value || 0; $("#levafter").textContent = ((acct.gross + v) / acct.equity).toFixed(2) + "x"; }
$("#usd").oninput = levafter;

async function load() { if (!cur) return render(); acct = await api("account/" + cur, null, keyOf(cur)); render(); }
async function tick() { mids = await api("mids"); markets(); }

document.addEventListener("click", async (e) => {
  const id = e.target.dataset?.id; if (id) { e.preventDefault(); if (!keyOf(id) && acct) remember(id, keyOf(cur)); cur = id; load(); }
  const c = e.target.dataset?.close; if (c) { e.preventDefault(); acct = await api(`account/${cur}/close`, { coin: c }, keyOf(cur)); render(); }
  if (e.target.id === "payout") { const r = await api(`account/${cur}/payout`, {}, keyOf(cur)); if (r.err) alert(r.err); else { acct = r; render(); } }
});
document.querySelectorAll(".seg button").forEach((b) => b.onclick = () => { side = b.dataset.s; document.querySelectorAll(".seg button").forEach((x) => x.classList.toggle("on", x === b)); $("#send").textContent = side === "buy" ? "Place market long" : "Place market short"; });
$("#send").onclick = async () => {
  $("#err").textContent = ""; $("#send").disabled = true;
  const r = await api(`account/${cur}/order`, { coin, side, usd: +$("#usd").value }, keyOf(cur));
  $("#send").disabled = false;
  if (r.err) $("#err").textContent = r.err; else { acct = r; render(); }
};
$("#trialbtn").onclick = async () => { const r = await api("challenge", { trial: true, owner: window.ethereum?.selectedAddress }); remember(r.id, r.token); load(); };

// --- USDC payment on Elysium ---
const buy = $("#buy");
$("#buybtn").onclick = () => buy.classList.add("on");
async function payWith() {
  const eth = window.ethereum; if (!eth) throw new Error("No wallet found. Install Rabby or MetaMask, or pay from any wallet and paste the hash below.");
  const [from] = await eth.request({ method: "eth_requestAccounts" });
  try { await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x1863d" }] }); }
  catch { await eth.request({ method: "wallet_addEthereumChain", params: [{ chainId: "0x1863d", chainName: "Elysium", nativeCurrency: { name: "HYPE", symbol: "HYPE", decimals: 18 }, rpcUrls: ["https://rpc.elysium.kinetiq.xyz"] }] }); }
  const p = cfg.plans[$("#plan").value], amt = BigInt(p.fee) * 1000000n;
  const data = "0xa9059cbb" + cfg.treasury.slice(2).toLowerCase().padStart(64, "0") + amt.toString(16).padStart(64, "0");
  return eth.request({ method: "eth_sendTransaction", params: [{ from, to: cfg.usdc, data }] });
}
async function claim(tx) {
  $("#buyerr").textContent = "Verifying on Elysium…";
  for (let i = 0; i < 20; i++) {
    const r = await api("challenge", { plan: $("#plan").value, tx });
    if (r.id) { remember(r.id, r.token); buy.classList.remove("on"); $("#buyerr").textContent = ""; return load(); }
    if (!/not found/i.test(r.err)) { $("#buyerr").textContent = r.err; return; }
    await new Promise((s) => setTimeout(s, 3000));
  }
  $("#buyerr").textContent = "Still not confirmed. Paste the hash again in a minute.";
}
$("#pay").onclick = async () => { try { $("#buyerr").textContent = ""; const tx = await payWith(); $("#txh").value = tx; claim(tx); } catch (e) { $("#buyerr").textContent = e.message || e; } };
$("#claim").onclick = () => claim($("#txh").value.trim());

(async () => {
  cfg = await api("config");
  $("#plan").innerHTML = Object.entries(cfg.plans).map(([k, p]) => `<option value="${k}">$${p.size / 1000}K account · ${p.fee} USDC</option>`).join("");
  $("#treas").textContent = cfg.treasury;
  const h = location.hash;
  if (h.startsWith("#buy")) { buy.classList.add("on"); const k = h.split("=")[1]; if (k) $("#plan").value = k; }
  await tick(); chart(); load();
  if (h === "#trial" && !cur) $("#trialbtn").click();
  setInterval(tick, 3000); setInterval(load, 5000); setInterval(chart, 60000);
})();
