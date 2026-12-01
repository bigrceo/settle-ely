// Motion style copied from reference-motion-2 (giant cropped type, pixel-block wipes, typed phrase with accent word,
// UI card swarm with camera pull-back, dot matrix, flash cuts, logo lockup). Brand colors only, no sound.
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, Easing } from "remotion";
import { loadFont as sansF } from "@remotion/google-fonts/ChakraPetch";
import { loadFont as serifF } from "@remotion/google-fonts/Inter";
const { fontFamily: SANS } = sansF("normal", { weights: ["500", "700"] });
const { fontFamily: SERIF } = serifF("normal", { weights: ["500"] });
const INK = "#0a0b0a", UP = "#8fe3b4", BR = "#3df5a0", CREAM = "#ecebe4", DOWN = "#f08a7a", DIM = "#8d8f88", GOLD = "#d9c38c";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const W = 1920, H = 1080;

const Logo = ({ s = 1 }: any) => (
  <svg width={64 * s} height={64 * s} viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill={BR} /><path fill={INK} d="M30 10h4v7h-4zM24 17h16a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H24a2 2 0 0 1-2-2V19a2 2 0 0 1 2-2zM30 43h4v4h-4z" /><rect x="12" y="47" width="40" height="7" rx="2" fill={INK} /></svg>
);
// pixel-block dissolve: grid of squares that switch off in a hashed order
const Pixels = ({ f, a, b, color = INK, n = 16, invert = false }: any) => {
  const t = interpolate(f, [a, b], [0, 1], cl), cols = n, rows = Math.ceil(n * H / W), cw = W / cols, ch = H / rows;
  const cells = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const h = ((x * 73 + y * 151) % 97) / 97, on = invert ? h < t : h >= t;
    if (on) cells.push(<rect key={x + "-" + y} x={x * cw} y={y * ch} width={cw + 1} height={ch + 1} fill={color} />);
  }
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{cells}</svg>;
};
const Dots = ({ f, color = "#ffffff14" }: any) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <defs><pattern id="d" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform={`translate(${f * 0.6} 0)`}><circle cx="2" cy="2" r="2" fill={color} /></pattern></defs>
    <rect width={W} height={H} fill="url(#d)" />
  </svg>
);
const Glow = ({ y = 1100, c = UP, o = 0.35 }: any) => <div style={{ position: "absolute", left: -200, right: -200, top: y - 300, height: 600, background: `radial-gradient(closest-side, ${c}, transparent)`, opacity: o }} />;
// giant word that overflows the frame, camera pans across it
const Giant = ({ f, text, color = CREAM, from = 200, to = -500, size = 520, top = 230 }: any) => (
  <div style={{ position: "absolute", top, left: interpolate(f, [0, 70], [from, to], { ...cl, easing: Easing.out(Easing.quad) }), fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: -size * 0.04, color, whiteSpace: "nowrap", lineHeight: 1 }}>{text}</div>
);
// small centered phrase, typed, accent word in brand color, with arrow
const Typed = ({ f, pre, word, post = "", dark = false, arrow = false, size = 64 }: any) => {
  const full = pre + word + post, k = Math.floor(interpolate(f, [4, 30], [0, full.length], cl));
  const a = full.slice(0, k), p1 = a.slice(0, pre.length), w = a.slice(pre.length, pre.length + word.length), p2 = a.slice(pre.length + word.length);
  return <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 500, fontSize: size, color: dark ? INK : CREAM, gap: 24 }}>
    {arrow && <span style={{ color: UP, fontSize: size * 1.3, transform: `translateX(${interpolate(f, [0, 14], [-80, 0], { ...cl, easing: ease })}px)` }}>→</span>}
    <span>{p1}<span style={{ color: dark ? "#2f9a63" : UP }}>{w}</span>{p2}<span style={{ opacity: f % 30 < 15 ? 1 : 0 }}>|</span></span>
  </div>;
};
const Card = ({ x, y, w = 340, kind = 0, s = 1 }: any) => {
  const rows = [["BTC-PERP", "+$412.80", UP], ["ETH-PERP", "-$96.10", DOWN], ["HYPE-PERP", "+$1,208.45", UP], ["SOL-PERP", "+$87.30", UP]];
  const r = rows[kind % 4];
  return <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${s})`, background: "#121412", border: "1px solid #ffffff12", borderRadius: 18, padding: 22, fontFamily: SANS, color: CREAM, boxShadow: "0 30px 80px #0008" }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 500 }}><span>{r[0]}</span><span style={{ color: r[2] as string }}>{r[1]}</span></div>
    <svg width="100%" height="70" viewBox="0 0 300 70" style={{ marginTop: 14 }}><path d={kind % 2 ? "M0 20 L60 30 L120 25 L180 50 L240 45 L300 60" : "M0 60 L60 50 L120 55 L180 30 L240 34 L300 10"} fill="none" stroke={r[2] as string} strokeWidth="3" /></svg>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, color: DIM, marginTop: 8 }}><span>{kind % 2 ? "Short" : "Long"} · {3 + kind}x</span><span>HyperCore mark</span></div>
  </div>;
};
const Swarm = ({ f }: any) => {
  const z = interpolate(f, [0, 80], [1.9, 0.75], { ...cl, easing: ease });
  return <div style={{ position: "absolute", inset: 0, transform: `scale(${z}) rotate(${interpolate(f, [0, 80], [-4, 0], cl)}deg)` }}>
    {[...Array(24)].map((_, i) => <Card key={i} kind={i} x={(i % 6) * 360 - 200 + (i % 2) * 40} y={Math.floor(i / 6) * 290 - 60 + (i % 3) * 20} />)}
  </div>;
};
const Ticket = ({ f }: any) => {
  const v = interpolate(f, [10, 60], [0, 10842.5], { ...cl, easing: ease });
  return <div style={{ position: "absolute", left: W / 2 - 330, top: 170, width: 660, background: "#fff", borderRadius: 28, padding: 40, fontFamily: SANS, boxShadow: `0 0 120px ${UP}66`, transform: `scale(${interpolate(f, [0, 20], [0.9, 1], { ...cl, easing: ease })})` }}>
    <div style={{ fontSize: 24, color: "#666" }}>Funded account · $100K</div>
    <div style={{ fontSize: 110, fontWeight: 700, color: INK, letterSpacing: -4, marginTop: 10 }}>+${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#444", marginTop: 26 }}><span>Your split</span><span style={{ fontWeight: 700 }}>{Math.round(interpolate(f, [30, 70], [80, 90], cl))}%</span></div>
    <div style={{ marginTop: 30, background: UP, borderRadius: 999, padding: "22px 0", textAlign: "center", fontSize: 28, fontWeight: 700, color: INK }}>{f > 75 ? "Settled in USDC ✓" : "Request payout"}</div>
  </div>;
};
const Lockup = ({ f, sub }: any) => (
  <AbsoluteFill style={{ background: BR, alignItems: "center", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 36, transform: `scale(${interpolate(f, [0, 24], [1.3, 1], { ...cl, easing: ease })})` }}>
      <svg width={260} height={182} viewBox="0 0 100 70"><rect x="81" y="1" width="8" height="8" fill={INK} /><rect x="91" y="1" width="8" height="8" fill={INK} /><rect x="71" y="11" width="8" height="8" fill={INK} /><rect x="81" y="11" width="8" height="8" fill={INK} /><rect x="61" y="21" width="8" height="8" fill={INK} /><rect x="71" y="21" width="8" height="8" fill={INK} /><rect x="1" y="31" width="8" height="8" fill={INK} /><rect x="11" y="31" width="8" height="8" fill={INK} /><rect x="51" y="31" width="8" height="8" fill={INK} /><rect x="61" y="31" width="8" height="8" fill={INK} /><rect x="11" y="41" width="8" height="8" fill={INK} /><rect x="21" y="41" width="8" height="8" fill={INK} /><rect x="41" y="41" width="8" height="8" fill={INK} /><rect x="51" y="41" width="8" height="8" fill={INK} /><rect x="21" y="51" width="8" height="8" fill={INK} /><rect x="31" y="51" width="8" height="8" fill={INK} /><rect x="41" y="51" width="8" height="8" fill={INK} /><rect x="31" y="61" width="8" height="8" fill={INK} /></svg>
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 190, color: INK, letterSpacing: -2 }}>settle</span>
    </div>
    <div style={{ position: "absolute", top: H / 2 + 150, fontFamily: SERIF, fontWeight: 500, fontSize: 40, color: INK, opacity: interpolate(f, [20, 40], [0, 1], cl) }}>{sub}</div>
    <Pixels f={f} a={0} b={14} color={INK} />
  </AbsoluteFill>
);
const Sh = ({ from, dur, children, bg = INK }: any) => <Sequence from={from} durationInFrames={dur}><Box bg={bg}>{children}</Box></Sequence>;
const Box = ({ bg, children }: any) => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>{children(f)}</AbsoluteFill>; };

// Post 1 opener, 15 s
export const Opener = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Sh from={0} dur={70} bg={UP}>{(f: number) => <><Giant f={f} text="TRADE" color={INK} from={120} to={-260} size={560} /><Pixels f={f} a={50} b={70} color={INK} invert /></>}</Sh>
    <Sh from={70} dur={80}>{(f: number) => <><Dots f={f} /><Swarm f={f} /><Pixels f={f} a={0} b={14} color={UP} /></>}</Sh>
    <Sh from={150} dur={80} bg="#f4f3ee">{(f: number) => <Typed f={f} pre="The prop desk for " word="HyperCore" post=" perps" dark />}</Sh>
    <Sh from={230} dur={90}>{(f: number) => <><Dots f={f} color={`${UP}22`} /><Glow /><Typed f={f} arrow pre="Paid in " word="USDC" post=" on Elysium" /></>}</Sh>
    <Sh from={320} dur={80}>{(f: number) => <><Giant f={f} text="+8% PASS" from={300} to={-700} /><Pixels f={f} a={0} b={12} color={UP} /></>}</Sh>
    <Sh from={400} dur={70} bg={UP}>{(f: number) => <Giant f={f} text="FUNDED" color={INK} from={-100} to={-420} size={600} top={200} />}</Sh>
    <Sh from={470} dur={110} bg="#f4f3ee">{(f: number) => <><Glow y={1000} o={0.5} /><Ticket f={f} /></>}</Sh>
    <Sh from={580} dur={80}>{(f: number) => <><Giant f={f} text="SETTLED" color={UP} from={200} to={-500} /><Pixels f={f} a={0} b={12} color="#f4f3ee" /></>}</Sh>
    <Sh from={660} dur={240}>{(f: number) => <Lockup f={f} sub="Trade perps. Get funded. Get settled." />}</Sh>
  </AbsoluteFill>
);

// LIVE post, 10 s
export const Live = () => (
  <AbsoluteFill style={{ background: INK }}>
    <Sh from={0} dur={70} bg={UP}>{(f: number) => <><Giant f={f} text="WE ARE" color={INK} from={140} to={-200} size={500} /><Pixels f={f} a={52} b={70} invert /></>}</Sh>
    <Sh from={70} dur={70}>{(f: number) => <><Giant f={f} text="LIVE" color={UP} from={260} to={40} size={680} top={170} /><Pixels f={f} a={0} b={12} color={UP} /></>}</Sh>
    <Sh from={140} dur={90}>{(f: number) => <><Dots f={f} /><Swarm f={f} /></>}</Sh>
    <Sh from={230} dur={90} bg="#f4f3ee">{(f: number) => <Typed f={f} pre="The desk is " word="open" post=". Free trial on $10K" dark />}</Sh>
    <Sh from={320} dur={160}>{(f: number) => <Lockup f={f} sub="settleperps.xyz" />}</Sh>
  </AbsoluteFill>
);
