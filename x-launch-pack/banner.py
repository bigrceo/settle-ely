# X banner 1500x500: one line + live desk capture, solid brand green with pixel edge texture. python3 banner.py
from PIL import Image, ImageDraw, ImageFont
import random
random.seed(7)
G=(61,245,160); K=(10,11,10)
F=lambda n,s: ImageFont.truetype(f"fonts/{n}.ttf",s)
im=Image.new("RGB",(1500,500),G); d=ImageDraw.Draw(im)
S,Gp=8,6
for side in (0,1):
    for i in range(10):
        e=1-i/10
        for y in range(4,500,S+Gp):
            if random.random()>0.08+0.55*e*e: continue
            x=4+i*(S+Gp) if not side else 1500-(i+1)*(S+Gp)
            a=random.uniform(0.15,0.6)*e
            c=tuple(int(G[k]*(1-a)+K[k]*a) for k in range(3)); d.rectangle([x,y,x+S,y+S],fill=c)
t="TRADE PERPS. GET FUNDED. GET SETTLED."; f=F("chakra-b",60); w=d.textlength(t,font=f)
d.text(((1500-w)/2,44),t,font=f,fill=K)
shot=Image.open("shots/desk.png").convert("RGB").crop((480,150,2560,1180)).resize((1000,496),Image.LANCZOS)
m=Image.new("L",shot.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,*shot.size],radius=18,fill=255)
x0=(1500-1000)//2+60; d.rounded_rectangle([x0-6,150-6,x0+1006,700],radius=24,fill=K)
im.paste(shot,(x0,150),m); im.save("img/x-banner.png")
