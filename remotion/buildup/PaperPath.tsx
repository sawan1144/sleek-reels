import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import type { Caption } from "@remotion/captions";
import { loadFonts } from "../fonts";
import { clamp, inOut, mix, useT } from "./kit";
import { Soundtrack, useCamera, wordAt, type Cam, type ReelProps } from "./parts";

/**
 * "Your customers don't choose your competitor. Their brain just walks a path."
 * Layered paper-cut diorama (red sky, quilled swirl clouds, gold sun, cranes, engraved teal grass).
 * A path is worn through a field to the competitor; then you cut a new one.
 */
export type PaperPathProps = ReelProps & { rival: string };

/* palette (paper-cut red/gold + engraved teal) */
const RED = "#C3231C", RED_D = "#8E1712", GOLD = "#E3A33A", GOLD_L = "#F6CF6E", CREAM = "#F4E7CF", CREAM_D = "#E2CFAE";
const INK = "#24181A", TEAL = ["#22413F", "#2C4F4B", "#355C56", "#41695F", "#4F7868", "#5F8872"], ORANGE = "#E07B32";

/* ---------- geometry helpers ---------- */
const spiral = (cx: number, cy: number, r: number, turns = 2.2, start = 0) => {
  let d = "";
  const n = 34;
  for (let i = 0; i <= n; i++) {
    const q = i / n, a = start + q * turns * Math.PI * 2, rr = r * (1 - q * 0.92);
    d += `${i ? "L" : "M"}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `;
  }
  return d;
};
type V = [number, number];
const bez = (p0: V, p1: V, p2: V, u: number): V => [(1 - u) ** 2 * p0[0] + 2 * u * (1 - u) * p1[0] + u * u * p2[0], (1 - u) ** 2 * p0[1] + 2 * u * (1 - u) * p1[1] + u * u * p2[1]];
const PATH_A: [V, V, V] = [[660, 2460], [140, 1560], [300, 1168]];
const PATH_B: [V, V, V] = [[460, 2460], [990, 1580], [800, 1168]];
const HORIZON = 1150;
const persp = (y: number) => interpolate(y, [HORIZON, 2400], [0.3, 1.6], clamp);
// centre x of a path at a given y (paths are monotonic in y)
const pathX = (P: [V, V, V], y: number) => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (bez(...P, m)[1] > y) lo = m; else hi = m; }
  return bez(...P, (lo + hi) / 2)[0];
};
const halfW = (y: number) => 120 * persp(y);

/* ---------- paper pieces ---------- */

/* Quilled swirl cloud: lobes with spiral relief, flat base. */
const SwirlCloud: React.FC<{ x: number; y: number; s: number; lobes?: number; seed?: number; fill?: string; t: number }> = ({ x, y, s, lobes = 5, seed = 0, fill = CREAM, t }) => {
  const L = Array.from({ length: lobes }, (_, i) => {
    const q = lobes === 1 ? 0.5 : i / (lobes - 1);
    const r = 46 + ((i * 37 + seed * 13) % 30);
    return { cx: -lobes * 34 + q * lobes * 68, cy: -Math.sin(q * Math.PI) * 46 - ((i + seed) % 2) * 14, r };
  });
  return (
    <g transform={`translate(${x + Math.sin(t * 0.4 + seed) * 6} ${y}) scale(${s})`} filter="url(#paper)">
      <path d={`M${L[0].cx - L[0].r} 18 Q${L[0].cx - L[0].r - 30} 30 ${L[0].cx - L[0].r - 70} 22 Q${L[0].cx - L[0].r - 30} 50 ${L[0].cx} 34 L${L[lobes - 1].cx} 34 Q${L[lobes - 1].cx + 60} 40 ${L[lobes - 1].cx + L[lobes - 1].r + 40} 14 Z`} fill={fill} />
      {L.map((l, i) => <circle key={i} cx={l.cx} cy={l.cy} r={l.r} fill={fill} />)}
      <rect x={L[0].cx} y={-10} width={L[lobes - 1].cx - L[0].cx} height={44} fill={fill} />
      {L.map((l, i) => <path key={`s${i}`} d={spiral(l.cx, l.cy, l.r * 0.78, 2.3, i)} stroke={CREAM_D} strokeWidth={3.2} fill="none" strokeLinecap="round" />)}
      {L.map((l, i) => <path key={`h${i}`} d={`M${l.cx - l.r * 0.7} ${l.cy - l.r * 0.55} A${l.r} ${l.r} 0 0 1 ${l.cx + l.r * 0.5} ${l.cy - l.r * 0.85}`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.7} />)}
    </g>
  );
};

/* Red-crowned crane (paper), wings flapping. */
const Crane: React.FC<{ x: number; y: number; s: number; t: number; phase: number; flip?: boolean }> = ({ x, y, s, t, phase, flip }) => {
  const f = Math.sin(t * 5 + phase);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} filter="url(#paperSm)">
      <path d={`M0 0 Q30 ${-60 - f * 50} ${10 + f * 10} ${-120 - f * 70} Q-10 ${-60 - f * 40} -20 0 Z`} fill="#FFFDF7" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-4 + i * 5} ${-14 - i * 6} Q${18 + i * 4} ${-60 - f * 44} ${6 + f * 8 + i * 3} ${-104 - f * 62}`} stroke={CREAM_D} strokeWidth={2} fill="none" />)}
      <ellipse cx={0} cy={0} rx={58} ry={18} fill="#FFFDF7" />
      <path d="M-58 0 Q-80 -6 -96 -2 L-150 6 L-96 4 Q-80 8 -58 6 Z" fill="#FFFDF7" />
      <path d="M-58 -2 Q-80 -6 -96 -2" stroke={INK} strokeWidth={6} fill="none" />
      <circle cx={-98} cy={-3} r={6} fill={RED} />
      <path d="M-150 6 L-182 10 L-150 2 Z" fill={GOLD} />
      <path d={`M40 -6 Q70 -10 92 ${4 + f * 4} L74 10 Q60 12 44 8 Z`} fill={INK} />
      <path d="M50 10 L120 30 M54 12 L124 22" stroke={INK} strokeWidth={3} />
      <path d={`M10 0 Q-20 ${50 + f * 40} ${-30 - f * 6} ${92 + f * 60} Q0 ${50 + f * 30} 26 6 Z`} fill="#F2EADB" />
    </g>
  );
};

/* Peony (layered red petals) */
const Peony: React.FC<{ x: number; y: number; s: number; t: number; c?: string }> = ({ x, y, s, t, c = RED }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 0.8 + x) * 2})`} filter="url(#paper)">
    {[0, 1, 2, 3].map((ring) => Array.from({ length: 9 - ring * 2 }, (_, i) => {
      const n = 9 - ring * 2, a = (i / n) * Math.PI * 2 + ring * 0.4, r = 70 - ring * 16;
      return <ellipse key={`${ring}-${i}`} cx={Math.cos(a) * r * 0.55} cy={Math.sin(a) * r * 0.42} rx={r * 0.55} ry={r * 0.42} fill={mix(c, ring % 2 ? "#FF6A4D" : RED_D, 0.25 + ring * 0.1)} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * r * 0.55} ${Math.sin(a) * r * 0.42})`} />;
    }))}
    {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <path key={i} d={`M0 0 L${Math.cos(a) * 60} ${Math.sin(a) * 44}`} stroke={RED_D} strokeWidth={1.6} opacity={0.5} />; })}
    <circle r={14} fill={GOLD} />
  </g>
);

/* Lotus leaf with engraved veins (from the tiger reference) */
const Leaf: React.FC<{ x: number; y: number; s: number; rot: number; c: string }> = ({ x, y, s, rot, c }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter="url(#paper)">
    <path d="M0 0 C-150 -20 -190 -150 -90 -210 C-30 -250 40 -250 100 -200 C190 -130 150 -10 0 0 Z" fill={c} />
    <path d="M0 0 C-150 -20 -190 -150 -90 -210 C-30 -250 40 -250 100 -200 C190 -130 150 -10 0 0 Z" fill="url(#hatch)" opacity={0.5} />
    {Array.from({ length: 11 }, (_, i) => { const a = -Math.PI * (0.05 + (i / 10) * 0.9); return <path key={i} d={`M0 -6 Q${Math.cos(a) * 70} ${Math.sin(a) * 90 - 20} ${Math.cos(a) * 150} ${Math.sin(a) * 190 - 40}`} stroke={mix(c, "#E9D9A6", 0.45)} strokeWidth={2.2} fill="none" opacity={0.8} />; })}
    <path d="M0 0 C-150 -20 -190 -150 -90 -210 C-30 -250 40 -250 100 -200" stroke={mix(c, "#E9D9A6", 0.5)} strokeWidth={3} fill="none" />
  </g>
);

const Sprig: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 Q6 -50 -4 -110 M0 -40 Q20 -60 30 -80 M-2 -70 Q-24 -86 -30 -104" stroke="#8A5A2B" strokeWidth={2.5} fill="none" />
    {[[-4, -112], [30, -82], [-30, -106], [14, -96], [-16, -90], [24, -66]].map(([cx, cy], i) => <g key={i} transform={`translate(${cx} ${cy})`}>{[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={Math.cos(k * 1.26) * 5} cy={Math.sin(k * 1.26) * 5} r={3.6} fill={ORANGE} />)}<circle r={2} fill={GOLD_L} /></g>)}
  </g>
);

/* Pop-up paper building at the horizon */
const Clinic: React.FC<{ x: number; k: number; name: string; main: string; roof: string; lit: number; t: number }> = ({ x, k, name, main, roof, lit, t }) => {
  if (k <= 0.01) return null;
  const s = 1.0;
  return (
    <g transform={`translate(${x} ${HORIZON + 6}) scale(${s} ${s * Math.min(1, k)}) skewX(${(1 - Math.min(1, k)) * 12})`} filter="url(#paper)">
      <rect x={-120} y={-150} width={240} height={150} fill={main} />
      <rect x={-120} y={-150} width={240} height={150} fill="url(#hatch)" opacity={0.35} />
      <path d="M-160 -142 Q-140 -150 -130 -168 L0 -222 L130 -168 Q140 -150 160 -142 Q120 -150 100 -146 L-100 -146 Q-120 -150 -160 -142 Z" fill={roof} />
      <rect x={-34} y={-78} width={68} height={78} rx={34} fill={mix(INK, GOLD, lit * 0.8)} />
      {[-86, 62].map((wx) => <rect key={wx} x={wx} y={-118} width={34} height={40} rx={4} fill={mix("#3A2E2A", GOLD_L, lit)} />)}
      <rect x={-96} y={-206} width={192} height={40} rx={6} fill={CREAM} />
      <text x={0} y={-179} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={20} fill={INK} letterSpacing={1.5}>{name}</text>
      <path d="M-10 -244 q-12 0 -12 14 q0 14 6 26 q3 6 6 -4 q3 -8 6 0 q3 10 6 4 q6 -12 6 -26 q0 -14 -12 -14 q-3 2 -6 2 q-3 0 -6 -2 z" fill={CREAM} transform="translate(0 -6)" />
      {lit > 0.05 && [-140, 140].map((lx) => (
        <g key={lx} transform={`translate(${lx} -132) rotate(${Math.sin(t * 2 + lx) * 5})`}>
          <line x1={0} y1={-14} x2={0} y2={0} stroke={INK} strokeWidth={2} />
          <ellipse cx={0} cy={14} rx={13} ry={17} fill={RED} />
          <ellipse cx={0} cy={14} rx={26} ry={30} fill={GOLD_L} opacity={0.35 * lit} />
        </g>
      ))}
    </g>
  );
};

/* Paper silhouette walker with a red scarf */
const Walker: React.FC<{ x: number; y: number; s: number; t: number; walking: boolean; push?: number; flip?: boolean; o?: number }> = ({ x, y, s, t, walking, push = 0, flip, o = 1 }) => {
  const ph = walking ? t * 9 : 0, sw = Math.sin(ph) * 22 * (walking ? 1 : 0);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} filter="url(#paperSm)" opacity={o}>
      <ellipse cx={0} cy={0} rx={30} ry={6} fill="#000" opacity={0.2} />
      <g transform={`rotate(${sw} 0 -62)`}><path d="M-8 -64 L-14 -2 L-2 -2 L2 -60 Z" fill={INK} /></g>
      <g transform={`rotate(${-sw} 0 -62)`}><path d="M-2 -64 L4 -2 L16 -2 L10 -60 Z" fill={INK} /></g>
      <path d="M-20 -128 Q-24 -60 -14 -58 L16 -58 Q24 -60 20 -128 Q0 -138 -20 -128 Z" fill={INK} />
      <g transform={`rotate(${-sw * 0.8 + push * -70} -14 -120)`}><path d="M-22 -122 L-30 -72 L-20 -70 L-12 -118 Z" fill={INK} /></g>
      <g transform={`rotate(${sw * 0.8 + push * -80} 14 -120)`}><path d="M12 -118 L22 -70 L32 -72 L22 -122 Z" fill={INK} /></g>
      <circle cx={0} cy={-152} r={20} fill={INK} />
      <path d={`M-16 -132 Q0 -124 16 -132 L14 -124 Q30 ${-118 + Math.sin(t * 7) * 6} 46 ${-128 + Math.sin(t * 9) * 8} Q30 -110 12 -116 Q0 -112 -14 -120 Z`} fill={RED} />
    </g>
  );
};

/* Signpost that pops up like a pop-up book page */
const Signpost: React.FC<{ x: number; y: number; k: number; title: string; sub: string; icon: React.ReactNode; tone: "rival" | "you"; side: number }> = ({ x, y, k, title, sub, icon, tone, side }) => {
  if (k <= 0.01) return null;
  const s = persp(y) * 1.35, kk = Math.min(1, k);
  const board = tone === "you" ? RED : "#5B6470";
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * kk}) skewX(${(1 - kk) * 14 * side})`} filter="url(#paper)">
      <rect x={-6} y={-150} width={12} height={150} fill="#7A4A26" />
      <path d={`M-150 -250 L${150 + side * 0} -250 L${170 * (side > 0 ? 1 : 1)} -205 L150 -160 L-150 -160 Z`} fill={board} transform={side < 0 ? "scale(-1 1)" : undefined} />
      <rect x={-140} y={-242} width={280} height={74} rx={6} fill={CREAM} />
      <g transform="translate(-104 -205)">{icon}</g>
      <text x={-70} y={-210} fontFamily="Inter" fontWeight={900} fontSize={24} fill={INK}>{title}</text>
      <text x={-70} y={-182} fontFamily="Inter" fontWeight={700} fontSize={18} fill={tone === "you" ? RED_D : "#5B6470"}>{sub}</text>
    </g>
  );
};
const IconSearch = <g><circle r={24} fill="#2F80ED" /><circle cx={-3} cy={-3} r={10} stroke="#fff" strokeWidth={4} fill="none" /><path d="M5 5 l9 9" stroke="#fff" strokeWidth={4} strokeLinecap="round" /></g>;
const IconSpark = <g><circle r={24} fill="#EFE8FF" /><path d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4 Z" fill="#7C5CFF" /></g>;
const IconMoon = <g><circle r={24} fill="#22284A" /><path d="M6 -14 A15 15 0 1 0 10 10 A12 12 0 1 1 6 -14 Z" fill={GOLD_L} /></g>;
const IconBot = <g><circle r={24} fill={INK} /><rect x={-14} y={-9} width={28} height={18} rx={9} fill="#2E3648" /><path d="M-9 1 q3 -4 6 0 M3 1 q3 -4 6 0" stroke="#22C7E8" strokeWidth={2.6} fill="none" strokeLinecap="round" /></g>;

/* Paper brain made of swirl lobes */
const Brain: React.FC<{ k: number; draw: number; t: number; dive: number }> = ({ k, draw, t, dive }) => {
  if (k <= 0.01 || dive >= 0.99) return null;
  const lobes: [number, number, number][] = [[-120, -40, 70], [-40, -90, 76], [60, -84, 74], [130, -24, 66], [-90, 40, 64], [10, 30, 72], [100, 50, 60]];
  return (
    <>
    <g opacity={1 - dive}><rect width={1080} height={1920} fill="#2A0508" opacity={0.45 * Math.min(1, k)} /></g>
    <g transform={`translate(540 860) scale(${Math.min(1, k) * 1.45 * (1 + dive * 5)})`} opacity={1 - dive}>
      <g filter="url(#paper)">
        <path d="M-40 90 Q-30 140 -60 170 L-10 170 Q10 130 10 96 Z" fill={CREAM_D} />
        {lobes.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? "#F4C9BC" : "#F7D6CB"} />)}
        <path d="M0 -150 Q-14 -60 6 0 Q-8 60 4 110" stroke="#D99A8C" strokeWidth={7} fill="none" strokeLinecap="round" />
        {lobes.map(([x, y, r], i) => <path key={`s${i}`} d={spiral(x, y, r * 0.75, 2.1, i * 1.7)} stroke="#D99A8C" strokeWidth={4.5} fill="none" strokeLinecap="round" />)}
      </g>
      <path d="M-150 60 C-80 70 -100 -30 -20 -20 C60 -10 30 -110 140 -90" stroke={RED} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={520} strokeDashoffset={520 * (1 - draw)} />
      {draw > 0.95 && <circle cx={140} cy={-90} r={12 + Math.sin(t * 8) * 3} fill={GOLD} />}
    </g>
    </>
  );
};

/* Paper caption: one word on a cream strip */
const PaperWord: React.FC<{ words: Caption[]; until: number; hot: string[] }> = ({ words, until, hot }) => {
  const { t, pop } = useT();
  if (t >= until) return null;
  const ms = t * 1000;
  const i = words.findIndex((w, k) => ms >= w.startMs - 40 && ms < Math.min(words[k + 1]?.startMs ?? Infinity, w.endMs + 450) - 40);
  if (i < 0) return null;
  const w = words[i];
  const word = w.text.trim().replace(/[.,!?…]+$/, "");
  const isHot = hot.includes(word.toLowerCase().replace(/[^\w']/g, ""));
  const k = pop(w.startMs / 1000 - 0.06, 12);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "10px 34px 14px", background: isHot ? RED : CREAM, color: isHot ? CREAM : INK, fontFamily: "Inter", fontWeight: 900, fontSize: 92, letterSpacing: -1.5, borderRadius: 6,
        boxShadow: "0 10px 0 rgba(60,20,10,0.18), 0 18px 30px rgba(40,10,5,0.28)", transform: `rotate(${(i % 2 ? 1 : -1) * 2.2}deg) scale(${0.75 + 0.25 * Math.min(1, k)}) translateY(${(1 - Math.min(1, k)) * 30}px)`,
        clipPath: "polygon(0% 6%, 4% 0%, 12% 5%, 22% 1%, 33% 6%, 45% 0%, 57% 5%, 68% 1%, 80% 6%, 91% 0%, 100% 5%, 99% 94%, 92% 100%, 80% 95%, 68% 100%, 55% 94%, 43% 100%, 31% 95%, 19% 100%, 8% 94%, 0% 98%)" }}>
        {word}
      </div>
    </div>
  );
};

const PaperTag: React.FC<{ show: number; hide: number; children: React.ReactNode; bg?: string; fg?: string }> = ({ show, hide, children, bg = CREAM, fg = INK }) => {
  const { t, pop, ramp } = useT();
  if (t < show || t > hide + 0.3) return null;
  const k = pop(show, 12) * (1 - ramp(hide, hide + 0.3));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 90, display: "flex", justifyContent: "center", transform: `translateY(${(1 - k) * -180}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 26px", background: bg, color: fg, fontFamily: "Inter", fontWeight: 900, fontSize: 30, letterSpacing: 2, borderRadius: 8, boxShadow: "0 8px 0 rgba(60,20,10,0.18), 0 14px 26px rgba(40,10,5,0.3)", border: `3px solid ${GOLD}` }}>{children}</div>
    </div>
  );
};

export const PaperPath: React.FC<PaperPathProps> = ({ total, beats: b, words, voice, music, sfx, you, rival, endCard }) => {
  loadFonts();
  const { t, fps, frame, pop, ramp } = useT();
  const w = wordAt(words);
  const a = {
    customers: w("customers"), competitor: w("competitor"), brain: w("brain"), walks: w("walks"), path: w("path"),
    picture: w("picture"), field: w("field"), tall: w("tall"), grass: w("grass"),
    first: w("first", b.first), dentist: w("dentist"), hard: w("hard"), search: w("search", b.first), compare: w("compare"), call: w("call"),
    next: w("next"), easier: w("easier"), bends: w("bends"),
    fifth: w("fifth"), path2: w("path", b.path), think: w("think"),
    leads: w("leads"), competitor2: w("competitor", b.twist),
    showed: w("showed"), google: w("google"), chatgpt: w("chatgpt", b.why), website: w("website", b.why), midnight: w("midnight"),
    fight: w("fight"), cut: w("cut"), one: w("one", b.turn),
    seo: w("seo"), found: w("found"), ai: w("ai", b.fix), name: w("name"), website2: w("website", b.fix), assistant: w("assistant"), instantly: w("instantly"),
    every: w("every", b.widen), widens: w("widens"),
    until: w("until"), day: w("day"), search2: w("search", b.close), walk: w("walk", b.close), you2: w("you", b.close),
  };
  const cardAt = b.cta;

  /* camera */
  const keys: [number, Cam][] = [
    [0, [600, 470, 1.45]], [a.competitor - 0.35, [580, 500, 1.4]], [a.competitor + 0.1, [520, 760, 1.25]], [a.brain - 0.25, [540, 760, 1.15]], [b.field - 0.3, [540, 820, 1.2]], [b.field + 0.35, [540, 1300, 1.12]],
    [a.grass + 0.4, [540, 1350, 1.12]], [b.first + 0.3, [520, 1560, 1.45]], [a.call + 0.4, [470, 1520, 1.4]],
    [b.again + 0.2, [460, 1470, 1.3]], [b.path + 0.2, [500, 1330, 1.05]], [a.think + 0.3, [480, 1340, 1.08]],
    [b.twist + 0.4, [330, 1180, 1.75]], [b.why - 0.1, [330, 1180, 1.75]], [b.why + 0.35, [420, 1430, 1.08]],
    [b.turn - 0.1, [420, 1430, 1.08]], [b.turn + 0.3, [620, 1470, 1.15]], [b.fix - 0.05, [640, 1460, 1.12]], [b.fix + 0.3, [700, 1420, 1.06]],
    [b.widen - 0.1, [700, 1420, 1.06]], [b.widen + 0.5, [600, 1280, 0.98]], [b.close + 0.2, [700, 1260, 1.1]], [a.walk, [780, 1200, 1.4]], [total, [620, 1000, 1.0]],
  ];
  const cam = useCamera(keys, [a.competitor2, a.cut], [a.competitor, a.brain, a.hard, a.bends, a.path2, a.midnight, a.seo, a.instantly, a.widens, a.you2]);
  // parallax: re-derive centre/zoom from the camera transform string
  const m = /translate\(([-\d.]+) 960\) scale\(([-\d.]+)\) translate\(([-\d.]+) ([-\d.]+)\)/.exec(cam.transform)!;
  const [sx, z, cx, cy] = [Number(m[1]), Number(m[2]), -Number(m[3]), -Number(m[4])];
  const layer = (d: number) => `translate(${sx} 960) scale(${Math.pow(z, d)}) translate(${-(540 + (cx - 540) * d)} ${-(960 + (cy - 960) * d)})`;

  /* mood */
  const dark = ramp(b.twist - 0.2, b.twist + 0.3) * (1 - ramp(b.turn - 0.2, b.turn + 0.3));
  const dawn = ramp(b.close - 0.3, b.close + 1.2);
  const skyTop = mix(mix("#A3140F", "#3A0D16", dark), "#E2662E", dawn * 0.6);
  const skyBot = mix(mix("#D8402C", "#6B1A1E", dark), "#F6B65A", dawn * 0.7);
  const sunY = 640 - dawn * 120;

  /* paths */
  const strengthA = interpolate(t, [0, b.first, a.call + 0.3, a.bends - 0.2, a.bends + 0.4, a.path2 - 0.2, a.path2 + 0.5, a.until, a.walk + 0.6], [0, 0.04, 0.16, 0.18, 0.5, 0.55, 1.05, 1.05, 0.25], clamp);
  const cutK = ramp(a.cut - 0.1, a.one + 0.5);
  const strengthB = t < a.cut - 0.1 ? 0 : interpolate(t, [a.cut - 0.1, a.one + 0.5, a.instantly, a.widens + 0.5, a.walk + 0.5], [0.0, 0.3, 0.55, 1.05, 1.2], clamp);
  const drawn = (P: [V, V, V], y: number, cut: number) => {
    // a cut path only exists from the near end up to the scissors
    const yTip = bez(...P, cut)[1];
    return cut >= 1 || y >= yTip;
  };

  /* walker positions */
  const walkU = (from: number, to: number, u0: number, u1: number) => interpolate(t, [from, to], [u0, u1], { ...clamp, easing: inOut });
  let walker: { P: [V, V, V]; u: number; walking: boolean; push: number; o: number } | null = null;
  if (t >= b.first - 0.1 && t < b.twist + 1.2) {
    if (t < b.again - 0.1) walker = { P: PATH_A, u: walkU(b.first, b.again - 0.1, 0.06, 0.3), walking: true, push: 0.5 + 0.5 * Math.abs(Math.sin(t * 3)), o: 1 };
    else if (t < b.path - 0.1) walker = { P: PATH_A, u: walkU(b.again, b.path - 0.1, 0.06, 0.5), walking: true, push: 0.2, o: 1 };
    else walker = { P: PATH_A, u: walkU(b.path, b.twist + 0.9, 0.06, 0.995), walking: true, push: 0, o: 1 - ramp(b.twist + 0.8, b.twist + 1.2) };
  } else if (t >= b.close - 0.1) {
    walker = { P: PATH_B, u: walkU(b.close, a.you2 + 0.4, 0.06, 0.99), walking: t < a.you2 + 0.4, push: 0, o: 1 - ramp(a.you2 + 0.3, a.you2 + 0.7) };
  }
  const wpos = walker ? bez(...walker.P, walker.u) : null;
  const extra = t >= a.every - 0.1 && t < b.close + 0.5 ? [0, 1, 2, 3].map((i) => ((t - a.every) * 0.32 + i * 0.25) % 1) : [];

  /* grass rows */
  const ROWS = 22;
  const rows = Array.from({ length: ROWS }, (_, i) => HORIZON + 6 + 1260 * Math.pow(i / (ROWS - 1), 1.45));
  const fieldK = (row: number) => 0.55 + 0.45 * pop(b.field + 0.15 + row * 0.05, 12);
  const grassRow = (y: number, ri: number) => {
    const s = persp(y), k = Math.min(1, fieldK(ri));
    if (k <= 0.01) return null;
    const gap = 30 * s, blades = [] as React.ReactNode[];
    const xa = pathX(PATH_A, y), xb = pathX(PATH_B, y), hw = halfW(y);
    for (let x = -260 + ((ri * 17) % 23); x < 1340; x += gap) {
      let h = (150 + ((x * 7 + ri * 31) % 50)) * s * k, bend = Math.sin(t * 1.4 + x * 0.013 + ri) * h * 0.07;
      const da = x - xa, db = x - xb;
      const fa = Math.abs(da) < hw * Math.max(0.2, strengthA) * 1.3 ? strengthA : 0;
      const fb = Math.abs(db) < hw * Math.max(0.2, strengthB) * 1.3 && drawn(PATH_B, y, cutK) ? strengthB : 0;
      const f = Math.min(1, Math.max(fa, fb));
      if (f > 0) { h *= 1 - 0.82 * f; bend += Math.sign(fa >= fb ? da : db) * h * 1.6 * f; }
      const bw = 13 * s, col = TEAL[(ri + Math.floor(x / 40)) % TEAL.length];
      blades.push(<path key={x} d={`M${x - bw} ${y} Q${x - bw * 0.4 + bend * 0.4} ${y - h * 0.55} ${x + bend} ${y - h} Q${x + bw * 0.5 + bend * 0.4} ${y - h * 0.5} ${x + bw} ${y} Z`} fill={col} />);
      if (s > 0.6 && (Math.floor(x) % 3 === 0)) blades.push(<path key={`v${x}`} d={`M${x} ${y} Q${x + bend * 0.4} ${y - h * 0.5} ${x + bend * 0.92} ${y - h * 0.92}`} stroke="#CFE0C4" strokeWidth={1.2 * s} fill="none" opacity={0.5} />);
    }
    // orange sprigs dotted through the field
    if (ri % 3 === 1 && s > 0.45) for (let x = 40 + ri * 37; x < 1080; x += 260 * s + 160) blades.push(<Sprig key={`sp${x}`} x={x} y={y} s={s * 0.75 * k} />);
    return <g key={ri} filter={ri % 2 ? undefined : "url(#rowShade)"}>{blades}</g>;
  };
  const pathGround = (P: [V, V, V], st: number, cut: number, key: string) => {
    if (st <= 0.01) return null;
    const L: V[] = [], R: V[] = [];
    for (let i = 0; i <= 40; i++) {
      const u = (i / 40) * Math.min(1, cut);
      const [x, y] = bez(...P, u), hw = halfW(y) * Math.min(1.15, st);
      L.push([x - hw, y]); R.push([x + hw, y]);
    }
    const d = `M${L.map((p) => p.join(" ")).join(" L")} L${R.reverse().map((p) => p.join(" ")).join(" L")} Z`;
    return <g key={key} filter="url(#paperSm)"><path d={d} fill={mix(CREAM_D, "#C9A577", 0.3)} opacity={Math.min(1, st * 1.4)} /><path d={d} fill="url(#hatch)" opacity={0.25 * Math.min(1, st)} /></g>;
  };

  /* scissors cutting the new path */
  const sc = t >= a.cut - 0.15 && t < a.one + 0.9 ? bez(...PATH_B, Math.min(0.98, cutK)) : null;

  const vol = (f: number) => {
    const s = f / fps;
    const duck = 1 - 0.65 * interpolate(s, [b.twist - 0.3, b.twist, b.turn - 0.2, b.turn + 0.1], [0, 1, 1, 0], clamp);
    return (music?.volume ?? 0) * duck * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], clamp);
  };
  const life = (at: number, until: number, d = 11) => pop(at - 0.08, d) * (1 - ramp(until - 0.15, until + 0.05));

  const visits = t < b.again ? 1 : t < b.path ? 2 : 5;
  const yourVisits = Math.min(48, Math.floor(interpolate(t, [a.every, a.widens + 0.6, a.you2 + 0.5], [1, 12, 48], clamp)));
  const endK = pop(cardAt, 14);

  // walker drawn inside the grass, between the rows around its feet
  const walkerNode = (wpos && walker) ? <Walker x={wpos[0]} y={wpos[1]} s={persp(wpos[1]) * 1.05} t={t} walking={walker.walking} push={walker.push} o={walker.o} flip={walker.P === PATH_B} /> : null;
  const extraNodes = extra.map((u, i) => { const [x, y] = bez(...PATH_B, 0.06 + u * 0.92); return <Walker key={`e${i}`} x={x} y={y} s={persp(y) * 1.0} t={t + i} walking flip o={Math.min(1, u * 6, (1 - u) * 6)} />; });
  const walkerRow = wpos ? rows.findIndex((ry) => ry > wpos[1]) : -1;

  return (
    <AbsoluteFill style={{ background: skyBot, overflow: "hidden" }}>
      <Soundtrack voice={voice} music={music} sfx={sfx} vol={vol} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="paper" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="6" floodColor="#2A0A06" floodOpacity="0.38" /></filter>
          <filter id="paperSm" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#1A0806" floodOpacity="0.35" /></filter>
          <filter id="rowShade" x="-5%" y="-30%" width="110%" height="140%"><feDropShadow dx="0" dy="-5" stdDeviation="5" floodColor="#0E1F1D" floodOpacity="0.45" /></filter>
          <filter id="fiber"><feTurbulence type="fractalNoise" baseFrequency="0.9 0.6" numOctaves="3" seed={3} /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0.55 0" /></filter>
          <filter id="mb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${cam.blur} ${cam.blur * 0.3}`} /></filter>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyTop} /><stop offset="1" stopColor={skyBot} /></linearGradient>
          <radialGradient id="sun" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor={GOLD_L} /><stop offset="1" stopColor={GOLD} /></radialGradient>
          <radialGradient id="sunGlow"><stop offset="0" stopColor={GOLD_L} stopOpacity="0.55" /><stop offset="1" stopColor={GOLD_L} stopOpacity="0" /></radialGradient>
          <radialGradient id="vig" cx="0.5" cy="0.45" r="0.78"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#1A0505" stopOpacity="0.55" /></radialGradient>
          <pattern id="swirls" width="64" height="64" patternUnits="userSpaceOnUse"><path d={spiral(32, 32, 26, 2.4)} stroke="#C9822A" strokeWidth="2.4" fill="none" /></pattern>
          <pattern id="skySwirl" width="260" height="140" patternUnits="userSpaceOnUse"><path d={`${spiral(60, 70, 34, 1.6)} M94 70 Q150 50 200 66 Q230 76 250 60`} stroke="#F3A07A" strokeWidth="2" fill="none" opacity="0.35" /></pattern>
          <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="7" stroke="#000" strokeWidth="1.1" opacity="0.35" /></pattern>
        </defs>

        <g filter={cam.blur > 0.4 ? "url(#mb)" : undefined}>
          {/* sky (far) */}
          <g transform={layer(0.25)}>
            <rect x={-1200} y={-1400} width={3500} height={3200} fill="url(#sky)" />
            <rect x={-1200} y={-1400} width={3500} height={3200} fill="url(#skySwirl)" />
            <circle cx={720} cy={sunY} r={330} fill="url(#sunGlow)" opacity={0.6 + dawn * 0.4} />
            <g filter="url(#paper)">
              <circle cx={720} cy={sunY} r={235} fill="url(#sun)" />
              <circle cx={720} cy={sunY} r={235} fill="url(#swirls)" opacity={0.55} />
              <circle cx={720} cy={sunY} r={226} fill="none" stroke={GOLD_L} strokeWidth={5} opacity={0.8} />
            </g>
            {Array.from({ length: 7 }, (_, i) => <path key={i} d="M0 0 q6 -6 12 0 q6 -6 12 0" stroke={GOLD_L} strokeWidth={2.5} fill="none" transform={`translate(${120 + i * 37 + Math.sin(t + i) * 8} ${420 + (i % 3) * 34 + Math.cos(t * 0.7 + i) * 6})`} />)}
          </g>
          {/* clouds (mid-far) */}
          <g transform={layer(0.45)}>
            <SwirlCloud x={250} y={250} s={1.05} lobes={5} seed={1} fill={mix(CREAM, "#F2B09A", 0.15)} t={t} />
            <SwirlCloud x={900} y={430} s={0.9} lobes={4} seed={3} t={t} />
            <SwirlCloud x={820} y={860} s={1.25} lobes={6} seed={2} t={t} />
            <SwirlCloud x={120} y={980} s={1.1} lobes={5} seed={5} t={t} />
            <SwirlCloud x={560} y={1090} s={1.4} lobes={7} seed={4} t={t} />
          </g>
          {/* cranes */}
          <g transform={layer(0.6)}>
            {[0, 1, 2].map((i) => {
              const toRival = t >= a.customers - 0.2 && t < b.field;
              const toYou = t >= a.until - 0.2;
              const base = [[180, 380], [760, 300], [420, 560]][i];
              const x = base[0] + Math.sin(t * 0.5 + i * 2) * 40 + (toRival ? -ramp(a.customers, a.competitor + 0.6) * 260 : 0) + (toYou ? ramp(a.until, a.you2 + 0.5) * (260 - i * 60) : 0);
              const y = base[1] + Math.cos(t * 0.6 + i) * 20 + (toRival ? ramp(a.customers, a.competitor + 0.6) * 380 : 0) + (toYou ? ramp(a.until, a.you2 + 0.5) * 300 : 0);
              return <Crane key={i} x={x} y={y} s={[0.9, 0.7, 1.1][i]} t={t} phase={i * 1.7} flip={toYou} />;
            })}
          </g>
          {/* horizon cloud bank + clinics */}
          <g transform={layer(0.75)}>
            <SwirlCloud x={-60} y={HORIZON - 40} s={1.1} lobes={6} seed={6} t={t} />
            <SwirlCloud x={1080} y={HORIZON - 30} s={1.0} lobes={6} seed={7} t={t} />
            <Clinic x={300} k={pop(a.competitor - 0.1, 10)} name={rival} main="#7C838E" roof="#3B414B" lit={dark > 0.2 ? 0.4 : 0.15} t={t} />
            <Clinic x={800} k={pop(a.one - 0.2, 10)} name={you} main={CREAM} roof={RED} lit={ramp(a.every, a.you2 + 0.3)} t={t} />
          </g>
          {/* field (near) */}
          <g transform={layer(1)}>
            <rect x={-600} y={HORIZON} width={2300} height={1200} fill={TEAL[0]} />
            <rect x={-600} y={HORIZON} width={2300} height={1200} fill="url(#hatch)" opacity={0.3} />
            {pathGround(PATH_A, strengthA, 1, "pa")}
            {pathGround(PATH_B, strengthB, cutK, "pb")}
            {rows.map((ry, ri) => (
              <g key={ri}>
                {grassRow(ry, ri)}
                {ri === walkerRow - 1 && walkerNode}
                {ri === Math.floor(ROWS / 2) && extraNodes}
              </g>
            ))}
            {walkerRow < 0 && walkerNode}
            {/* search / compare / call effort tags above the walker */}
            {wpos && [[a.search, "🔍 search"], [a.compare, "⚖️ compare"], [a.call, "📞 call"]].map(([at, label], i) => {
              const k = life(at as number, b.again);
              const s = persp(wpos[1]);
              return k > 0.01 && <g key={i} transform={`translate(${wpos[0] - 210 * s + i * 210 * s} ${wpos[1] - 250 * s}) scale(${k * s * 1.4})`} filter="url(#paperSm)"><rect x={-74} y={-28} width={148} height={50} rx={6} fill={CREAM} /><text x={0} y={6} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill={INK}>{label as string}</text></g>;
            })}
            {wpos && t >= a.think - 0.1 && t < b.twist && (() => { const s = persp(wpos[1]); return <g transform={`translate(${wpos[0] + 40 * s} ${wpos[1] - 230 * s}) scale(${pop(a.think - 0.1, 10) * s})`} filter="url(#paperSm)"><ellipse rx={70} ry={42} fill={CREAM} /><text x={0} y={12} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill={INK}>💤 auto</text></g>; })()}
            {/* signposts on the competitor's path */}
            {[[0.32, a.google, "#1 on Google", "first in “near me”", IconSearch, -1], [0.52, a.chatgpt, "ChatGPT", `“try ${rival}”`, IconSpark, 1], [0.7, a.midnight, "Website", "answers at midnight", IconMoon, -1]].map(([u, at, title, sub, icon, side], i) => {
              const [x, y] = bez(...PATH_A, u as number);
              return <Signpost key={i} x={x + (side as number) * halfW(y) * 1.5} y={y} k={pop((at as number) - 0.1, 10) * (1 - ramp(b.turn + 0.2, b.turn + 0.6))} title={title as string} sub={sub as string} icon={icon as React.ReactNode} tone="rival" side={side as number} />;
            })}
            {/* signposts on your new path */}
            {[[0.34, a.seo, "SEO", "found first", IconSearch, -1], [0.52, a.ai, "AI search", "says your name", IconSpark, 1], [0.7, a.assistant, "AI assistant", "books instantly", IconBot, -1]].map(([u, at, title, sub, icon, side], i) => {
              const [x, y] = bez(...PATH_B, u as number);
              return <Signpost key={`b${i}`} x={x + (side as number) * halfW(y) * 1.6} y={y} k={pop((at as number) - 0.1, 10)} title={title as string} sub={sub as string} icon={icon as React.ReactNode} tone="you" side={side as number} />;
            })}
            {/* scissors */}
            {sc && (() => {
              const s = persp(sc[1]) * 2.3, open = Math.abs(Math.sin(t * 12)) * 18;
              return (
                <g transform={`translate(${sc[0]} ${sc[1] - 30 * s}) scale(${s}) rotate(-60)`} filter="url(#paper)">
                  <g transform={`rotate(${-open})`}><path d="M0 0 L150 -10 L150 4 Z" fill="#D9DEE5" /><ellipse cx={-34} cy={-16} rx={30} ry={20} fill="none" stroke={RED} strokeWidth={12} /></g>
                  <g transform={`rotate(${open})`}><path d="M0 0 L150 10 L150 -4 Z" fill="#C3C9D2" /><ellipse cx={-34} cy={16} rx={30} ry={20} fill="none" stroke={RED} strokeWidth={12} /></g>
                  <circle r={6} fill={INK} />
                </g>
              );
            })()}
          </g>
          {/* foreground: peonies + engraved lotus leaves */}
          <g transform={layer(1.18)}>
            <Leaf x={-40} y={2010} s={1.25} rot={18} c={TEAL[2]} />
            <Leaf x={1130} y={2030} s={1.35} rot={-24} c={TEAL[3]} />
            <Peony x={70} y={1880} s={1.15} t={t} />
            <Peony x={210} y={1975} s={0.9} t={t} c="#D8452E" />
            <Peony x={1010} y={1890} s={1.2} t={t} c="#D8452E" />
            <Peony x={880} y={1990} s={0.85} t={t} />
            <Sprig x={300} y={1960} s={1.2} /><Sprig x={780} y={1970} s={1.1} />
          </g>
        </g>

        {/* the brain (screen space) dives into the field */}
        <Brain k={pop(a.brain - 0.1, 11)} draw={ramp(a.walks - 0.05, a.path + 0.4)} t={t} dive={ramp(b.field - 0.35, b.field + 0.25)} />

        {/* mood + finish */}
        <rect width={1080} height={1920} fill="#2A0610" opacity={dark * 0.35} style={{ mixBlendMode: "multiply" }} />
        <rect width={1080} height={1920} fill={GOLD_L} opacity={dawn * 0.12} style={{ mixBlendMode: "screen" }} />
        <rect width={1080} height={1920} fill="url(#vig)" opacity={0.8 + dark * 0.6} />
        <rect width={1080} height={1920} filter="url(#fiber)" opacity={0.22} style={{ mixBlendMode: "multiply" }} />
      </svg>

      <PaperTag show={a.first - 0.05} hide={b.twist - 0.2}><span style={{ color: RED }}>VISIT</span><span style={{ fontSize: 40 }}>{visits}</span><span style={{ fontSize: 22, opacity: 0.7 }}>→ {rival}</span></PaperTag>
      <PaperTag show={a.every - 0.05} hide={cardAt - 0.1} bg={RED} fg={CREAM}><span>YOUR PATH</span><span style={{ fontSize: 40, color: GOLD_L }}>{yourVisits}</span><span style={{ fontSize: 22, opacity: 0.85 }}>visits</span></PaperTag>
      <PaperWord words={words} until={cardAt} hot={["competitor", "brain", "path", "hard", "easier", "bends", "think", "google", "chatgpt", "midnight", "cut", "seo", "name", "instantly", "widens", "you"]} />

      {t >= cardAt && (
        <div style={{ position: "absolute", left: 70, right: 70, top: 1120, transform: `translateY(${(1 - endK) * 700}px) rotate(${(1 - endK) * -6}deg)`, background: CREAM, borderRadius: 10, padding: "54px 40px 46px", display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 14px 0 rgba(60,20,10,0.2), 0 40px 80px rgba(40,5,5,0.45)", border: `4px solid ${GOLD}` }}>
          <Img src={staticFile(endCard.logo)} style={{ width: 560 }} />
          <div style={{ marginTop: 18, fontFamily: "Inter", fontWeight: 700, fontSize: 32, color: "#6B4A3A", textAlign: "center" }}>{endCard.tagline}</div>
          <div style={{ marginTop: 30, padding: "22px 52px", borderRadius: 8, background: RED, color: CREAM, fontFamily: "Inter", fontWeight: 900, fontSize: 52, letterSpacing: 1, transform: `scale(${pop(cardAt + 0.35, 11)}) translateY(${Math.sin(frame / 14) * 4}px)`, boxShadow: "0 8px 0 #7A120E, 0 20px 40px rgba(120,20,10,0.4)" }}>{endCard.cta}</div>
          <div style={{ marginTop: 22, fontFamily: "Inter", fontWeight: 700, fontSize: 28, color: "#8A6A58" }}>{endCard.handle}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
