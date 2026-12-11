import { AbsoluteFill, interpolate } from "remotion";
import { BotFace, Bubble, Bush, Cloud, GOLD, GREEN, hg, INK, mix, OneWord, Palm, Person, PhoneGlyph, RED, Robot, shade, Tree, useT, vg, type PersonProps } from "./kit";
import { loadFonts } from "../fonts";
import { Skyline } from "./Steal";
import { AiIcon, AskBar, BaseDefs, Chip, EndCard, Features, Finish, PhoneFrame, SearchBar, SeoIcon, Soundtrack, Sparkles, Stamp, Street, Thread, TopPill, useCamera, wordAt, type Cam, type Msg, type ReelProps } from "./parts";

/**
 * "Every month, forty customers vanish from this salon. Today, we find out where."
 * A detective story: four clues get pinned to an evidence board, the fix stamps each one FIXED, case closed.
 */
export type CaseProps = ReelProps;

const PINK = "#E85D9A";
const TEAL = "#2FA59A";
const CORK = "#C9925B";
const CLUES: [number, number, string][] = [[1000, 640, "PAGE 3"], [1380, 640, "AI: NOT LISTED"], [1000, 830, "SITE: BROKEN"], [1380, 830, "10 PM: NO ANSWER"]];
const CENTER: [number, number] = [1190, 735];

type C = { skin: string; shirt: string; hair: PersonProps["hair"]; hc: string };
const CUSTOMERS: C[] = [
  { skin: "#F1C7A5", shirt: "#4FA3D9", hair: "curly", hc: "#5A3A26" },
  { skin: "#8D5A3B", shirt: "#F2B33D", hair: "bun", hc: "#1F1612" },
  { skin: "#E9B48A", shirt: "#9B6BD6", hair: "short", hc: "#2A1D18" },
  { skin: "#F6D2B8", shirt: "#3DBA8C", hair: "bun", hc: "#B5651D" },
];

const Sign: React.FC<{ x: number; y: number; k: number; text: string; main: string; accent: string; t: number }> = ({ x, y, k, text, main, accent, t }) => (
  <g transform={`translate(${x} ${y - (1 - k) * 260})`} filter="url(#soft)">
    <rect x={-130} y={30} width={6} height={44} fill={INK} /><rect x={124} y={30} width={6} height={44} fill={INK} />
    <path d="M250 -64 L262 -54 L262 42 L250 32 Z" fill={shade(main, -0.3)} />
    <path d="M-250 32 L250 32 L262 42 L-238 42 Z" fill={shade(main, -0.45)} />
    <rect x={-250} y={-64} width={500} height={96} rx={10} fill={vg(main, 0.12, -0.12)} />
    <rect x={-240} y={-54} width={480} height={76} rx={8} fill="none" stroke={GOLD} strokeWidth={3} />
    {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={-228 + i * 21.7} cy={-58} r={3} fill="#FFE6A8" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />)}
    <text x={0} y={2} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill={accent} letterSpacing={2}>{text}</text>
  </g>
);

/* A salon chair; `who` sits in it with a cape on (legs hidden by the pedestal). */
const Chair: React.FC<{ cx: number; t: number; who: C | null; k: number; phase: number }> = ({ cx, t, who, k, phase }) => (
  <g>
    <rect x={cx - 52} y={752} width={104} height={130} rx={26} fill={vg(PINK, 0.1, -0.14)} />
    {who && k > 0.01 && (
      <g transform={`translate(${cx} 975) scale(${Math.min(1, k)}) translate(${-cx} -975)`}>
        <Person x={cx} y={975} s={1.1} t={t} phase={phase} skin={who.skin} shirt={who.shirt} hair={who.hair} hairColor={who.hc} mood="happy" />
        <path d={`M${cx - 40} 790 Q${cx} 776 ${cx + 40} 790 L${cx + 78} 930 L${cx - 78} 930 Z`} fill={vg("#2A2F3A", 0.12, -0.08)} />
      </g>
    )}
    <rect x={cx - 66} y={878} width={132} height={26} rx={10} fill={vg(shade(PINK, -0.2), 0.08, -0.1)} />
    <rect x={cx - 78} y={858} width={22} height={40} rx={8} fill={shade(PINK, -0.3)} /><rect x={cx + 56} y={858} width={22} height={40} rx={8} fill={shade(PINK, -0.3)} />
    <rect x={cx - 34} y={904} width={68} height={74} rx={8} fill={hg("#C8CED6")} />
    <ellipse cx={cx} cy={982} rx={58} ry={9} fill="#8C94A3" />
  </g>
);

const Poof: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const { t } = useT();
  if (t < at || t > at + 0.7) return null;
  const q = (t - at) / 0.7;
  return <g opacity={1 - q}>{Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return <circle key={i} cx={x + Math.cos(a) * q * 70} cy={y + Math.sin(a) * q * 60} r={30 + q * 24} fill="#fff" />; })}</g>;
};

const Salon: React.FC<{ t: number; k: (d: number) => number; seated: (C | null)[]; seatK: number[]; ring: boolean; you: string }> = ({ t, k, seated, seatK, ring, you }) => (
  <g>
    <rect x={0} y={470} width={700} height={530} fill={vg("#FBE9EC", 0.04, -0.06)} />
    <rect x={0} y={470} width={700} height={530} fill="url(#hearts)" opacity={0.6} />
    <rect x={0} y={820} width={700} height={165} fill={vg(TEAL, 0.06, -0.1)} />
    <rect x={0} y={814} width={700} height={10} fill={vg(GOLD, 0.25, -0.15)} />
    <rect x={0} y={985} width={700} height={15} fill="url(#tiles)" />
    <rect x={0} y={470} width={700} height={40} fill="url(#ceilShade)" />
    {/* mirrors with bulbs */}
    {[140, 360].map((cx) => (
      <g key={cx} filter="url(#soft)">
        <path d={`M${cx - 66} 740 V600 a66 66 0 0 1 132 0 V740 Z`} fill={vg(GOLD, 0.2, -0.15)} />
        <path d={`M${cx - 56} 732 V602 a56 56 0 0 1 112 0 V732 Z`} fill="#CFE6F2" />
        <path d={`M${cx - 30} 720 L${cx + 10} 560 L${cx + 26} 566 L${cx - 14} 724 Z`} fill="#fff" opacity={0.35} />
        {Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (1 + i / 6); return <circle key={i} cx={cx + Math.cos(a) * 74} cy={600 + Math.sin(a) * 74} r={6} fill="#FFF1C6" />; })}
      </g>
    ))}
    {/* shelf with bottles */}
    <rect x={480} y={620} width={200} height={10} rx={4} fill="#B8794C" />
    {[PINK, TEAL, "#F2B33D", "#9B6BD6", PINK].map((c, i) => <rect key={i} x={492 + i * 38} y={570 + (i % 2) * 12} width={24} height={50 - (i % 2) * 12} rx={6} fill={vg(c, 0.15, -0.15)} />)}
    {/* chairs */}
    {[140, 360].map((cx, i) => <Chair key={cx} cx={cx} t={t} who={seated[i]} k={seatK[i]} phase={i * 1.3} />)}
    {/* reception desk + phone */}
    <g transform={`translate(620 1000) scale(${k(0.5)}) translate(-620 -1000)`}>
      <rect x={540} y={846} width={160} height={16} rx={5} fill="#fff" />
      <rect x={550} y={862} width={140} height={123} fill={vg(PINK, 0.06, -0.14)} />
      <text x={620} y={935} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={20} fill="#fff" letterSpacing={2}>{you.split(" ")[0]}</text>
      <g transform={`translate(600 846) rotate(${ring ? Math.sin(t * 70) * 6 : 0})`}>
        <path d="M-30 0 L-25 -22 L25 -22 L30 0 Z" fill={vg("#2E3448", 0.1, -0.1)} />
        <rect x={-34} y={-34} width={68} height={14} rx={7} fill="#3A4060" />
        {ring && [0, 1].map((q) => <path key={q} d={`M${-44 - q * 14} ${-50 - q * 10} q-10 14 0 28 M${44 + q * 14} ${-50 - q * 10} q10 14 0 28`} stroke={RED} strokeWidth={5} fill="none" strokeLinecap="round" />)}
      </g>
    </g>
    {/* facade */}
    <rect x={-30} y={438} width={36} height={562} fill={hg("#E6DCC4")} />
    <rect x={694} y={438} width={36} height={562} fill={hg("#E6DCC4")} />
    <g opacity={k(0.1)}>
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-34 + i * 64} y={428} width={64} height={46} fill={vg(i % 2 ? "#FFFFFF" : PINK, 0.08, -0.1)} />)}
      <rect x={-34} y={424} width={768} height={8} fill={shade(PINK, -0.3)} />
    </g>
    <Sign x={350} y={352} k={k(0.15)} text={you} main={PINK} accent="#FFFFFF" t={t} />
  </g>
);

/* Evidence board pieces */
const Polaroid: React.FC<{ x: number; y: number; k: number; label: string; children: React.ReactNode; rot: number }> = ({ x, y, k, label, children, rot }) => k > 0.01 ? (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${Math.min(1.2, k)})`} filter="url(#soft)">
    <rect x={-88} y={-72} width={176} height={152} rx={4} fill="#FDFBF5" />
    <rect x={-76} y={-62} width={152} height={100} fill="#E9EEF4" />
    <g transform="translate(0 -12)">{children}</g>
    <text x={0} y={66} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={label.length > 12 ? 15 : 18} fill={INK}>{label}</text>
    <circle cx={0} cy={-72} r={9} fill={RED} /><circle cx={-3} cy={-75} r={3} fill="#fff" opacity={0.6} />
  </g>
) : null;

const clueArt = (i: number) => {
  if (i === 0) return <g><rect x={-60} y={-36} width={120} height={14} rx={7} fill="#fff" /><rect x={-60} y={-14} width={90} height={10} rx={5} fill="#C9CFDA" /><rect x={-60} y={2} width={100} height={10} rx={5} fill="#C9CFDA" /><circle cx={44} cy={22} r={18} fill={RED} /><text x={44} y={29} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={20} fill="#fff">3</text></g>;
  if (i === 1) return <g><path d="M-20 -30 L-14 -10 L6 -4 L-14 2 L-20 22 L-26 2 L-46 -4 L-26 -10 Z" fill="#7C5CFF" /><path d="M14 -24 L50 16 M50 -24 L14 16" stroke={RED} strokeWidth={9} strokeLinecap="round" /></g>;
  if (i === 2) return <g><rect x={-26} y={-44} width={52} height={88} rx={8} fill="#2E3448" /><rect x={-20} y={-36} width={40} height={70} fill="#fff" /><path d="M-18 -30 L4 -4 L-8 6 L16 30" stroke={RED} strokeWidth={3} fill="none" /></g>;
  return <g><rect x={-26} y={-44} width={52} height={88} rx={8} fill="#2E3448" /><circle cx={30} cy={-28} r={16} fill="#FFE27A" /><circle cx={36} cy={-34} r={14} fill="#E9EEF4" /><PhoneGlyph x={0} y={0} c={RED} s={1.5} /></g>;
};

export const Case: React.FC<CaseProps> = ({ total, beats: b, words, voice, music, sfx, you, domain, endCard }) => {
  loadFonts();
  const { t, fps, pop, ramp } = useT();
  const w = wordAt(words);
  const nobody = w("nobody", b.clue1);
  const a = {
    month: w("month"), forty: w("forty"), customers: w("customers"), vanish: w("vanish"), salon: w("salon"), today: w("today"), find: w("find"), where: w("where"),
    meet: w("meet"), rosa: w("rosa"), best: w("best"), thursday: w("thursday"), empty: w("empty"),
    one: w("one", b.clue1), searches: w("searches"), near: w("near"), page1: w("page", b.clue1), three1: w("three", b.clue1), nobody, three2: w("three", nobody),
    two: w("two", b.clue2), ask: w("ask"), chatgpt: w("chatgpt"), instead: w("instead"), mentioned: w("mentioned"),
    three3: w("three", b.clue3), website: w("website", b.clue3), phone: w("phone"), tiny: w("tiny"), broken: w("broken"), gone: w("gone"), seconds: w("seconds"),
    four: w("four", b.clue4), ten: w("ten"), book: w("book", b.clue4), nobody2: w("nobody", b.clue4), answers: w("answers"),
    couldnt: w("couldn't"), find2: w("find", b.reveal),
    fixed: w("fixed"), seo: w("seo"), top: w("top", b.fix), aisearch: w("ai", b.fix), recommends: w("recommends"), fast: w("fast"), assistant: w("assistant"), night: w("night", b.fix),
    next: w("next", b.result), fully: w("fully"), booked: w("booked"),
    closed: w("closed"),
  };
  const cardAt = b.cta;

  const SALON: Cam = [350, 880, 1.35];
  const SALON_W: Cam = [350, 940, 1.15];
  const DET: Cam = [1500, 830, 1.3];
  const BOARD: Cam = [1190, 760, 1.2];
  const BOARD_UP: Cam = [1190, 975, 1.0];
  const keys: [number, Cam][] = [
    [0, [350, 900, 1.55]], [a.forty - 0.1, [350, 890, 1.45]], [a.vanish + 0.6, [350, 880, 1.38]], [a.salon - 0.05, [350, 880, 1.38]], [a.salon + 0.35, SALON_W],
    [a.today - 0.2, SALON_W], [a.today + 0.1, DET], [a.where, DET], [a.where + 0.35, BOARD],
    [b.setup - 0.1, BOARD], [b.setup + 0.2, SALON], [a.empty + 0.5, [350, 880, 1.42]],
    [b.clue1 - 0.2, [350, 880, 1.42]], [b.clue1 + 0.1, BOARD_UP], [b.clue4 - 0.25, BOARD_UP], [b.clue4 + 0.1, SALON], [a.answers + 0.15, SALON], [a.answers + 0.45, BOARD],
    [b.reveal - 0.05, BOARD], [b.reveal + 0.7, [1190, 740, 1.32]], [b.fix - 0.1, [1190, 740, 1.32]], [b.fix + 0.2, BOARD_UP],
    [b.result - 0.25, BOARD_UP], [b.result + 0.1, SALON_W], [b.close - 0.2, SALON_W], [b.close + 0.1, BOARD], [total, [1190, 770, 1.12]],
  ];
  const camera = useCamera(keys, [a.vanish, a.where, a.broken, a.closed], [a.forty, a.rosa, a.three1, a.mentioned, a.seconds, a.find2, a.booked]);

  const night = 0.85 * ramp(b.clue4 - 0.3, b.clue4 + 0.2) * (1 - ramp(b.reveal - 0.2, b.reveal + 0.2));
  const skyTop = mix("#5DB8EE", "#141C4A", night), skyBot = mix("#CDEBFA", "#33407A", night);
  const whisper = ramp(b.reveal - 0.2, b.reveal + 0.2) * (1 - ramp(b.fix - 0.2, b.fix + 0.1));

  // Customers: four in the hook (two seated, two waiting) vanish one by one; all come back for "fully booked".
  const goneAt = [0, 1, 2, 3].map((i) => a.vanish + i * 0.16);
  const backAt = [0, 1, 2, 3].map((i) => a.next + i * 0.18);
  const present = (i: number) => (t < goneAt[i] ? 1 : t >= backAt[i] ? pop(backAt[i], 11) : 0);
  const rosaMood: PersonProps["mood"] = t >= a.next ? "happy" : t >= a.empty ? "sad" : t >= a.vanish && t < b.setup ? "shock" : "happy";
  const snip = (t >= a.best && t < a.thursday) || t >= a.next;

  // Clue pins: each lands at the end of its clue line.
  const pinAt = [a.three2 + 0.1, a.mentioned + 0.1, a.seconds + 0.1, a.answers + 0.5];
  const fixAt = [a.seo, a.aisearch, a.fast, a.assistant];

  const screen = t >= b.clue1 && t < b.clue2 - 0.05 ? "search" : t >= b.clue2 - 0.05 && t < b.clue3 - 0.05 ? "ai" : t >= b.clue3 - 0.05 && t < b.clue4 - 0.05 ? "old" : t >= b.fix + 0.1 && t < b.result - 0.05 ? "features" : null;
  const group = screen === "ai" || screen === "old" ? "search" : screen;
  const since = { search: b.clue1, features: b.fix + 0.1 }[group ?? "search"]!;
  const until = group === "search" ? b.clue4 - 0.05 : b.result - 0.05;
  const cardOut = ramp(until - 0.25, until);

  const vol = (f: number) => {
    const s = f / fps;
    const duck = 1 - 0.7 * interpolate(s, [b.reveal - 0.3, b.reveal, b.fix - 0.2, b.fix + 0.1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (music?.volume ?? 0) * duck * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  const life = (at: number, until2: number, d = 11) => pop(at - 0.08, d) * (1 - ramp(until2 - 0.15, until2 + 0.05));
  const build = (d: number) => pop(0.02 + d, 13);

  /* ---- phone screens (one phone, three clues) ---- */
  const page = t >= a.three1 - 0.05 ? 3 : t >= a.page1 - 0.05 ? 2 : 1;
  const searchScreen = (
    <div style={{ height: "100%", background: "#F3F5F9", position: "relative" }}>
      <div style={{ padding: "64px 18px 0" }}><SearchBar text="hair salon near me" from={a.searches - 0.05} to={a.near + 0.3} /></div>
      <div style={{ padding: "8px 18px" }}>
        {page === 1 && [["Glow Studio", "★ 4.5"], ["Shear Bliss", "★ 4.4"], ["The Cut Lab", "★ 4.3"], ["Mane Street", "★ 4.2"]].map(([n, s], i) => {
          const k = pop(a.near + 0.25 + i * 0.1, 13);
          return <div key={n} style={{ marginTop: 12, padding: "14px 16px", borderRadius: 20, background: "#fff", boxShadow: "0 6px 20px rgba(20,30,60,0.08)", transform: `translateY(${(1 - k) * 50}px)`, opacity: Math.min(1, k * 1.4) }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: INK }}>{n}</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>{s}</span> · Website · Book online</div>
          </div>;
        })}
        {page === 2 && <div style={{ filter: "blur(2px)" }}>{Array.from({ length: 5 }, (_, i) => <div key={i} style={{ marginTop: 14, height: 70, borderRadius: 18, background: "#fff" }} />)}</div>}
        {page === 3 && (
          <div style={{ position: "relative" }}>
            {["Hair Supply Depot", "Wig World"].map((n) => <div key={n} style={{ marginTop: 12, padding: "14px 16px", borderRadius: 20, background: "#fff", fontWeight: 800, fontSize: 19, color: "#9AA0B0" }}>{n}</div>)}
            <div style={{ marginTop: 12, padding: "16px 16px", borderRadius: 20, background: "#fff", border: `3px dashed ${RED}`, transform: `scale(${0.9 + 0.1 * pop(a.three1, 12)})` }}>
              <div style={{ fontWeight: 900, fontSize: 21, color: INK }}>{you}</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>★ 4.9</span> · no website · no photos</div>
            </div>
            {t >= a.nobody - 0.05 && <div style={{ marginTop: 22, textAlign: "center", fontWeight: 900, fontSize: 30, color: "#9AA0B0", transform: `scale(${pop(a.nobody - 0.05, 10)})` }}>👻 0 visitors</div>}
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", gap: 10 }}>
        {[1, 2, 3].map((n) => <div key={n} style={{ width: 46, height: 46, borderRadius: 23, display: "grid", placeItems: "center", fontWeight: 900, fontSize: 20, background: n === page ? (n === 3 ? RED : INK) : "#fff", color: n === page ? "#fff" : "#7B8196", transform: `scale(${n === page ? 1.12 : 1})` }}>{n}</div>)}
      </div>
    </div>
  );
  const aiMs: Msg[] = [
    { at: a.ask - 0.05, who: "user", text: "What's the best hair salon near me?" },
    { at: a.chatgpt + 0.1, who: "typing", until: a.instead + 0.15 },
    { at: a.instead + 0.15, who: "ai", text: <>Top picks nearby: <b>Glow Studio</b> ★ 4.5, <b>Shear Bliss</b> ★ 4.4 and <b>The Cut Lab</b> ★ 4.3. All take online bookings.</> },
  ];
  const aiScreen = (
    <div style={{ height: "100%", background: "#fff", display: "flex", flexDirection: "column", position: "relative" }}>
      <div style={{ padding: "60px 22px 14px", display: "flex", alignItems: "center", gap: 10, borderBottom: "2px solid #EEF0F5" }}><AiIcon /><div style={{ fontWeight: 900, fontSize: 24, color: INK }}>Ask AI</div></div>
      <Thread ms={aiMs} accent="#F0F1F6" userBg="#F0F1F6" />
      <AskBar bg="#F3F4F7" />
      {t >= a.mentioned - 0.1 && <div style={{ position: "absolute", top: 190, left: 30, right: 30, padding: "14px 16px", borderRadius: 18, border: `3px dashed ${RED}`, background: "#FDECEC", color: RED, fontWeight: 900, fontSize: 21, textAlign: "center", transform: `scale(${pop(a.mentioned - 0.1, 10)})` }}>✗ {you}: not mentioned</div>}
    </div>
  );
  const countdown = t >= a.gone - 0.05 ? Math.max(1, 5 - Math.floor(((t - a.gone + 0.05) / Math.max(0.3, a.seconds - a.gone)) * 4)) : 0;
  const swipe = ramp(a.seconds + 0.1, a.seconds + 0.45);
  const oldScreen = (
    <div style={{ height: "100%", background: "#fff", position: "relative", overflow: "hidden" }}>
      <div style={{ transform: `translateX(${-swipe * 520}px)`, height: "100%", pointerEvents: "none" }}>
        <div style={{ padding: "52px 10px 6px", background: "#C9C6BF", fontFamily: "Georgia, serif", fontSize: 11, color: "#555", whiteSpace: "nowrap" }}>Home | About | Services | Gallery | Prices | Contact | Directions | Blog</div>
        <div style={{ padding: "8px 10px", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 14, color: PINK }}>~ Welcome to {you} ~ Est. 2009</div>
        <div style={{ margin: "4px 10px", width: 620, height: 150, background: "#E3E0DA", display: "grid", placeItems: "center", color: "#A9A6A0", fontSize: 13 }}>
          {t >= a.broken - 0.05 ? <span style={{ fontSize: 40 }}>🖼️✗</span> : "[ salon_photo_final2.jpg ]"}
        </div>
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ margin: "6px 10px", height: 5, width: `${70 + (i * 13) % 30}%`, background: "#D6D4CF" }} />)}
        <div style={{ position: "relative", margin: "14px 10px", height: 60 }}>
          <div style={{ position: "absolute", left: 40, top: 0, padding: "8px 14px", background: "#D0CDC6", border: "2px solid #8F8C86", fontFamily: "Georgia, serif", fontSize: 13, transformOrigin: "left center", transform: t >= a.broken ? `rotate(${12 + Math.sin(t * 9) * 3}deg) translateY(${ramp(a.broken, a.broken + 0.4) * 30}px)` : "none" }}>BOOK NOW (call us)</div>
          <div style={{ position: "absolute", left: 190, top: 8, padding: "6px 12px", background: "#D0CDC6", border: "2px solid #8F8C86", fontFamily: "Georgia, serif", fontSize: 12, opacity: t >= a.broken ? 0.4 : 1 }}>Gallery ▸</div>
        </div>
        {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ margin: "6px 10px", height: 5, width: `${60 + (i * 17) % 35}%`, background: "#D6D4CF" }} />)}
      </div>
      {t >= a.tiny - 0.05 && t < a.gone && <div style={{ position: "absolute", top: 260, right: 26, padding: "10px 16px", borderRadius: 99, background: INK, color: "#fff", fontWeight: 900, fontSize: 20, transform: `scale(${pop(a.tiny - 0.05, 10)})` }}>🤏 zoom zoom…</div>}
      {countdown > 0 && swipe < 0.95 && <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", fontWeight: 900, fontSize: 150, color: RED, textShadow: "0 8px 24px rgba(0,0,0,0.25)", opacity: 0.92 }}>{countdown}</div>}
      {swipe > 0.05 && <div style={{ position: "absolute", inset: 0, background: "#F3F5F9", transform: `translateX(${(1 - swipe) * 520}px)`, display: "grid", placeItems: "center", fontWeight: 900, fontSize: 34, color: "#9AA0B0" }}>← Back</div>}
    </div>
  );
  const features = (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ padding: "56px 22px 12px", background: PINK, color: "#fff", fontWeight: 900, fontSize: 21 }}>✂️ {domain}</div>
      <div style={{ padding: "16px 22px 14px", background: `linear-gradient(160deg, ${PINK}, #B83D7A)`, color: "#fff" }}>
        <div style={{ fontWeight: 900, fontSize: 32, lineHeight: 1.05, letterSpacing: -1 }}>Your best cut.<br /><span style={{ color: "#FFE27A" }}>Booked in 30 sec.</span></div>
      </div>
      <Features rows={[
        [<SeoIcon />, "SEO", "top 3 for “salon near me”", a.seo],
        [<AiIcon />, "AI search", "ChatGPT recommends Rosa", a.aisearch],
        [<div style={{ width: 44, height: 44, borderRadius: 22, background: "#FFE3EF", display: "grid", placeItems: "center", fontSize: 24 }}>⚡</div>, "Fast new website", "loads in 1s, perfect on phones", a.fast],
        [<BotFace size={44} />, "AI assistant", "books appointments all night", a.assistant],
      ]} />
    </div>
  );

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 62%)`, fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      <Soundtrack voice={voice} music={music} sfx={sfx} vol={vol} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <BaseDefs blur={camera.blur} skyBot={skyBot} />
        <defs>
          <pattern id="hearts" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M30 26 c-4 -6 -12 -4 -12 2 c0 5 7 9 12 13 c5 -4 12 -8 12 -13 c0 -6 -8 -8 -12 -2 z" fill={PINK} opacity="0.08" /></pattern>
          <pattern id="cork" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill={CORK} /><circle cx="5" cy="7" r="1.6" fill="#A8743F" /><circle cx="16" cy="15" r="1.3" fill="#E0B07A" /><circle cx="19" cy="4" r="1.1" fill="#A8743F" /></pattern>
          <pattern id="planks" width="90" height="15" patternUnits="userSpaceOnUse"><rect width="90" height="15" fill="#7A5232" /><path d="M0 0 H90 M60 0 V15" stroke="#5E3E25" strokeWidth="2" /></pattern>
          <radialGradient id="lamp"><stop offset="0%" stopColor="#FFE7A8" stopOpacity="0.55" /><stop offset="100%" stopColor="#FFE7A8" stopOpacity="0" /></radialGradient>
        </defs>
        <g opacity={night}>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 800} r={1.5 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}</g>
        <g filter={camera.blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camera.transform}>
            {[[-500, 60, 1.2], [300, 0, 0.9], [1100, 110, 1.3], [1900, 30, 1]].map(([x, y, s], i) => <Cloud key={i} x={x + ((t * 16 + i * 220) % 700) - 350} y={y} s={s} o={Math.max(0, 1 - night)} />)}
            <Skyline n={night} />
            <Tree x={-160} y={1000} s={1.1} />
            <Palm x={770} y={1000} s={1.0} />
            <Tree x={1860} y={1000} s={1.1} />

            <Salon t={t} k={build} you={you}
              seated={[CUSTOMERS[0], CUSTOMERS[1]]} seatK={[present(0), present(1)]}
              ring={t >= a.ten && t < a.answers + 0.4} />
            {/* Rosa (gone home at 10 PM) */}
            {!(t >= b.clue4 - 0.1 && t < b.reveal) && <Person x={250} y={1000} s={1.45} t={t} phase={0.4} skin="#C98E64" shirt="#2A2F3A" apron={PINK} hair="bun" hairColor="#3B2A20"
              mood={rosaMood} tilt={rosaMood === "sad" ? 8 : 0}
              armR={snip ? [70, 50 + Math.sin(t * 16) * 12] : rosaMood === "shock" ? [150, 15] : [4, 0]} armL={rosaMood === "shock" ? [150, 15] : [4, 0]} />}
            {snip && (
              <g transform={`translate(318 800) rotate(${Math.sin(t * 16) * 10})`}>
                <path d="M0 0 L46 -10 M0 0 L46 10" stroke="#C8CED6" strokeWidth={6} strokeLinecap="round" transform={`rotate(${Math.sin(t * 16) * 12})`} />
                <circle cx={-10} cy={-8} r={8} fill="none" stroke={PINK} strokeWidth={4} /><circle cx={-10} cy={8} r={8} fill="none" stroke={PINK} strokeWidth={4} />
              </g>
            )}
            {/* waiting customers */}
            {[2, 3].map((i, j) => {
              const k = present(i);
              return k > 0.01 && <Person key={i} x={500 + j * 110} y={1000} s={1.2 * Math.min(1, k)} t={t} phase={i} skin={CUSTOMERS[i].skin} shirt={CUSTOMERS[i].shirt} hair={CUSTOMERS[i].hair} hairColor={CUSTOMERS[i].hc} mood="happy" />;
            })}
            {[[140, 800], [360, 800], [500, 800], [610, 800]].map(([x, y], i) => <Poof key={i} x={x} y={y} at={goneAt[i]} />)}

            {/* detective agency */}
            <g>
              <rect x={800} y={430} width={940} height={44} fill={vg("#1E2638", 0.1, -0.1)} />
              <rect x={820} y={470} width={900} height={530} fill={vg("#2B3550", 0.06, -0.1)} />
              {[0, 1, 2, 3].map((i) => <path key={i} d={`M${1720 - i * 70} 470 L${1660 - i * 70} 470 L${1180 - i * 70} 1000 L${1240 - i * 70} 1000 Z`} fill="#FFE7A8" opacity={0.05} />)}
              <rect x={820} y={985} width={900} height={15} fill="url(#planks)" />
              <rect x={1188} y={470} width={4} height={30} fill="#111" /><path d="M1166 520 Q1166 498 1190 498 Q1214 498 1214 520 Z" fill="#3A4060" />
              <ellipse cx={1190} cy={720} rx={420} ry={300} fill="url(#lamp)" />
              <g transform={`translate(1190 710) scale(${build(0.3)}) translate(-1190 -710)`}>
                <rect x={880} y={505} width={620} height={410} rx={10} fill={vg("#7A5232", 0.1, -0.15)} />
                <rect x={896} y={521} width={588} height={378} fill="url(#cork)" />
              </g>
              <rect x={800} y={430} width={20} height={570} fill={hg("#3A4562")} /><rect x={1720} y={430} width={20} height={570} fill={hg("#3A4562")} />
            </g>
            {/* board contents */}
            {(() => {
              const hk = pop(a.where - 0.05, 10);
              return hk > 0.01 && <g transform={`translate(1190 552) scale(${hk})`}><rect x={-250} y={-22} width={500} height={44} rx={6} fill="#FDFBF5" /><text x={0} y={9} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={24} fill={INK} letterSpacing={2}>CASE #40 · MISSING CUSTOMERS</text></g>;
            })()}
            {CLUES.map(([x, y], i) => t >= pinAt[i] && (
              <path key={`s${i}`} d={`M${x} ${y - 72} Q${(x + CENTER[0]) / 2} ${(y + CENTER[1]) / 2 + 40} ${CENTER[0]} ${CENTER[1] - 70}`} stroke={RED} strokeWidth={4} fill="none"
                strokeDasharray={600} strokeDashoffset={600 * (1 - ramp(pinAt[i], pinAt[i] + 0.35))} opacity={0.6 + 0.4 * (whisper > 0.1 ? Math.abs(Math.sin(t * 5)) : 1)} />
            ))}
            {(() => {
              const k = pop(a.where + 0.1, 10);
              const flip = ramp(a.find2 - 0.15, a.find2 + 0.1);
              return k > 0.01 && (
                <g transform={`translate(${CENTER[0]} ${CENTER[1]}) scale(${Math.min(1.1, k) * (flip > 0 && flip < 1 ? Math.abs(1 - 2 * flip) : 1)} ${Math.min(1.1, k)})`} filter="url(#soft)">
                  <rect x={-110} y={-80} width={220} height={176} rx={4} fill="#FDFBF5" />
                  {flip < 0.5 ? (
                    <g>
                      <rect x={-96} y={-68} width={192} height={120} fill="#FBE9EC" />
                      <rect x={-80} y={-30} width={40} height={70} rx={10} fill={PINK} /><rect x={-10} y={-30} width={40} height={70} rx={10} fill={PINK} />
                      <text x={0} y={-40} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={16} fill={INK}>{you}</text>
                      <text x={0} y={82} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill={RED}>40 MISSING</text>
                    </g>
                  ) : (
                    <g>
                      <rect x={-96} y={-68} width={192} height={150} fill={RED} />
                      {["THEY", "COULDN'T", "FIND HER"].map((s, j) => <text key={s} x={0} y={-24 + j * 32} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={24} fill="#fff">{s}</text>)}
                    </g>
                  )}
                  <circle cx={0} cy={-80} r={10} fill={RED} />
                </g>
              );
            })()}
            {CLUES.map(([x, y, label], i) => {
              const slot = pop([a.one, a.two, a.three3, a.four][i] - 0.05, 12) * (1 - ramp(pinAt[i] - 0.1, pinAt[i]));
              return (
                <g key={i}>
                  {slot > 0.01 && <g transform={`translate(${x} ${y}) scale(${slot})`}><rect x={-88} y={-72} width={176} height={152} rx={6} fill="none" stroke="#FDFBF5" strokeWidth={4} strokeDasharray="12 8" /><text x={0} y={14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#FDFBF5">CLUE {i + 1}</text></g>}
                  <Polaroid x={x} y={y} k={pop(pinAt[i], 9)} label={label} rot={[-4, 3, 2, -3][i]}>{clueArt(i)}</Polaroid>
                  <Stamp x={x} y={y + 6} k={pop(fixAt[i] - 0.05, 9)} text="FIXED" c={GREEN} size={36} rot={-12} />
                  <Sparkles x={x} y={y} at={fixAt[i]} r={130} n={8} />
                </g>
              );
            })}
            {/* the detective */}
            <Person x={1620} y={1000} s={1.45} t={t} phase={2} skin="#E5B08C" shirt="#B8925A" pants="#3A3F4A" hair="short" hairColor="#2A1D18" fedora="#4A4F5C" mustache
              mood={t >= a.closed ? "happy" : whisper > 0.3 ? "shock" : "smug"}
              armR={t >= a.today && t < b.setup ? [110, 40] : t >= a.closed ? [150, 25] : [4, 0]} armL={[4, 0]} />
            {t >= a.today && t < b.setup && (
              <g transform={`translate(1540 ${700 + Math.sin(t * 4) * 6})`} filter="url(#soft)">
                <rect x={30} y={30} width={18} height={70} rx={8} fill="#5A3A26" transform="rotate(-40 39 65)" />
                <circle r={46} fill="#DDF1FA" fillOpacity={0.55} stroke="#3A3F4A" strokeWidth={9} />
              </g>
            )}
            {(() => {
              const k = pop(a.assistant - 0.1, 10);
              return k > 0.01 && <Robot x={1560} y={600} s={0.62 * Math.min(1.05, k)} t={t} mood={t >= a.assistant && t < a.night + 0.4 ? "talk" : "happy"} wave={t >= a.closed ? 1 : 0} glow={0.5} />;
            })()}

            <Street />
            <Bush x={-260} y={1000} /><Bush x={760} y={1000} s={0.8} /><Bush x={1800} y={1000} s={0.9} />

            <rect x={-1800} y={-1600} width={5200} height={5400} fill="#0A1233" opacity={0.45 * night} />

            {/* ---- story beats ---- */}
            <Chip x={350} y={620} k={life(a.month, a.vanish)} text="📅 EVERY MONTH" bg="#fff" fg={INK} rot={-4} size={30} />
            <Chip x={350} y={720} k={life(a.forty, a.salon)} text="40 CUSTOMERS" bg={RED} rot={4} size={38} />
            <Bubble x={250} y={600} w={170} h={58} k={life(a.meet, b.clue1)} color={INK}>
              <circle cx={-54} cy={-29} r={14} fill={PINK} /><text x={12} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">Rosa</text>
            </Bubble>
            <Chip x={430} y={700} k={life(a.best, a.thursday)} text="BEST CUTS ★ 4.9" bg={PINK} rot={-4} size={30} />
            <Bubble x={500} y={660} w={240} h={60} k={life(a.thursday, b.clue1)}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>THURSDAY</text>
            </Bubble>
            <Chip x={250} y={860} k={life(a.empty, b.clue1)} text="EMPTY CHAIRS" bg="#6B7288" rot={3} size={32} />

            <Bubble x={350} y={660} w={250} h={60} k={life(a.ten, b.reveal)}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>🌙 10:00 PM</text>
            </Bubble>
            <Bubble x={560} y={760} w={260} h={60} k={life(a.book, a.nobody2)}>
              <PhoneGlyph x={-96} y={-30} c={GREEN} s={1.2} /><text x={14} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill={INK}>“Can I book?”</text>
            </Bubble>
            <Bubble x={560} y={760} w={260} h={70} k={life(a.nobody2, b.reveal)} color={RED}>
              <text x={0} y={-24} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill="#fff">No answer</text>
            </Bubble>

            <Stamp x={350} y={760} k={pop(a.booked - 0.05, 9) * (1 - ramp(b.close - 0.3, b.close))} text="FULLY BOOKED" c={GREEN} size={54} rot={-8} />
            <Stamp x={1190} y={720} k={pop(a.closed - 0.05, 8)} text="CASE CLOSED" c={RED} size={76} rot={-12} />
          </g>
        </g>
        <Finish spot={whisper} flash={Math.max(0, 1 - Math.abs(t - a.closed - 0.05) * 8)} />
      </svg>

      {screen && (
        <PhoneFrame key={group!} since={since} out={cardOut}>
          {screen === "search" ? searchScreen : screen === "ai" ? aiScreen : screen === "old" ? oldScreen : features}
        </PhoneFrame>
      )}
      {t < cardAt && t >= a.forty - 0.05 && (
        t < a.fully - 0.05
          ? <TopPill show={a.forty - 0.05}><span style={{ fontWeight: 900, fontSize: 24, color: "#8A90A3", letterSpacing: 1 }}>👻 MISSING</span><span style={{ fontWeight: 900, fontSize: 44, color: RED }}>40/mo</span></TopPill>
          : <TopPill show={a.forty - 0.05} bg={GREEN}><span style={{ fontWeight: 900, fontSize: 24, color: "#fff", letterSpacing: 1, opacity: 0.85 }}>BOOKED</span><span style={{ fontWeight: 900, fontSize: 44, color: "#fff", transform: `scale(${1 + (t >= a.fully ? 0.3 * Math.exp(-(t - a.fully) * 6) : 0)})` }}>{Math.min(40, Math.floor((t - a.fully + 0.05) * 30))} ✓</span></TopPill>
      )}
      <OneWord top={330} words={words} until={cardAt} hot={["vanish", "forty", "rosa", "empty", "three", "mentioned", "broken", "gone", "nobody", "find", "seo", "search", "website", "assistant", "booked", "closed"]} />
      <EndCard at={cardAt} endCard={endCard} />
    </AbsoluteFill>
  );
};
