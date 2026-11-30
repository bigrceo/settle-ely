import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, Easing } from "remotion";
import { loadFont as serifF } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as sansF } from "@remotion/google-fonts/InterTight";
const { fontFamily: SERIF } = serifF();
const { fontFamily: SANS } = sansF("normal", { weights: ["400", "600"] });

const INK = "#0a0b0a", UP = "#8fe3b4", DOWN = "#f08a7a", CREAM = "#ecebe4", GOLD = "#d9c38c", DIM = "#8d8f88";
const ease = Easing.bezier(0.2, 0.8, 0.2, 1);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const GLYPHS = "#$%+=<>/|01";

const Scramble = ({ text, f, size = 120, color = CREAM, delay = 0, sans = false }: any) => {
  const k = (f - delay) / 20;
  const out = text.split("").map((c: string, i: number) => (c === " " || k * text.length > i + 2 ? c : k <= 0 ? " " : GLYPHS[(i * 7 + Math.floor(f / 2)) % GLYPHS.length])).join("");
  return <div style={{ fontFamily: sans ? SANS : SERIF, fontWeight: sans ? 600 : 400, fontSize: size, lineHeight: 0.95, color, letterSpacing: sans ? -1 : -2, whiteSpace: "pre-wrap" }}>{out}</div>;
};
// the brand mark: a rising line. It plays each idea.
const Mark = ({ f, x = 540, y = 700, s = 1, color = UP, draw = [0, 30], path = "M-220 120 L-60 -30 L60 60 L240 -150" }: any) => (
  <svg width={1080} height={1080} style={{ position: "absolute", inset: 0 }}>
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={path} fill="none" stroke={color} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={900} strokeDashoffset={interpolate(f, draw, [900, 0], { ...cl, easing: ease })} />
    </g>
  </svg>
);
const Count = ({ f, from, to, a = 4, b = 40, pre = "", suf = "", size = 220, color = UP, dec = 0 }: any) =>
  <div style={{ fontFamily: SERIF, fontSize: size, color, lineHeight: 1 }}>{pre}{interpolate(f, [a, b], [from, to], { ...cl, easing: ease }).toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })}{suf}</div>;
const Shot = ({ from, dur, bg, children }: any) => <Sequence from={from} durationInFrames={dur}><Inner bg={bg}>{children}</Inner></Sequence>;
const Inner = ({ bg, children }: any) => { const f = useCurrentFrame(); const w = interpolate(f, [0, 9], [100, 0], { ...cl, easing: ease });
  return <AbsoluteFill style={{ background: bg, clipPath: `inset(0 0 ${w}% 0)`, overflow: "hidden" }}>{children(f)}</AbsoluteFill>; };
const TL = ({ children, top = 110 }: any) => <div style={{ position: "absolute", top, left: 90, right: 90 }}>{children}</div>;
const Foot = ({ f, text, color = INK }: any) => <div style={{ position: "absolute", left: 90, bottom: 90, fontFamily: SANS, fontWeight: 600, fontSize: 34, color, opacity: interpolate(f, [8, 18], [0, 1], cl) }}>{text}</div>;

// 12 s, 60 fps, one sentence per shot, cut every ~1.3 s, loops back on the mark.
export const LiveFilm = () => {
  const S = [0, 80, 160, 240, 330, 420, 510, 600];
  return (
    <AbsoluteFill style={{ background: INK }}>
      <Shot from={S[0]} dur={80} bg={INK}>{(f: number) => <>
        <TL><Scramble f={f} text="You can trade." size={130} /><Scramble f={f} delay={12} text="Your size can't." size={130} color={DOWN} /></TL>
        <Mark f={f} y={780} s={0.8} color={DOWN} path="M-220 -120 L-60 20 L60 -40 L240 150" draw={[10, 50]} />
      </>}</Shot>
      <Shot from={S[1]} dur={80} bg={UP}>{(f: number) => <>
        <TL><Scramble f={f} text="Trade ours." size={160} color={INK} /></TL>
        <div style={{ position: "absolute", left: 90, top: 420 }}><Count f={f} from={0} to={100000} pre="$" size={230} color={INK} /></div>
        <Foot f={f} text="funded accounts, $10K to $100K" />
      </>}</Shot>
      <Shot from={S[2]} dur={80} bg={INK}>{(f: number) => <>
        <TL><Scramble f={f} text="Pay the challenge" size={110} /><Scramble f={f} delay={10} text="in USDC." size={110} color={UP} /></TL>
        {[0, 1, 2, 3].map((i) => { const t = interpolate(f, [12 + i * 7, 42 + i * 7], [0, 1], { ...cl, easing: ease });
          return <div key={i} style={{ position: "absolute", left: 110 + t * 620, top: 640 + i * 40 - t * 60, width: 110, height: 110, borderRadius: 55, background: "#2775ca", color: "#fff", fontFamily: SANS, fontWeight: 600, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - interpolate(t, [0.85, 1], [0, 1], cl) }}>USDC</div>; })}
        <Foot f={f} text="on Elysium, from 59 USDC" color={DIM} />
      </>}</Shot>
      <Shot from={S[3]} dur={90} bg={CREAM}>{(f: number) => <>
        <TL><Scramble f={f} text="Live HyperCore" size={120} color={INK} /><Scramble f={f} delay={10} text="markets." size={120} color={GOLD} /></TL>
        {["BTC", "ETH", "SOL", "HYPE"].map((c, i) => <div key={c} style={{ position: "absolute", left: 90, right: 90, top: 520 + i * 90, display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 600, fontSize: 48, color: INK, borderBottom: "2px solid #0001", paddingBottom: 14, opacity: interpolate(f, [14 + i * 5, 26 + i * 5], [0, 1], cl), transform: `translateX(${interpolate(f, [14 + i * 5, 30 + i * 5], [80, 0], { ...cl, easing: ease })}px)` }}>
          <span>{c}-PERP</span><span style={{ color: (f + i * 7) % 24 < 12 ? "#2f9a63" : "#c4503f" }}>{i % 2 ? "short" : "long"}</span></div>)}
      </>}</Shot>
      <Shot from={S[4]} dur={90} bg={INK}>{(f: number) => <>
        <TL><Scramble f={f} text="Hit +8%." size={170} color={UP} /><Scramble f={f} delay={10} text="Don't lose 8%." size={110} /></TL>
        <Mark f={f} y={760} s={0.9} draw={[8, 50]} />
        <div style={{ position: "absolute", left: 90, right: 90, top: 940, height: 3, background: DOWN, opacity: 0.7 }} />
      </>}</Shot>
      <Shot from={S[5]} dur={90} bg={GOLD}>{(f: number) => <>
        <TL><Scramble f={f} text="You're funded." size={150} color={INK} /></TL>
        <div style={{ position: "absolute", left: 90, top: 420 }}><Count f={f} from={0} to={90} suf="%" size={300} color={INK} /></div>
        <Foot f={f} text="of the profit is yours" />
      </>}</Shot>
      <Shot from={S[6]} dur={90} bg={INK}>{(f: number) => <>
        <TL><Scramble f={f} text="Settled in USDC." size={130} /><Scramble f={f} delay={10} text="On-chain." size={130} color={UP} /></TL>
        <div style={{ position: "absolute", left: 90, top: 560 }}><Count f={f} from={0} to={1842.5} dec={2} suf=" USDC" size={130} a={10} b={55} /></div>
        <Foot f={f} text="paid to your wallet on Elysium" color={DIM} />
      </>}</Shot>
      <Shot from={S[7]} dur={120} bg={INK}>{(f: number) => <>
        <Mark f={f} y={400} s={interpolate(f, [0, 30], [0.4, 1], { ...cl, easing: ease })} draw={[0, 35]} />
        <div style={{ position: "absolute", top: 620, left: 0, right: 0, textAlign: "center" }}>
          <Scramble f={f} delay={20} text="we are live." size={160} />
          <div style={{ fontFamily: SANS, fontSize: 36, color: DIM, marginTop: 26, opacity: interpolate(f, [60, 80], [0, 1], cl) }}>Settle · funded perps trading on Elysium</div>
        </div>
      </>}</Shot>
    </AbsoluteFill>
  );
};
