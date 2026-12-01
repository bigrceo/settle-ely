# Pixel marks on solid brand green. python3 brand/logo2.py
from PIL import Image, ImageDraw
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
G = (61, 245, 160); K = (10, 11, 10)
# A: three rising candles (wick + body), pixel grid 10x10
A = [
 "..........",
 "........#.",
 ".......###",
 "....#..###",
 "...###.###",
 "#..###.###",
 "###.#...#.",
 "###.......",
 ".#........",
 "..........",
]
# B: the tick of a settled trade, drawn in pixels
B = [
 "..........",
 "..........",
 "........##",
 ".......##.",
 "......##..",
 "##...##...",
 ".##.##....",
 "..###.....",
 "...#......",
 "..........",
]
def render(grid, n=800, pad=0.18):
    im = Image.new("RGB", (n, n), G); d = ImageDraw.Draw(im)
    cells = len(grid); c = n * (1 - 2 * pad) / cells; o = n * pad; g = c * 0.12
    for y, row in enumerate(grid):
        for x, ch in enumerate(row):
            if ch == "#": d.rectangle([o + x * c + g / 2, o + y * c + g / 2, o + (x + 1) * c - g / 2, o + (y + 1) * c - g / 2], fill=K)
    return im
for k, g in (("A", A), ("B", B)): render(g).save(f"px-{k}.png")
sheet = Image.new("RGB", (1700, 900), (18, 18, 20)); sheet.paste(render(A), (0, 0)); sheet.paste(render(B), (900, 0))
for i, k in enumerate((A, B)): sheet.paste(render(k, 48), (300 + i * 900, 830))
sheet.resize((850, 450)).save("px-compare.png")
