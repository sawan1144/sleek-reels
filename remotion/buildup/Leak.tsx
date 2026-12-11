import { AbsoluteFill, Easing, interpolate } from "remotion";
import { BotFace, Bubble, Bush, Cloud, GOLD, GREEN, hg, INK, mix, OneWord, Palm, Person, PhoneGlyph, RED, rg, Robot, shade, Tree, useT, vg, type PersonProps } from "./kit";
import { loadFonts } from "../fonts";
import { House, Skyline } from "./Steal";
import { AiIcon, AskBar, BaseDefs, BotHeader, Chip, EndCard, Features, Finish, PhoneFrame, SearchBar, SeoIcon, Soundtrack, Sparkles, Stamp, Street, Thread, TopPill, useCamera, wordAt, type Cam, type Msg, type ReelProps } from "./parts";

/**
 * "This plumber fixes leaks all day... but his business has the biggest leak in town."
 * Dave's business is a giant bucket of money: every missed call, missed Google search and missed AI answer
 * punches a hole in it. Website + SEO + AI search + AI assistant patch the holes.
 */
export type LeakProps = ReelProps;

const NAVY = "#1E3A5F";
const BLUE = "#2F80ED";
const HOLES: [number, number, number][] = [[1012, 850, -1], [1100, 884, 0], [1188, 842, 1]]; // x, y, spray direction

const Coin: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <ellipse rx={17} ry={17} fill={shade(GOLD, -0.25)} />
    <ellipse rx={15} ry={15} fill={rg(GOLD)} />
    <text x={0} y={6} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={17} fill={shade(GOLD, -0.35)}>$</text>
  </g>
);

const Bandaid: React.FC<{ x: number; y: number; k: number; rot: number }> = ({ x, y, k, rot }) => k > 0.01 ? (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} filter="url(#soft)">
    <rect x={-56} y={-20} width={112} height={40} rx={20} fill={vg("#F2C79B", 0.12, -0.08)} />
    <rect x={-20} y={-15} width={40} height={30} rx={6} fill="#E7B486" />
    {[[-40, -6], [-34, 6], [34, -6], [40, 6]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={2.4} fill="#C9935F" />)}
  </g>
) : null;

/* Dave's job site: a kitchen with his legs sticking out from under the sink. */
const Kitchen: React.FC<{ t: number; sky: string; spray: number; ring: boolean; glow: number; wiggle: number }> = ({ t, sky, spray, ring, glow, wiggle }) => {
  const knee = Math.sin(t * 2.2) * 6 + wiggle * Math.sin(t * 18) * 14;
  return (
    <g>
      <path d="M-50 478 L350 290 L750 478 Z" fill={vg("#D9534F", 0.06, -0.12)} />
      <path d="M-50 478 L350 290 L750 478" stroke="#A93C39" strokeWidth={14} fill="none" strokeLinejoin="round" />
      <rect x={0} y={470} width={700} height={530} fill={vg("#EAF3F0", 0.04, -0.06)} />
      <rect x={150} y={690} width={490} height={100} fill="url(#backsplash)" />
      <rect x={0} y={470} width={700} height={40} fill="url(#ceilShade)" />
      <rect x={0} y={985} width={700} height={15} fill="url(#tiles)" />
      {/* window */}
      <g filter="url(#soft)">
        <rect x={40} y={560} width={170} height={170} rx={8} fill="#fff" />
        <rect x={50} y={570} width={150} height={150} fill={sky} />
        <path d="M125 570 V720 M50 645 H200" stroke="#fff" strokeWidth={7} />
      </g>
      {/* upper cabinets */}
      <rect x={260} y={500} width={380} height={110} rx={6} fill={vg("#7FB7A4", 0.1, -0.1)} />
      {[260, 387, 514].map((x) => <rect key={x} x={x + 8} y={508} width={110} height={94} rx={5} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />)}
      {/* counter, sink, tap */}
      <rect x={140} y={786} width={510} height={22} rx={5} fill={vg("#D8CBB8", 0.12, -0.1)} />
      <ellipse cx={290} cy={790} rx={86} ry={8} fill="#9AA4B5" />
      <path d="M290 786 V730 Q290 712 312 712 H330" stroke="#B5BECC" strokeWidth={10} fill="none" strokeLinecap="round" />
      {/* under-sink cabinet, doors open */}
      <rect x={150} y={808} width={280} height={177} fill="#2A2420" />
      <path d="M300 830 V880 Q300 905 280 905 Q258 905 258 885" stroke="#9AA4B5" strokeWidth={12} fill="none" />
      <path d="M150 808 L104 826 L104 975 L150 985 Z" fill={vg("#7FB7A4", 0.08, -0.12)} />
      {/* drawers */}
      <rect x={430} y={808} width={210} height={177} fill={vg("#7FB7A4", 0.06, -0.12)} />
      {[840, 900, 950].map((y) => <rect key={y} x={505} y={y} width={60} height={8} rx={4} fill="#fff" opacity={0.6} />)}
      {/* water spraying out of the cabinet */}
      {spray > 0.01 && Array.from({ length: 14 }, (_, i) => {
        const q = (t * 1.8 + i / 14) % 1;
        return <circle key={i} cx={300 + q * 260 + Math.sin(i) * 20} cy={860 - Math.sin(q * Math.PI) * 140 + q * 60} r={7 - q * 3} fill="#5AA9F0" opacity={spray * (1 - q * 0.6)} />;
      })}
      {/* Dave's legs */}
      <g>
        <rect x={360} y={946} width={210} height={34} rx={15} fill={vg(NAVY, 0.1, -0.12)} />
        <rect x={420} y={950} width={8} height={26} fill="#000" opacity={0.15} />
        <path d="M566 950 h40 q18 0 18 16 v14 h-58 z" fill="#3A2A22" />
        <g transform={`rotate(${-knee} 400 958)`}>
          <path d={`M386 944 L508 886 L532 914 L408 976 Z`} fill={vg(NAVY, 0.1, -0.12)} />
          <path d={`M508 886 L592 956 L568 978 L494 912 Z`} fill={shade(NAVY, -0.06)} />
          <path d="M566 958 h40 q18 0 18 16 v8 h-60 z" fill="#3A2A22" />
        </g>
      </g>
      {/* toolbox */}
      <g transform="translate(60 985)"><rect x={0} y={-50} width={90} height={50} rx={6} fill={vg(RED, 0.1, -0.12)} /><path d="M25 -50 v-14 h40 v14" stroke="#7A2433" strokeWidth={6} fill="none" /></g>
      {/* phone on the floor */}
      <g transform={`translate(655 976) scale(1.7) rotate(${ring ? Math.sin(t * 70) * 8 : 0})`}>
        {glow > 0.01 && <circle r={70} fill="url(#screenGlow)" opacity={glow} />}
        <rect x={-26} y={-12} width={52} height={14} rx={4} fill="#20253A" />
        <rect x={-22} y={-10} width={44} height={9} rx={3} fill={ring || glow > 0.3 ? "#9FE3C9" : "#3A4060"} />
        {ring && [0, 1].map((k) => <path key={k} d={`M${-36 - k * 12} ${-22 - k * 8} q-8 10 0 20 M${36 + k * 12} ${-22 - k * 8} q8 10 0 20`} stroke={RED} strokeWidth={4} fill="none" strokeLinecap="round" />)}
      </g>
      <rect x={-30} y={470} width={36} height={530} fill={hg("#E6DCC4")} />
      <rect x={694} y={470} width={36} height={530} fill={hg("#E6DCC4")} />
    </g>
  );
};

/* The money bucket (centre x 1100). */
const Bucket: React.FC<{ t: number; level: number; open: number[]; patch: number[]; name: string }> = ({ t, level, open, patch, name }) => {
  const surf = 640 + Math.max(0, 1 - level) * 30;
  const mound = Math.max(0, level - 0.9);
  return (
    <g>
      <ellipse cx={1100} cy={1000} rx={240} ry={18} fill="#000" opacity={0.18} />
      <path d="M876 650 Q1100 430 1324 650" stroke="#8C94A3" strokeWidth={12} fill="none" />
      {/* inside + coins */}
      <ellipse cx={1100} cy={640} rx={230} ry={36} fill="#3A4150" />
      <ellipse cx={1100} cy={surf} rx={210 - (surf - 640) * 1.5} ry={28} fill={level > 0.12 ? rg(GOLD) : "#2A2F3A"} />
      {mound > 0.01 && Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI, row = i % 3;
        return <Coin key={i} x={1100 + Math.cos(a) * (190 - row * 50) * (0.6 + mound * 1.6)} y={636 - Math.sin(a) * mound * (220 - row * 40) + row * 6} s={1.1} r={i * 37} />;
      })}
      <path d="M870 640 L1330 640 L1290 1000 L910 1000 Z" fill={hg("#AEB8C4")} />
      <path d="M876 690 L1324 690 M890 960 L1310 960" stroke="#8C94A3" strokeWidth={8} />
      <rect x={936} y={706} width={328} height={60} rx={10} fill={NAVY} />
      <text x={1100} y={748} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff" letterSpacing={2}>{name}</text>
      <ellipse cx={1100} cy={640} rx={232} ry={36} fill="none" stroke="#D5DCE5" strokeWidth={12} />
      <path d="M900 660 L930 990" stroke="#fff" strokeOpacity={0.35} strokeWidth={14} />
      {/* holes + escaping coins */}
      {HOLES.map(([hx, hy, dir], h) => {
        const o = open[h], p = patch[h];
        if (o <= 0.01) return null;
        const flowing = p < 0.5;
        return (
          <g key={h}>
            <ellipse cx={hx} cy={hy} rx={22 * Math.min(1, o)} ry={15 * Math.min(1, o)} fill="#1F2430" />
            {flowing && Array.from({ length: 6 }, (_, j) => {
              const q = (t * 1.5 + j / 6 + h * 0.3) % 1;
              const x = hx + (dir === 0 ? (j % 2 ? 1 : -1) * q * 60 : dir * q * 150);
              const y = hy + q * q * (1000 - hy) + (dir === 0 ? q * 10 : 0);
              return <Coin key={j} x={x} y={Math.min(990, y)} s={0.8 * Math.min(1, o)} r={q * 500 + j * 40} />;
            })}
          </g>
        );
      })}
    </g>
  );
};

const Van: React.FC<{ x: number; y: number; s: number; name: string }> = ({ x, y, s, name }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={360} cy={0} rx={380} ry={16} fill="#000" opacity={0.2} />
    <rect x={20} y={-330} width={520} height={290} rx={22} fill={vg("#F7F8FA", 0.02, -0.12)} />
    <path d="M540 -300 L640 -300 Q690 -296 712 -220 L722 -150 Q726 -40 700 -40 L540 -40 Z" fill={vg("#F7F8FA", 0.02, -0.12)} />
    <path d="M560 -286 L640 -286 Q676 -282 694 -214 L560 -214 Z" fill={vg("#1C2433", 0.18, -0.05)} />
    <rect x={20} y={-140} width={700} height={36} fill={NAVY} />
    <path d="M60 -270 q30 -50 30 -60 q0 10 30 60 a30 30 0 1 1 -60 0 z" fill={BLUE} transform="translate(0 40)" />
    <text x={140} y={-230} fontFamily="Inter" fontWeight={900} fontSize={46} fill={NAVY}>{name}</text>
    <text x={140} y={-180} fontFamily="Inter" fontWeight={800} fontSize={28} fill={BLUE}>Leaks · Drains · Water heaters</text>
    <rect x={60} y={-352} width={400} height={14} rx={6} fill="#8C94A3" />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={80 + i * 48} y={-356} width={8} height={22} fill="#8C94A3" />)}
    {[150, 590].map((wx) => (
      <g key={wx} transform={`translate(${wx} -40)`}>
        <circle r={60} fill={rg("#2A2D35")} /><circle r={34} fill={rg("#C9D0DA")} /><circle r={9} fill="#5C6577" />
      </g>
    ))}
    <path d="M700 -110 L724 -104 L722 -84 L698 -88 Z" fill="#FFF3C4" />
  </g>
);

type C = { skin: string; shirt: string; hair: PersonProps["hair"]; hc: string };
const CUST: C[] = [
  { skin: "#F3C9A8", shirt: "#E86A5C", hair: "curly", hc: "#5A3A26" },
  { skin: "#8D5A3B", shirt: "#9B6BD6", hair: "bun", hc: "#1F1612" },
  { skin: "#E9B48A", shirt: "#3DBA8C", hair: "bald", hc: "#6B4A33" },
];

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export const Leak: React.FC<LeakProps> = ({ total, beats: b, words, voice, music, sfx, you, domain, endCard }) => {
  loadFonts();
  const { t, fps, pop, ramp } = useT();
  const w = wordAt(words);
  const a = {
    plumber: w("plumber"), fixes: w("fixes"), leaks: w("leaks"), day: w("day"), but: w("but"), business: w("business"), biggest: w("biggest"), town: w("town"),
    meet: w("meet"), dave: w("dave"), twenty: w("twenty"), five: w("fivestar") || w("five"), always: w("always"),
    monday: w("monday"), burst: w("burst"), calls: w("calls"), under: w("under"), missed: w("missed"), minus1: w("minus", b.leak1),
    tuesday: w("tuesday"), googles: w("googles"), near: w("near"), not: w("not", b.leak2), minus2: w("minus", b.leak2),
    saturday: w("saturday"), asks: w("asks"), chatgpt: w("chatgpt"), never: w("never"), heard: w("heard"), minus3: w("minus", b.leak3),
    december: w("december"), forty: w("forty", b.total), leaked: w("leaked"),
    patched: w("patched"),
    website: w("website", b.fix), near2: w("near", b.fix), aisearch: w("ai", b.fix), recommends: w("recommends"), assistant: w("assistant", b.fix), answers: w("answers"), books: w("books"), texts: w("texts"),
    monday2: w("monday", b.result), burst2: w("burst", b.result), booked: w("booked", b.result), forty2: w("forty", b.result), while: w("while"), sink2: w("sink", b.result),
    same: w("same", b.close), zero: w("zero"),
  };
  const cardAt = b.cta;

  const KIT: Cam = [380, 850, 1.45];
  const BUCK: Cam = [1100, 800, 1.2];
  const DAVE: Cam = [1300, 830, 1.25];
  const HOME: Cam = [2000, 800, 1.3];
  const HOME_UP: Cam = [2030, 1000, 1.25];
  const FIX: Cam = [1150, 1000, 1.0];
  const WIDE: Cam = [1200, 800, 0.95];
  const keys: [number, Cam][] = [
    [0, [380, 860, 1.6]], [a.fixes - 0.1, [380, 850, 1.5]], [a.but - 0.25, [380, 850, 1.5]], [a.but + 0.1, [1100, 800, 1.1]], [a.biggest - 0.1, [1100, 800, 1.15]], [a.town + 0.1, [1100, 790, 1.05]],
    [b.setup - 0.1, [1100, 790, 1.05]], [b.setup + 0.2, DAVE], [a.always + 0.4, [1320, 840, 1.32]],
    [b.leak1 - 0.2, [1320, 840, 1.32]], [b.leak1 + 0.15, HOME], [a.under - 0.3, HOME], [a.under, KIT], [a.minus1 - 0.3, KIT], [a.minus1, BUCK],
    [b.leak2 - 0.25, BUCK], [b.leak2 + 0.1, HOME_UP], [a.minus2 - 0.3, HOME_UP], [a.minus2, BUCK],
    [b.leak3 - 0.25, BUCK], [b.leak3 + 0.1, HOME_UP], [a.minus3 - 0.3, HOME_UP], [a.minus3, BUCK],
    [b.total - 0.15, BUCK], [b.total + 0.3, WIDE], [b.turn - 0.1, WIDE], [b.turn + 0.3, [1100, 780, 1.22]],
    [b.fix - 0.1, [1100, 780, 1.22]], [b.fix + 0.2, FIX], [b.result - 0.25, FIX], [b.result + 0.1, HOME_UP], [a.while - 0.3, HOME_UP], [a.while, KIT],
    [b.close - 0.1, KIT], [b.close + 0.3, WIDE], [total, [1200, 790, 1.0]],
  ];
  const camera = useCamera(keys, [a.biggest, a.missed, a.minus1, a.minus2, a.minus3, a.leaked], [a.leaks, a.dave, a.not, a.never, a.booked, a.zero]);

  // Night for Monday 9 PM (twice); snow for December.
  const night = 0.85 * (ramp(b.leak1 - 0.3, b.leak1 + 0.3) * (1 - ramp(b.leak2 - 0.3, b.leak2)) + ramp(b.result - 0.3, b.result + 0.3) * (1 - ramp(b.close - 0.3, b.close)));
  const skyTop = mix("#5DB8EE", "#141C4A", night), skyBot = mix("#CDEBFA", "#33407A", night), sky = mix(skyBot, skyTop, 0.45);
  const snow = ramp(a.december - 0.2, a.december + 0.3) * (1 - ramp(b.turn, b.turn + 0.4));
  const whisper = ramp(b.turn - 0.2, b.turn + 0.15) * (1 - ramp(b.fix - 0.2, b.fix + 0.1));

  // Bucket state
  const hookOpen = t >= a.business - 0.1 && t < b.setup - 0.1;
  const open = [a.minus1, a.minus2, a.minus3].map((at) => (hookOpen ? pop(a.business - 0.1, 9) : pop(at - 0.05, 9)));
  const patchAt = [a.answers, a.near2, a.recommends];
  const patchK = patchAt.map((at) => ramp(at - 0.1, at + 0.15));
  const patch = patchK.map((k) => (k >= 1 ? 1 : 0));
  const level = interpolate(t, [0, a.business, b.setup - 0.1, b.setup, a.minus1, a.minus2, a.minus3, a.forty - 0.2, a.leaked + 0.2, a.texts, a.zero + 0.5], [1.15, 1.15, 0.95, 1.12, 1.0, 0.86, 0.72, 0.62, 0.22, 0.22, 1.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const leakedN = t < a.minus1 ? 0 : t < a.minus2 ? 400 : t < a.minus3 ? 1200 : t < a.forty - 0.3 ? 2400 : interpolate(t, [a.forty - 0.3, a.leaked], [2400, 40000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });

  // People
  const swapAt = [0, b.leak2 - 0.1, b.leak3 - 0.1, b.result - 0.1];
  const seg = t < swapAt[1] ? 0 : t < swapAt[2] ? 1 : t < swapAt[3] ? 2 : 3;
  const cust = CUST[[0, 1, 2, 0][seg]];
  const custSwap = seg === 0 ? 1 : pop(swapAt[seg], 12);
  const custOnPhone = (t >= a.calls - 0.1 && t < b.leak2 - 0.2);
  const custScrolling = (t >= b.leak2 - 0.1 && t < b.total) || (t >= b.result - 0.1 && t < b.close);
  const custMood: PersonProps["mood"] = t >= a.booked ? "happy" : t >= b.result - 0.1 ? "shock" : t >= a.not ? "sad" : t >= b.leak2 ? "neutral" : t >= a.missed ? "sad" : t >= a.burst ? "shock" : "neutral";
  const burstOn = (t >= a.burst - 0.1 && t < b.leak2 - 0.2) || (t >= a.burst2 - 0.1 && t < b.close - 0.2);
  const daveStanding = (t >= b.setup - 0.1 && t < b.leak1 - 0.1) || (t >= b.total - 0.1 && t < b.result - 0.1) || t >= b.close - 0.1;
  const daveMood: PersonProps["mood"] = t >= b.close ? "happy" : t >= b.fix ? "happy" : t >= b.total ? "sad" : "happy";
  const ringKitchen = (t >= a.calls + 0.1 && t < a.missed + 0.3);
  const phoneGlow = t >= a.while ? pop(a.while, 10) : 0;

  const screen = t >= b.leak2 - 0.05 && t < a.minus2 - 0.05 ? "search"
    : t >= b.leak3 - 0.05 && t < a.minus3 - 0.05 ? "ai"
    : t >= b.fix + 0.05 && t < b.result - 0.05 ? "features"
    : t >= b.result - 0.05 && t < a.while - 0.05 ? "chat" : null;
  const since = { search: b.leak2 - 0.05, ai: b.leak3 - 0.05, features: b.fix + 0.05, chat: b.result - 0.05 }[screen ?? "search"]!;
  const until = { search: a.minus2 - 0.05, ai: a.minus3 - 0.05, features: b.result - 0.05, chat: a.while - 0.05 }[screen ?? "search"]!;
  const cardOut = ramp(until - 0.25, until);

  const vol = (f: number) => {
    const s = f / fps;
    const duck = 1 - 0.7 * interpolate(s, [b.turn - 0.3, b.turn, b.fix - 0.2, b.fix + 0.1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (music?.volume ?? 0) * duck * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  const life = (at: number, until2: number, d = 11) => pop(at - 0.08, d) * (1 - ramp(until2 - 0.15, until2 + 0.05));

  /* ---- phone screens ---- */
  const searchScreen = (
    <div style={{ height: "100%", background: "#F3F5F9", position: "relative" }}>
      <div style={{ padding: "64px 18px 0" }}><SearchBar text="plumber near me" from={a.googles - 0.05} to={a.near + 0.35} /></div>
      <div style={{ margin: "16px 18px 0", height: 170, borderRadius: 22, background: "#DCEBDD", position: "relative", overflow: "hidden" }}>
        <svg width="100%" height="100%" viewBox="0 0 420 170"><path d="M0 100 H420 M130 0 V170 M310 0 V170" stroke="#fff" strokeWidth="16" /></svg>
        {[[90, 70], [250, 50], [350, 120]].map(([x, y], i) => <div key={i} style={{ position: "absolute", left: x, top: y, width: 40, height: 40, marginLeft: -20, marginTop: -40, borderRadius: "50% 50% 50% 0", transform: `rotate(-45deg) scale(${pop(a.near + 0.3 + i * 0.1, 10)})`, background: "#8A90A3", border: "4px solid #fff" }} />)}
      </div>
      <div style={{ padding: "2px 18px" }}>
        {[["FlowPro Plumbing", "★ 4.6"], ["PipeMasters", "★ 4.4"], ["QuickFix Drains", "★ 4.2"]].map(([n, s], i) => {
          const k = pop(a.near + 0.3 + i * 0.12, 13);
          return <div key={n} style={{ marginTop: 12, padding: "14px 16px", borderRadius: 20, background: "#fff", boxShadow: "0 6px 20px rgba(20,30,60,0.08)", transform: `translateY(${(1 - k) * 50}px)`, opacity: Math.min(1, k * 1.4) }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: INK }}>{i + 1}. {n}</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>{s}</span> · Website · Open now</div>
          </div>;
        })}
        {t >= a.not - 0.08 && <div style={{ marginTop: 16, padding: "14px 16px", borderRadius: 20, border: `3px dashed ${RED}`, background: "#FDECEC", color: RED, fontWeight: 900, fontSize: 21, transform: `scale(${pop(a.not - 0.08, 10)})` }}>✗ {you}: not found</div>}
      </div>
    </div>
  );
  const aiMs: Msg[] = [
    { at: a.asks - 0.05, who: "user", text: "Who's a good plumber near me? Need someone today." },
    { at: a.chatgpt + 0.15, who: "typing", until: a.never - 0.15 },
    { at: a.never - 0.15, who: "ai", text: <>Try <b>FlowPro Plumbing</b> (★ 4.6) or <b>PipeMasters</b> (★ 4.4). <span style={{ background: t >= a.heard ? "#FDECEC" : "transparent", color: t >= a.heard ? RED : INK, borderRadius: 6, padding: "0 4px" }}>{you}? I couldn't find any info about them.</span></> },
  ];
  const aiScreen = (
    <div style={{ height: "100%", background: "#fff", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "60px 22px 14px", display: "flex", alignItems: "center", gap: 10, borderBottom: "2px solid #EEF0F5" }}><AiIcon /><div style={{ fontWeight: 900, fontSize: 24, color: INK }}>Ask AI</div></div>
      <Thread ms={aiMs} accent="#F0F1F6" userBg="#F0F1F6" />
      <AskBar bg="#F3F4F7" />
    </div>
  );
  const features = (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ padding: "56px 22px 12px", background: NAVY, color: "#fff", fontWeight: 900, fontSize: 21 }}>💧 {domain}</div>
      <div style={{ padding: "18px 22px 16px", background: `linear-gradient(160deg, ${NAVY}, ${BLUE})`, color: "#fff" }}>
        <div style={{ fontWeight: 900, fontSize: 34, lineHeight: 1.05, letterSpacing: -1 }}>Burst pipe?<br /><span style={{ color: "#9FE3C9" }}>We're on it. 24/7.</span></div>
      </div>
      <Features rows={[[<SeoIcon />, "Shows up for “near me”", "SEO · top 3 on Google", a.near2], [<AiIcon />, "AI search", "ChatGPT recommends Dave", a.recommends], [<BotFace size={44} />, "AI assistant", "answers every call, books, texts Dave", a.answers]]} />
    </div>
  );
  const chatMs: Msg[] = [
    { at: a.monday2 - 0.1, who: "bot", text: "Hi! 👋 I'm Dave's assistant. Plumbing emergency? I can help right now." },
    { at: a.burst2 - 0.05, who: "user", text: "Burst pipe!! Water everywhere 😱" },
    { at: a.burst2 + 0.35, who: "typing", until: a.booked - 0.5 },
    { at: a.booked - 0.5, who: "bot", text: "On it. A plumber can be there by 9:40 PM tonight. Booking you in now." },
    { at: a.booked - 0.05, who: "card", title: "Booked · Tonight 9:40 PM", sub: "took 40 seconds · Dave notified" },
  ];
  const chatScreen = (
    <div style={{ height: "100%", background: "#F3F5F9", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "56px 22px 12px", background: NAVY, color: "#fff", fontWeight: 900, fontSize: 21 }}>💧 {domain}</div>
      <BotHeader name="Dave's Assistant" />
      <Thread ms={chatMs} accent={BLUE} />
      <AskBar />
    </div>
  );

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 62%)`, fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      <Soundtrack voice={voice} music={music} sfx={sfx} vol={vol} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <BaseDefs blur={camera.blur} skyBot={skyBot} />
        <defs>
          <pattern id="backsplash" width="40" height="25" patternUnits="userSpaceOnUse"><rect width="40" height="25" fill="#FFFFFF" /><path d="M0 0 H40 M0 0 V25 M20 12.5 V25" stroke="#D6E4EC" strokeWidth="3" /></pattern>
        </defs>
        <g opacity={night}>
          {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 800} r={1.5 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
        </g>
        <g filter={camera.blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camera.transform}>
            {[[-500, 60, 1.2], [300, 0, 0.9], [1100, 110, 1.3], [1900, 30, 1], [2700, 90, 1.1]].map(([x, y, s], i) => <Cloud key={i} x={x + ((t * 16 + i * 220) % 700) - 350} y={y} s={s} o={Math.max(0, 1 - night)} />)}
            <Skyline n={night} />
            <Tree x={-160} y={1000} s={1.1} />
            <Palm x={790} y={1000} s={1.0} />
            <Tree x={1560} y={1000} s={1.0} />
            <Palm x={2420} y={1000} s={1.1} />

            <Kitchen t={t} sky={sky} spray={t < a.leaks - 0.05 ? 1 : 0} ring={ringKitchen} glow={phoneGlow} wiggle={t >= a.while ? 1 : 0} />
            <Bucket t={t} level={level} open={open} patch={patch} name={you} />
            <House t={t} night={night} leak={burstOn ? 1 : 0} sky={sky}>
              <g transform={`translate(375 990) scale(${Math.min(1, custSwap)}) translate(-375 -990)`}>
                <Person x={375} y={990} s={1.42} t={t} phase={2.4} skin={cust.skin} shirt={cust.shirt} hair={cust.hair} hairColor={cust.hc}
                  mood={custMood} talk={t >= a.calls + 0.2 && t < a.missed - 0.1 ? Math.abs(Math.sin(t * 14)) : 0}
                  hold={custOnPhone ? "handset" : custScrolling ? "phone" : null}
                  armR={custOnPhone ? [60, 140] : custScrolling ? [5, -105] : [4, 0]} armL={custScrolling ? [5, -105] : burstOn ? [150, 20] : [4, 0]} />
              </g>
            </House>
            {burstOn && Array.from({ length: 16 }, (_, i) => {
              const q = (t * 2 + i / 16) % 1, side = i % 2 ? 1 : -1;
              return <circle key={i} cx={1830 + side * q * 120} cy={600 + q * q * 380} r={8 - q * 4} fill="#5AA9F0" opacity={0.9 - q * 0.5} />;
            })}

            <Street />
            <Bush x={-260} y={1000} /><Bush x={760} y={1000} s={0.8} /><Bush x={1560} y={1000} s={0.85} /><Bush x={2360} y={1000} />
            <Van x={1260} y={1215} s={0.62} name={you} />
            {daveStanding && (
              <Person x={1430} y={1040} s={1.4} t={t} phase={1.1} skin="#E9B48A" shirt={BLUE} apron={NAVY} hair="short" hairColor="#5A3A26" cap={NAVY} mustache
                mood={daveMood} tilt={daveMood === "sad" ? 8 : 0}
                armL={t >= a.zero ? [150, 20] : t >= b.setup && t < a.twenty ? [150, 25 + Math.sin(t * 12) * 18] : [4, 0]}
                armR={t >= a.always - 0.1 && t < b.leak1 ? [60, 140] : t >= b.fix && t < b.result ? [100, -40] : [4, 0]} hold={t >= a.always - 0.1 && t < b.leak1 ? "handset" : null} />
            )}

            <rect x={-1800} y={-1600} width={5200} height={5400} fill="#0A1233" opacity={0.4 * night} />
            {night > 0.05 && (
              <g opacity={night}>
                <circle cx={2231} cy={760} r={130} fill="url(#glow)" opacity={0.55} />
                {custScrolling && <circle cx={2075} cy={850} r={110} fill="url(#screenGlow)" />}
                <circle cx={340} cy={560} r={200} fill="url(#glow)" opacity={0.6} />
              </g>
            )}

            {/* ---- story beats ---- */}
            <Chip x={400} y={640} k={life(a.plumber, a.leaks)} text="PLUMBER 🔧" bg={NAVY} rot={-4} />
            <Chip x={430} y={640} k={life(a.leaks, a.but)} text="LEAK FIXED ✓" bg={GREEN} rot={3} />
            <Sparkles x={330} y={880} at={a.leaks - 0.05} r={160} />
            <Chip x={1100} y={560} k={life(a.biggest, b.setup)} text="BIGGEST LEAK IN TOWN" bg={RED} rot={-4} size={36} />

            <Bubble x={1430} y={660} w={170} h={58} k={life(a.meet, b.leak1)} color={INK}>
              <circle cx={-54} cy={-29} r={14} fill={BLUE} /><text x={12} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">Dave</text>
            </Bubble>
            <Chip x={1180} y={620} k={life(a.twenty, b.leak1)} text="20 YEARS" bg={NAVY} rot={-4} size={30} />
            <Bubble x={1220} y={780} w={240} h={60} k={life(a.five, b.leak1)}>
              <text x={0} y={-17} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill="#E8A33D">★★★★★</text>
            </Bubble>
            <Chip x={1600} y={720} k={life(a.always, b.leak1)} text="ALWAYS BUSY" bg={RED} rot={4} size={28} />

            <Bubble x={1860} y={690} w={260} h={60} k={life(a.monday, a.under)}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>MON · 9:00 PM</text>
            </Bubble>
            <Chip x={1840} y={560} k={life(a.burst, a.under)} text="BURST PIPE 💦" bg={BLUE} rot={-4} size={30} />
            <Bubble x={2170} y={640} w={290} h={60} k={life(a.calls, a.under)}>
              <PhoneGlyph x={-110} y={-30} c={GREEN} s={1.3} /><text x={14} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>Calling Dave…</text>
            </Bubble>
            <Bubble x={530} y={770} w={300} h={84} k={life(a.missed, a.minus1)} color={RED}>
              <text x={0} y={-46} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">Missed call</text>
              <text x={0} y={-16} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#fff" opacity={0.9}>they called someone else</text>
            </Bubble>
            <Chip x={880} y={790} k={life(a.minus1, b.leak2)} text="−$400" bg={RED} rot={-6} size={38} />
            <Chip x={1840} y={700} k={life(a.tuesday, a.minus2)} text="TUESDAY" bg={NAVY} rot={-4} size={28} />
            <Chip x={1100} y={960} k={life(a.minus2, b.leak3)} text="−$800" bg={RED} rot={4} size={38} />
            <Chip x={1840} y={700} k={life(a.saturday, a.minus3)} text="SATURDAY" bg={NAVY} rot={-4} size={28} />
            <Chip x={1330} y={790} k={life(a.minus3, b.total)} text="−$1,200" bg={RED} rot={-5} size={38} />

            <Chip x={890} y={540} k={life(a.december, b.turn)} text="📅 DEC 31" bg="#fff" fg={INK} rot={-6} size={30} />
            <Stamp x={1100} y={740} k={life(a.leaked - 0.05, b.turn, 9)} text="LEAKED" c={RED} size={60} />

            {/* the patch kit: three bandaids hover, then each flies to its hole on its spoken word */}
            {[0, 1, 2].map((h) => {
              const k = pop(a.patched - 0.1 + h * 0.1, 10);
              const q = patchK[h];
              const [hx, hy] = HOLES[h];
              const x = interpolate(q, [0, 1], [980 + h * 120, hx]), y = interpolate(q, [0, 1], [540, hy]);
              return <Bandaid key={h} x={x} y={y + (q < 1 ? Math.sin(t * 4 + h) * 8 : 0)} k={Math.min(1, k) * (1 + 0.3 * Math.max(0, 1 - Math.abs(q - 0.9) * 8))} rot={-20 + h * 20} />;
            })}
            {patchAt.map((at, h) => <Sparkles key={h} x={HOLES[h][0]} y={HOLES[h][1]} at={at + 0.1} r={120} n={8} />)}
            {/* money flows back in */}
            {t >= a.texts && Array.from({ length: 12 }, (_, i) => {
              const q = ((t - a.texts) * 1.2 + i / 12) % 1;
              return <Coin key={i} x={940 + ((i * 53) % 320)} y={200 + q * 440} s={1} r={q * 360 + i * 30} />;
            })}
            {(() => {
              const k = pop(a.assistant - 0.1, 10) * (t >= b.result - 0.1 && t < b.close - 0.1 ? 0 : 1);
              return k > 0.01 && <Robot x={1600} y={720} s={0.72 * Math.min(1.05, k)} t={t} mood={t >= a.answers - 0.2 && t < a.texts + 0.5 ? "talk" : "happy"} wave={t < a.assistant + 0.8 || t >= a.zero ? 1 : 0} glow={0.4} />;
            })()}

            <Bubble x={450} y={850} w={360} h={70} k={life(a.while, b.close)} color={GREEN}>
              <text x={0} y={-24} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#fff">✅ New job booked · $400</text>
            </Bubble>
            <Chip x={1100} y={560} k={life(a.zero, total + 1)} text="ZERO LEAKS" bg={GREEN} rot={-4} size={40} />
          </g>
        </g>
        {snow > 0.01 && (
          <g opacity={snow}>
            {Array.from({ length: 60 }, (_, i) => {
              const x = (i * 131) % 1080 + Math.sin(t * 1.5 + i) * 20, y = ((i * 263 + t * 160) % 2000) - 40;
              return <circle key={i} cx={x} cy={y} r={3 + (i % 4)} fill="#fff" opacity={0.85} />;
            })}
          </g>
        )}
        <Finish spot={whisper} flash={0} />
      </svg>

      {screen && (
        <PhoneFrame key={screen} since={since} out={cardOut}>
          {screen === "search" ? searchScreen : screen === "ai" ? aiScreen : screen === "features" ? features : chatScreen}
        </PhoneFrame>
      )}
      {t < cardAt && t >= a.minus1 && (
        t < b.close - 0.1
          ? <TopPill show={a.minus1 - 0.05}><span style={{ fontWeight: 900, fontSize: 24, color: "#8A90A3", letterSpacing: 1 }}>LEAKED</span><span style={{ fontWeight: 900, fontSize: 44, color: RED, fontVariantNumeric: "tabular-nums", transform: `scale(${1 + [a.minus1, a.minus2, a.minus3, a.leaked].reduce((s, at) => s + (t >= at ? 0.25 * Math.exp(-(t - at) * 6) : 0), 0)})` }}>{money(leakedN)}</span></TopPill>
          : <TopPill show={a.minus1 - 0.05} bg={GREEN}><span style={{ fontWeight: 900, fontSize: 24, color: "#fff", letterSpacing: 1, opacity: 0.85 }}>LEAKS</span><span style={{ fontWeight: 900, fontSize: 44, color: "#fff", transform: `scale(${1 + (t >= a.zero ? 0.3 * Math.exp(-(t - a.zero) * 6) : 0)})` }}>$0 ✓</span></TopPill>
      )}
      <OneWord top={330} words={words} until={cardAt} hot={["leak", "biggest", "dave", "missed", "minus", "not", "never", "leaked", "patched", "website", "search", "assistant", "booked", "zero"]} />
      <EndCard at={cardAt} endCard={endCard} />
    </AbsoluteFill>
  );
};
