# X banner 1500x500: brand phrase + live desk capture + domain, solid brand green. python3 banner.py
from PIL import Image, ImageDraw, ImageFont
G=(61,245,160); K=(10,11,10)
F=lambda n,s: ImageFont.truetype(f"fonts/{n}.ttf",s)
im=Image.new("RGB",(1500,500),G); d=ImageDraw.Draw(im)
d.text((60,52),"TRADE PERPS.",font=F("chakra-b",64),fill=K)
d.text((60,122),"GET FUNDED.",font=F("chakra-b",64),fill=K)
d.text((60,192),"GET SETTLED.",font=F("chakra-b",64),fill=K)
d.text((62,278),"Live HyperCore markets. Payouts in USDC.",font=F("inter-sb",22),fill=K)
d.text((62,312),"settle.qubit-web.workers.dev",font=F("inter",22),fill=(20,70,46))
shot=Image.open("shots/desk.png").convert("RGB").crop((0,150,3200,1850)).resize((1040,553),Image.LANCZOS)
m=Image.new("L",shot.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,*shot.size],radius=22,fill=255)
d.rounded_rectangle([616,56,616+1040+12,56+553+12],radius=28,fill=K)
im.paste(shot,(622,62),m); im.save("img/x-banner.png")
