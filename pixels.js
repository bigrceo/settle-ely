// Brand texture, ported from Engram (EVEN's edge, in squares): pixel columns down both sides of every page,
// denser near the edge, each pixel breathing. Plus a word set in pixels for the footer.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const BRAND = "61,245,160", CREAM = "236,235,228";
  const edge = document.createElement("canvas");
  edge.className = "edge-pixels"; edge.setAttribute("aria-hidden", "");
  document.body.prepend(edge);
  const ctx = edge.getContext("2d");
  const S = 6, G = 5, COLS = 9;
  let cells = [], w = 0, h = 0, dpr = 1, last = 0;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight;
    edge.width = w * dpr; edge.height = h * dpr; cells = [];
    if (w < 980) return;
    for (let side = 0; side < 2; side++) for (let i = 0; i < COLS; i++) for (let y = 6; y < h; y += S + G) {
      const e = 1 - i / COLS;
      if (Math.random() > 0.08 + 0.55 * e * e) continue;
      const x = side ? w - (i + 1) * (S + G) - 2 : 2 + i * (S + G);
      cells.push({ x, y, c: Math.random() < 0.3 ? BRAND : CREAM, a: (Math.random() * 0.4 + 0.05) * e + 0.03, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 1.6 });
    }
  };
  const frame = (ms) => {
    if (ms - last > 66) {
      last = ms; const t = ms / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      for (const p of cells) { ctx.fillStyle = `rgba(${p.c},${(p.a * (0.35 + 0.65 * Math.abs(Math.sin(t * p.sp + p.ph)))).toFixed(3)})`; ctx.fillRect(p.x, p.y, S, S); }
    }
    if (!still) requestAnimationFrame(frame);
  };
  size(); addEventListener("resize", size); requestAnimationFrame(frame);

  // Big pixel word (dot matrix), each pixel breathing, the last letters in brand green.
  document.querySelectorAll("canvas[data-pixel-word]").forEach(async (c) => {
    const text = c.dataset.pixelWord, cell = 9, x2 = c.getContext("2d");
    let px = [], cw = 0, ch = 0, r = 1, visible = true, lt = 0;
    await document.fonts.load('700 100px "Chakra Petch"').catch(() => {});
    const build = () => {
      r = Math.min(2, devicePixelRatio || 1); cw = c.clientWidth; ch = c.clientHeight; c.width = cw * r; c.height = ch * r;
      const cols = Math.floor(cw / cell), rows = Math.floor(ch / cell), o = document.createElement("canvas"); o.width = cols; o.height = rows;
      const x = o.getContext("2d"); let fs = rows * 1.15;
      x.font = `700 ${fs}px "Chakra Petch"`;
      while (x.measureText(text).width > cols && fs > 6) { fs -= 1; x.font = `700 ${fs}px "Chakra Petch"`; }
      x.fillText(text, 0, rows * 0.86);
      const d = x.getImageData(0, 0, cols, rows).data; px = [];
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (d[(j * cols + i) * 4 + 3] > 110) px.push({ x: i * cell, y: j * cell, hot: i > cols * 0.86 || Math.random() < 0.05, ph: Math.random() * 6.28 });
    };
    const f = (ms) => {
      if (ms - lt > 80) {
        lt = ms; const t = ms / 1000;
        x2.setTransform(r, 0, 0, r, 0, 0); x2.clearRect(0, 0, cw, ch);
        for (const p of px) { const a = 0.16 + 0.1 * Math.sin(t * 1.3 + p.ph + p.x * 0.01); x2.fillStyle = p.hot ? `rgba(${BRAND},${(a * 3.4).toFixed(3)})` : `rgba(${CREAM},${a.toFixed(3)})`; x2.fillRect(p.x, p.y, cell - 2, cell - 2); }
      }
      if (visible && !still) requestAnimationFrame(f);
    };
    build(); requestAnimationFrame(f);
    new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was) requestAnimationFrame(f); }).observe(c);
    addEventListener("resize", build);
  });
})();
