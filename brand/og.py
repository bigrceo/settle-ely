# OG image 1200x630: solid brand green, pixel tick, one headline. python3 brand/og.py
from PIL import Image, ImageDraw, ImageFont
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
G=(61,245,160); K=(10,11,10)
B=["........##",".......##.","......##..","##...##...",".##.##....","..###.....","...#......"]
im=Image.new("RGB",(1200,630),G); d=ImageDraw.Draw(im)
c=16
for y,r in enumerate(B):
    for x,ch in enumerate(r):
        if ch=="#": d.rectangle([80+x*c+1,80+y*c+1,80+(x+1)*c-2,80+(y+1)*c-2],fill=K)
F=lambda s: ImageFont.truetype("../x-launch-pack/fonts/chakra-b.ttf",s)
d.text((260,80),"settle",font=F(84),fill=K)
d.text((80,300),"TRADE PERPS.",font=F(96),fill=K); d.text((80,400),"GET FUNDED. GET SETTLED.",font=F(72),fill=K)
d.text((84,520),"Prop trading desk on Elysium · live HyperCore markets · USDC payouts",font=ImageFont.truetype("../x-launch-pack/fonts/inter-sb.ttf",26),fill=K)
im.save("../public/og.png")
