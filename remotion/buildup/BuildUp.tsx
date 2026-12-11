import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Caption } from "@remotion/captions";
import { loadFonts } from "../fonts";

/**
 * "Build-up" reel: one illustrated street. A roofing business grows, hits a problem, adds a fix,
 * and ends on "Congrats. You just built a website." Everything is drawn in SVG, so it renders crisp at any zoom.
 */
export type BuildUpProps = {
  fps: number;
  width: number;
  height: number;
  total: number;
  endAt: number;
  beats: Record<string, number>;
  words: Caption[];
  voice: { src: string; at: number };
  music: { src: string; startFrom: number; volume: number } | null;
  sfx: { at: number; src: string; volume: number }[];
  business: string;
  domain: string;
  endCard: { logo: string; tagline: string; cta: string; handle: string };
};

const INK = "#1D2233";
const NAVY = "#1F2A44";
const ORANGE = "#F28C38";
const GOLD = "#E9C46A";
const GREEN = "#2EC27E";
const RED = "#F0514F";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const inOut = Easing.inOut(Easing.cubic);
const outCubic = Easing.out(Easing.cubic);
const clean = (s: string) => s.trim().replace(/[^\w$']/g, "").toLowerCase();
const mix = (a: string, b: string, k: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join("")}`;
};

const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pop = (at: number, damping = 12) => spring({ frame: frame - at * fps, fps, config: { damping, stiffness: 200, mass: 0.7 } });
  const ramp = (a: number, b: number, ease = outCubic) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
  return { t, frame, fps, pop, ramp };
};

/* ---------------- characters ---------------- */

type PersonProps = {
  x: number; y: number; s?: number; t: number; phase?: number;
  skin: string; shirt: string; pants?: string;
  hair: "short" | "bun" | "curly"; hairColor: string;
  hat?: string; headset?: boolean; beard?: boolean;
  mood?: "happy" | "shock" | "sad" | "neutral"; talk?: number;
  armL?: number; armR?: number; hold?: "handset" | "phone" | "mug" | null;
  walk?: number | null; flip?: boolean; face?: number;
};

const Person: React.FC<PersonProps> = ({ x, y, s = 1.6, t, phase = 0, skin, shirt, pants = "#2C3550", hair, hairColor, hat, headset, beard, mood = "neutral", talk = 0, armL = 6, armR = 6, hold, walk = null, flip, face = 0 }) => {
  const bob = walk == null ? Math.sin(t * 2.4 + phase) * 1.6 : -Math.abs(Math.sin(walk)) * 6;
  const blink = Math.floor((t + phase) * 30) % 100 < 4;
  const legA = walk == null ? 0 : Math.sin(walk) * 26;
  const arm = (side: -1 | 1, a: number) => (
    <g transform={`rotate(${side < 0 ? a : -a} ${side * 30} -120)`}>
      <rect x={side * 30 - 8.5} y={-126} width={17} height={58} rx={8.5} fill={shirt} />
      <rect x={side * 30 - 8.5} y={-126} width={17} height={58} rx={8.5} fill="#000" opacity={0.08} />
      <circle cx={side * 30} cy={-66} r={10} fill={skin} />
      {side > 0 && hold === "handset" && (
        <g transform={`translate(${side * 30} -66) rotate(${a - 180})`}>
          <rect x={-7} y={-26} width={14} height={52} rx={7} fill="#2B3046" />
        </g>
      )}
      {side > 0 && hold === "mug" && (
        <g transform={`translate(${side * 30} -66) rotate(${a})`}>
          <rect x={-12} y={-22} width={24} height={26} rx={4} fill="#fff" />
          <path d="M12 -16 q10 0 10 8 q0 8 -10 8" stroke="#fff" strokeWidth={4} fill="none" />
          <path d={`M-4 -30 q4 -6 0 -12 M4 -30 q4 -6 0 -12`} stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} fill="none" transform={`translate(0 ${-Math.sin(t * 4) * 2})`} />
        </g>
      )}
    </g>
  );
  const mouth = () => {
    if (talk > 0) return <ellipse cx={0} cy={20} rx={8} ry={2.5 + talk * 6} fill="#6B2B2B" />;
    if (mood === "happy") return <path d="M-12 15 Q0 30 12 15 Z" fill="#6B2B2B" />;
    if (mood === "shock") return <ellipse cx={0} cy={21} rx={7.5} ry={10} fill="#6B2B2B" />;
    if (mood === "sad") return <path d="M-10 25 Q0 15 10 25" stroke="#6B2B2B" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    return <path d="M-8 20 Q0 24 8 20" stroke="#6B2B2B" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
  };
  const browY = mood === "shock" ? -19 : -13;
  const browTilt = mood === "sad" ? 8 : mood === "shock" ? -4 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {[-11, 11].map((lx, i) => (
        <g key={i} transform={`rotate(${i ? -legA : legA} ${lx} -62)`}>
          <rect x={lx - 8.5} y={-66} width={17} height={60} rx={7} fill={pants} />
          <ellipse cx={lx + 4} cy={-5} rx={13} ry={6.5} fill="#22262E" />
        </g>
      ))}
      <g transform={`translate(0 ${bob})`}>
        <rect x={-33} y={-132} width={66} height={78} rx={24} fill={shirt} />
        <rect x={6} y={-132} width={27} height={78} rx={16} fill="#000" opacity={0.08} />
        <path d="M-13 -132 L0 -116 L13 -132" fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={4} strokeLinejoin="round" />
        <rect x={-34} y={-62} width={68} height={8} rx={4} fill="#000" opacity={0.12} />
        <rect x={-8} y={-142} width={16} height={14} fill={skin} />
        <g transform={`translate(${face} -172)`}>
          <circle cx={-34} cy={4} r={8.5} fill={skin} />
          <circle cx={34} cy={4} r={8.5} fill={skin} />
          {hair === "curly" && Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI * (1.08 + (i / 8) * 0.84);
            return <circle key={i} cx={Math.cos(a) * 33} cy={Math.sin(a) * 33 - 2} r={14} fill={hairColor} />;
          })}
          {hair === "bun" && <circle cx={0} cy={-40} r={15} fill={hairColor} />}
          <circle cx={0} cy={0} r={36} fill={skin} />
          <circle cx={10} cy={4} r={34} fill="#000" opacity={0.04} />
          {hair !== "curly" && !hat && <path d="M-37 -1 A37 37 0 0 1 37 -1 Q22 -17 0 -15 Q-24 -15 -37 -1 Z" fill={hairColor} />}
          {hair === "curly" && <path d="M-35 -6 A36 36 0 0 1 35 -6 Q18 -18 0 -16 Q-20 -18 -35 -6 Z" fill={hairColor} />}
          {beard && <path d="M-35 4 Q-34 44 0 44 Q34 44 35 4 Q30 22 18 24 Q0 16 -18 24 Q-30 22 -35 4 Z" fill={hairColor} />}
          <ellipse cx={-13} cy={2} rx={4.8} ry={blink ? 0.8 : 5.8} fill="#1D2030" />
          <ellipse cx={13} cy={2} rx={4.8} ry={blink ? 0.8 : 5.8} fill="#1D2030" />
          {!blink && <><circle cx={-11.5} cy={0} r={1.6} fill="#fff" /><circle cx={14.5} cy={0} r={1.6} fill="#fff" /></>}
          <path d={`M-20 ${browY - browTilt * 0.4} L-7 ${browY + browTilt * 0.4}`} stroke={hairColor} strokeWidth={4} strokeLinecap="round" />
          <path d={`M7 ${browY + browTilt * 0.4} L20 ${browY - browTilt * 0.4}`} stroke={hairColor} strokeWidth={4} strokeLinecap="round" />
          <path d="M-3 9 Q0 13 3 9" stroke="#000" strokeOpacity={0.25} strokeWidth={3} fill="none" strokeLinecap="round" />
          <circle cx={-21} cy={14} r={6} fill="#FF7A6B" opacity={0.25} />
          <circle cx={21} cy={14} r={6} fill="#FF7A6B" opacity={0.25} />
          {mouth()}
          {hat && (
            <g>
              <path d="M-37 -6 A37 36 0 0 1 37 -6 Z" fill={hat} />
              <rect x={-47} y={-11} width={94} height={11} rx={5.5} fill={hat} />
              <rect x={-47} y={-5} width={94} height={5} rx={2.5} fill="#000" opacity={0.15} />
              <rect x={-5} y={-41} width={10} height={33} rx={5} fill="#fff" opacity={0.35} />
            </g>
          )}
          {headset && (
            <g>
              <path d="M-39 0 A39 42 0 0 1 39 0" stroke="#2E3345" strokeWidth={6} fill="none" />
              <rect x={-46} y={-8} width={13} height={24} rx={6} fill="#2E3345" />
              <path d="M-40 14 Q-32 32 -10 30" stroke="#2E3345" strokeWidth={4} fill="none" strokeLinecap="round" />
              <circle cx={-9} cy={30} r={4} fill="#2E3345" />
            </g>
          )}
        </g>
        {arm(-1, armL)}
        {arm(1, armR)}
        {hold === "phone" && (
          <g transform="translate(0 -82)">
            <rect x={-15} y={-26} width={30} height={50} rx={6} fill="#20253A" />
            <rect x={-12} y={-22} width={24} height={40} rx={4} fill="#9FE3C9" />
          </g>
        )}
      </g>
    </g>
  );
};

/* ---------------- props & set pieces ---------------- */

const Tree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-9} y={-150} width={18} height={150} rx={6} fill="#8A5A3B" />
    <circle cx={-38} cy={-160} r={52} fill="#4CAF6A" />
    <circle cx={36} cy={-168} r={56} fill="#45A463" />
    <circle cx={0} cy={-210} r={60} fill="#56BC74" />
    <circle cx={-18} cy={-228} r={22} fill="#fff" opacity={0.12} />
  </g>
);

const Bush: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-22} cy={-18} r={22} fill="#3E9E5C" />
    <circle cx={18} cy={-20} r={24} fill="#47AD66" />
    <circle cx={0} cy={-32} r={22} fill="#52BA70" />
  </g>
);

const Cloud: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={70} ry={30} fill="#fff" />
    <circle cx={-22} cy={-18} r={30} fill="#fff" />
    <circle cx={20} cy={-26} r={36} fill="#fff" />
    <ellipse cx={0} cy={14} rx={70} ry={10} fill="#DDEBF5" />
  </g>
);

const Skyline: React.FC<{ n: number }> = ({ n }) => {
  const blocks = [[-900, 380], [-760, 520], [-560, 300], [-420, 610], [-180, 420], [60, 560], [780, 380], [1700, 600], [1860, 420], [2040, 520], [2260, 340], [2420, 640]];
  return (
    <g opacity={0.55}>
      {blocks.map(([x, h], i) => (
        <g key={i}>
          <rect x={x} y={1000 - h} width={150} height={h} fill={mix("#C7DDEB", "#2B3A66", n)} />
          {Array.from({ length: Math.floor(h / 46) * 3 }, (_, k) => {
            const lit = n > 0.4 && (k * 7 + i * 3) % 5 === 0;
            return <rect key={k} x={x + 18 + (k % 3) * 42} y={1000 - h + 22 + Math.floor(k / 3) * 46} width={26} height={24} fill={lit ? "#FFD98A" : mix("#E3EFF7", "#3A4C80", n)} opacity={lit ? n : 1} />;
          })}
        </g>
      ))}
    </g>
  );
};

const Clock: React.FC<{ x: number; y: number; hours: number }> = ({ x, y, hours }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={46} fill={GOLD} />
    <circle r={39} fill="#fff" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1.5} y={-35} width={3} height={7} fill={INK} transform={`rotate(${i * 30})`} />)}
    <rect x={-2.5} y={-22} width={5} height={24} rx={2.5} fill={INK} transform={`rotate(${(hours % 12) * 30})`} />
    <rect x={-2} y={-31} width={4} height={33} rx={2} fill={RED} transform={`rotate(${(hours % 1) * 360})`} />
    <circle r={4} fill={INK} />
  </g>
);

const DeskPhone: React.FC<{ x: number; y: number; ring: number; handset: boolean; t: number }> = ({ x, y, ring, handset, t }) => {
  const shake = ring ? Math.sin(t * 70) * 7 : 0;
  return (
    <g transform={`translate(${x} ${y}) rotate(${shake} 0 0)`}>
      <path d="M-46 0 L-38 -34 L38 -34 L46 0 Z" fill="#2B3046" />
      <rect x={-22} y={-28} width={44} height={20} rx={4} fill="#9FE3C9" opacity={ring ? 0.6 + 0.4 * Math.sin(t * 30) : 0.5} />
      {handset && <rect x={-52} y={-52} width={104} height={20} rx={10} fill="#3A4060" />}
      {ring > 0 && [0, 1].map((k) => (
        <g key={k} opacity={ring}>
          <path d={`M${-64 - k * 18} ${-70 - k * 14} q-14 18 0 36`} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d={`M${64 + k * 18} ${-70 - k * 14} q14 18 0 36`} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

const Bubble: React.FC<{ x: number; y: number; k: number; color?: string; children: React.ReactNode; w: number; tail?: "left" | "right" | "down" }> = ({ x, y, k, color = "#fff", children, w, tail = "down" }) => {
  if (k <= 0.001) return null;
  const h = 64;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.5)}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={22} fill={color} stroke={INK} strokeOpacity={0.08} strokeWidth={2} />
      <path d={tail === "down" ? "M-12 -2 L0 16 L12 -2 Z" : tail === "left" ? `M${-w / 2 + 18} -4 L${-w / 2 + 4} 14 L${-w / 2 + 36} -4 Z` : `M${w / 2 - 36} -4 L${w / 2 - 4} 14 L${w / 2 - 18} -4 Z`} fill={color} />
      {children}
    </g>
  );
};

const PhoneGlyph: React.FC<{ x?: number; y?: number; c?: string; s?: number }> = ({ x = 0, y = 0, c = INK, s = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s}) translate(-12 -12)`} d="M6.5 3h3.5l1.5 4.5-2.3 1.4a11 11 0 005 5l1.4-2.3 4.5 1.5v3.5a2 2 0 01-2 2A15.5 15.5 0 014.5 5a2 2 0 012-2z" fill={c} />
);

/* ---------------- the phone card (site / search / booking / jobs) ---------------- */

const PhoneCard: React.FC<{ screen: string; since: number; a: Record<string, number>; business: string; domain: string }> = ({ screen, since, a, business, domain }) => {
  const { t, pop, ramp } = useT();
  const k = pop(since, 15);
  const W = 480;
  const brand = business.split(" ")[0];
  const typed = (s: string, from: number, dur: number) => s.slice(0, Math.floor(interpolate(t, [from, from + dur], [0, s.length], clamp)));
  const SiteHeader = () => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "56px 26px 16px", background: NAVY, color: "#fff" }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", fontWeight: 900, fontSize: 22, letterSpacing: 1.5 }}>
        <svg width="30" height="26" viewBox="0 0 30 26"><path d="M2 14 L15 3 L28 14" stroke={ORANGE} strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M7 13 v11 h16 v-11" stroke="#fff" strokeWidth="3" fill="none" /></svg>
        {business}
      </div>
      <div style={{ fontSize: 22, opacity: 0.7 }}>☰</div>
    </div>
  );
  const body = () => {
    if (screen === "site") {
      return (
        <div style={{ height: "100%", background: "#fff" }}>
          <SiteHeader />
          <div style={{ background: `linear-gradient(170deg, ${NAVY} 0%, #34467A 100%)`, padding: "18px 26px 30px", color: "#fff", position: "relative", overflow: "hidden" }}>
            <div style={{ fontWeight: 900, fontSize: 46, lineHeight: 1.02, letterSpacing: -1.2 }}>Roof leak?<br /><span style={{ color: ORANGE }}>We're on it.</span></div>
            <div style={{ fontSize: 20, fontWeight: 600, opacity: 0.8, marginTop: 12 }}>Free inspection. Book online 24/7.</div>
            <div style={{ marginTop: 20, display: "inline-block", background: ORANGE, color: "#fff", fontWeight: 900, fontSize: 22, padding: "14px 22px", borderRadius: 99, transform: `scale(${1 + 0.04 * Math.sin(t * 6)})` }}>Book free inspection →</div>
          </div>
          <div style={{ display: "flex", gap: 10, padding: "20px 22px 0", flexWrap: "wrap" }}>
            {["★ 4.9 · 212 reviews", "Licensed & insured", "Same-week repairs"].map((x, i) => (
              <div key={x} style={{ fontSize: 18, fontWeight: 800, color: INK, background: "#F2F4F8", padding: "10px 14px", borderRadius: 99, opacity: ramp(since + 0.3 + i * 0.12, since + 0.6 + i * 0.12) }}>{x}</div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: "18px 22px" }}>
            {["#7FB6E0", "#E7A86B", "#9DCB8F", "#C9A7E8"].map((c, i) => <RoofTile key={i} c={c} k={ramp(since + 0.5 + i * 0.1, since + 0.8 + i * 0.1)} />)}
          </div>
        </div>
      );
    }
    if (screen === "search") {
      const r = pop(Math.min(a.gAt + 0.1, since + 1.1), 13);
      return (
        <div style={{ height: "100%", background: "#fff", padding: "64px 22px 0" }}>
          <div style={{ fontWeight: 900, fontSize: 40, letterSpacing: -1, color: INK }}>
            <span style={{ color: "#4285F4" }}>G</span><span style={{ color: "#EA4335" }}>o</span><span style={{ color: "#FBBC05" }}>o</span><span style={{ color: "#4285F4" }}>g</span><span style={{ color: "#34A853" }}>l</span><span style={{ color: "#EA4335" }}>e</span>
          </div>
          <div style={{ marginTop: 18, height: 72, borderRadius: 36, border: "2.5px solid #E2E5EC", display: "flex", alignItems: "center", padding: "0 24px", fontSize: 26, fontWeight: 600, color: INK }}>
            <span style={{ opacity: 0.4, marginRight: 12 }}>⌕</span>{typed("roofer near me", since + 0.1, 0.8)}<span style={{ width: 3, height: 30, background: "#4285F4", marginLeft: 3, opacity: Math.floor(t * 3) % 2 }} />
          </div>
          <div style={{ marginTop: 20, height: 170, borderRadius: 22, background: "#E6EFE4", position: "relative", overflow: "hidden", opacity: r }}>
            <svg width="100%" height="100%" viewBox="0 0 436 170" preserveAspectRatio="none"><path d="M0 60 H436 M0 128 H436 M120 0 V170 M300 0 V170" stroke="#fff" strokeWidth="14" /><path d="M0 20 L436 150" stroke="#F6D98B" strokeWidth="12" /></svg>
            <svg style={{ position: "absolute", left: 196, top: 34 - (1 - r) * 40 }} width="44" height="60" viewBox="0 0 24 32"><path d="M12 31 s-11-11-11-19 a11 11 0 0 1 22 0 c0 8-11 19-11 19z" fill={RED} /><circle cx="12" cy="12" r="4.5" fill="#fff" /></svg>
          </div>
          <div style={{ marginTop: 16, padding: "20px 20px", borderRadius: 22, background: "#fff", boxShadow: "0 10px 30px rgba(20,30,60,0.14)", border: `3px solid ${ORANGE}`, transform: `translateY(${(1 - r) * 60}px) scale(${0.9 + 0.1 * r})`, opacity: r }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontWeight: 900, fontSize: 28, color: INK }}>{business[0] + business.slice(1).toLowerCase().replace(/ (\w)/g, (m) => m.toUpperCase())}</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: GREEN }}>Open 24/7</div>
            </div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#E8A33D", marginTop: 6 }}>★★★★★ <span style={{ color: "#6B7185" }}>4.9 (212) · {domain}</span></div>
            <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
              <div style={{ flex: 1, textAlign: "center", padding: "12px 0", borderRadius: 99, background: ORANGE, color: "#fff", fontWeight: 900, fontSize: 20 }}>Book online</div>
              <div style={{ flex: 1, textAlign: "center", padding: "12px 0", borderRadius: 99, background: "#F2F4F8", color: INK, fontWeight: 800, fontSize: 20 }}>Website</div>
            </div>
          </div>
          {["Roofer listing · no website", "Roofer listing · no reviews"].map((x, i) => (
            <div key={x} style={{ marginTop: 14, padding: "16px 20px", borderRadius: 18, background: "#F5F6F9", fontSize: 19, fontWeight: 700, color: "#9AA0B2", opacity: r }}>{x}</div>
          ))}
        </div>
      );
    }
    if (screen === "gallery") {
      const rv = pop(a.reviewsAt, 13);
      const booked = pop(a.inspAt - 0.05, 12);
      const scroll = interpolate(t, [a.reviewsAt - 0.1, a.reviewsAt + 0.4], [0, -250], { ...clamp, easing: inOut });
      return (
        <div style={{ height: "100%", background: "#fff", position: "relative", overflow: "hidden" }}>
          <div style={{ transform: `translateY(${scroll}px)` }}>
            <SiteHeader />
            <div style={{ padding: "22px 22px 0", fontWeight: 900, fontSize: 30, color: INK }}>Our recent roofs</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: "14px 22px" }}>
              {["#7FB6E0", "#E7A86B", "#9DCB8F", "#C9A7E8", "#F2B6A0", "#8FC9C2"].map((c, i) => <RoofTile key={i} c={c} k={pop(since + i * 0.07, 14)} />)}
            </div>
            <div style={{ padding: "10px 22px 0", fontWeight: 900, fontSize: 30, color: INK }}>★ 4.9 from 212 reviews</div>
            {["Fixed our leak the same week. Super clean job!", "Booked online at 11pm, they called at 8am."].map((x, i) => (
              <div key={x} style={{ margin: "14px 22px 0", padding: "16px 18px", borderRadius: 18, background: "#F6F7FA", transform: `translateX(${(1 - pop(a.reviewsAt + i * 0.12, 14)) * 300}px)` }}>
                <div style={{ color: "#E8A33D", fontSize: 20 }}>★★★★★</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: INK, marginTop: 4 }}>{x}</div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, background: "#fff", padding: "18px 22px 30px", boxShadow: "0 -10px 30px rgba(20,30,60,0.12)", opacity: rv }}>
            <div style={{ textAlign: "center", padding: "18px 0", borderRadius: 99, background: ORANGE, color: "#fff", fontWeight: 900, fontSize: 24 }}>Book free inspection</div>
          </div>
          {t >= a.inspAt - 0.15 && (
            <div style={{ position: "absolute", inset: 0, background: `rgba(15,20,40,${0.45 * Math.min(1, booked)})`, display: "grid", placeItems: "center" }}>
              <div style={{ width: 380, borderRadius: 34, background: "#fff", padding: "34px 26px", textAlign: "center", transform: `scale(${booked}) translateY(${(1 - booked) * 80}px)` }}>
                <svg width="96" height="96" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill={GREEN} /><path d="M11 20.5 l6 6 l12 -13" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <div style={{ fontWeight: 900, fontSize: 32, color: INK, marginTop: 14 }}>Inspection booked</div>
                <div style={{ marginTop: 14, display: "flex", justifyContent: "center", gap: 10 }}>
                  {["TUE", "9:00 AM"].map((x) => <div key={x} style={{ background: "#FFF1E5", borderRadius: 16, padding: "10px 16px", fontWeight: 900, fontSize: 24, color: ORANGE }}>{x}</div>)}
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: "#8A90A3", marginTop: 12 }}>Booked at 12:04 AM</div>
              </div>
            </div>
          )}
        </div>
      );
    }
    // jobs: lock screen stacked with bookings
    const jobs = [["Tue 9:00 AM", "Leak · 214 Oak Ridge Dr"], ["Tue 11:30 AM", "Storm damage · 18 Pine St"], ["Tue 2:00 PM", "Missing shingles · 77 Elm Ave"], ["Wed 8:30 AM", "Full roof quote · 5 Cedar Ln"], ["Wed 10:00 AM", "Gutter + leak · 92 Bay Rd"]];
    return (
      <div style={{ height: "100%", background: "linear-gradient(170deg, #FFB27A 0%, #F28C38 40%, #7A5CC9 100%)", padding: "70px 18px 0", color: "#fff" }}>
        <div style={{ textAlign: "center", fontSize: 22, fontWeight: 700, opacity: 0.9 }}>Tuesday</div>
        <div style={{ textAlign: "center", fontSize: 96, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>7:02</div>
        <div style={{ marginTop: 26 }}>
          {jobs.map(([when, what], i) => {
            const j = pop(a.fiveJobs + i * 0.2, 13);
            return (
              <div key={i} style={{ marginTop: 10, padding: "14px 16px", borderRadius: 22, background: "rgba(255,255,255,0.9)", color: INK, display: "flex", gap: 12, alignItems: "center", transform: `translateY(${(1 - j) * -40}px) scale(${0.9 + 0.1 * j})`, opacity: Math.min(1, j * 1.4) }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: NAVY, display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <svg width="26" height="22" viewBox="0 0 30 26"><path d="M2 14 L15 3 L28 14" stroke={ORANGE} strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M7 13 v11 h16 v-11" stroke="#fff" strokeWidth="3" fill="none" /></svg>
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 18, fontWeight: 900, display: "flex", justifyContent: "space-between", gap: 8 }}><span>Inspection booked</span><span style={{ color: ORANGE, whiteSpace: "nowrap" }}>{when}</span></div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: "#6B7185", marginTop: 2 }}>{what}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  void brand;
  return (
    <div style={{ position: "absolute", left: 540 - W / 2, top: 900, transform: `translateY(${(1 - k) * 1100}px)` }}>
      <div style={{ width: W, height: W * 2.02, borderRadius: W * 0.13, background: "#151A2B", padding: W * 0.03, boxShadow: "0 40px 90px rgba(10,15,40,0.45), 0 10px 24px rgba(10,15,40,0.2)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: W * 0.105, overflow: "hidden", background: "#fff", fontFamily: "Inter, sans-serif" }}>
          {body()}
          <div style={{ position: "absolute", top: W * 0.028, left: "50%", width: W * 0.28, height: W * 0.065, marginLeft: -W * 0.14, borderRadius: 99, background: "#151A2B" }} />
        </div>
      </div>
    </div>
  );
};

const RoofTile: React.FC<{ c: string; k: number }> = ({ c, k }) => (
  <div style={{ height: 120, borderRadius: 16, background: `linear-gradient(180deg, ${c}55, ${c}22)`, position: "relative", overflow: "hidden", transform: `scale(${0.85 + 0.15 * k})`, opacity: k }}>
    <svg width="100%" height="100%" viewBox="0 0 200 120">
      <rect x="40" y="62" width="120" height="58" fill="#fff" opacity="0.9" />
      <path d="M26 66 L100 20 L174 66 Z" fill={c} />
      <path d="M26 66 L100 20 L174 66" stroke="#00000022" strokeWidth="4" fill="none" />
      <rect x="88" y="84" width="24" height="36" fill={c} opacity="0.6" />
    </svg>
  </div>
);

/* ---------------- toolbar ---------------- */

const ICONS: Record<string, React.ReactNode> = {
  store: <><path d="M4 10h16v10H4z M3 10l2-5h14l2 5 M10 20v-5h4v5" /></>,
  phone: <path d="M6.5 3h3.5l1.5 4.5-2.3 1.4a11 11 0 005 5l1.4-2.3 4.5 1.5v3.5a2 2 0 01-2 2A15.5 15.5 0 014.5 5a2 2 0 012-2z" />,
  headset: <path d="M4 15v-3a8 8 0 0116 0v3 M4 14h3v5H4z M17 14h3v5h-3z M20 19c0 2-3 2.5-6 2.5" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18 M12 3c3.5 3.5 3.5 14.5 0 18 M12 3c-3.5 3.5-3.5 14.5 0 18" /></>,
  pin: <><path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></>,
  cal: <><path d="M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4 M9 15l2 2 4-4" /></>,
};

type SlotState = "off" | "on" | "fail" | "ok";
const Toolbar: React.FC<{ slots: { icon: string; changes: [number, SlotState][] }[]; top: number }> = ({ slots, top }) => {
  const { t, pop } = useT();
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 14, padding: 14, borderRadius: 30, background: "rgba(20,28,45,0.72)", boxShadow: "0 16px 40px rgba(0,0,0,0.25)" }}>
        {slots.map((s, i) => {
          const past = s.changes.filter(([at]) => t >= at);
          const [at, state] = past.at(-1) ?? [0, "off" as SlotState];
          const k = state === "off" ? 1 : pop(at, 9);
          const c = { off: "#6C7489", on: GOLD, fail: RED, ok: GREEN }[state];
          return (
            <div key={i} style={{ position: "relative", width: 86, height: 86, borderRadius: 22, display: "grid", placeItems: "center", background: state === "off" ? "rgba(255,255,255,0.05)" : `${c}2E`, border: `3px solid ${state === "off" ? "rgba(255,255,255,0.08)" : c}`, transform: `scale(${state === "off" ? 1 : 0.6 + 0.4 * k})` }}>
              <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" opacity={state === "off" ? 0.55 : 1}>{ICONS[s.icon]}</svg>
              {state === "fail" && <svg style={{ position: "absolute" }} width="70" height="70" viewBox="0 0 70 70"><path d="M12 58 L58 12" stroke={RED} strokeWidth="6" strokeLinecap="round" /></svg>}
              {state === "ok" && (
                <div style={{ position: "absolute", right: -10, top: -10, width: 34, height: 34, borderRadius: 99, background: GREEN, display: "grid", placeItems: "center", border: "3px solid #1B2335" }}>
                  <svg width="18" height="18" viewBox="0 0 20 20"><path d="M4 10.5 l4 4 l8 -9" stroke="#fff" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------------- captions: one word at a time ---------------- */

const OneWord: React.FC<{ words: Caption[]; until: number }> = ({ words, until }) => {
  const { t, fps, frame } = useT();
  if (t >= until) return null;
  const ms = t * 1000;
  const i = words.findIndex((w, k) => ms >= w.startMs - 40 && ms < Math.min(words[k + 1]?.startMs ?? Infinity, w.endMs + 500) - 40);
  if (i < 0) return null;
  const w = words[i];
  const k = spring({ frame: frame - (w.startMs / 1000) * fps + 2, fps, config: { damping: 12, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center" }}>
      <span style={{ fontWeight: 900, fontSize: 112, letterSpacing: -2, color: "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", transform: `scale(${0.7 + 0.3 * k})`, textShadow: "0 10px 24px rgba(0,0,0,0.25)" }}>
        {w.text.trim().replace(/[.,!?…]+$/, "")}
      </span>
    </div>
  );
};

/* ---------------- the reel ---------------- */

type Cam = [number, number, number]; // world x, world y at screen centre, zoom
const WIDE: Cam = [790, 570, 0.56];
const OFFICE: Cam = [350, 790, 1.42];
const OFFICE_UP: Cam = [350, 960, 1.3];
const HOUSE_UP: Cam = [1300, 960, 1.3];

export const BuildUp: React.FC<BuildUpProps> = ({ total, endAt, beats: b, words, voice, music, sfx, business, domain, endCard }) => {
  loadFonts();
  const { t, fps, frame, pop, ramp } = useT();
  const w = (text: string, after = 0) => (words.find((x) => clean(x.text) === text.toLowerCase() && x.startMs / 1000 >= after)?.startMs ?? 0) / 1000;

  // Anchors
  const a = {
    signAt: w("roofing"), answerAt: w("called"), leakAt: w("leak"), paidAt: w("paid"),
    onceAt: w("once"), phoneAt: w("phone"), clockAt: w("clock"), fiveAt: w("five"), dontAt: w("don't"),
    onlineAt: w("online"), leak2: w("leak", b.google), gAt: w("google"), photosAt: w("photos"), reviewsAt: w("reviews"),
    inspAt: w("inspection"), fiveJobs: w("five", b.wake), webAt: w("website"),
  };

  // Camera
  const keys: [number, Cam][] = [
    [0, WIDE], [1.0, WIDE], [b.first - 0.1, [480, 740, 0.9]], [b.first + 0.5, OFFICE],
    [b.storm - 0.05, OFFICE], [b.storm + 0.35, [350, 760, 1.5]], [b.hire - 0.1, [350, 760, 1.5]], [b.hire + 0.4, [420, 790, 1.36]],
    [b.online - 0.15, [400, 790, 1.4]], [b.online + 0.45, OFFICE_UP],
    [b.google - 0.25, OFFICE_UP], [b.google + 0.2, HOUSE_UP], [b.wake - 0.25, HOUSE_UP], [b.wake + 0.2, OFFICE_UP],
    [b.end - 0.05, OFFICE_UP], [b.end + 1.3, WIDE], [total, [790, 580, 0.6]],
  ];
  const camAt = (time: number): Cam => {
    let i = 0;
    while (i < keys.length - 2 && time > keys[i + 1][0]) i++;
    const [t0, c0] = keys[i], [t1, c1] = keys[i + 1];
    const k = inOut(Math.min(1, Math.max(0, (time - t0) / Math.max(0.001, t1 - t0))));
    return [0, 1, 2].map((j) => c0[j] + (c1[j] - c0[j]) * k) as Cam;
  };
  const cam = camAt(t);
  const next = camAt(t + 1 / fps);
  const speed = Math.abs(next[0] - cam[0]) * cam[2] * fps;
  const blur = Math.min(22, speed / 260);
  const shake = [a.onceAt, a.dontAt, b.storm].reduce((s, at) => s + (t >= at ? 9 * Math.exp(-(t - at) * 7) : 0), 0);
  const punch = 1 + [a.paidAt, a.onlineAt, a.inspAt, a.webAt].reduce((s, at) => s + (t >= at ? 0.035 * Math.exp(-(t - at) * 5) : 0), 0);
  const camTransform = `translate(${540 + Math.sin(t * 60) * shake} 960) scale(${cam[2] * punch}) translate(${-cam[0]} ${-cam[1]})`;

  // Weather & time of day
  const storm = ramp(b.storm - 0.15, b.storm + 0.3) * (1 - ramp(a.phoneAt, a.phoneAt + 0.8));
  const night = ramp(b.night, a.fiveAt + 0.2, inOut) * (1 - ramp(b.wake - 0.15, b.wake + 0.6, inOut));
  const skyTop = mix(mix("#6EC1EE", "#5E6E86", storm), "#0D1538", night);
  const skyBot = mix(mix("#D6EFFA", "#A3AFBD", storm), "#2E3F74", night);
  const dark = 0.5 * night + 0.2 * storm;
  const flash = [b.storm, a.onceAt - 0.1].reduce((s, at) => s + Math.max(0, 1 - Math.abs(t - at - 0.06) * 9), 0);

  // Characters
  const leaveAt = a.clockAt + 0.15;
  const ownerWalk = t >= leaveAt && t < b.wake;
  const ownerX = ownerWalk ? interpolate(t, [leaveAt, leaveAt + 1.5], [250, -320], clamp) : 250;
  const ownerHere = t < leaveAt + 1.5 || t >= b.wake - 0.25;
  const recIn = b.hire + 0.05;
  const recX = t < leaveAt + 0.15 ? interpolate(t, [recIn, recIn + 1.1], [960, 480], { ...clamp, easing: Easing.out(Easing.quad) }) : interpolate(t, [leaveAt + 0.15, leaveAt + 1.7], [480, -320], clamp);
  const recWalking = (t >= recIn && t < recIn + 1.1) || (t >= leaveAt + 0.15 && t < leaveAt + 1.7);
  const recHere = t >= recIn && t < leaveAt + 1.7;
  const shocked = t >= b.storm && t < a.phoneAt;
  const ownerMood = shocked ? "shock" : t >= a.answerAt ? "happy" : "neutral";
  const handset = t >= a.answerAt - 0.05 && t < a.paidAt;
  const panic = shocked ? 150 + Math.sin(t * 18) * 10 : 6;
  const waving = t >= b.end + 0.4;
  const talking = (from: number, to: number) => (t >= from && t < to ? Math.abs(Math.sin(t * 14)) : 0);
  const homeSad = t >= b.google - 0.3 && t < a.inspAt;
  const homeHappy = t >= a.inspAt;

  // Phone rings
  const ringing = (t >= b.first - 0.15 && t < a.answerAt - 0.05) || (t >= b.storm + 0.1 && t < a.phoneAt + 0.2) || (t >= a.fiveAt + 0.3 && t < b.online);
  const hours = t < b.night ? 14 + t * 0.02 : interpolate(t, [b.night, a.fiveAt], [14.2, 17], clamp);

  // Phone card
  const phoneOn = t >= a.onlineAt - 0.15 && t < b.end + 0.1;
  const phoneOut = ramp(b.end - 0.05, b.end + 0.35);
  const screen = t < b.google - 0.1 ? "site" : t < a.photosAt - 0.15 ? "search" : t < b.wake - 0.1 ? "gallery" : "jobs";
  const screenSince = { site: a.onlineAt - 0.15, search: b.google - 0.1, gallery: a.photosAt - 0.15, jobs: b.wake - 0.1 }[screen]!;

  // Bubbles
  const ringBubbles = [[90, 560], [600, 600], [180, 690], [520, 500], [330, 470], [640, 760]];
  const vol = (f: number) => (music?.volume ?? 0) * interpolate(f / fps, [0, 0.3, endAt, endAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], clamp);
  const build = (d: number) => pop(0.25 + d, 13);
  const endK = pop(endAt, 14);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 60%)`, fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      <Audio src={staticFile(voice.src)} />
      {music && <Audio src={staticFile(music.src)} trimBefore={Math.round(music.startFrom * fps)} volume={vol} />}
      {sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} layout="none">
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}

      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="mb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter>
          <radialGradient id="glow"><stop offset="0%" stopColor="#FFD58A" stopOpacity="0.85" /><stop offset="100%" stopColor="#FFD58A" stopOpacity="0" /></radialGradient>
          <radialGradient id="screenGlow"><stop offset="0%" stopColor="#A8F0D6" stopOpacity="0.7" /><stop offset="100%" stopColor="#A8F0D6" stopOpacity="0" /></radialGradient>
          <pattern id="tiles" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="15" height="15" fill="#2A2F3A" /><rect x="15" y="15" width="15" height="15" fill="#2A2F3A" /><rect x="15" width="15" height="15" fill="#F4F1EA" /><rect y="15" width="15" height="15" fill="#F4F1EA" /></pattern>
          <pattern id="wallpaper" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#F7F1E3" /><path d="M22 14 l6 8 l-6 8 l-6 -8 z" fill="#EDE4CF" /></pattern>
        </defs>

        {/* Stars + moon live in screen space behind the world. */}
        <g opacity={night}>
          {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 900} r={2 + (i % 3)} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />)}
          <circle cx={830} cy={260} r={60} fill="#FFF4C9" /><circle cx={852} cy={245} r={52} fill={skyTop} opacity={0.9} />
        </g>

        <g filter={blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camTransform}>
            {/* back layer */}
            {[[-300, 80, 1.1], [500, 20, 0.9], [1250, 120, 1.2], [2000, 40, 1]].map(([x, y, s], i) => (
              <Cloud key={i} x={x + ((t * 18 + i * 200) % 600) - 300} y={y} s={s} o={1 - night * 0.85 - storm * 0.4} />
            ))}
            <Skyline n={night} />
            {/* little neighbour house on the far left */}
            <g transform="translate(-620 0)">
              <rect x={0} y={760} width={380} height={240} fill="#F3E2C9" />
              <path d="M-30 770 L190 630 L410 770 Z" fill="#C9564F" />
              <rect x={40} y={830} width={110} height={90} fill="#BFE2F4" /><rect x={230} y={860} width={80} height={140} fill="#8C5A3C" />
            </g>
            <Tree x={-110} y={1000} s={1.05} />
            <Tree x={850} y={1000} s={1.15} />
            <Tree x={1780} y={1000} s={1.05} />

            {/* ---- the roofing office (x 0..700) ---- */}
            <g transform={`translate(350 1000) scale(1 ${0.2 + 0.8 * build(0)}) translate(-350 -1000)`}>
              <rect x={0} y={470} width={700} height={530} fill="url(#wallpaper)" />
              <rect x={0} y={800} width={700} height={185} fill={NAVY} />
              <rect x={0} y={800} width={700} height={10} fill={GOLD} opacity={0.9} />
              {[110, 290, 470].map((x) => <rect key={x} x={x + 20} y={830} width={120} height={130} rx={6} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={4} />)}
              <rect x={0} y={985} width={700} height={15} fill="url(#tiles)" />
              {/* window */}
              <g transform={`scale(${build(0.3)})`} style={{ transformBox: "fill-box", transformOrigin: "center" }}>
                <rect x={40} y={540} width={170} height={200} rx={8} fill={GOLD} />
                <rect x={50} y={550} width={150} height={180} rx={4} fill={mix(skyBot, skyTop, 0.4)} />
                <path d="M125 550 V730 M50 640 H200" stroke={GOLD} strokeWidth={8} />
                <Cloud x={100} y={600} s={0.35} o={1 - night} />
              </g>
              <g transform={`translate(330 600) scale(${build(0.4)})`}><Clock x={0} y={0} hours={t < b.wake ? hours : 7 + (t - b.wake) * 0.05} /></g>
              {/* framed roof picture */}
              <g transform={`translate(560 600) scale(${build(0.5)})`}>
                <rect x={-70} y={-55} width={140} height={110} rx={6} fill={GOLD} />
                <rect x={-60} y={-45} width={120} height={90} fill="#BFE2F4" />
                <path d="M-46 30 L0 -22 L46 30 Z" fill={ORANGE} /><rect x={-30} y={20} width={60} height={25} fill="#fff" />
              </g>
              {/* pendant lamps */}
              {[200, 520].map((x, i) => (
                <g key={x} transform={`translate(${x} 470) scale(${build(0.45 + i * 0.05)})`}>
                  <rect x={-2} y={0} width={4} height={50} fill={INK} />
                  <path d="M-34 78 Q-34 46 0 46 Q34 46 34 78 Z" fill={NAVY} />
                  <ellipse cx={0} cy={80} rx={16} ry={6} fill="#FFE6A8" />
                </g>
              ))}
            </g>
            {/* facade + sign */}
            <g opacity={build(0.1)}>
              <rect x={-20} y={440} width={740} height={40} fill="#EFE6D2" />
              <rect x={-20} y={470} width={740} height={10} fill="#D9CCB0" />
              <rect x={-20} y={440} width={740} height={6} fill="#fff" opacity={0.6} />
            </g>
            {(() => {
              const k = pop(a.signAt - 0.1, 10);
              return (
                <g transform={`translate(350 ${380 - (1 - k) * 260})`} opacity={Math.min(1, k * 2)}>
                  <rect x={-120} y={20} width={6} height={42} fill={INK} /><rect x={114} y={20} width={6} height={42} fill={INK} />
                  <rect x={-250} y={-70} width={500} height={100} rx={14} fill={NAVY} />
                  <rect x={-240} y={-60} width={480} height={80} rx={10} fill="none" stroke={GOLD} strokeWidth={3} />
                  {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={-228 + i * 21.7} cy={-64} r={3} fill="#FFE6A8" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />)}
                  <text x={0} y={-4} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={48} fill={ORANGE} letterSpacing={3}>{business}</text>
                  {/* website badge appears once the business is online */}
                  {(() => {
                    const g = pop(a.onlineAt, 10);
                    return g > 0.01 && (
                      <g transform={`translate(0 ${70}) scale(${g})`}>
                        <rect x={-150} y={-4} width={300} height={50} rx={25} fill={GREEN} />
                        <text x={0} y={30} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#fff">{domain}</text>
                      </g>
                    );
                  })()}
                </g>
              );
            })()}

            {/* people behind the desk */}
            {recHere && (
              <Person x={recX} y={1000} s={1.65} t={t} phase={1.3} skin="#8D5A3B" shirt="#2BB3A3" hair="bun" hairColor="#2A1A14" headset
                mood="happy" talk={talking(a.phoneAt - 0.1, b.night)} walk={recWalking ? t * 11 : null} flip={t >= leaveAt}
                armR={t >= a.phoneAt - 0.1 && t < b.night ? 150 : 6} hold={t >= a.phoneAt - 0.1 && t < b.night ? "handset" : null} />
            )}
            {ownerHere && (
              <g transform={`translate(${ownerX - 250} 0)`}>
                <g transform={`translate(250 1000) scale(${t < b.wake ? pop(1.05, 11) : 1}) translate(-250 -1000)`}>
                  <Person x={250} y={1000} s={1.7} t={t} skin="#E9B48A" shirt={ORANGE} hair="short" hairColor="#3B2A20" hat="#FFC531" beard
                    mood={ownerMood} talk={talking(a.answerAt + 0.1, a.leakAt) * (handset ? 1 : 0)}
                    walk={ownerWalk ? t * 11 : null} flip={ownerWalk}
                    armL={waving ? 150 + Math.sin(t * 12) * 18 : shocked ? panic : 6}
                    armR={handset ? 160 : shocked ? panic : t >= b.wake ? -28 : 6}
                    hold={handset ? "handset" : t >= b.wake ? "mug" : null} />
                </g>
              </g>
            )}
            {/* desk */}
            <g transform={`translate(370 1000) scale(${build(0.55)}) translate(-370 -1000)`}>
              <rect x={90} y={862} width={560} height={22} rx={6} fill="#8B5A3C" />
              <rect x={110} y={884} width={520} height={116} fill="#B8794C" />
              <rect x={110} y={884} width={520} height={10} fill="#000" opacity={0.12} />
              <rect x={300} y={910} width={140} height={60} rx={8} fill="none" stroke="#fff" strokeOpacity={0.18} strokeWidth={4} />
              <DeskPhone x={370} y={862} ring={ringing ? 1 : 0} handset={!handset && !(t >= a.phoneAt - 0.1 && t < b.night)} t={t} />
              {/* laptop */}
              <path d="M560 862 L578 806 L640 806 L622 862 Z" fill="#C8CEDB" />
              <rect x={540} y={856} width={90} height={8} rx={3} fill="#AEB5C4" />
            </g>
            <g transform={`translate(660 1000) scale(${build(0.6)})`}>
              <path d="M-26 0 L-30 -56 L30 -56 L26 0 Z" fill="#D2733E" />
              {[-40, -15, 10, 35].map((r, i) => <ellipse key={i} cx={Math.sin(r / 30) * 30} cy={-100} rx={13} ry={46} fill={i % 2 ? "#3E9E5C" : "#4CAF6A"} transform={`rotate(${r} 0 -56)`} />)}
            </g>
            {/* side pillars hide people walking in and out */}
            <rect x={-28} y={440} width={34} height={560} fill="#E6DCC4" />
            <rect x={694} y={440} width={34} height={560} fill="#E6DCC4" />

            {/* ---- the homeowner's house (x 1000..1600) ---- */}
            <g transform={`translate(1300 1000) scale(1 ${0.2 + 0.8 * build(0.2)}) translate(-1300 -1000)`}>
              <rect x={1000} y={560} width={600} height={440} fill="#F6E3C8" />
              <rect x={1000} y={890} width={600} height={110} fill="#EBCDA6" />
              <rect x={1000} y={985} width={600} height={15} fill="#B9814F" />
              <rect x={1050} y={640} width={170} height={180} rx={6} fill="#fff" />
              <rect x={1060} y={650} width={150} height={160} fill={mix(skyBot, skyTop, 0.4)} />
              <path d="M1135 650 V810 M1060 730 H1210" stroke="#fff" strokeWidth={7} />
              <path d="M1040 630 Q1060 720 1046 830 L1074 830 Q1080 720 1066 630 Z M1230 630 Q1210 720 1224 830 L1196 830 Q1190 720 1204 630 Z" fill="#E0644F" />
              <rect x={1300} y={650} width={110} height={80} rx={4} fill={GOLD} /><rect x={1308} y={658} width={94} height={64} fill="#9ED3A8" />
              {/* lamp */}
              <rect x={1528} y={800} width={6} height={185} fill="#7A6A55" />
              <path d="M1496 800 L1508 740 L1554 740 L1566 800 Z" fill="#F5D38A" />
              {/* water stain + bucket when the leak is happening */}
              {t >= b.google - 1 && t < b.wake && (
                <g>
                  <ellipse cx={1130} cy={568} rx={46} ry={10} fill="#8B7A5C" opacity={0.35} />
                  {[0, 0.35].map((o) => {
                    const ph = ((t + o) % 0.7) / 0.7;
                    return <path key={o} d={`M1130 ${575 + ph * 360} q6 10 0 14 q-6 -4 0 -14`} fill="#5AA9F0" opacity={1 - ph * 0.3} />;
                  })}
                  <path d="M1098 940 L1104 1000 L1156 1000 L1162 940 Z" fill="#9AA4B5" />
                  <rect x={1094} y={934} width={72} height={10} rx={5} fill="#B5BECC" />
                </g>
              )}
              {/* couch + homeowner */}
              <rect x={1230} y={820} width={290} height={110} rx={30} fill="#3E6FB0" />
              <Person x={1375} y={990} s={1.45} t={t} phase={2.1} skin="#F1C7A5" shirt="#7C5CFF" hair="curly" hairColor="#2A1D18"
                mood={homeHappy ? "happy" : homeSad ? "sad" : "neutral"} hold={t >= b.google - 0.3 && t < b.wake ? "phone" : null}
                armL={t >= b.google - 0.3 && t < b.wake ? -32 : 6} armR={t >= b.google - 0.3 && t < b.wake ? -32 : 6} face={0} />
              <rect x={1215} y={900} width={320} height={80} rx={22} fill="#4A7CC0" />
              <rect x={1200} y={860} width={44} height={120} rx={20} fill="#355F99" />
              <rect x={1506} y={860} width={44} height={120} rx={20} fill="#355F99" />
              <rect x={1236} y={978} width={12} height={22} fill="#2A3B55" /><rect x={1502} y={978} width={12} height={22} fill="#2A3B55" />
            </g>
            <g opacity={build(0.25)}>
              <path d="M965 575 L1300 360 L1635 575 Z" fill="#D9534F" />
              <path d="M965 575 L1300 360 L1635 575" stroke="#B8423F" strokeWidth={14} fill="none" strokeLinejoin="round" />
              <rect x={1450} y={400} width={60} height={110} fill="#B8423F" />
              <rect x={1440} y={392} width={80} height={18} fill="#9E3532" />
              <rect x={985} y={560} width={630} height={18} fill="#B8423F" />
            </g>

            {/* street */}
            <rect x={-1600} y={1000} width={4400} height={64} fill="#E7EAEE" />
            <rect x={-1600} y={1000} width={4400} height={6} fill="#fff" />
            <rect x={-1600} y={1064} width={4400} height={16} fill="#B9C0C8" />
            <rect x={-1600} y={1080} width={4400} height={270} fill="#3B4048" />
            {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-1600 + i * 120} y={1205} width={70} height={12} rx={6} fill="#E9DDB0" />)}
            <rect x={-1600} y={1350} width={4400} height={2400} fill="#2A2F37" />
            <Bush x={-200} y={1000} /><Bush x={760} y={1000} s={0.9} /><Bush x={940} y={1000} s={0.8} /><Bush x={1680} y={1000} />
            <g transform="translate(1860 1000)">
              <rect x={-5} y={-330} width={10} height={330} fill="#5C6577" />
              <path d="M0 -330 q0 -20 30 -20 h20" stroke="#5C6577" strokeWidth={8} fill="none" />
              <rect x={40} y={-356} width={30} height={12} rx={4} fill={night > 0.3 ? "#FFE6A8" : "#AEB5C4"} />
            </g>

            {/* night / storm tint over the world */}
            <rect x={-1600} y={-1500} width={4400} height={5000} fill="#0A1233" opacity={dark} />
            {/* light sources that should glow through the dark */}
            {night > 0.05 && (
              <g opacity={night}>
                <circle cx={1531} cy={780} r={190} fill="url(#glow)" />
                <circle cx={1900} cy={650} r={120} fill="url(#glow)" opacity={0.7} />
                {t >= b.google - 0.3 && t < b.wake && <circle cx={1375} cy={870} r={110} fill="url(#screenGlow)" />}
                {t < leaveAt + 1.2 && [200, 520].map((x) => <circle key={x} cx={x} cy={600} r={220} fill="url(#glow)" opacity={0.8} />)}
                {ringing && <circle cx={370} cy={840} r={150} fill="url(#screenGlow)" opacity={0.6 + 0.4 * Math.sin(t * 20)} />}
              </g>
            )}

            {/* ---- story bubbles (drawn above the tint) ---- */}
            <Bubble x={470} y={700} w={330} k={pop(a.answerAt + 0.15) * (1 - ramp(a.paidAt - 0.2, a.paidAt))} tail="left">
              <text x={0} y={-22} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill={INK}>"My roof is leaking!"</text>
            </Bubble>
            {(() => {
              const k = pop(a.paidAt - 0.05, 10);
              const up = ramp(a.paidAt, a.paidAt + 1.2);
              return k > 0.01 && t < b.storm && (
                <g transform={`translate(250 ${640 - up * 60}) scale(${k})`} opacity={1 - ramp(b.storm - 0.4, b.storm - 0.1)}>
                  <rect x={-120} y={-50} width={240} height={84} rx={42} fill={GREEN} />
                  <text x={0} y={8} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={46} fill="#fff">+$1,200</text>
                </g>
              );
            })()}
            {ringBubbles.map(([x, y], i) => {
              const k = pop(b.storm + 0.25 + i * 0.17, 10) * (1 - pop(a.phoneAt + i * 0.1, 14));
              return (
                <Bubble key={i} x={x} y={y + Math.sin(t * 8 + i) * 4} w={110} k={k} color="#fff">
                  <PhoneGlyph x={0} y={-32} c={RED} s={1.6} />
                </Bubble>
              );
            })}
            {[[150, 640], [560, 620], [360, 520]].map(([x, y], i) => {
              const k = pop(a.dontAt - 0.05 + i * 0.12, 10) * (1 - ramp(b.online - 0.2, b.online + 0.1));
              return (
                <Bubble key={i} x={x} y={y} w={250} k={k} color={RED}>
                  <PhoneGlyph x={-82} y={-32} c="#fff" s={1.3} />
                  <text x={16} y={-21} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#fff">Missed call</text>
                </Bubble>
              );
            })}
            {/* "Sorry, we're closed" sign on the door at night */}
            {(() => {
              const k = pop(a.fiveAt + 0.1, 11) * (1 - ramp(b.wake - 0.3, b.wake));
              return k > 0.01 && (
                <g transform={`translate(350 780) rotate(${Math.sin(t * 3) * 3}) scale(${k})`}>
                  <path d="M-30 -60 L0 -90 L30 -60" stroke={INK} strokeWidth={4} fill="none" />
                  <rect x={-110} y={-60} width={220} height={70} rx={12} fill="#fff" stroke={RED} strokeWidth={5} />
                  <text x={0} y={-14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill={RED}>CLOSED</text>
                </g>
              );
            })()}
          </g>
        </g>

        {/* rain + lightning in screen space */}
        {storm > 0.01 && (
          <g opacity={storm}>
            {Array.from({ length: 70 }, (_, i) => {
              const x = (i * 131) % 1180 - 50;
              const y = ((i * 263 + frame * 52) % 2100) - 120;
              return <rect key={i} x={x} y={y} width={5} height={60} rx={3} fill="#DCE6F5" opacity={0.55} transform={`rotate(14 ${x} ${y})`} />;
            })}
          </g>
        )}
        <rect width={1080} height={1920} fill="#fff" opacity={flash * 0.6} />
      </svg>

      {/* phone card + toolbar + captions */}
      {phoneOn && (
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${phoneOut * 1200}px)` }}>
          <PhoneCard key={screen} screen={screen} since={screenSince} a={{ ...a }} business={business} domain={domain} />
        </div>
      )}
      {t < endAt && (
        <Toolbar
          top={interpolate(t, [a.onlineAt - 0.3, a.onlineAt + 0.1, b.end, b.end + 0.4], [1700, 40, 40, 1700], { ...clamp, easing: inOut })}
          slots={[
            { icon: "store", changes: [[a.signAt, "on"]] },
            { icon: "phone", changes: [[b.first - 0.1, "on"], [a.onceAt - 0.05, "fail"]] },
            { icon: "headset", changes: [[a.phoneAt - 0.05, "on"], [a.dontAt - 0.05, "fail"]] },
            { icon: "globe", changes: [[a.onlineAt - 0.05, "ok"]] },
            { icon: "pin", changes: [[a.gAt, "ok"]] },
            { icon: "cal", changes: [[a.inspAt - 0.05, "ok"]] },
          ]}
        />
      )}
      <OneWord words={words} until={endAt} />

      {/* end card over the street, like a pinned sign-off */}
      {t >= endAt && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1180, transform: `translateY(${(1 - endK) * 700}px)`, background: "#fff", borderRadius: 48, padding: "54px 40px 46px", display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 40px 90px rgba(10,15,40,0.35)" }}>
          <Img src={staticFile(endCard.logo)} style={{ width: 600 }} />
          <div style={{ marginTop: 22, fontWeight: 600, fontSize: 36, color: "#5E5873" }}>{endCard.tagline}</div>
          <div style={{ marginTop: 34, padding: "24px 50px", borderRadius: 999, background: "#7C5CFF", color: "#fff", fontWeight: 800, fontSize: 52, letterSpacing: -1, transform: `scale(${pop(endAt + 0.35, 11)}) translateY(${Math.sin(frame / 14) * 4}px)`, boxShadow: "0 24px 60px rgba(124,92,255,0.45)" }}>{endCard.cta}</div>
          <div style={{ marginTop: 26, fontWeight: 600, fontSize: 30, color: "#8A84A3" }}>{endCard.handle}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
