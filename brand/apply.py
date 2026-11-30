# One-off: live line in hero, OG image, new mark in X visuals.
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = os.path.expanduser("~/prop-ely")
s = open(f"{R}/public/site.js").read()
if "livetxt" not in s:
    s = s.replace('''  const s = b.stats;''', '''  const s = b.stats, best = b.rows.find((r) => r.open) || b.rows[0];
  const mid = (await fetch("/api/mids").then((r) => r.json())).BTC;
  $("#livetxt").innerHTML = best && Math.abs(best.ret) > 0.0005
    ? `${s.n} challenges on the desk · top account <span class="${best.ret >= 0 ? "up" : "down"}">${best.ret >= 0 ? "+" : ""}${(best.ret * 100).toFixed(2)}%</span> live · BTC $${fmt(mid)}`
    : `Desk live on HyperCore · BTC-PERP $${fmt(mid)} · ${s.n || 0} challenges opened`;
  $("#board").style.display = b.rows.length ? "" : "none";''')
    open(f"{R}/public/site.js", "w").write(s)

INK = (10, 11, 10); UP = (143, 227, 180); CREAM = (236, 235, 228); DEEP = (22, 52, 38)
F = lambda n, z: ImageFont.truetype(f"{R}/x-launch-pack/fonts/{n}.ttf", z)
g = Image.new("RGB", (1200, 630), INK); d = ImageDraw.Draw(g); d.ellipse([700, -200, 1300, 400], fill=DEEP)
g = g.filter(ImageFilter.GaussianBlur(120)); d = ImageDraw.Draw(g)
g.paste(Image.open(f"{R}/brand/logo-A.png").resize((120, 120)), (80, 70))
d.text((80, 230), "Trade perps. Get funded.", font=F("serif", 84), fill=CREAM)
d.text((80, 330), "Get settled in USDC.", font=F("serif", 84), fill=UP)
d.text((84, 480), "Prop trading desk on Elysium · live HyperCore markets", font=F("inter", 30), fill=(141, 143, 136))
g.save(f"{R}/public/og.png")

c = open(f"{R}/x-launch-pack/compose.py").read()
old = c[c.index("def mark("):c.index("def glow(")]
c = c.replace(old, '''def mark(d,cx,cy,s,c=UP):  # candle settled on a base (brand/logo-A)
    k=s*6; R=lambda a,b,e,f,r=0: d.rounded_rectangle([cx+(a-32)*k,cy+(b-32)*k,cx+(e-32)*k,cy+(f-32)*k],radius=r*k,fill=c)
    R(30,6,34,14);R(22,14,42,44,2);R(30,44,34,48);R(10,48,54,56,2)
''')
open(f"{R}/x-launch-pack/compose.py", "w").write(c)
print("ok")
