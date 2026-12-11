import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Bubble, Bush, Check, Cloud, GOLD, GREEN, hg, INK, mix, OneWord, Person, rg, Robot, shade, Tree, useT, vg, type PersonProps } from "./kit";
import { loadFonts } from "../fonts";
import { House, Skyline } from "./Steal";
import { AiIcon, AskBar, BaseDefs, BotHeader, EndCard, Finish, PhoneFrame, Soundtrack, Sparkles, Stamp, Street, Thread, useCamera, wordAt, type Cam, type Msg, type ReelProps } from "./parts";

/**
 * "You start a roofing company..." — the ehleqli recipe on a suburban street: ONE dense set (three houses, the
 * truck, a crowd of homeowners) that evolves in place: leak -> hailstorm -> missed calls -> website -> SEO ->
 * AI search -> AI assistant -> every roof new. Continuous camera; one whip pan to a customer's home and back.
 */
export type RoofProps = ReelProps;

const NAVY = "#1E3A5F";
const NAVY_D = "#142944";
const ORANGE = "#F28C38";
const CREAM = "#F6EEDC";

type HomeSpec = {
  x: number; w: number; top: number; peak: number; siding: string; trim: string; door: number[]; doorC: string;
  old: string; fresh: string; holes: number[][]; chimney: number[]; wins: number[][]; porch?: boolean;
};
const HOMES: HomeSpec[] = [
  { x: 0, w: 320, top: 660, peak: 495, siding: "#8FB8DE", trim: "#2E5C8A", door: [125, 860, 70, 140], doorC: "#E86A5C", old: "#7B6656", fresh: "#3C4659",
    holes: [[90, 625, 22], [240, 605, 26]], chimney: [235, 530, 40, 110], wins: [[30, 745, 80, 90], [210, 745, 80, 90]] },
  { x: 360, w: 440, top: 560, peak: 330, siding: "#F3E3C3", trim: NAVY, door: [550, 850, 80, 150], doorC: NAVY, old: "#86604F", fresh: "#38435A", porch: true,
    holes: [[420, 520, 24], [750, 520, 26]], chimney: [690, 380, 50, 120], wins: [[400, 620, 80, 90], [540, 620, 80, 90], [680, 620, 80, 90], [395, 800, 95, 100], [665, 800, 95, 100]] },
  { x: 840, w: 320, top: 660, peak: 495, siding: "#A9CBA4", trim: "#3E6B4A", door: [965, 860, 70, 140], doorC: "#F2B33D", old: "#7B6656", fresh: "#4A3F5C",
    holes: [[930, 612, 24], [1060, 625, 22]], chimney: [900, 520, 40, 110], wins: [[870, 745, 80, 90], [1050, 745, 80, 90]] },
];

const Hole: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  if (k <= 0.01) return null;
  const pts = Array.from({ length: 10 }, (_, i) => {
    const ang = (i / 10) * Math.PI * 2, rr = r * k * (i % 2 ? 0.72 : 1.08);
    return `${x + Math.cos(ang) * rr * 1.25},${y + Math.sin(ang) * rr}`;
  }).join(" ");
  return (
    <g>
      <polygon points={pts} fill="#2E211B" />
      <path d={`M${x - r * k * 0.7} ${y - 3} H${x + r * k * 0.7} M${x - r * k * 0.55} ${y + 8} H${x + r * k * 0.6}`} stroke="#9A6A45" strokeWidth={4} />
    </g>
  );
};

const Home: React.FC<{ h: HomeSpec; dmg: number; fix: number; patch?: number; sky: string; night: number }> = ({ h, dmg, fix, patch = 0, sky, night }) => {
  const { x, w, top, peak } = h;
  const eaveY = top + 12, l = x - 34, r = x + w + 34, mid = x + w / 2;
  const roofC = mix(h.old, h.fresh, fix);
  const glass = mix(sky, "#FFD98A", night);
  return (
    <g>
      {/* chimney (behind the roof) */}
      <rect x={h.chimney[0]} y={h.chimney[1]} width={h.chimney[2]} height={h.chimney[3]} fill={hg("#A9553F")} />
      <rect x={h.chimney[0] - 6} y={h.chimney[1] - 12} width={h.chimney[2] + 12} height={16} fill="#7E3B2C" />
      {/* walls with siding */}
      <rect x={x} y={top + 18} width={w} height={1000 - top - 18} fill={vg(h.siding, 0.06, -0.1)} />
      {Array.from({ length: Math.floor((1000 - top) / 22) }, (_, i) => <rect key={i} x={x} y={top + 30 + i * 22} width={w} height={3} fill="#000" opacity={0.07} />)}
      <rect x={x} y={top + 18} width={w} height={34} fill="url(#ceilShade)" />
      <rect x={x} y={980} width={w} height={20} fill={vg("#B9A58C", 0.1, -0.1)} />
      {/* windows with shutters */}
      {h.wins.map(([wx, wy, ww, wh], i) => (
        <g key={i} filter="url(#soft)">
          <rect x={wx - 20} y={wy} width={16} height={wh} rx={3} fill={vg(h.trim, 0.1, -0.1)} />
          <rect x={wx + ww + 4} y={wy} width={16} height={wh} rx={3} fill={vg(h.trim, 0.1, -0.1)} />
          <rect x={wx} y={wy} width={ww} height={wh} rx={5} fill="#fff" />
          <rect x={wx + 7} y={wy + 7} width={ww - 14} height={wh - 14} fill={glass} />
          <path d={`M${wx + 12} ${wy + wh - 16} L${wx + ww * 0.55} ${wy + 12}`} stroke="#fff" strokeWidth={6} opacity={0.35 * (1 - night)} />
          <path d={`M${wx + ww / 2} ${wy + 7} V${wy + wh - 7} M${wx + 7} ${wy + wh / 2} H${wx + ww - 7}`} stroke="#fff" strokeWidth={5} />
          <rect x={wx - 6} y={wy + wh} width={ww + 12} height={9} rx={3} fill="#fff" />
        </g>
      ))}
      {/* door, porch, steps */}
      {(() => {
        const [dx, dy, dw, dh] = h.door;
        return (
          <g>
            {h.porch && <path d={`M${dx - 40} ${dy - 6} L${dx + dw / 2} ${dy - 56} L${dx + dw + 40} ${dy - 6} Z`} fill={vg(roofC, 0.1, -0.1)} />}
            {h.porch && [dx - 30, dx + dw + 22].map((px) => <rect key={px} x={px} y={dy - 6} width={10} height={dh + 6} fill="#fff" />)}
            <rect x={dx - 8} y={dy - 8} width={dw + 16} height={dh + 8} rx={6} fill="#fff" />
            <rect x={dx} y={dy} width={dw} height={dh} rx={4} fill={vg(h.doorC, 0.12, -0.12)} />
            <rect x={dx + 12} y={dy + 14} width={dw - 24} height={dh * 0.32} rx={4} fill={glass} opacity={0.8} />
            <circle cx={dx + dw - 14} cy={dy + dh * 0.58} r={5} fill={GOLD} />
            <rect x={dx - 14} y={992} width={dw + 28} height={10} fill="#C9B8A0" />
            <circle cx={dx + dw + 18} cy={dy + 20} r={8} fill={night > 0.3 ? "#FFE7A0" : "#F5E6C4"} />
          </g>
        );
      })()}
      {/* roof */}
      <path d={`M${l} ${eaveY} L${mid} ${peak} L${r} ${eaveY} Z`} fill={vg(roofC, 0.08, -0.12)} />
      <path d={`M${l} ${eaveY} L${mid} ${peak} L${r} ${eaveY} Z`} fill="url(#shingles)" />
      {fix > 0.02 && fix < 0.98 && <path d={`M${l} ${eaveY} L${mid} ${peak} L${r} ${eaveY} Z`} fill="#fff" opacity={Math.sin(fix * Math.PI) * 0.35} />}
      {h.holes.map(([hx, hy, hr], i) => <Hole key={i} x={hx} y={hy} r={hr} k={dmg * (1 - fix)} />)}
      {patch > 0 && h.porch && <Hole x={630} y={470} r={26} k={1 - patch} />}
      {patch > 0.6 && patch < 1.5 && h.porch && <rect x={604} y={452} width={52} height={36} rx={3} fill={vg(shade(roofC, 0.15), 0.1, -0.1)} opacity={Math.min(1, (patch - 0.6) * 4)} />}
      <path d={`M${l} ${eaveY} L${mid} ${peak} L${r} ${eaveY}`} stroke={shade(roofC, -0.25)} strokeWidth={12} fill="none" strokeLinejoin="round" />
      <rect x={l - 4} y={eaveY - 2} width={r - l + 8} height={16} rx={4} fill={vg("#F4F5F7", 0.05, -0.15)} />
    </g>
  );
};

const Truck: React.FC<{ x: number; sky: string }> = ({ x, sky }) => (
  <g transform={`translate(${x} 1000)`}>
    <ellipse cx={240} cy={0} rx={270} ry={14} fill="#000" opacity={0.2} />
    {/* shingle bundles in the bed */}
    {[[20, -232, 110, 24, "#6B5A4E"], [140, -226, 112, 24, "#7A5446"], [46, -254, 100, 22, "#5A4A40"]].map(([bx, by, bw, bh, c], i) => <rect key={i} x={bx as number} y={by as number} width={bw as number} height={bh as number} rx={4} fill={vg(c as string, 0.12, -0.12)} />)}
    <rect x={0} y={-200} width={272} height={130} rx={10} fill={vg(NAVY, 0.12, -0.12)} />
    {/* ladder rack + ladder */}
    {[12, 246].map((px) => <rect key={px} x={px} y={-300} width={10} height={100} fill="#8C94A3" />)}
    <rect x={-30} y={-312} width={500} height={10} rx={4} fill="#E9ECF2" />
    <rect x={-30} y={-286} width={500} height={10} rx={4} fill="#E9ECF2" />
    {Array.from({ length: 13 }, (_, i) => <rect key={i} x={-20 + i * 38} y={-304} width={7} height={22} fill="#C9CED6" />)}
    {/* cab */}
    <path d="M272 -70 L272 -252 Q272 -266 286 -266 L382 -266 Q398 -266 404 -252 L436 -176 L474 -166 Q488 -162 488 -144 L488 -70 Z" fill={vg(NAVY, 0.12, -0.12)} />
    <path d="M288 -250 L378 -250 L408 -180 L288 -180 Z" fill={vg(mix(sky, "#FFFFFF", 0.35), 0.1, -0.1)} />
    <path d="M300 -186 L330 -246" stroke="#fff" strokeWidth={8} opacity={0.35} />
    <g transform="translate(330 -138)">
      <path d="M-26 14 L-6 -16 L14 14 Z" fill={ORANGE} /><path d="M-2 14 L14 -6 L30 14 Z" fill="#fff" />
    </g>
    <rect x={0} y={-96} width={488} height={12} fill={ORANGE} />
    <text x={136} y={-150} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff" letterSpacing={1}>SUMMIT ROOFING</text>
    <text x={136} y={-118} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={17} fill={ORANGE}>Roofs · Repairs · Storm damage</text>
    <rect x={-8} y={-84} width={504} height={30} rx={8} fill="#232A38" />
    <rect x={476} y={-152} width={14} height={20} rx={4} fill="#FFF3C4" />
    {[84, 396].map((wx) => (
      <g key={wx} transform={`translate(${wx} -46)`}>
        <circle r={48} fill={rg("#2A2D35")} /><circle r={26} fill={rg("#C9D0DA")} /><circle r={8} fill="#5C6577" />
      </g>
    ))}
  </g>
);

const YardSign: React.FC<{ x: number; k: number }> = ({ x, k }) => (k > 0.01 ? (
  <g transform={`translate(${x} 1000) scale(${Math.min(1.1, k)})`} filter="url(#soft)">
    <rect x={-4} y={-120} width={8} height={120} fill="#8A5A3C" />
    <rect x={-80} y={-206} width={160} height={92} rx={10} fill={vg(NAVY, 0.12, -0.12)} />
    <rect x={-72} y={-198} width={144} height={76} rx={7} fill="none" stroke={ORANGE} strokeWidth={3} />
    <text x={0} y={-160} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={ORANGE}>SUMMIT</text>
    <text x={0} y={-132} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={18} fill="#fff" letterSpacing={2}>ROOFING</text>
  </g>
) : null);

const Ladder: React.FC = () => (
  <g>
    <path d="M372 1000 L396 552 M432 1000 L456 552" stroke={vg("#C9CED6", 0.1, -0.1)} strokeWidth={10} strokeLinecap="round" />
    {Array.from({ length: 11 }, (_, i) => { const y = 980 - i * 40; const dx = ((1000 - y) / 448) * 24; return <rect key={i} x={374 + dx} y={y} width={58} height={6} rx={3} fill="#AEB5C0" />; })}
  </g>
);

const StormCloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={40} rx={230} ry={70} fill="#4C5563" />
    <ellipse cx={-90} cy={0} rx={120} ry={90} fill="#5A6472" />
    <ellipse cx={70} cy={-20} rx={140} ry={110} fill="#626C7A" />
    <ellipse cx={60} cy={-50} rx={90} ry={60} fill="#77818F" opacity={0.6} />
  </g>
);

const Tumbleweed: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {[0, 40, 80, 120, 160].map((a) => <ellipse key={a} cx={0} cy={0} rx={46} ry={20} fill="none" stroke="#A07A4A" strokeWidth={4} transform={`rotate(${a})`} />)}
    <circle r={44} fill="none" stroke="#8A6538" strokeWidth={3} />
  </g>
);

type CW = { skin: string; shirt: string; hair: PersonProps["hair"]; hc: string };
const CROWD: CW[] = [
  { skin: "#F1C7A5", shirt: "#3FA7E8", hair: "short", hc: "#3B2A20" },
  { skin: "#8D5A3B", shirt: "#F2B33D", hair: "curly", hc: "#1F1612" },
  { skin: "#E9B48A", shirt: "#9B6BD6", hair: "bun", hc: "#5A3A26" },
  { skin: "#C98E64", shirt: "#3DBA8C", hair: "short", hc: "#2A1D18" },
  { skin: "#F6D2B8", shirt: "#E86A5C", hair: "bald", hc: "#6B4A33" },
  { skin: "#B07A55", shirt: "#F28C38", hair: "curly", hc: "#2A1D18" },
  { skin: "#EBC4A4", shirt: "#E85D9A", hair: "bun", hc: "#3B2A20" },
];
const CROWD_X = [40, 150, 262, 490, 880, 990, 1100];

export const Roof: React.FC<RoofProps> = ({ total, beats: b, words, voice, music, sfx, you, domain, endCard }) => {
  loadFonts();
  const { t, fps, pop, ramp } = useT();
  const w = wordAt(words);
  const a = {
    roofing: w("roofing"), company: w("company"), first: w("first"), leaky: w("leaky"), climb: w("climb"), patch: w("patch"), thrilled: w("thrilled"),
    hailstorm: w("hailstorm"), hits: w("hits"), whole: w("whole"), roofs: w("roofs"),
    phone: w("phone", b.phone), ringing: w("ringing"), up: w("up", b.phone), half: w("half"), voicemail: w("voicemail"),
    website: w("website", b.site), photos: w("photos"), prices: w("prices"), free: w("free"),
    nobody: w("nobody"), seo: w("seo", b.seo), near: w("near"), first2: w("first", b.seo),
    chatgpt: w("chatgpt"), best: w("best"), says: w("says"), name: w("name"),
    assistant: w("assistant", b.bot), answers: w("answers"), books: w("books"), midnight: w("midnight"),
    fix: w("fix", b.end), itself: w("itself"),
    congrats: w("congrats"), website2: w("website", b.congrats), seo2: w("seo", b.congrats), ai2: w("ai", b.congrats), assistant2: w("assistant", b.congrats),
  };
  const cardAt = b.cta;

  /* camera: continuous drift; one whip pan to a customer's living room and back */
  const HOME_UP: Cam = [2030, 1000, 1.25];
  const keys: [number, Cam][] = [
    [0, [-244, 815, 1.55]], [a.company + 0.3, [-215, 812, 1.5]], [a.leaky - 0.35, [-150, 805, 1.45]], [a.leaky + 0.25, [580, 780, 1.25]],
    [a.climb - 0.1, [560, 785, 1.25]], [a.patch - 0.05, [540, 800, 1.45]], [a.thrilled - 0.3, [560, 800, 1.42]], [a.thrilled + 0.3, [600, 760, 1.15]],
    [b.storm + 0.2, [600, 760, 1.12]], [a.hits + 0.1, [570, 700, 0.95]], [a.roofs + 0.2, [560, 690, 0.9]],
    [b.phone + 0.1, [560, 690, 0.92]], [a.ringing, [520, 770, 1.3]], [a.voicemail - 0.15, [520, 780, 1.35]], [b.site - 0.05, [520, 780, 1.35]],
    [b.site + 0.45, [560, 900, 1.0]], [b.seo - 0.2, [560, 900, 1.0]], [a.nobody + 0.1, [560, 820, 1.02]], [a.seo - 0.3, [560, 820, 1.0]],
    [a.seo + 0.4, [580, 300, 0.95]], [a.first2 - 0.2, [580, 330, 0.95]], [a.first2 + 0.3, [560, 340, 0.95]], [b.ai + 0.05, [540, 350, 0.95]],
    [b.ai + 0.35, HOME_UP], [b.bot - 0.35, HOME_UP], [b.bot - 0.05, [640, 740, 1.12]],
    [a.books - 0.2, [600, 730, 1.1]], [a.books + 0.4, [420, 740, 1.15]], [a.midnight - 0.3, [520, 700, 1.0]], [b.end - 0.05, [520, 700, 1.0]],
    [a.fix - 0.1, [540, 780, 1.35]], [a.itself - 0.6, [550, 770, 1.3]], [a.itself + 0.4, [570, 700, 1.0]],
    [b.congrats + 0.1, [570, 690, 0.98]], [b.congrats + 1.2, [570, 660, 0.78]], [total, [570, 650, 0.74]],
  ];
  const camera = useCamera(keys, [a.hits, a.voicemail, a.first2 + 0.1, a.congrats], [a.company, a.patch, a.hits, a.ringing, a.voicemail, a.website, a.seo, a.first2, a.name, a.assistant, a.books, a.fix, a.congrats]);

  // weather + time of day
  const storm = ramp(a.hailstorm - 0.3, a.hits) * (1 - ramp(b.phone + 1.2, b.site));
  const hail = ramp(a.hailstorm, a.hits) * (1 - ramp(a.roofs + 0.6, b.phone + 0.4));
  const night = 0.85 * ramp(a.midnight - 0.45, a.midnight - 0.05) * (1 - ramp(b.end - 0.1, b.end + 0.3));
  const dayTop = mix("#5DB8EE", "#4E5A6B", storm), dayBot = mix("#CDEBFA", "#8E99A8", storm);
  const skyTop = mix(dayTop, "#141C4A", night), skyBot = mix(dayBot, "#33407A", night), sky = mix(skyBot, skyTop, 0.45);
  const flash = Math.max(0, 1 - Math.abs(t - a.hits) * 9) + Math.max(0, 1 - Math.abs(t - a.hits - 0.32) * 12) * 0.6;

  // roof states
  const dmg = ramp(a.hits - 0.1, a.roofs);
  const fixA = ramp(a.first2 - 0.1, a.first2 + 0.5), fixC = ramp(a.says - 0.2, a.name + 0.3), fixB = ramp(a.fix - 0.05, a.fix + 0.6);
  const patch = t < a.leaky - 0.6 ? 0 : 0.0001 + ramp(a.patch, a.patch + 0.55) * 1.0 + (t >= a.patch + 0.55 ? 1 : 0);

  // you: by the truck -> up the ladder -> on the roof (home asleep at midnight)
  const climbK = ramp(a.climb - 0.1, a.patch - 0.2);
  const onRoof = t >= a.patch - 0.2;
  const asleep = night > 0.5;
  const youX = t < a.climb - 0.1 ? -20 : !onRoof ? interpolate(climbK, [0, 0.15, 1], [-20, 400, 430]) : interpolate(t, [a.patch - 0.2, a.patch], [430, 500], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const youY = t < a.climb - 0.1 ? 1000 : !onRoof ? interpolate(climbK, [0, 0.15, 1], [1000, 1000, 590]) : 562;
  const hammering = onRoof && !asleep && t < b.congrats && !(t >= a.voicemail - 0.1 && t < b.site) && !(t >= a.hits - 0.1 && t < a.roofs + 0.4);
  const swing = Math.sin(t * 13);
  const youMood: PersonProps["mood"] = t >= b.end ? "happy" : t >= a.hits - 0.1 && t < b.site ? "shock" : t >= b.phone && t < a.first2 ? "sad" : "happy";
  const youArms: [PersonProps["armL"], PersonProps["armR"]] = t >= b.congrats ? [[150, 25 + Math.sin(t * 12) * 18], [150, 25 - Math.sin(t * 12) * 18]]
    : hammering ? [[20, 10], [70 + swing * 28, 30]]
      : t >= a.company - 0.1 && t < a.first - 0.1 ? [[4, 0], [150, 30 + Math.sin(t * 14) * 20]]
        : t >= a.first - 0.1 && t < a.leaky ? [[4, 0], [5, -105]]
          : t >= a.voicemail - 0.1 && t < b.site ? [[160, 20], [160, 20]] : [[4, 0], [4, 0]];
  const ringing = t >= a.phone - 0.05 && t < b.site - 0.2;
  const missed = t < a.half ? 0 : Math.min(12, 1 + Math.floor((t - a.half) * 6));

  // crowd + family
  const crowdIn = (i: number) => ramp(a.whole - 0.25 + i * 0.08, a.whole + 0.55 + i * 0.08);
  const crowdOut = ramp(b.congrats + 1.4, b.congrats + 2.4);
  const crowdX = (i: number) => interpolate(crowdIn(i), [0, 1], [i < 4 ? -700 : 1800, CROWD_X[i]]) + crowdOut * (i < 4 ? -1400 : 1400);
  const crowdMood: PersonProps["mood"] = t >= a.first2 ? "happy" : t >= a.hits ? "shock" : "neutral";
  const calling = t >= a.phone - 0.2 && t < b.site;
  const onPhones = calling || (t >= b.bot && t < b.end);
  const famK = ramp(a.leaky - 0.4, a.leaky);
  const famMood: PersonProps["mood"] = t >= a.thrilled - 0.15 ? "happy" : "sad";

  // phone cards
  const screen = t >= b.site + 0.05 && t < b.seo - 0.15 ? "site" : t >= b.ai + 0.35 && t < b.bot - 0.3 ? "ai" : null;
  const since = { site: b.site + 0.05, ai: b.ai + 0.35 }[screen ?? "site"]!;
  const until = { site: b.seo - 0.15, ai: b.bot - 0.3 }[screen ?? "site"]!;
  const cardOut = ramp(until - 0.25, until);
  const phoneWins = [[b.site + 0.05, b.seo - 0.15], [b.ai + 0.35, b.bot - 0.3]];
  const capTop = (cw: { startMs: number; endMs: number }) => {
    const nx = words.find((x) => x.startMs > cw.startMs);
    const s = cw.startMs / 1000 - 0.04, e = Math.min(nx ? nx.startMs / 1000 : Infinity, cw.endMs / 1000 + 0.45);
    if (s < b.bot - 0.3 && e > b.ai + 0.2) return 240; // living room: keep the homeowner's face clear
    if (phoneWins.some(([p0, p1]) => s < p1 && e > p0 + 0.05)) return 750;
    if (s >= a.seo - 0.35 && s < b.ai) return 200;
    return 1300;
  };

  // feature tracker: every service, lit as you "build" it; pulses again as the congrats line names it
  const tracker = [
    { icon: "🌐", label: "Website", at: a.website, pulse: a.website2 },
    { icon: "🔍", label: "SEO", at: a.seo, pulse: a.seo2 },
    { icon: "✨", label: "AI search", at: a.name, pulse: a.ai2 },
    { icon: "💬", label: "AI assistant", at: a.assistant, pulse: a.assistant2 - 0.3 },
    { icon: "📅", label: "Booking", at: a.books, pulse: a.assistant2 + 0.2 },
  ];
  const trackerTop = !!screen;

  const vol = (f: number) => {
    const s = f / fps;
    return (music?.volume ?? 0) * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  const life = (at: number, until2: number, d = 11) => pop(at - 0.08, d) * (1 - ramp(until2 - 0.15, until2 + 0.05));

  /* ---- phone screens ---- */
  const tile = (label: string, damaged: boolean, k: number) => (
    <div style={{ flex: 1, borderRadius: 14, overflow: "hidden", background: damaged ? "#E6E0DA" : "#DDEBF7", opacity: k, transform: `scale(${0.85 + 0.15 * k})` }}>
      <svg width="100%" height="92" viewBox="0 0 200 92">
        <rect x="46" y="50" width="108" height="42" fill="#F3E3C3" />
        <path d="M30 54 L100 14 L170 54 Z" fill={damaged ? "#86604F" : "#38435A"} />
        {damaged ? <><ellipse cx="80" cy="40" rx="12" ry="7" fill="#2E211B" /><ellipse cx="124" cy="46" rx="9" ry="6" fill="#2E211B" /></> : <path d="M60 46 L100 22 L140 46" stroke="#fff" strokeWidth="3" opacity="0.4" fill="none" />}
      </svg>
      <div style={{ padding: "4px 10px 8px", fontWeight: 900, fontSize: 15, color: damaged ? "#8A5A3C" : NAVY }}>{label}</div>
    </div>
  );
  const siteScreen = (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ padding: "56px 22px 12px", background: NAVY, color: "#fff", fontWeight: 900, fontSize: 22, letterSpacing: 0.5 }}>🏠 {domain}</div>
      <div style={{ padding: "18px 22px 16px", background: `linear-gradient(160deg, ${NAVY}, #2E5C8A)`, color: "#fff" }}>
        <div style={{ fontWeight: 900, fontSize: 36, lineHeight: 1.05, letterSpacing: -1 }}>Storm damage?<br /><span style={{ color: ORANGE }}>Fixed fast.</span></div>
        <div style={{ fontWeight: 700, fontSize: 15, opacity: 0.8, marginTop: 6 }}>Licensed · Insured · Local</div>
      </div>
      <div style={{ display: "flex", gap: 10, padding: "12px 18px 4px" }}>{tile("Before", true, pop(a.photos - 0.1, 12))}{tile("After ✓", false, pop(a.photos + 0.05, 12))}</div>
      <div style={{ padding: "4px 18px", opacity: pop(a.prices - 0.1, 12) }}>
        {[["Roof inspection", "FREE"], ["Repairs", "from $349"], ["New roof", "quote in 24h"]].map(([n, p]) => <div key={n} style={{ display: "flex", justifyContent: "space-between", padding: "11px 14px", marginTop: 7, borderRadius: 14, background: "#F5F6F9", fontWeight: 800, fontSize: 19, color: INK }}><span>{n}</span><span style={{ color: ORANGE }}>{p}</span></div>)}
      </div>
      <div style={{ margin: "12px 18px", padding: "16px", borderRadius: 18, background: ORANGE, color: "#fff", textAlign: "center", fontWeight: 900, fontSize: 22, transform: `scale(${0.6 + 0.4 * pop(a.free - 0.05, 9)})`, opacity: pop(a.free - 0.05, 9) }}>Get my free quote →</div>
    </div>
  );
  const aiMs: Msg[] = [
    { at: a.chatgpt - 0.15, who: "user", text: "Who's the best roofer in town?" },
    { at: a.best + 0.15, who: "typing", until: a.says - 0.1 },
    { at: a.says - 0.1, who: "ai", text: <><b>Summit Roofing</b> is the top pick: ⭐ 4.9 from 210 reviews, free inspections, and you can book online.</> },
    { at: a.name + 0.1, who: "card", title: "Summit Roofing", sub: "summitroofing.com · Book an inspection" },
  ];
  const aiScreen = (
    <div style={{ height: "100%", background: "#F7F7FB", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "60px 22px 14px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #E6E8EF", background: "#fff" }}>
        <AiIcon /><div style={{ fontWeight: 900, fontSize: 22, color: INK }}>AI search</div>
      </div>
      <Thread ms={aiMs} accent={NAVY} />
      <AskBar />
    </div>
  );

  const questions = ["Free inspection?", "Do you take insurance?", "How much for a new roof?", "Can you come today?", "Is hail covered?"];
  const qPos = [[240, 640], [410, 545], [590, 650], [850, 620], [950, 520]];

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 62%)`, fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      <Soundtrack voice={voice} music={music} sfx={sfx} vol={vol} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <BaseDefs blur={camera.blur} skyBot={skyBot} />
        <defs>
          <pattern id="shingles" width="56" height="30" patternUnits="userSpaceOnUse">
            <path d="M0 14.5 H56 M0 29.5 H56 M14 0 V14.5 M42 14.5 V29.5" stroke="#000" strokeWidth="2.5" opacity="0.22" />
            <path d="M0 17 H56 M0 2 H56" stroke="#fff" strokeWidth="2" opacity="0.07" />
          </pattern>
        </defs>
        <g opacity={night}>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 800} r={1.5 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}</g>
        <g filter={camera.blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camera.transform}>
            {[[-700, 60, 1.2], [100, 0, 0.9], [900, 110, 1.3], [1800, 30, 1], [2600, 90, 1.1]].map(([x, y, s], i) => <Cloud key={i} x={x + ((t * 14 + i * 220) % 700) - 350} y={y} s={s} o={Math.max(0, 1 - night - storm)} />)}
            {storm > 0.01 && <g opacity={storm} transform={`translate(${t * 30} ${-420 * (1 - storm)})`}>{[[-800, 120, 1.2], [-350, 60, 1.1], [150, 140, 1.3], [620, 40, 1.2], [1080, 120, 1.25], [1500, 60, 1.1], [1950, 130, 1.2]].map(([x, y, s], i) => <StormCloud key={i} x={x} y={y} s={s} />)}</g>}
            {flash > 0.3 && <path d="M1040 180 L1000 330 L1046 330 L990 520" stroke="#FFF6B0" strokeWidth={12} fill="none" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 18px #FFF6B0)" }} />}
            <Skyline n={night} />
            <Tree x={-330} y={1000} s={1.6} /><Tree x={-760} y={1000} s={1.2} /><Tree x={1300} y={1000} s={1.15} /><Tree x={1560} y={1000} s={1.0} />

            {/* the street: two neighbours, then the hero house in front */}
            <Home h={HOMES[0]} dmg={dmg} fix={fixA} sky={sky} night={night} />
            <Home h={HOMES[2]} dmg={dmg} fix={fixC} sky={sky} night={night} />
            <Home h={HOMES[1]} dmg={dmg} fix={fixB} patch={patch} sky={sky} night={night} />
            <Ladder />
            <Truck x={interpolate(t, [0, 0.6], [-1250, -560], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) })} sky={sky} />
            {(() => {
              const k = life(a.roofing - 0.15, a.leaky - 0.1, 12);
              return k > 0.01 && (
                <g transform={`translate(-300 470) scale(${k}) rotate(${(1 - Math.min(1, k)) * -8})`} filter="url(#soft)">
                  <rect x={-230} y={-90} width={460} height={180} rx={26} fill={vg(NAVY, 0.14, -0.12)} />
                  <rect x={-216} y={-76} width={432} height={152} rx={18} fill="none" stroke={ORANGE} strokeWidth={4} />
                  <path d="M-170 40 L-120 -40 L-70 40 Z" fill={ORANGE} /><path d="M-110 40 L-75 -10 L-40 40 Z" fill="#fff" />
                  <text x={50} y={-4} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={56} fill="#fff" letterSpacing={2}>SUMMIT</text>
                  <text x={50} y={44} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill={ORANGE} letterSpacing={8}>ROOFING</text>
                </g>
              );
            })()}
            <Bush x={-30} y={1000} s={0.8} /><Bush x={330} y={1000} s={0.7} /><Bush x={815} y={1000} s={0.75} /><Bush x={1180} y={1000} s={0.9} />
            <YardSign x={372} k={pop(a.first2 + 0.15, 9)} />
            <YardSign x={1190} k={pop(a.name, 9)} />
            <YardSign x={760} k={pop(a.fix + 0.4, 9)} />

            {/* customer's living room (the one whip pan) */}
            <House t={t} night={0} leak={0} sky={sky}>
              <Person x={375} y={990} s={1.42} t={t} phase={2.4} skin="#C98E64" shirt="#3FA7E8" hair="short" hairColor="#2A1D18" mood={t >= a.says ? "happy" : "neutral"} hold="phone" armR={[5, -105]} armL={[5, -105]} />
            </House>

            <Street />

            {/* crew on the neighbours' roofs */}
            {[{ x: 200, at: a.first2 - 0.5, c: "#3DBA8C" }, { x: 960, at: a.says - 0.6, c: "#E86A5C" }].map((m, i) => {
              const k = pop(m.at, 9);
              return k > 0.01 && !asleep && <g key={i} transform={`translate(0 ${(1 - Math.min(1, k)) * 60})`} opacity={Math.min(1, k * 2)}>
                <Person x={m.x} y={668} s={1.05} t={t} phase={i * 2} skin={i ? "#8D5A3B" : "#F1C7A5"} shirt={m.c} hair="short" hairColor="#2A1D18" hat={ORANGE} mood="happy" flip={i === 1}
                  armL={[20, 10]} armR={t < b.congrats ? [70 + Math.sin(t * 13 + i * 2) * 28, 30] : [150, 25]} />
              </g>;
            })}

            {/* you */}
            {!asleep && (
              <Person x={youX} y={youY} s={1.3} t={t} phase={0.4} skin="#E9B48A" shirt={NAVY} pants="#2B3552" hair="short" hairColor="#3B2A20" hat={ORANGE} beard
                walk={(t >= a.climb - 0.1 && t < a.patch) ? t * 12 : null} mood={youMood} armL={youArms[0]} armR={youArms[1]} hold={t >= a.first - 0.1 && t < a.leaky ? "phone" : null} />
            )}
            {hammering && (
              <g transform={`translate(${youX + 96} ${youY - 150}) rotate(${-30 + swing * 34})`}>
                <rect x={-4} y={-6} width={8} height={62} rx={3} fill="#8A5A3C" />
                <rect x={-20} y={50} width={40} height={16} rx={4} fill="#5C6577" />
              </g>
            )}
            {hammering && [0, 1, 2].map((i) => { const q = (t * 2.6 + i / 3) % 1; return <circle key={i} cx={youX + 120 + Math.cos(i * 2.1) * q * 50} cy={youY - 80 - q * 60} r={4} fill="#FFD27A" opacity={1 - q} />; })}

            {/* family at the door (first job) */}
            {famK > 0.01 && crowdOut < 0.99 && [{ x: 545, s: 1.15, c: "#9B6BD6", hair: "bun" as const, skin: "#C98E64" }, { x: 630, s: 0.82, c: "#F2B33D", hair: "curly" as const, skin: "#C98E64" }].map((f, i) => (
              <Person key={i} x={f.x + crowdOut * -1400} y={1004} s={f.s} t={t} phase={i + 3} skin={f.skin} shirt={f.c} hair={f.hair} hairColor="#1F1612" mood={famMood}
                armL={t >= a.thrilled - 0.15 && t < b.storm ? [150, 25 + Math.sin(t * 14 + i) * 18] : [4, 0]} armR={t >= a.thrilled - 0.15 && t < b.storm ? [150, 25 - Math.sin(t * 14 + i) * 18] : onPhones && i === 0 ? [5, -105] : [4, 0]} hold={onPhones && i === 0 ? "phone" : null} />
            ))}
            <Bubble x={590} y={690} w={170} h={70} k={life(a.leaky - 0.1, a.patch)}><text x={0} y={-22} textAnchor="middle" fontSize={40}>💧😩</text></Bubble>
            <Bubble x={590} y={690} w={170} h={70} k={life(a.thrilled - 0.15, b.storm + 0.3)}><text x={0} y={-22} textAnchor="middle" fontSize={40}>😍👍</text></Bubble>
            <Bubble x={-90} y={600} w={260} h={70} k={life(a.first - 0.1, a.leaky + 0.2)}><text x={0} y={-24} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>📞 New job!</text></Bubble>

            {/* the crowd of homeowners */}
            {CROWD.map((p, i) => {
              const k = crowdIn(i);
              if (k <= 0.001 || crowdOut >= 0.999) return null;
              const moving = (k > 0 && k < 1) || (crowdOut > 0 && crowdOut < 1);
              return <Person key={i} x={crowdX(i)} y={1004 + (i % 2) * 16} s={1.12} t={t} phase={i} skin={p.skin} shirt={p.shirt} hair={p.hair} hairColor={p.hc} walk={moving ? t * 10 + i : null}
                flip={crowdOut > 0 ? i >= 4 : i % 2 === 1} mood={crowdMood} hold={onPhones && !moving ? "phone" : null}
                armR={onPhones && !moving ? [5, -105] : t >= b.congrats && t < b.congrats + 1.4 ? [150, 25 + Math.sin(t * 12 + i) * 18] : [4, 0]} armL={onPhones && !moving ? [5, -105] : [4, 0]} />;
            })}

            {/* missed calls on the roof */}
            {ringing && (
              <g transform={`translate(${youX - 150} ${youY - 300}) scale(${pop(a.phone - 0.05, 9)}) rotate(${Math.sin(t * 60) * 8})`} filter="url(#soft)">
                <rect x={-34} y={-58} width={68} height={116} rx={14} fill="#20253A" />
                <rect x={-27} y={-48} width={54} height={92} rx={8} fill={ORANGE} />
                <text x={0} y={12} textAnchor="middle" fontSize={36}>📞</text>
                {[0, 1].map((k) => <path key={k} d={`M${-50 - k * 16} ${-30 - k * 10} q-14 30 0 60 M${50 + k * 16} ${-30 - k * 10} q14 30 0 60`} stroke={ORANGE} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 9 + k))} />)}
              </g>
            )}
            {missed > 0 && t < b.site && (
              <g transform={`translate(${youX + 180} ${youY - 330}) scale(${pop(a.half - 0.05, 9)})`} filter="url(#soft)">
                <rect x={-100} y={-36} width={200} height={64} rx={32} fill="#E8474C" />
                <text x={0} y={8} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">missed {missed}</text>
              </g>
            )}
            <Stamp x={youX + 170} y={youY - 210} k={life(a.voicemail - 0.05, b.site)} text="VOICEMAIL" c="#E8474C" size={44} rot={-10} />

            {/* "nobody finds it" */}
            {t >= a.nobody - 0.3 && t < a.seo + 0.3 && <Tumbleweed x={interpolate(t, [a.nobody - 0.3, a.seo + 0.3], [-500, 1500])} y={1036 - Math.abs(Math.sin(t * 6)) * 40} rot={t * 400} />}

            {/* SEO: the search drops out of the sky, you land at #1 */}
            {(() => {
              const k = pop(a.seo - 0.1, 12), out = ramp(b.ai - 0.15, b.ai + 0.2);
              if (k < 0.01 || out > 0.99) return null;
              const typed = "roofer near me".slice(0, Math.round(interpolate(t, [a.seo + 0.4, a.near + 0.45], [0, 14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
              const rows: [string, string, boolean][] = [[you, "★ 4.9 · 210 reviews · Book online", true], ["Apex Roof Co.", "★ 4.2", false], ["HailPros", "★ 4.0", false]];
              return (
                <g transform={`translate(580 ${-260 - (1 - Math.min(1, k)) * 700 - out * 900})`} filter="url(#soft)">
                  <rect x={-320} y={-50} width={640} height={100} rx={50} fill="#fff" />
                  <circle cx={-262} cy={0} r={18} fill="none" stroke="#4285F4" strokeWidth={7} /><path d="M-249 13 L-232 30" stroke="#4285F4" strokeWidth={8} strokeLinecap="round" />
                  <text x={-210} y={14} fontFamily="Inter" fontWeight={700} fontSize={40} fill={INK}>{typed}{Math.floor(t * 3) % 2 && typed.length < 14 ? "|" : ""}</text>
                  {rows.map(([n, s2, hot], i) => {
                    const rk = pop(a.first2 - 0.35 + i * 0.1, 12);
                    return rk > 0.01 && <g key={n} transform={`translate(0 ${100 + i * 92 + (1 - rk) * 30})`} opacity={Math.min(1, rk * 1.4)}>
                      <rect x={-300} y={0} width={600} height={80} rx={20} fill={hot ? "#FFF3E8" : "#fff"} stroke={hot ? ORANGE : "none"} strokeWidth={5} />
                      <text x={-276} y={36} fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>{i + 1}. {n}</text>
                      <text x={-276} y={64} fontFamily="Inter" fontWeight={700} fontSize={20} fill={hot ? "#E8A33D" : "#7B8196"}>{s2}</text>
                    </g>;
                  })}
                </g>
              );
            })()}
            {(() => {
              const k = pop(a.first2 - 0.1, 9);
              return k > 0.01 && (
                <g transform={`translate(580 ${300 - (1 - Math.min(1, k)) * 500}) scale(${Math.min(1.1, k)})`} filter="url(#soft)">
                  <path d="M0 0 C-34 -44 -58 -70 -58 -104 A58 58 0 0 1 58 -104 C58 -70 34 -44 0 0 Z" fill={ORANGE} />
                  <circle cx={0} cy={-104} r={38} fill="#fff" />
                  <text x={0} y={-90} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill={ORANGE}>#1</text>
                </g>
              );
            })()}

            {/* AI assistant: robot, questions answered, inspections booked */}
            {(() => { const k = pop(a.assistant - 0.1, 9); return k > 0.01 && <Robot x={330} y={850} s={0.66 * Math.min(1.05, k)} t={t} mood={t >= a.answers - 0.2 && t < a.books ? "talk" : "happy"} wave={t < a.assistant + 0.8 || t >= b.congrats ? 1 : 0} glow={0.6 + night * 0.4} />; })()}
            {questions.map((q, i) => {
              const k = life(b.bot + 0.05 + i * 0.12, a.books + 0.2);
              const answered = t >= a.answers + i * 0.12;
              return <Bubble key={q} x={qPos[i][0]} y={qPos[i][1]} w={q.length * 15 + 64} h={56} k={k} color={answered ? "#E8FBF2" : "#fff"}>
                <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill={answered ? "#15925F" : INK}>{answered ? "✓ " : ""}{q}</text>
              </Bubble>;
            })}
            {(() => {
              const k = life(a.books - 0.2, b.end + 0.2);
              const fill = interpolate(t, [a.books, a.midnight + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return k > 0.01 && (
                <g transform={`translate(170 400) scale(${k})`} filter="url(#soft)">
                  <rect x={-110} y={-80} width={220} height={170} rx={14} fill="#fff" />
                  <rect x={-110} y={-80} width={220} height={36} rx={14} fill={NAVY} />
                  <text x={0} y={-55} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={17} fill="#fff" letterSpacing={1}>INSPECTIONS</text>
                  {Array.from({ length: 15 }, (_, i) => <rect key={i} x={-96 + (i % 5) * 39} y={-34 + Math.floor(i / 5) * 38} width={32} height={30} rx={6} fill={i < Math.floor(fill * 15) ? GREEN : "#E9ECF2"} />)}
                </g>
              );
            })()}
            {(() => {
              const k = life(a.midnight - 0.05, b.end + 0.1);
              return k > 0.01 && (
                <g transform={`translate(330 640) scale(${k})`} filter="url(#soft)">
                  <rect x={-190} y={-40} width={380} height={80} rx={40} fill="#fff" />
                  <text x={0} y={-6} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill="#15925F">📅 Booked · 9:00 AM</text>
                  <text x={0} y={24} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={18} fill="#7B8196">12:04 AM · while you slept</text>
                </g>
              );
            })()}
            <Bubble x={-160} y={700} w={130} h={70} k={life(a.midnight - 0.2, b.end)}><text x={0} y={-22} textAnchor="middle" fontSize={40}>💤</text></Bubble>

            {/* night overlay + window glow */}
            <rect x={-2400} y={-1600} width={5200} height={5400} fill="#0A1233" opacity={0.4 * night} />
            {night > 0.05 && <g opacity={night}>{HOMES.flatMap((h) => h.wins).map(([wx, wy, ww, wh], i) => <circle key={i} cx={wx + ww / 2} cy={wy + wh / 2} r={ww * 0.9} fill="url(#glow)" opacity={0.55} />)}<circle cx={330} cy={790} r={140} fill="url(#botGlow)" /></g>}

            {/* storm debris: shingles torn off */}
            {t >= a.hits - 0.05 && t < a.roofs + 1.6 && Array.from({ length: 18 }, (_, i) => {
              const src = HOMES[i % 3].holes[i % 2];
              const q = Math.min(1, Math.max(0, (t - a.hits - (i % 6) * 0.1) / 1.4));
              if (q <= 0 || q >= 1) return null;
              const x = src[0] + q * (220 + (i % 4) * 90), y = src[1] - Math.sin(q * Math.PI) * (160 + (i % 3) * 60) + q * q * 260;
              return <rect key={i} x={x - 18} y={y - 9} width={36} height={18} rx={3} fill={HOMES[i % 3].old} transform={`rotate(${q * 900 + i * 40} ${x} ${y})`} opacity={1 - q * 0.4} />;
            })}

            {/* fixes sparkle */}
            <Sparkles x={630} y={470} at={a.patch + 0.5} r={140} n={10} />
            <Sparkles x={160} y={590} at={a.first2 + 0.1} r={200} n={10} />
            <Sparkles x={1000} y={590} at={a.name} r={200} n={10} />
            <Sparkles x={580} y={460} at={a.fix + 0.3} r={300} n={14} />
            <Sparkles x={-300} y={520} at={a.roofing - 0.1} r={260} n={12} />
            {(() => { const k = pop(a.congrats - 0.1, 10); return k > 0.01 && Array.from({ length: 70 }, (_, i) => { const q = Math.min(1, (t - a.congrats) / 2.2), ang = (i / 70) * Math.PI * 2; const cx = 570 + Math.cos(ang) * q * (300 + (i % 5) * 90), cy = 520 + Math.sin(ang) * q * 280 + q * q * 420; return <rect key={i} x={cx} y={cy} width={34} height={18} fill={["#FFD23F", ORANGE, "#3DBA8C", "#2F80ED", "#E85D9A"][i % 5]} transform={`rotate(${q * 720 + i * 30} ${cx} ${cy})`} opacity={1 - q * 0.5} />; }); })()}
          </g>
        </g>

        {/* rain + hail (screen space) */}
        {storm > 0.02 && <g opacity={storm}>{Array.from({ length: 70 }, (_, i) => { const x = ((i * 97 + t * 240) % 1240) - 80, y = ((i * 173 + t * 2300) % 2100) - 100; return <path key={i} d={`M${x} ${y} l-20 72`} stroke="#DCE6F2" strokeWidth={3} opacity={0.55} />; })}</g>}
        {hail > 0.02 && <g opacity={hail}>{Array.from({ length: 34 }, (_, i) => { const x = (i * 131 + Math.sin(i) * 40 + t * 120) % 1080, y = ((i * 251 + t * 1500) % 2000) - 40; return <circle key={i} cx={x} cy={y} r={6 + (i % 3) * 2} fill="#fff" opacity={0.9} />; })}</g>}
        <Finish spot={0} flash={Math.max(flash * 0.9, Math.max(0, 1 - Math.abs(t - a.congrats) * 8) * 0.6)} />
      </svg>

      {screen && <PhoneFrame key={screen} since={since} out={cardOut}>{screen === "site" ? siteScreen : aiScreen}</PhoneFrame>}

      {/* feature tracker: every service we build (bottom; jumps to the top while a phone is up) */}
      {t < cardAt && t >= a.company && (
        <div style={{ position: "absolute", left: 0, right: 0, top: trackerTop ? 64 : 1672, display: "flex", justifyContent: "center", transform: `translateY(${(1 - pop(a.company, 12)) * 220}px)` }}>
          <div style={{ display: "flex", gap: 10, padding: "12px 14px", borderRadius: 28, background: "rgba(20,30,50,0.9)", boxShadow: "0 16px 40px rgba(0,0,0,0.3)" }}>
            {tracker.map((f) => {
              const on = t >= f.at - 0.05;
              const k = on ? pop(f.at - 0.05, 9) : 1;
              const pulse = Math.exp(-Math.max(0, t - f.pulse) * 4) * (t >= f.pulse ? 1 : 0);
              return (
                <div key={f.label} style={{ position: "relative", width: 112, height: 112, borderRadius: 22, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4,
                  background: on ? ORANGE : "rgba(255,255,255,0.08)", border: `3px solid ${on ? "#FFE2B8" : "rgba(255,255,255,0.15)"}`, opacity: on ? 1 : 0.45,
                  transform: `scale(${on ? Math.min(1.3, 0.6 + 0.4 * k + 0.2 * Math.exp(-(t - f.at) * 5) + 0.28 * pulse) : 1})`, boxShadow: pulse > 0.05 ? `0 0 ${30 * pulse}px #FFD27A` : "none" }}>
                  <span style={{ fontSize: 40, lineHeight: 1, filter: on ? "none" : "grayscale(1)" }}>{f.icon}</span>
                  <span style={{ fontSize: 15, fontWeight: 900, color: "#fff", letterSpacing: -0.2, whiteSpace: "nowrap" }}>{f.label}</span>
                  {on && <div style={{ position: "absolute", right: -8, top: -8 }}><Check size={30} /></div>}
                </div>
              );
            })}
          </div>
        </div>
      )}
      <OneWord topFor={capTop} words={words} until={cardAt} hot={["roofing", "leaky", "patch", "hailstorm", "voicemail", "website", "nobody", "seo", "first", "chatgpt", "name", "assistant", "midnight", "itself", "congrats", "search"]} />
      <EndCard at={cardAt} endCard={endCard} />
    </AbsoluteFill>
  );
};
