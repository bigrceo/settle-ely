import { chromium } from "/Users/rayane/meta-scan/node_modules/playwright/index.mjs";
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
await p.goto("https://settle.qubit-web.workers.dev/desk"); await p.click("#trialbtn"); await p.waitForTimeout(2500);
await p.fill("#usd", "25000"); await p.click("#send"); await p.waitForTimeout(1500);
await p.click('[data-c="HYPE"]'); await p.waitForTimeout(800); await p.click('.seg .sell'); await p.fill("#usd", "12000"); await p.click("#send"); await p.waitForTimeout(3000);
await p.screenshot({ path: "shots/desk.png" }); await b.close();
