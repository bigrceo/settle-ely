# SETTLE — prop trading desk on Elysium
Pay a challenge in USDC on Elysium → trade a paper account marked to live Hyperliquid (HyperCore) mids → hit +8% without breaking drawdown → funded account, 80→90% profit split, payouts in USDC.

- `worker/index.ts` — Worker + Durable Object `Desk` (SQLite): accounts, positions, fills, drawdown rules (8% static, 4% daily, 10x, 3 days), leaderboard, payout queue, on-chain USDC payment check (receipt Transfer log to TREASURY).
- `public/` — site (index), trader dashboard (desk), static.
- Deploy: `npx wrangler deploy` (Cloudflare account qubit-web). Live: https://settle.qubit-web.workers.dev (settleperps.xyz redirects here via Namecheap URL Redirect)
- Token (optional, bottom of page): `scripts/set-ca.sh 0x<CA> '$SETTLE' https://<montra>`
- Payouts: `GET /api/admin/payouts` then send USDC from treasury and `POST /api/admin/settle {id,tx}` with `x-admin-key` (set `wrangler secret put ADMIN_KEY`).
- Treasury key in `.secrets` (gitignored). Elysium USDC 0xb47c4C8F73F009CC0C0d3f92B388d13E293F0B65.
