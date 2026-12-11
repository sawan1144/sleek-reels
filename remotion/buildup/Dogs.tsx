import { AbsoluteFill, Easing, interpolate } from "remotion";
import { Bush, Check, Cloud, GOLD, GREEN, hg, INK, mix, OneWord, Person, Robot, shade, Tree, useT, vg, type PersonProps } from "./kit";
import { loadFonts } from "../fonts";
import { House, Skyline } from "./Steal";
import { AiIcon, AskBar, BaseDefs, BotHeader, EndCard, Finish, PhoneFrame, Soundtrack, Sparkles, Street, Thread, useCamera, wordAt, type Cam, type Msg, type ReelProps } from "./parts";

/**
 * "You open a dog salon..." : a tall two-storey cutaway that fills the frame. Downstairs is dog chaos; the empty
 * upstairs gets fitted out by each service (website desk, #1 neon, AI neon, robot, calendar).
 * Opens on a muddy dog shaking mud at the lens. Continuous camera; one whip to a customer's home.
 */
export type DogsProps = ReelProps;

const TEAL = "#0E9AA7";
const PINK = "#FF6F91";
const CREAM = "#FFF3E2";
const MUD = "#6B4423";
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Breed = { coat: string; light: string; ears: "floppy" | "point" | "puff"; fluffy?: boolean };
const BREEDS: Breed[] = [
  { coat: "#E9A94B", light: "#FBE0AE", ears: "floppy" },
  { coat: "#F4F1EC", light: "#FFFFFF", ears: "puff", fluffy: true },
  { coat: "#8B5E3C", light: "#D9B48C", ears: "floppy" },
  { coat: "#E58A43", light: "#FFF1DE", ears: "point" },
  { coat: "#6F7785", light: "#E6EAF0", ears: "point" },
];

type DogProps = { x: number; y: number; s?: number; t: number; b: Breed; mud?: number; fluff?: number; shake?: number; shades?: boolean; bow?: string; sad?: boolean; hop?: number; phase?: number };
const Dog: React.FC<DogProps> = ({ x, y, s = 1, t, b, mud = 0, fluff = 0, shake = 0, shades, bow, sad, hop = 0, phase = 0 }) => {
  const wag = Math.sin(t * (sad ? 3 : 13) + phase) * (sad ? 6 : 24);
  const head = Math.sin(t * 46) * 13 * shake + Math.sin(t * 2 + phase) * 2;
  const blink = Math.floor((t + phase) * 30) % 88 < 4;
  const puff = b.fluffy || fluff > 0.01;
  const f = b.fluffy ? Math.max(0.8, fluff) : fluff;
  const c = mix(b.coat, MUD, mud * 0.45), l = mix(b.light, MUD, mud * 0.3);
  const breathe = 1 + Math.sin(t * 5 + phase) * 0.012;
  return (
    <g transform={`translate(${x} ${y - hop}) scale(${s} ${s * breathe})`}>
      <ellipse cx={0} cy={hop / Math.max(0.1, s)} rx={74} ry={9} fill="#000" opacity={0.16} />
      <g transform={`rotate(${wag} 44 -40)`}>
        <path d="M40 -34 Q92 -58 84 -112" stroke={c} strokeWidth={puff ? 26 : 19} fill="none" strokeLinecap="round" />
        {puff && <circle cx={84} cy={-114} r={24 * f} fill={l} />}
      </g>
      <g transform={`rotate(${head * 0.35} 0 -20)`}>
        {puff && Array.from({ length: 12 }, (_, i) => { const g = (i / 12) * Math.PI * 2; return <circle key={i} cx={Math.cos(g) * 54} cy={-70 + Math.sin(g) * 58} r={27 * f} fill={i % 2 ? c : shade(c, 0.12)} />; })}
        <ellipse cx={0} cy={-68} rx={58} ry={70} fill={vg(c, 0.1, -0.14)} />
        <ellipse cx={0} cy={-64} rx={34} ry={50} fill={l} />
        {[-42, 10].map((px) => <g key={px}><rect x={px} y={-58} width={32} height={58} rx={15} fill={vg(c, 0.08, -0.08)} /><ellipse cx={px + 16} cy={-9} rx={20} ry={11} fill={l} /></g>)}
        {mud > 0.01 && <g opacity={mud} fill={MUD}><ellipse cx={-30} cy={-84} rx={24} ry={17} /><ellipse cx={28} cy={-54} rx={21} ry={24} /><circle cx={4} cy={-100} r={12} /><path d="M-44 -34 h36 v34 q-18 10 -36 0 z M8 -28 h38 v28 q-18 10 -38 0 z" opacity={0.9} /></g>}
      </g>
      <g transform={`translate(0 -152) rotate(${head})`}>
        {puff && Array.from({ length: 10 }, (_, i) => { const g = (i / 10) * Math.PI * 2; return <circle key={i} cx={Math.cos(g) * 46} cy={-6 + Math.sin(g) * 42} r={23 * f} fill={i % 2 ? c : shade(c, 0.14)} />; })}
        {b.ears === "point" && [-1, 1].map((k) => <path key={k} d={`M${k * 18} -36 L${k * 52} -86 L${k * 52} -14 Z`} fill={vg(shade(c, -0.12), 0.1, -0.1)} />)}
        <rect x={-54} y={-48} width={108} height={96} rx={46} fill={vg(c, 0.14, -0.1)} />
        {b.ears !== "point" && [-1, 1].map((k) => <ellipse key={k} cx={k * 54} cy={4} rx={20} ry={42} fill={vg(shade(c, b.ears === "puff" ? 0 : -0.2), 0.1, -0.1)} transform={`rotate(${k * -(14 + shake * Math.abs(Math.sin(t * 46)) * 60)} ${k * 48} -26)`} />)}
        {b.ears === "puff" && <><circle cx={-16} cy={-48} r={24} fill={c} /><circle cx={16} cy={-50} r={26} fill={shade(c, 0.15)} /><circle cx={0} cy={-62} r={22} fill={c} /></>}
        <ellipse cx={0} cy={22} rx={35} ry={26} fill={l} />
        {mud > 0.01 && <g opacity={mud} fill={MUD}><ellipse cx={-26} cy={-26} rx={20} ry={14} /><ellipse cx={34} cy={8} rx={13} ry={17} /><circle cx={6} cy={-38} r={8} /></g>}
        {shake > 0.4 || blink ? [-22, 22].map((e) => <path key={e} d={`M${e - 10} -6 q10 ${shake > 0.4 ? -9 : 8} 20 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />)
          : [-22, 22].map((e) => <g key={e}><ellipse cx={e} cy={-6} rx={10} ry={12} fill={INK} /><circle cx={e + 4} cy={-11} r={4} fill="#fff" /></g>)}
        {sad && <path d="M-34 -24 L-14 -30 M34 -24 L14 -30" stroke={shade(c, -0.45)} strokeWidth={5} strokeLinecap="round" />}
        {!sad && <path d="M-11 34 Q0 72 11 34 Z" fill="#F2788F" />}
        <path d="M-16 32 Q0 40 16 32" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        <ellipse cx={0} cy={11} rx={13} ry={9} fill={INK} /><ellipse cx={-4} cy={8} rx={4} ry={2.5} fill="#fff" opacity={0.6} />
        {shades && <g><rect x={-44} y={-24} width={40} height={28} rx={10} fill="#12151F" /><rect x={4} y={-24} width={40} height={28} rx={10} fill="#12151F" /><path d="M-6 -16 h12 M-36 -18 l14 12 M12 -18 l14 12" stroke="#fff" strokeWidth={4} opacity={0.65} /></g>}
      </g>
      {bow && <g transform="translate(0 -104)"><path d="M0 0 L-34 -16 V16 Z M0 0 L34 -16 V16 Z" fill={bow} /><circle r={9} fill={shade(bow, -0.2)} /></g>}
    </g>
  );
};

const Foam: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g opacity={Math.min(1, k * 1.4)}>
    {Array.from({ length: 15 }, (_, i) => <circle key={i} cx={152 + i * 20} cy={866 + Math.sin(t * 6 + i * 1.7) * 6 - (i % 3) * 9} r={(17 + (i % 4) * 6) * k} fill={i % 3 ? "#FFFFFF" : "#E9F8FF"} />)}
    {Array.from({ length: 12 }, (_, i) => { const q = (t * 0.55 + i / 12) % 1; return <circle key={i} cx={170 + ((i * 61) % 260) + Math.sin(t * 3 + i) * 14} cy={850 - q * 300} r={7 + (i % 4) * 5} fill="#DDF5FF" stroke="#fff" strokeWidth={3} opacity={k * (1 - q) * 0.8} />; })}
  </g>
);

const Tub: React.FC = () => (
  <g>
    {[186, 418].map((x) => <path key={x} d={`M${x - 14} 980 q14 26 30 0 z`} fill={GOLD} />)}
    <path d="M150 858 V770 Q150 736 184 736 Q214 736 214 762" stroke={GOLD} strokeWidth={13} fill="none" strokeLinecap="round" />
    <path d="M138 872 H466 L440 974 Q434 990 416 990 H188 Q170 990 164 974 Z" fill={vg("#FFFFFF", 0, -0.16)} />
    <rect x={124} y={856} width={356} height={24} rx={12} fill={vg("#F4F8FB", 0.1, -0.12)} />
    <text x={302} y={948} textAnchor="middle" fontSize={44}>🐾</text>
  </g>
);

const Neon: React.FC<{ x: number; y: number; k: number; c: string; big: string; small: string; t: number }> = ({ x, y, k, c, big, small, t }) => (k > 0.01 ? (
  <g transform={`translate(${x} ${y}) scale(${Math.min(1.15, k)})`}>
    <rect x={-72} y={-72} width={144} height={136} rx={22} fill="#1A2238" stroke={c} strokeWidth={6} style={{ filter: `drop-shadow(0 0 ${12 + Math.sin(t * 6) * 4}px ${c})` }} />
    <text x={0} y={10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={58} fill={c}>{big}</text>
    <text x={0} y={46} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill="#fff">{small}</text>
  </g>
) : null);

type CW = { skin: string; shirt: string; hair: PersonProps["hair"]; hc: string; x: number; dx: number };
const CROWD: CW[] = [
  { skin: "#F1C7A5", shirt: "#3F8FE8", hair: "bun", hc: "#5A3A26", x: 640, dx: 560 },
  { skin: "#8D5A3B", shirt: "#F2B33D", hair: "curly", hc: "#1F1612", x: 786, dx: 712 },
  { skin: "#F6D2B8", shirt: "#8C6BE0", hair: "short", hc: "#6B4A33", x: 930, dx: 858 },
  { skin: "#C98E64", shirt: "#3DBA6C", hair: "bald", hc: "#2A1D18", x: 1064, dx: 1000 },
];

export const Dogs: React.FC<DogsProps> = ({ total, beats: b, words, voice, music, sfx, you, domain, endCard }) => {
  loadFonts();
  const { t, fps, pop, ramp } = useT();
  const w = wordAt(words);
  const a = {
    salon: w("salon"), first: w("first"), very: w("very"), muddy: w("muddy"), wash: w("wash"), fluff: w("fluff"), leaves: w("leaves"), famous: w("famous"),
    rains: w("rains"), every: w("every"), needs: w("needs"),
    hands: w("hands"), phone: w("phone", b.phone), ringing: w("ringing"), missed: w("missed"), ninety: w("ninety"), gone: w("gone"),
    website: w("website", b.site), prices: w("prices"), photos: w("photos"), online: w("online"), booking: w("booking"),
    seo: w("seo", b.seo), first2: w("first", b.seo),
    chatgpt: w("chatgpt"), best: w("best"), says: w("says"), name: w("name"),
    assistant: w("assistant", b.bot), midnight: w("midnight"), asks: w("asks"), can: w("can"), poodle: w("poodle"), books: w("books"), seconds: w("seconds"),
    wash2: w("wash", b.end), desk: w("desk"), itself: w("itself"),
    congrats: w("congrats"), web2: w("website", b.congrats), seo2: w("seo", b.congrats), ai2: w("ai", b.congrats), as2: w("assistant", b.congrats),
  };
  const cardAt = b.cta;

  const HOME: Cam = [2030, 1000, 1.25];
  const WIDE: Cam = [540, 600, 1.02];
  const UP: Cam = [540, 752, 1.16];
  const SKY: Cam = [540, -70, 1.0];
  const keys: [number, Cam][] = [
    [0, [640, 900, 4.0]], [0.75, [640, 890, 3.5]], [a.salon + 0.35, WIDE], [a.first + 0.2, [550, 615, 1.06]], [a.very + 0.15, [610, 770, 1.6]], [a.muddy + 0.2, [640, 850, 2.4]],
    [a.wash - 0.15, [620, 840, 2.2]], [a.wash + 0.3, [320, 800, 1.85]], [a.fluff - 0.15, [330, 800, 1.9]], [a.fluff + 0.25, [470, 810, 2.0]],
    [a.leaves, [500, 800, 1.9]], [a.famous + 0.05, [740, 815, 2.1]], [b.rain - 0.15, [750, 810, 2.0]], [a.rains + 0.3, [540, 590, 1.0]], [a.every + 0.2, [590, 610, 1.04]], [a.needs + 0.5, [640, 720, 1.35]],
    [b.phone, [600, 720, 1.35]], [a.hands + 0.2, [340, 790, 1.8]], [a.phone - 0.2, [350, 790, 1.8]], [a.ringing, [640, 735, 1.5]], [a.ninety, [620, 700, 1.3]], [b.site, [600, 690, 1.26]],
    [b.site + 0.6, UP], [b.seo - 0.2, [540, 740, 1.2]], [b.seo + 0.55, SKY], [a.seo, [540, -90, 1.04]], [a.first2 - 0.1, [540, -110, 1.06]], [b.ai - 0.1, [540, -60, 1.04]],
    [b.ai + 0.3, HOME], [b.bot - 0.2, [2040, 1000, 1.28]], [b.bot + 0.15, [560, 600, 1.1]], [a.assistant, [690, 430, 1.5]], [b.bot + 1.6, [690, 430, 1.46]],
    [a.midnight + 0.35, UP], [b.end - 0.25, [570, 745, 1.22]], [a.wash2, [340, 780, 1.75]], [a.desk, [560, 600, 1.15]], [a.itself + 0.4, [540, 600, 1.02]],
    [b.congrats, [540, 605, 1.04]], [a.web2 - 0.2, [540, 580, 1.1]], [total, [540, 600, 1.0]],
  ];
  const camera = useCamera(keys, [a.salon + 0.1, a.rains, a.gone, a.first2, a.congrats], [a.muddy, a.fluff, a.famous, a.every, a.ringing, a.ninety, a.website, a.first2, a.name, a.assistant, a.books, a.congrats]);

  const rain = ramp(b.rain, a.rains + 0.1) * (1 - ramp(a.phone, a.missed));
  const night = 0.9 * ramp(a.midnight - 0.25, a.midnight + 0.2) * (1 - ramp(b.end - 0.2, b.end + 0.2));
  const skyTop = mix(mix("#4FB4F0", "#52606F", rain), "#111A48", night), skyBot = mix(mix("#D5F0FC", "#93A0AE", rain), "#33407A", night), sky = mix(skyBot, skyTop, 0.45);
  const asleep = night > 0.45;

  // the first customer
  const toTub = ramp(a.wash - 0.15, a.wash + 0.3), toTable = ramp(a.fluff - 0.1, a.fluff + 0.2);
  const strut = interpolate(t, [a.leaves, a.famous, b.rain - 0.1, b.rain + 0.9], [520, 740, 750, 1500], cl);
  const d0x = t < a.fluff - 0.1 ? 640 - 400 * toTub : t < a.leaves ? 240 + 280 * toTable : strut;
  const d0y = t < a.fluff - 0.1 ? 1000 - 56 * toTub : 944 + 56 * toTable;
  const d0hop = t < a.fluff - 0.1 ? Math.sin(toTub * Math.PI) * 200 : t < a.leaves ? Math.sin(toTable * Math.PI) * 170 : t < a.famous ? Math.abs(Math.sin(t * 11)) * 26 : 0;
  const shake0 = t < 1.15 || (t > a.muddy - 0.1 && t < a.muddy + 0.5) ? 1 : 0;
  const inTub = t >= a.wash + 0.1 && t < a.fluff - 0.02;
  const d0 = t < b.rain + 0.9 ? (
    <Dog x={d0x} y={d0y} t={t} b={BREEDS[0]} mud={1 - ramp(a.wash + 0.2, a.fluff)} fluff={t >= a.fluff ? Math.max(0, Math.min(1.15, pop(a.fluff + 0.15, 7))) : 0} shake={shake0} shades={t >= a.famous - 0.15} bow={t >= a.fluff + 0.2 ? PINK : undefined} hop={d0hop} />
  ) : null;
  const tub2 = Math.max(0, Math.min(1, pop(a.needs, 9)));
  const foam = Math.max(0, inTub ? Math.min(1, pop(a.wash + 0.2, 10)) : 0, t >= a.needs && !asleep ? tub2 : 0);
  const washing = (t >= a.wash && t < a.fluff) || (t >= b.phone - 0.2 && !asleep);

  const inK = (i: number) => ramp(a.every - 0.35 + i * 0.12, a.every + 0.55 + i * 0.12);
  const ringing = t >= a.phone - 0.05 && t < b.site;
  const n = t < a.missed ? 0 : Math.min(12, 1 + Math.floor((t - a.missed) * 7));
  const won = t < b.end ? 0 : Math.min(12, Math.floor((t - b.end) * 6));
  const clean = [a.website, a.first2 + 0.3, a.name, b.end];

  const lit = ramp(a.website - 0.35, a.website);
  const screen = t >= b.site + 0.4 && t < b.seo - 0.1 ? "site" : t >= b.ai + 0.35 && t < b.bot - 0.1 ? "ai" : t >= a.midnight + 0.1 && t < b.end - 0.2 ? "chat" : null;
  const since = { site: b.site + 0.4, ai: b.ai + 0.35, chat: a.midnight + 0.1 }[screen ?? "site"];
  const until = { site: b.seo - 0.1, ai: b.bot - 0.1, chat: b.end - 0.2 }[screen ?? "site"];
  const cardOut = ramp(until - 0.25, until);
  const capTop = (cw: { startMs: number; endMs: number }) => {
    const nx = words.find((x) => x.startMs > cw.startMs);
    const s = cw.startMs / 1000 - 0.04, e = Math.min(nx ? nx.startMs / 1000 : Infinity, cw.endMs / 1000 + 0.45);
    if (s < b.bot - 0.1 && e > b.ai + 0.2) return 240;
    if ([[b.site + 0.4, b.seo - 0.1], [a.midnight + 0.1, b.end - 0.2]].some(([p, q]) => s < q && e > p + 0.05)) return 735;
    if (s >= b.bot - 0.1 && s < a.midnight - 0.1) return 1170;
    return 1420;
  };

  const tracker = [
    { icon: "🌐", label: "Website", at: a.website, pulse: a.web2 },
    { icon: "🔍", label: "SEO", at: a.seo, pulse: a.seo2 },
    { icon: "✨", label: "AI search", at: a.name, pulse: a.ai2 },
    { icon: "💬", label: "AI assistant", at: a.assistant, pulse: a.as2 - 0.3 },
    { icon: "📅", label: "Booking", at: a.books, pulse: a.as2 + 0.2 },
  ];
  const vol = (f: number) => (music?.volume ?? 0) * interpolate(f / fps, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], cl);

  /* ---- phone screens ---- */
  const dogTile = (i: number) => (
    <div key={i} style={{ flex: 1, height: 130, borderRadius: 16, overflow: "hidden", background: ["#FFE1E9", "#D8F3F5", "#FFF0CF"][i] }}>
      <svg width="100%" height="100%" viewBox="-90 -250 180 260"><Dog x={0} y={0} t={t} b={BREEDS[[1, 0, 3][i]]} bow={[PINK, TEAL, "#8C6BE0"][i]} phase={i} /></svg>
    </div>
  );
  const siteScreen = (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ padding: "56px 22px 12px", background: TEAL, color: "#fff", fontWeight: 900, fontSize: 20 }}>🐾 {domain}</div>
      <div style={{ padding: "18px 22px", background: `linear-gradient(160deg, ${TEAL}, #23C4C9)`, color: "#fff", fontWeight: 900, fontSize: 38, lineHeight: 1.05, letterSpacing: -1 }}>Muddy in.<br /><span style={{ color: "#FFE7A0" }}>Fluffy out.</span></div>
      <div style={{ padding: "8px 18px", opacity: pop(a.prices - 0.1) }}>
        {[["Bath + brush", "$55"], ["Full groom", "$90"], ["Puppy's first", "$45"]].map(([x, p]) => <div key={x} style={{ display: "flex", justifyContent: "space-between", padding: "12px 16px", marginTop: 8, borderRadius: 14, background: "#F2FAFA", fontWeight: 800, fontSize: 21, color: INK }}><span>{x}</span><span style={{ color: TEAL }}>{p}</span></div>)}
      </div>
      <div style={{ display: "flex", gap: 10, padding: "8px 18px", opacity: pop(a.photos - 0.1) }}>{[0, 1, 2].map(dogTile)}</div>
      <div style={{ margin: "14px 18px", padding: 20, borderRadius: 20, background: t >= a.booking ? GREEN : PINK, color: "#fff", textAlign: "center", fontWeight: 900, fontSize: 26, transform: `scale(${0.6 + 0.4 * pop(a.online - 0.05, 9)})`, opacity: pop(a.online - 0.05, 9) }}>{t >= a.booking ? "Booked ✓" : "Book a bath →"}</div>
      <div style={{ margin: "0 18px", padding: 18, borderRadius: 18, background: "#FFF6E3", fontWeight: 800, fontSize: 21, color: INK, opacity: pop(a.online + 0.1) }}><span style={{ color: "#E8A33D" }}>★★★★★</span><br />"He came back a celebrity."</div>
    </div>
  );
  const aiMs: Msg[] = [
    { at: a.chatgpt - 0.15, who: "user", text: "Who's the best dog groomer in town?" },
    { at: a.best, who: "typing", until: a.says - 0.1 },
    { at: a.says - 0.1, who: "ai", text: <><b>Good Boys Dog Salon</b>. ⭐ 4.9, gentle with nervous dogs, and you can book online.</> },
    { at: a.name, who: "card", title: "Good Boys", sub: "Top pick · Book now" },
  ];
  const aiScreen = (
    <div style={{ height: "100%", background: "#F7F7FB", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "60px 22px 14px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #E6E8EF", background: "#fff" }}><AiIcon /><div style={{ fontWeight: 900, fontSize: 22, color: INK }}>AI search</div></div>
      <Thread ms={aiMs} accent={TEAL} /><AskBar />
    </div>
  );
  const chatMs: Msg[] = [
    { at: a.midnight + 0.35, who: "bot", text: "Hi! Good Boys here 🐶 How can I help?" },
    { at: a.can - 0.1, who: "user", text: "Can you fit in a nervous poodle? 🥺" },
    { at: a.poodle, who: "typing", until: a.books - 0.05 },
    { at: a.books - 0.05, who: "bot", text: "Of course! Quiet slot, 9 AM tomorrow 💙" },
    { at: a.seconds - 0.1, who: "card", title: "Booked · 9:00 AM", sub: "12:04 AM · took 4 seconds" },
  ];
  const chatScreen = (
    <div style={{ height: "100%", background: "#F3F5F9", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "54px 22px 12px", background: TEAL, color: "#fff", fontWeight: 900, fontSize: 20 }}>🐾 {domain}</div>
      <BotHeader name="Good Boys Assistant" /><Thread ms={chatMs} accent={TEAL} /><AskBar />
    </div>
  );

  /* ---- ranking race in the sky ---- */
  const climb = interpolate(t, [a.seo + 0.1, a.first2], [4, 0], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const rank = Math.max(1, Math.round(interpolate(t, [a.seo + 0.1, a.first2], [27, 1], cl)));
  const rivals = ["Paws Palace", "Wag & Wash", "Bark Avenue", "The Dog House"];
  const race = (() => {
    const k = pop(b.seo + 0.1, 12);
    if (k < 0.01 || t > b.ai + 0.5) return null;
    const gold = t >= a.first2 - 0.05;
    return (
      <g transform={`translate(540 ${-690 - (1 - Math.min(1, k)) * 300})`}>
        <g filter="url(#soft)">
          <rect x={-430} y={0} width={860} height={104} rx={52} fill="#fff" />
          <circle cx={-368} cy={48} r={20} fill="none" stroke="#4285F4" strokeWidth={8} /><path d="M-354 62 L-336 80" stroke="#4285F4" strokeWidth={9} strokeLinecap="round" />
          <text x={-312} y={67} fontFamily="Inter" fontWeight={800} fontSize={46} fill={INK}>dog groomer near me</text>
        </g>
        <text x={390} y={66} textAnchor="end" fontFamily="Inter" fontWeight={900} fontSize={34} fill={gold ? GREEN : "#E8474C"}>{rank > 20 ? "PAGE 3" : rank > 10 ? "PAGE 2" : "PAGE 1"}</text>
        {rivals.map((r, i) => {
          const slot = i + Math.max(0, Math.min(1, i + 1 - climb));
          return (
            <g key={r} transform={`translate(0 ${136 + slot * 118})`} filter="url(#soft)">
              <rect x={-410} y={0} width={820} height={102} rx={26} fill="#fff" /><circle cx={-350} cy={51} r={30} fill={["#8C6BE0", "#F2B33D", "#3F8FE8", "#7B8196"][i]} />
              <text x={-300} y={64} fontFamily="Inter" fontWeight={800} fontSize={38} fill="#4A5166">{r}</text>
            </g>
          );
        })}
        <g transform={`translate(0 ${136 + climb * 118}) scale(${gold ? 1 + 0.1 * Math.min(1, pop(a.first2 - 0.05, 7)) : 1.02})`} filter="url(#soft)">
          <rect x={-420} y={0} width={840} height={102} rx={26} fill={gold ? "#FFE08A" : "#FFE3EA"} stroke={gold ? GOLD : PINK} strokeWidth={7} />
          <text x={-384} y={67} fontFamily="Inter" fontWeight={900} fontSize={46} fill={gold ? "#9A6B00" : PINK}>#{rank}</text>
          <text x={-264} y={67} fontFamily="Inter" fontWeight={900} fontSize={44} fill={INK}>{you} {gold ? "👑" : "🐾"}</text>
          <text x={384} y={65} textAnchor="end" fontFamily="Inter" fontWeight={800} fontSize={32} fill="#E8A33D">★ 4.9</text>
        </g>
      </g>
    );
  })();

  const money = t >= a.missed - 0.1 && t < b.site + 0.25 ? -1 : t >= b.end && t < b.congrats ? 1 : 0;

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 70%)`, fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      <Soundtrack voice={voice} music={music} sfx={sfx} vol={vol} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <BaseDefs blur={camera.blur} skyBot={skyBot} />
        <defs><pattern id="ptile" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#CDEFF1" /><path d="M0 0 H56 M0 0 V56" stroke="#fff" strokeWidth="5" /></pattern></defs>
        <g opacity={night}>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 800} r={1.5 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}</g>
        <g filter={camera.blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camera.transform}>
            {[[-300, -60, 1.1], [300, -860, 1.3], [1000, -420, 1.1], [1150, 40, 1], [1900, 60, 1.1], [60, -330, 0.9]].map(([x, y, s], i) => <Cloud key={i} x={x + ((t * 14 + i * 90) % 260) - 130} y={y} s={s} o={Math.max(0, 1 - night - rain * 0.7)} />)}
            <Skyline n={night} />
            <Tree x={-60} y={1000} s={1.5} /><Tree x={1180} y={1000} s={1.4} /><Tree x={1480} y={1000} s={1.1} />
            {rain > 0.02 && <g opacity={rain}>{Array.from({ length: 150 }, (_, i) => { const x = -300 + ((i * 97 + t * 60) % 1700), y = -300 + ((i * 173 + t * 1700) % 1400); return <path key={i} d={`M${x} ${y} l-14 60`} stroke="#E6F0FA" strokeWidth={4} opacity={0.7} />; })}</g>}

            {/* ===== the building ===== */}
            <rect x={84} y={170} width={912} height={830} fill={hg("#E9DCCB")} />
            {/* upstairs */}
            <rect x={108} y={196} width={864} height={334} fill={vg(mix("#7C8094", "#FFE9D2", lit), 0.04, -0.08)} />
            {Array.from({ length: 12 }, (_, i) => <rect key={i} x={108 + i * 72} y={196} width={36} height={334} fill={PINK} opacity={0.09 * lit} />)}
            <g opacity={1 - lit} transform={`translate(0 ${lit * 60})`}>
              {[[170, 420, 110], [292, 446, 84], [180, 330, 90], [780, 410, 120], [690, 460, 70]].map(([x, y, z], i) => <g key={i}><rect x={x} y={y} width={z} height={z === 90 ? 90 : 530 - y} fill={vg("#A9845C", 0.08, -0.12)} /><rect x={x + z * 0.4} y={y} width={z * 0.2} height={z === 90 ? 90 : 530 - y} fill="#D9B98C" /></g>)}
              <path d="M108 196 Q190 210 200 290 M108 196 Q150 240 160 300 M972 196 Q890 214 880 290" stroke="#fff" strokeWidth={3} fill="none" opacity={0.5} />
              <text x={530} y={390} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#C9CDD8" opacity={0.8}>empty 🕸️</text>
            </g>
            {/* website desk */}
            {(() => {
              const k = pop(a.website - 0.1, 10);
              return k > 0.01 && (
                <g transform={`translate(220 530) scale(${Math.min(1.08, k)})`}>
                  <rect x={-96} y={-84} width={192} height={14} rx={5} fill="#8A5A3C" /><rect x={-84} y={-70} width={14} height={70} fill="#6E4529" /><rect x={70} y={-70} width={14} height={70} fill="#6E4529" />
                  <rect x={-10} y={-110} width={20} height={28} fill="#A9B2C0" /><rect x={-82} y={-232} width={164} height={124} rx={12} fill="#20253A" /><rect x={-74} y={-224} width={148} height={108} rx={6} fill="#fff" />
                  <rect x={-74} y={-224} width={148} height={40} fill={TEAL} /><text x={0} y={-196} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={19} fill="#fff">GOOD BOYS</text>
                  <rect x={-60} y={-172} width={54} height={42} rx={6} fill="#FFE1E9" /><rect x={6} y={-172} width={54} height={42} rx={6} fill="#FFF0CF" />
                </g>
              );
            })()}
            <Neon x={410} y={330} k={pop(b.bot - 0.3, 9)} c="#FFC857" big="#1" small="Google" t={t} />
            <Neon x={570} y={330} k={pop(b.bot - 0.1, 9)} c="#FF8FB0" big="✦" small="AI's pick" t={t} />
            {/* AI front desk */}
            {(() => {
              const k = pop(a.assistant - 0.1, 8);
              return k > 0.01 && (
                <g>
                  <Robot x={720} y={426} s={0.82 * Math.min(1.08, k)} t={t} mood={t >= a.asks && t < b.end ? "talk" : "happy"} wave={t < a.assistant + 1 || t >= b.congrats ? 1 : 0} glow={0.4 + night * 0.5} />
                  <rect x={630} y={476} width={180} height={54} rx={8} fill={vg(TEAL, 0.1, -0.12)} /><text x={720} y={511} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#fff">FRONT DESK</text>
                </g>
              );
            })()}
            {/* calendar */}
            {(() => {
              const k = pop(b.bot + 1.3, 10), full = Math.floor(interpolate(t, [a.books, a.seconds + 0.3, b.end, b.congrats], [0, 6, 7, 12], cl));
              return k > 0.01 && (
                <g transform={`translate(884 330) scale(${Math.min(1.08, k)})`} filter="url(#soft)">
                  <rect x={-74} y={-84} width={148} height={160} rx={12} fill="#fff" /><rect x={-74} y={-84} width={148} height={38} rx={12} fill={PINK} /><text x={0} y={-58} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={21} fill="#fff">BOOKINGS</text>
                  {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-64 + (i % 4) * 33} y={-36 + Math.floor(i / 4) * 36} width={28} height={30} rx={6} fill={i < full ? GREEN : "#E9ECF2"} />)}
                </g>
              );
            })()}
            {/* slab */}
            <rect x={84} y={530} width={912} height={34} fill={vg(TEAL, 0.12, -0.14)} />
            {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={108 + i * 41} cy={547} r={6} fill="#FFE7A0" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />)}

            {/* downstairs */}
            <rect x={108} y={564} width={864} height={436} fill={vg("#FFE6D6", 0.04, -0.06)} />
            <rect x={108} y={790} width={864} height={210} fill="url(#ptile)" />
            <rect x={108} y={782} width={864} height={12} fill={PINK} />
            <rect x={108} y={564} width={864} height={40} fill="url(#ceilShade)" />
            {[230, 520, 800].map((x) => <g key={x}><rect x={x - 2} y={564} width={4} height={38} fill={INK} /><path d={`M${x - 34} 630 Q${x} 576 ${x + 34} 630 Z`} fill={vg(TEAL, 0.1, -0.1)} /><circle cx={x} cy={632} r={13} fill="#FFF1B8" /><circle cx={x} cy={650} r={70} fill="url(#glow)" opacity={0.5} /></g>)}
            {[684, 752].map((y, r) => <g key={y}><rect x={430} y={y} width={150} height={9} rx={4} fill="#8A5A3C" />{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x={438 + i * 28} y={y - 42} width={20} height={42} rx={6} fill={vg([PINK, TEAL, "#FFC857", "#8C6BE0", "#3DBA6C"][(i + r * 2) % 5], 0.15, -0.12)} /><rect x={444 + i * 28} y={y - 52} width={8} height={11} fill={INK} /></g>)}</g>)}
            <g filter="url(#soft)"><rect x={248} y={642} width={130} height={110} rx={8} fill={GOLD} /><rect x={258} y={652} width={110} height={90} fill="#BFE8F0" /></g>
            <Dog x={313} y={742} s={0.36} t={0} b={BREEDS[3]} />
            <g filter="url(#soft)"><rect x={620} y={636} width={180} height={140} rx={8} fill="#fff" /><rect x={630} y={646} width={160} height={120} fill={sky} /><path d="M710 646 V766" stroke="#fff" strokeWidth={6} /></g>
            <rect x={836} y={690} width={118} height={310} rx={8} fill="#fff" /><rect x={848} y={702} width={94} height={298} fill={mix(sky, "#FFFFFF", 0.25)} /><circle cx={862} cy={860} r={8} fill={GOLD} /><rect x={860} y={740} width={70} height={34} rx={8} fill={TEAL} /><text x={895} y={764} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={21} fill="#fff">OPEN</text>
            <rect x={600} y={866} width={216} height={18} rx={6} fill="#8A5A3C" /><rect x={610} y={884} width={196} height={116} fill={vg(PINK, 0.08, -0.12)} /><text x={708} y={958} textAnchor="middle" fontSize={46}>🦴</text>
            <g transform={`translate(740 866) rotate(${ringing ? Math.sin(t * 70) * 10 : 0})`}><path d="M-34 0 L-28 -26 L28 -26 L34 0 Z" fill="#2E3448" /><rect x={-40} y={-42} width={80} height={18} rx={9} fill="#3A4060" /></g>

            {/* roof + sign */}
            <rect x={64} y={150} width={952} height={46} rx={8} fill={vg(TEAL, 0.14, -0.14)} />
            <g transform="translate(540 78)" filter="url(#soft)">
              {[-220, 212].map((x) => <rect key={x} x={x} y={50} width={10} height={30} fill={INK} />)}
              <path d="M330 -70 L346 -56 L346 66 L330 52 Z" fill={shade(PINK, -0.3)} /><rect x={-330} y={-70} width={660} height={124} rx={22} fill={vg(PINK, 0.12, -0.1)} /><rect x={-318} y={-58} width={636} height={100} rx={16} fill="none" stroke={CREAM} strokeWidth={4} />
              <text x={0} y={6} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={62} fill="#fff" letterSpacing={2}>🐾 {you} 🐾</text><text x={0} y={34} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={20} fill={CREAM} letterSpacing={10}>DOG SALON</text>
            </g>

            {/* bath time */}
            {!asleep && <Person x={392} y={1000} s={1.4} t={t} phase={0.4} skin="#E9B48A" shirt="#3F4A7A" apron={TEAL} hair="bun" hairColor="#3B2A20"
              mood={t >= b.end ? "happy" : t >= a.ringing && t < b.site ? "shock" : t >= a.every && t < b.site ? "sad" : "happy"}
              armL={washing ? [62 + Math.sin(t * 14) * 16, 24] : t < b.rain ? [20, 10] : [4, 0]} armR={t >= b.congrats ? [150, 25 + Math.sin(t * 12) * 18] : t >= a.fluff && t < a.leaves ? [70, 20] : washing ? [12, 60 + Math.sin(t * 14) * 20] : [4, 0]} />}
            {inTub && d0}
            {t >= a.needs && !asleep && tub2 > 0.02 && <Dog x={236} y={944} s={0.95 * tub2} t={t} b={BREEDS[t >= b.end ? 3 : 2]} mud={t >= b.site ? 0.15 : 0.8} sad={t < b.end} />}
            <Foam t={t} k={foam} />
            <Tub />
            {foam > 0.1 && <Foam t={t + 3} k={foam * 0.8} />}

            {/* the customer's living room */}
            <House t={t} night={0} leak={0} sky={sky}>
              <Person x={375} y={990} s={1.42} t={t} phase={2.4} skin="#C98E64" shirt="#8C6BE0" hair="curly" hairColor="#2A1D18" mood={t >= a.says ? "happy" : "neutral"} hold="phone" armR={[5, -105]} armL={[5, -105]} />
            </House>
            <Dog x={1870} y={1000} s={1.05} t={t} b={BREEDS[1]} mud={0.6} sad={t < a.says} />

            <Street />
            <Bush x={60} y={1000} s={0.8} /><Bush x={1030} y={1000} s={0.8} />
            {rain > 0.05 && [40, 330, 520].map((x) => <ellipse key={x} cx={x} cy={1040} rx={90} ry={12} fill="#8FB6D6" opacity={0.6 * rain} />)}

            {!inTub && d0}
            {t >= a.fluff && t < a.fluff + 0.8 && Array.from({ length: 12 }, (_, i) => { const q = (t - a.fluff) / 0.8, g = (i / 12) * 6.28; return <circle key={i} cx={520 + Math.cos(g) * q * 190} cy={880 + Math.sin(g) * q * 150} r={36 * (1 - q)} fill="#fff" opacity={0.9} />; })}
            <Sparkles x={520} y={880} at={a.fluff + 0.1} r={180} n={12} />
            {t >= a.famous - 0.1 && t < b.rain && [[600, 770], [870, 790], [640, 950], [880, 940], [750, 720]].map(([x, y], i) => { const q = (t * 5 + i * 0.37) % 1; return q < 0.4 && <path key={i} transform={`translate(${x} ${y}) scale(${1 - q})`} d="M0 -60 L12 -12 L60 0 L12 12 L0 60 L-12 12 L-60 0 L-12 -12 Z" fill="#fff" />; })}

            {/* the queue: every dog in town */}
            {CROWD.map((p, i) => {
              const k = inK(i);
              if (k < 0.001 || asleep) return null;
              const off = (1 - k) * 900, moving = k < 1, isClean = t >= clean[i], happy = t >= a.first2, calling = t >= b.phone && t < b.site;
              return (
                <g key={i}>
                  <Person x={p.x + off} y={1016 + (i % 2) * 12} s={1.12} t={t} phase={i} skin={p.skin} shirt={p.shirt} hair={p.hair} hairColor={p.hc} walk={moving ? t * 11 + i : null} mood={happy ? "happy" : "sad"} hold={calling ? "phone" : null}
                    armR={t >= b.congrats ? [150, 25 + Math.sin(t * 12 + i) * 18] : calling ? [5, -105] : [4, 0]} armL={[14, 10]} />
                  <path d={`M${p.x + off - 34} 880 Q${(p.x + p.dx) / 2 + off} 970 ${p.dx + off} 946`} stroke={[PINK, TEAL, "#F2B33D", "#3F8FE8"][i]} strokeWidth={6} fill="none" />
                  <Dog x={p.dx + off} y={1032} s={0.74} t={t} b={BREEDS[i + 1]} mud={isClean ? 0 : 1} bow={isClean ? [PINK, TEAL, "#8C6BE0", "#FFC857"][i] : undefined} sad={!happy} shake={!moving && !isClean && Math.sin(t * 1.7 + i * 2) > 0.75 ? 0.8 : 0} hop={moving ? Math.abs(Math.sin(t * 12 + i)) * 24 : happy ? Math.abs(Math.sin(t * 7 + i)) * 14 : 0} phase={i} />
                  <Sparkles x={p.dx} y={950} at={clean[i]} r={90} n={8} />
                </g>
              );
            })}

            {/* ringing phone + money flying away */}
            {ringing && (
              <g transform={`translate(740 690) scale(${Math.max(0, pop(a.phone - 0.05, 8))}) rotate(${Math.sin(t * 60) * 9})`} filter="url(#soft)">
                <rect x={-44} y={-76} width={88} height={152} rx={18} fill="#20253A" /><rect x={-36} y={-64} width={72} height={124} rx={10} fill="#fff" /><text x={0} y={16} textAnchor="middle" fontSize={46}>📞</text>
                {[0, 1].map((q) => <path key={q} d={`M${-62 - q * 18} ${-36 - q * 10} q-16 36 0 72 M${62 + q * 18} ${-36 - q * 10} q16 36 0 72`} stroke="#E8474C" strokeWidth={8} fill="none" strokeLinecap="round" />)}
              </g>
            )}
            {t >= a.missed && t < b.site + 0.2 && Array.from({ length: n }, (_, i) => { const q = (t - a.missed - i / 7) / 1.1; return q > 0 && q < 1 && <text key={i} x={700 + Math.sin(i * 2.3) * 190} y={680 - q * 340} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill="#E8474C" stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={1 - q * q}>-$90 💸</text>; })}

            {race}

            <rect x={-2400} y={-1800} width={5400} height={5600} fill="#0A1233" opacity={0.36 * night} />
            {night > 0.05 && <g opacity={night}><rect x={108} y={196} width={864} height={334} fill="#FFD98A" opacity={0.2} /><circle cx={720} cy={400} r={230} fill="url(#botGlow)" /></g>}
            {t >= a.congrats - 0.05 && Array.from({ length: 80 }, (_, i) => { const q = Math.min(1, (t - a.congrats + 0.05) / 2.6), g = (i / 80) * 6.28, cx = 540 + Math.cos(g) * q * (320 + (i % 5) * 90), cy = 420 + Math.sin(g) * q * 340 + q * q * 480; return q < 1 && <rect key={i} x={cx} y={cy} width={30} height={16} fill={["#FFD23F", PINK, TEAL, "#3F8FE8", "#8C6BE0"][i % 5]} transform={`rotate(${q * 720 + i * 30} ${cx} ${cy})`} opacity={1 - q * q} />; })}
          </g>
        </g>
        {/* hook: mud hits the lens */}
        {t < 2 && [[230, 420, 120, 0.12], [850, 560, 150, 0.28], [520, 250, 90, 0.4], [180, 1130, 130, 0.5], [900, 1180, 105, 0.62], [640, 1330, 75, 0.2]].map(([x, y, r, at], i) => {
          const k = pop(at, 9);
          if (k < 0.02) return null;
          return (
            <g key={i} transform={`translate(${x} ${y + Math.max(0, t - at) * 60}) scale(${k})`} opacity={1 - ramp(1.25, 1.75)} fill={i % 2 ? "#5E3A1C" : MUD}>
              <circle r={r} />
              {Array.from({ length: 9 }, (_, j) => { const g = (j / 9) * 6.28 + i; return <circle key={j} cx={Math.cos(g) * r * (1 + (j % 3) * 0.2)} cy={Math.sin(g) * r * (1 + (j % 2) * 0.25)} r={r * (0.18 + (j % 3) * 0.1)} />; })}
              <rect x={-r * 0.3} y={0} width={r * 0.4} height={r * (1.1 + t)} rx={r * 0.2} /><ellipse cx={-r * 0.3} cy={-r * 0.35} rx={r * 0.3} ry={r * 0.16} fill="#fff" opacity={0.14} />
            </g>
          );
        })}
        <Finish spot={0} flash={Math.max(0, 1 - Math.abs(t - a.congrats) * 8) * 0.6 + (t >= a.famous && t < a.famous + 0.5 ? Math.abs(Math.sin(t * 22)) * 0.3 : 0)} />
      </svg>

      {money !== 0 && (
        <div style={{ position: "absolute", top: money < 0 ? 210 : 56, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <div style={{ padding: "18px 44px", borderRadius: 36, background: money < 0 ? "#E8474C" : GREEN, color: "#fff", textAlign: "center", boxShadow: "0 18px 44px rgba(0,0,0,0.3)", transform: `scale(${pop(money < 0 ? a.missed - 0.1 : b.end, 9)})` }}>
            <div style={{ fontWeight: 800, fontSize: 30, opacity: 0.9 }}>{money < 0 ? "MISSED TODAY" : "BOOKED TODAY"}</div>
            <div style={{ fontWeight: 900, fontSize: 100, lineHeight: 1, letterSpacing: -3, fontVariantNumeric: "tabular-nums" }}>{money < 0 ? "-" : "+"}${((money < 0 ? n : won) * 90).toLocaleString("en-US")}</div>
          </div>
        </div>
      )}
      {screen && <PhoneFrame key={screen} since={since} out={cardOut}>{screen === "site" ? siteScreen : screen === "ai" ? aiScreen : chatScreen}</PhoneFrame>}
      {t < cardAt && t >= a.salon && (
        <div style={{ position: "absolute", left: 0, right: 0, top: screen ? 64 : 1672, display: "flex", justifyContent: "center", transform: `translateY(${(1 - pop(a.salon, 12)) * 220}px)` }}>
          <div style={{ display: "flex", gap: 10, padding: "12px 14px", borderRadius: 28, background: "rgba(20,30,50,0.9)", boxShadow: "0 16px 40px rgba(0,0,0,0.3)" }}>
            {tracker.map((f) => {
              const on = t >= f.at - 0.05, k = on ? pop(f.at - 0.05, 9) : 1, pulse = t >= f.pulse ? Math.exp(-(t - f.pulse) * 4) : 0;
              return (
                <div key={f.label} style={{ position: "relative", width: 124, height: 112, borderRadius: 22, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, background: on ? PINK : "rgba(255,255,255,0.08)", border: `3px solid ${on ? "#FFD6E0" : "rgba(255,255,255,0.15)"}`, opacity: on ? 1 : 0.5, transform: `scale(${on ? Math.min(1.3, 0.6 + 0.4 * k + 0.2 * Math.exp(-(t - f.at) * 5) + 0.28 * pulse) : 1})` }}>
                  <span style={{ fontSize: 42, lineHeight: 1, filter: on ? "none" : "grayscale(1)" }}>{f.icon}</span><span style={{ fontSize: 18, fontWeight: 900, color: "#fff", whiteSpace: "nowrap" }}>{f.label}</span>
                  {on && <div style={{ position: "absolute", right: -8, top: -8 }}><Check size={30} /></div>}
                </div>
              );
            })}
          </div>
        </div>
      )}
      <OneWord topFor={capTop} words={words} until={cardAt} hot={["salon", "muddy", "fluff", "famous", "ringing", "gone", "website", "three", "seo", "first", "chatgpt", "name", "assistant", "midnight", "seconds", "itself", "congrats", "search"]} />
      <EndCard at={cardAt} endCard={endCard} />
    </AbsoluteFill>
  );
};
