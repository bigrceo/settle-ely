# Final mark: a settled tick drawn in pixels, ink on solid brand green. python3 brand/mark.py
from PIL import Image, ImageDraw
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
G=(61,245,160); K=(10,11,10)
B=["........##",".......##.","......##..","##...##...",".##.##....","..###.....","...#......"]
CELLS=[(x,y) for y,r in enumerate(B) for x,ch in enumerate(r) if ch=="#"]
def render(n, pad=0.16, bg=G, fg=K):
    im=Image.new("RGB",(n,n),bg); d=ImageDraw.Draw(im); c=n*(1-2*pad)/10; ox=n*pad; oy=(n-c*len(B))/2; g=c*0.12
    for x,y in CELLS: d.rectangle([ox+x*c+g/2,oy+y*c+g/2,ox+(x+1)*c-g/2,oy+(y+1)*c-g/2],fill=fg)
    return im
render(1024).save("../x-launch-pack/img/pfp.png"); render(1024).save("coin.png"); render(1024).save("../public/coin.png"); render(800).save("logo-final.png")
# svg (rect cells on 64 grid)
c=64*0.68/10; ox=64*0.16; oy=(64-c*len(B))/2
rects="".join(f'<rect x="{ox+x*c+0.4:.2f}" y="{oy+y*c+0.4:.2f}" width="{c-0.8:.2f}" height="{c-0.8:.2f}" fill="#0a0b0a"/>' for x,y in CELLS)
open("../public/logo.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#3df5a0"/>{rects}</svg>')
open("../public/icon.svg","w").write(open("../public/logo.svg").read())
print(len(CELLS))
