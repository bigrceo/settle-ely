# Regenerates every visual of the SETTLE X pack. python3 compose.py
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
INK=(10,11,10); UP=(143,227,180); CREAM=(236,235,228); MUTE=(141,143,136); GOLD=(217,195,140); DEEP=(22,52,38)
F=lambda n,s: ImageFont.truetype(f"fonts/{n}.ttf", s)
def mark(d,cx,cy,s,c=UP):  # candle settled on a base (brand/logo-A)
    k=s*6; R=lambda a,b,e,f,r=0: d.rounded_rectangle([cx+(a-32)*k,cy+(b-32)*k,cx+(e-32)*k,cy+(f-32)*k],radius=r*k,fill=c)
    R(30,6,34,14);R(22,14,42,44,2);R(30,44,34,48);R(10,48,54,56,2)
def glow(W,H,pts):
    g=Image.new("RGB",(W,H),INK); d=ImageDraw.Draw(g)
    for (x,y,r,c) in pts: d.ellipse([x-r,y-r,x+r,y+r], fill=c)
    return g.filter(ImageFilter.GaussianBlur(min(W,H)//5))
FOOT="settle.qubit-web.workers.dev  ·  on Elysium"
def post(name,label,l1,l2,body,W=1600,H=900):
    im=glow(W,H,[(W*0.85,H*0.2,H*0.45,DEEP)]); d=ImageDraw.Draw(im)
    d.text((90,80),label,font=F("inter-sb",26),fill=GOLD)
    t=F("serif",116); tb=F("inter",34); lines=[(l1,CREAM),(l2,UP)]
    hb=sum(t.getbbox(x)[3]+10 for x,_ in lines)+(40+len(body)*48 if body else 0)
    y=120+(H-120-130-hb)//2+20
    for x,c in lines: d.text((90,y),x,font=t,fill=c); y+=t.getbbox(x)[3]+10
    y+=40
    for b in body: d.text((92,y),b,font=tb,fill=(200,198,190)); y+=48
    d.line([(90,H-110),(W-90,H-110)],fill=(40,44,40),width=2); d.text((90,H-82),FOOT,font=F("inter",26),fill=MUTE)
    mark(d,W-300,H-330,0.6); im.save(f"img/{name}.png")
os.makedirs("img",exist_ok=True)
im=glow(1024,1024,[(512,540,320,DEEP)]); mark(ImageDraw.Draw(im),512,530,1.5); im.save("img/pfp.png")
im=glow(1500,500,[(1200,100,260,DEEP)]); d=ImageDraw.Draw(im); f=F("serif",120)
d.text((520,110),"Trade perps. Get",font=f,fill=CREAM); d.text((520,230),"funded. Get settled.",font=f,fill=UP)
d.text((524,380),"Prop trading desk on Elysium. Payouts in USDC.",font=F("inter",30),fill=MUTE); im.save("img/x-banner.png")
im=glow(1500,600,[(1150,120,300,DEEP)]); d=ImageDraw.Draw(im)
d.text((90,100),"Trade our size.",font=F("serif",160),fill=CREAM); d.text((90,280),"Keep 90%.",font=F("serif",160),fill=UP)
d.text((96,520),"A funded prop desk on Elysium, settled in USDC",font=F("inter",32),fill=MUTE); mark(d,1240,300,0.7); im.save("img/cover.png")
post("A1-size","THE PROBLEM","Good traders","run out of size.",["A $2K account can't pay a living,","however good the read."])
post("A2-challenge","THE CHALLENGE","Pay in USDC.","Trade live markets.",["From 59 USDC on Elysium, verified on-chain.","Every fill prices off HyperCore mids."])
post("A3-rules","THE RULES","+8% to pass.","8% max drawdown.",["4% daily loss limit, 10x max, 3 trading days.","Checked every 15 seconds against live marks."])
post("A4-funded","FUNDED","Same size, real","payouts, in USDC.",["80% of profit, +5 points per payout, up to 90%.","Settled from the desk treasury on Elysium."])
post("T3-board","LEADERBOARD","Every account,","ranked in public.",["Returns, passes and settled payouts on the tape.","Nothing hidden behind a login."])
post("T4-update","[UPDATE]","[x] challenges open.","[y] USDC settled.",["Numbers straight from the desk's tape.","Free trial still open on $10K."])
im=glow(1600,900,[(800,450,380,DEEP)]); d=ImageDraw.Draw(im); mark(d,800,320,0.9)
f=F("serif",160); w=d.textlength("we are live",font=f); d.text(((1600-w)/2,500),"we are live",font=f,fill=CREAM)
f2=F("inter",32); t="the desk is open. trade perps, get funded, get settled."; d.text(((1600-d.textlength(t,font=f2))/2,700),t,font=f2,fill=MUTE); im.save("img/L1-live.png")
im=glow(1600,900,[(1250,200,380,DEEP)]); d=ImageDraw.Draw(im)
logo=Image.open("shots/dexs.png").convert("RGBA").resize((96,96),Image.LANCZOS); im.paste(logo,(90,120),logo)
d.text((206,132),"DEX Screener",font=F("inter-sb",56),fill=CREAM)
d.text((90,330),"dex paid.",font=F("serif",220),fill=CREAM); d.text((90,560),"Settle is listed.",font=F("serif",110),fill=UP)
d.line([(90,790),(1510,790)],fill=(40,44,40),width=2); d.text((90,818),FOOT,font=F("inter",26),fill=MUTE)
mark(d,1280,560,0.6); im.save("img/L2-dexpaid.png"); print("ok")
