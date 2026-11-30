# Brand mark: black candle on a base, on solid brand green. python3 brand/logo.py
from PIL import Image, ImageDraw
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
G=(61,245,160); K=(10,11,10)
def mark(n=1024, rounded=False):
    s=n/64; im=Image.new("RGBA",(n,n),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle([0,0,n,n],radius=14*s if rounded else 0,fill=G)
    R=lambda a,b,c,e,r=0: d.rounded_rectangle([a*s,b*s,c*s,e*s],radius=r*s,fill=K)
    R(30,10,34,17);R(22,17,42,43,2);R(30,43,34,47);R(12,47,52,54,2); return im
mark(1024).convert("RGB").save("../x-launch-pack/img/pfp.png"); mark(1024).convert("RGB").save("coin.png"); mark(800).convert("RGB").save("logo-A.png")
mark(512,True).save("../public/logo.png")
# 48px test among black/white letter logos
from PIL import ImageFont
F=ImageFont.truetype("../x-launch-pack/fonts/inter-sb.ttf",26)
row=Image.new("RGB",(48*6+70,80),(18,18,20)); d=ImageDraw.Draw(row)
for i,it in enumerate([(K,(255,255,255),"W"),((255,255,255),K,"P"),(K,(255,255,255),"H"),None,(K,(240,240,240),"Z"),((30,30,30),(255,255,255),"A")]):
    x=10+i*58
    if it is None: row.paste(mark(48).convert("RGB"),(x,16)); continue
    bg,fg,t=it; d.rectangle([x,16,x+48,64],fill=bg); d.text((x+14,24),t,font=F,fill=fg)
row.resize((row.width*2,row.height*2),Image.NEAREST).save("test48.png")
