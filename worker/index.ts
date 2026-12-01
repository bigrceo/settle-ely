// SETTLE — prop trading desk on Elysium.
// Paper accounts mark to live Hyperliquid (HyperCore) mids. Challenges are paid in USDC on Elysium,
// verified on-chain from the transfer receipt. One Durable Object (SQLite) holds the whole book.
import { DurableObject } from "cloudflare:workers";

export interface Env {
  DESK: DurableObjectNamespace<Desk>;
  ASSETS: Fetcher;
  RPC: string; USDC: string; TREASURY: string; ADMIN_KEY?: string;
}

const HL = "https://api.hyperliquid.xyz/info";
export const MARKETS = ["BTC", "ETH", "SOL", "HYPE", "XRP", "DOGE", "SUI", "AVAX", "LINK", "BNB", "ENA", "PUMP", "FARTCOIN", "kPEPE", "TAO", "AAVE"];
export const PLANS: Record<string, { size: number; fee: number }> = {
  "10k": { size: 10_000, fee: 59 }, "25k": { size: 25_000, fee: 129 },
  "50k": { size: 50_000, fee: 229 }, "100k": { size: 100_000, fee: 399 },
};
const RULES = { target: 0.08, dailyLoss: 0.04, maxDD: 0.08, minDays: 3, maxLev: 10, taker: 0.00035, trialSize: 10_000 };
const TRANSFER = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export default {
  async fetch(req: Request, env: Env) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    // The site is also served from settleperps.xyz (GitHub Pages), so the API answers cross-origin.
    const cors = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "content-type,x-desk-key" };
    if (req.method === "OPTIONS") return new Response(null, { headers: cors });
    const stub = env.DESK.get(env.DESK.idFromName("book"));
    const r = await stub.fetch(req);
    const out = new Response(r.body, r);
    for (const [k, v] of Object.entries(cors)) out.headers.set(k, v);
    return out;
  },
};

type Acct = {
  id: string; token: string; owner: string; plan: string; phase: "challenge" | "funded"; status: "active" | "passed" | "failed" | "funded";
  size: number; balance: number; day_start: number; day: string; peak: number; created: number; days: string; paid_tx: string; trial: number; split: number; paid_out: number;
};
type Pos = { acct: string; coin: string; sz: number; entry: number };

export class Desk extends DurableObject<Env> {
  sql: SqlStorage; mids: Record<string, number> = {}; midsAt = 0;
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS acct(id TEXT PRIMARY KEY, token TEXT, owner TEXT, plan TEXT, phase TEXT, status TEXT, size REAL, balance REAL,
        day_start REAL, day TEXT, peak REAL, created INT, days TEXT DEFAULT '', paid_tx TEXT UNIQUE, trial INT, split REAL DEFAULT 0.8, paid_out REAL DEFAULT 0);
      CREATE TABLE IF NOT EXISTS pos(acct TEXT, coin TEXT, sz REAL, entry REAL, PRIMARY KEY(acct, coin));
      CREATE TABLE IF NOT EXISTS fill(id INTEGER PRIMARY KEY, acct TEXT, coin TEXT, sz REAL, px REAL, fee REAL, pnl REAL, t INT);
      CREATE TABLE IF NOT EXISTS ev(id INTEGER PRIMARY KEY, acct TEXT, kind TEXT, text TEXT, t INT);
      CREATE TABLE IF NOT EXISTS payout(id INTEGER PRIMARY KEY, acct TEXT, owner TEXT, gross REAL, amount REAL, t INT, tx TEXT, status TEXT);`);
  }

  async prices() {
    if (Date.now() - this.midsAt < 3000) return this.mids;
    const r = await fetch(HL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: "allMids" }) });
    const all = (await r.json()) as Record<string, string>;
    const m: Record<string, number> = {};
    for (const c of MARKETS) if (all[c]) m[c] = +all[c];
    this.mids = m; this.midsAt = Date.now();
    return m;
  }

  acct(id: string) { return this.sql.exec("SELECT * FROM acct WHERE id=?", id).toArray()[0] as unknown as Acct | undefined; }
  positions(id: string) { return this.sql.exec("SELECT * FROM pos WHERE acct=?", id).toArray() as unknown as Pos[]; }
  event(acct: string, kind: string, text: string) { this.sql.exec("INSERT INTO ev(acct,kind,text,t) VALUES(?,?,?,?)", acct, kind, text, Date.now()); }

  view(a: Acct, m: Record<string, number>) {
    const ps = this.positions(a.id).map((p) => { const px = m[p.coin] ?? p.entry; return { ...p, mark: px, upnl: (px - p.entry) * p.sz, notional: Math.abs(p.sz * px) }; });
    const upnl = ps.reduce((s, p) => s + p.upnl, 0), equity = a.balance + upnl, gross = ps.reduce((s, p) => s + p.notional, 0);
    return {
      id: a.id, owner: a.owner, plan: a.plan, phase: a.phase, status: a.status, size: a.size, balance: a.balance, equity, upnl, gross,
      lev: gross / Math.max(equity, 1), trial: !!a.trial, split: a.split, paidOut: a.paid_out, created: a.created,
      days: a.days ? a.days.split(",").length : 0,
      rules: {
        target: a.size * (1 + RULES.target), floor: a.size * (1 - RULES.maxDD), dailyFloor: a.day_start * (1 - RULES.dailyLoss),
        minDays: RULES.minDays, maxLev: RULES.maxLev,
      },
      positions: ps,
    };
  }

  // Apply drawdown rules and phase transitions. Returns the (possibly updated) account.
  enforce(a: Acct, m: Record<string, number>) {
    const today = new Date().toISOString().slice(0, 10);
    let v = this.view(a, m);
    if (a.day !== today && a.status !== "failed") {
      a.day_start = v.equity; a.day = today;
      this.sql.exec("UPDATE acct SET day_start=?, day=? WHERE id=?", a.day_start, today, a.id);
      v = this.view(a, m);
    }
    if (a.status === "failed" || a.status === "passed") return a;
    const breach = v.equity <= v.rules.floor ? "max drawdown" : v.equity <= v.rules.dailyFloor ? "daily loss limit" : "";
    if (breach) {
      this.closeAll(a, m);
      a = this.acct(a.id)!;
      this.sql.exec("UPDATE acct SET status='failed' WHERE id=?", a.id);
      this.event(a.id, "fail", `${a.id} hit the ${breach} at $${v.equity.toFixed(0)} equity. Account closed.`);
      a.status = "failed";
    } else if (a.phase === "challenge" && v.positions.length === 0 && a.balance >= v.rules.target && v.days >= RULES.minDays) {
      // Passed: a funded account of the same size opens, profit split 80%.
      this.sql.exec("UPDATE acct SET status='passed' WHERE id=?", a.id);
      const fid = this.newId("F");
      this.sql.exec(`INSERT INTO acct(id,token,owner,plan,phase,status,size,balance,day_start,day,peak,created,paid_tx,trial,split)
        VALUES(?,?,?,?,'funded','funded',?,?,?,?,?,?,NULL,?,0.8)`, fid, a.token, a.owner, a.plan, a.size, a.size, a.size, today, a.size, Date.now(), a.trial);
      this.event(fid, "pass", `${a.id} passed the ${a.plan.toUpperCase()} challenge. Funded account ${fid} is live.`);
      a.status = "passed";
    }
    if (v.equity > a.peak) this.sql.exec("UPDATE acct SET peak=? WHERE id=?", v.equity, a.id);
    return a;
  }

  closeAll(a: Acct, m: Record<string, number>) { for (const p of this.positions(a.id)) this.trade(a, p.coin, -p.sz, m[p.coin] ?? p.entry); }

  trade(a: Acct, coin: string, sz: number, px: number) {
    const p = this.positions(a.id).find((x) => x.coin === coin);
    const fee = Math.abs(sz * px) * RULES.taker;
    let pnl = 0, nsz = sz, entry = px;
    if (p) {
      nsz = p.sz + sz;
      if (Math.sign(sz) !== Math.sign(p.sz)) { // reducing / flipping
        const closed = Math.min(Math.abs(sz), Math.abs(p.sz)) * Math.sign(p.sz);
        pnl = (px - p.entry) * closed;
        entry = Math.abs(nsz) < 1e-12 ? 0 : Math.sign(nsz) === Math.sign(p.sz) ? p.entry : px;
      } else entry = (p.entry * p.sz + px * sz) / nsz;
    }
    if (Math.abs(nsz) < 1e-12) this.sql.exec("DELETE FROM pos WHERE acct=? AND coin=?", a.id, coin);
    else this.sql.exec("INSERT INTO pos(acct,coin,sz,entry) VALUES(?,?,?,?) ON CONFLICT(acct,coin) DO UPDATE SET sz=excluded.sz, entry=excluded.entry", a.id, coin, nsz, entry);
    a.balance += pnl - fee;
    const today = new Date().toISOString().slice(0, 10);
    const days = new Set((a.days || "").split(",").filter(Boolean)); days.add(today); a.days = [...days].join(",");
    this.sql.exec("UPDATE acct SET balance=?, days=? WHERE id=?", a.balance, a.days, a.id);
    this.sql.exec("INSERT INTO fill(acct,coin,sz,px,fee,pnl,t) VALUES(?,?,?,?,?,?,?)", a.id, coin, sz, px, fee, pnl, Date.now());
  }

  newId(prefix: string) { return prefix + "-" + crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().slice(0, 5); }

  open(owner: string, plan: string, trial: boolean, tx: string | null) {
    const id = this.newId(trial ? "T" : "C"), token = crypto.randomUUID(), size = trial ? RULES.trialSize : PLANS[plan].size;
    this.sql.exec(`INSERT INTO acct(id,token,owner,plan,phase,status,size,balance,day_start,day,peak,created,paid_tx,trial)
      VALUES(?,?,?,?,'challenge','active',?,?,?,?,?,?,?,?)`, id, token, owner, trial ? "trial" : plan, size, size, size, new Date().toISOString().slice(0, 10), size, Date.now(), tx, trial ? 1 : 0);
    this.event(id, "open", trial ? `${id} started a free trial on $10K.` : `${id} paid ${PLANS[plan].fee} USDC on Elysium for a $${size / 1000}K challenge.`);
    return { id, token };
  }

  // Verify a USDC transfer to the treasury on Elysium.
  async verifyPayment(tx: string, plan: string) {
    const r = await fetch(this.env.RPC, { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getTransactionReceipt", params: [tx] }) });
    const rc = ((await r.json()) as any).result;
    if (!rc) return { err: "Transaction not found yet. Wait for it to confirm and retry." };
    if (rc.status !== "0x1") return { err: "Transaction reverted." };
    const need = BigInt(PLANS[plan].fee) * 1_000_000n;
    for (const l of rc.logs) {
      if (l.address.toLowerCase() !== this.env.USDC.toLowerCase() || l.topics[0] !== TRANSFER) continue;
      const to = "0x" + l.topics[2].slice(26), from = "0x" + l.topics[1].slice(26);
      if (to.toLowerCase() === this.env.TREASURY.toLowerCase() && BigInt(l.data) >= need) return { from };
    }
    return { err: `No transfer of ${PLANS[plan].fee} USDC to the desk treasury in this transaction.` };
  }

  auth(req: Request, id: string) {
    const a = this.acct(id);
    if (!a || a.token !== req.headers.get("x-desk-key")) return null;
    return a;
  }

  async alarm() {
    const m = await this.prices();
    const live = this.sql.exec("SELECT DISTINCT a.* FROM acct a JOIN pos p ON p.acct=a.id WHERE a.status IN ('active','funded')").toArray() as unknown as Acct[];
    for (const a of live) this.enforce(a, m);
    if (live.length) await this.ctx.storage.setAlarm(Date.now() + 15_000);
  }

  async fetch(req: Request) {
    const u = new URL(req.url), path = u.pathname.slice(5), body = req.method === "POST" ? await req.json().catch(() => ({})) as any : {};
    try {
      if (path === "config") return json({ markets: MARKETS, plans: PLANS, rules: RULES, usdc: this.env.USDC, treasury: this.env.TREASURY, chainId: 99901 });
      if (path === "mids") return json(await this.prices());

      if (path === "challenge" && req.method === "POST") {
        if (body.trial) {
          const owner = /^0x[0-9a-fA-F]{40}$/.test(body.owner || "") ? body.owner : "guest";
          return json(this.open(owner, "trial", true, null));
        }
        if (!PLANS[body.plan]) return json({ err: "Unknown plan" }, 400);
        if (!/^0x[0-9a-fA-F]{64}$/.test(body.tx || "")) return json({ err: "Bad tx hash" }, 400);
        if (this.sql.exec("SELECT 1 FROM acct WHERE paid_tx=?", body.tx.toLowerCase()).toArray().length) return json({ err: "This payment already opened an account." }, 409);
        const v = await this.verifyPayment(body.tx, body.plan);
        if ("err" in v) return json(v, 402);
        return json(this.open(v.from!, body.plan, false, body.tx.toLowerCase()));
      }

      const am = path.match(/^account\/([\w-]+)(?:\/(order|close|payout))?$/);
      if (am) {
        let a = this.auth(req, am[1]);
        if (!a) return json({ err: "Unknown account or key" }, 403);
        const m = await this.prices();
        a = this.enforce(a, m);
        const act = am[2];
        if (act && a.status !== "active" && a.status !== "funded") return json({ err: `Account is ${a.status}.` }, 409);
        if (act === "order") {
          const coin = MARKETS.find((c) => c === body.coin), usd = +body.usd, side = body.side === "sell" ? -1 : 1;
          if (!coin || !m[coin]) return json({ err: "Unknown market" }, 400);
          if (!(usd >= 10)) return json({ err: "Minimum order is $10" }, 400);
          const v = this.view(a, m), cur = v.positions.find((p) => p.coin === coin);
          const after = v.gross - (cur?.notional ?? 0) + Math.abs((cur?.sz ?? 0) * m[coin] + side * usd);
          if (after > v.equity * RULES.maxLev) return json({ err: `Above ${RULES.maxLev}x account leverage` }, 400);
          this.trade(a, coin, (side * usd) / m[coin], m[coin]);
          await this.ctx.storage.setAlarm(Date.now() + 15_000);
          a = this.enforce(this.acct(a.id)!, m);
        }
        if (act === "close") {
          const p = this.positions(a.id).find((x) => x.coin === body.coin);
          if (p) this.trade(a, p.coin, -p.sz, m[p.coin] ?? p.entry);
          a = this.enforce(this.acct(a.id)!, m);
        }
        if (act === "payout") {
          if (a.phase !== "funded" || a.trial) return json({ err: "Payouts open on paid funded accounts." }, 409);
          if (this.positions(a.id).length) return json({ err: "Flatten all positions before a payout." }, 409);
          const gross = a.balance - a.size;
          if (gross < 50) return json({ err: "Minimum payout is $50 of profit." }, 409);
          const amount = gross * a.split;
          this.sql.exec("UPDATE acct SET balance=size, paid_out=paid_out+?, split=MIN(0.9, split+0.05) WHERE id=?", amount, a.id);
          this.sql.exec("INSERT INTO payout(acct,owner,gross,amount,t,status) VALUES(?,?,?,?,?,'queued')", a.id, a.owner, gross, amount, Date.now());
          this.event(a.id, "payout", `${a.id} requested ${amount.toFixed(2)} USDC (${Math.round(a.split * 100)}% of $${gross.toFixed(0)}).`);
          a = this.acct(a.id)!;
        }
        return json({
          ...this.view(a, m),
          fills: this.sql.exec("SELECT coin,sz,px,fee,pnl,t FROM fill WHERE acct=? ORDER BY id DESC LIMIT 40", a.id).toArray(),
          payouts: this.sql.exec("SELECT gross,amount,t,tx,status FROM payout WHERE acct=? ORDER BY id DESC", a.id).toArray(),
          linked: this.sql.exec("SELECT id,phase,status FROM acct WHERE token=? ORDER BY created", a.token).toArray(),
        });
      }

      if (path === "board") {
        const m = await this.prices();
        const rows = (this.sql.exec("SELECT * FROM acct WHERE status IN ('active','funded','passed') ORDER BY created DESC LIMIT 400").toArray() as unknown as Acct[])
          .map((a) => { const v = this.view(a, m); return { id: a.id, phase: a.phase, status: a.status, size: a.size, trial: !!a.trial, ret: v.equity / a.size - 1, equity: v.equity, open: v.positions.length }; })
          .sort((x, y) => y.ret - x.ret).slice(0, 25);
        const s = this.sql.exec(`SELECT COUNT(*) n, SUM(status='failed') f, SUM(phase='funded') fu, (SELECT COALESCE(SUM(amount),0) FROM payout WHERE status='settled') paid,
          (SELECT COUNT(*) FROM fill) fills FROM acct`).one();
        return json({ rows, stats: s, feed: this.sql.exec("SELECT acct,kind,text,t FROM ev ORDER BY id DESC LIMIT 30").toArray() });
      }

      // Treasury marks a queued payout as settled once the USDC transfer is sent on Elysium.
      if (path === "admin/settle" && req.method === "POST") {
        if (!this.env.ADMIN_KEY || req.headers.get("x-admin-key") !== this.env.ADMIN_KEY) return json({ err: "no" }, 403);
        this.sql.exec("UPDATE payout SET status='settled', tx=? WHERE id=?", body.tx, body.id);
        const p = this.sql.exec("SELECT * FROM payout WHERE id=?", body.id).one() as any;
        this.event(p.acct, "settled", `${p.amount.toFixed(2)} USDC settled to ${p.owner.slice(0, 6)}…${p.owner.slice(-4)} on Elysium.`);
        return json({ ok: true });
      }
      if (path === "admin/payouts") {
        if (!this.env.ADMIN_KEY || req.headers.get("x-admin-key") !== this.env.ADMIN_KEY) return json({ err: "no" }, 403);
        return json(this.sql.exec("SELECT * FROM payout WHERE status='queued'").toArray());
      }
      return json({ err: "not found" }, 404);
    } catch (e: any) {
      return json({ err: String(e?.message || e) }, 500);
    }
  }
}
