import { AbsoluteFill, Easing, interpolate } from "remotion";
import { BotFace, Bubble, Bush, Cloud, GREEN, INK, mix, OneWord, Person, PhoneGlyph, RED, Robot, Tree, useT, vg, type Brand, type PersonProps } from "./kit";
import { loadFonts } from "../fonts";
import { House, Office, Skyline } from "./Steal";
import { AiIcon, AskBar, BaseDefs, BotHeader, Chip, EndCard, Features, Finish, PhoneFrame, SearchBar, SeoIcon, Soundtrack, Sparkles, Stamp, Street, Thread, TopPill, useCamera, wordAt, type Cam, type Msg, type ReelProps } from "./parts";

/**
 * "This HVAC guy keeps the whole town warm... but his business is freezing."
 * Built on what performed (leak reel): paradox hook in frame one, a money counter, a count-along
 * self-diagnosis list (3 cold spots), and a punny CTA. Tony's shop frosts over with every lost job,
 * then thaws as each fix lands.
 */
export type HeatProps = ReelProps;

const TONY: Brand = { main: "#B5361E", dark: "#7E2414", accent: "#FFD27A", wall: "#F6EEDC", wain: "#7E2414" };
const ICE = "#BFE3F5";
const BLUE = "#2F80ED";

/* A snowy cottage with warm windows and chimney smoke */
const Cottage: React.FC<{ x: number; t: number; glow: number; c: string; s?: number }> = ({ x, t, glow, c, s = 1 }) => (
  <g transform={`translate(${x} 1000) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={170} ry={12} fill="#000" opacity={0.15} />
    <rect x={-140} y={-230} width={280} height={230} fill={vg(c, 0.06, -0.1)} />
    <path d="M-170 -222 L0 -360 L170 -222 Z" fill={vg("#6B3A2E", 0.08, -0.12)} />
    <path d="M-176 -218 L0 -366 L176 -218 L160 -214 L0 -346 L-160 -214 Z" fill="#fff" />
    <path d="M-120 -262 Q-60 -300 0 -346 Q60 -300 120 -262" stroke="#fff" strokeWidth={16} fill="none" opacity={0.9} />
    <rect x={70} y={-350} width={40} height={80} fill={vg("#8A4A38", 0.1, -0.1)} /><rect x={64} y={-358} width={52} height={14} rx={4} fill="#fff" />
    {[0, 1, 2].map((i) => { const q = (t * 0.45 + i / 3) % 1; return <circle key={i} cx={90 + Math.sin(q * 6 + i) * 14 + q * 30} cy={-366 - q * 140} r={14 + q * 26} fill="#E9EEF4" opacity={(1 - q) * 0.8} />; })}
    {[-80, 80].map((wx) => (
      <g key={wx}>
        <rect x={wx - 34} y={-170} width={68} height={70} rx={4} fill={mix("#3A4060", "#FFD27A", glow)} />
        <path d={`M${wx} -170 V-100 M${wx - 34} -135 H${wx + 34}`} stroke="#fff" strokeWidth={5} />
        {glow > 0.1 && <circle cx={wx} cy={-135} r={80} fill="url(#glow)" opacity={glow * 0.8} />}
      </g>
    ))}
    <rect x={-26} y={-90} width={52} height={90} rx={6} fill={vg("#5A2E22", 0.1, -0.1)} />
    <circle cx={0} cy={-120} r={18} fill="none" stroke="#2E7D4F" strokeWidth={8} /><circle cx={0} cy={-104} r={4} fill={RED} />
    <ellipse cx={0} cy={-2} rx={160} ry={10} fill="#fff" />
  </g>
);

/* Frost that grows over Tony's shop (local to the shop at ox 820) */
const Frost: React.FC<{ cold: number; t: number; thaw: number }> = ({ cold, t, thaw }) => {
  if (cold <= 0.01 && thaw <= 0.01) return null;
  const ic = (x0: number, x1: number, y: number, step: number, max: number, seed: number) =>
    Array.from({ length: Math.floor((x1 - x0) / step) }, (_, i) => {
      const len = (12 + ((i * 37 + seed) % 40) / 40 * max) * cold;
      const x = x0 + i * step + 6;
      return <path key={`${seed}-${i}`} d={`M${x - 6} ${y} L${x} ${y + len} L${x + 6} ${y} Z`} fill="#EAF7FF" stroke="#BFE3F5" strokeWidth={1} />;
    });
  return (
    <g>
      <rect x={790} y={400} width={760} height={600} fill={ICE} opacity={0.5 * cold} />
      <rect x={790} y={400} width={760} height={600} fill="url(#frostTex)" opacity={0.5 * cold} />
      {[[880, 560], [1050, 560], [1440, 620], [1180, 900]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={70 + i * 10} fill="#fff" opacity={0.35 * cold} />)}
      {ic(790, 1550, 480, 20, 130, 3)}
      {ic(920, 1430, 386, 22, 90, 11)}
      <rect x={918} y={280} width={514} height={14} rx={7} fill="#fff" opacity={cold} />
      <ellipse cx={1170} cy={1004} rx={460 * cold} ry={60 * cold} fill="#fff" />
      <ellipse cx={1170} cy={1002} rx={380 * cold} ry={40 * cold} fill="#EAF7FF" />
      {thaw > 0.01 && Array.from({ length: 10 }, (_, i) => { const q = ((t * 1.4 + i / 10) % 1); return <circle key={i} cx={820 + i * 72} cy={480 + q * 500} r={4} fill="#7CC4F0" opacity={thaw * (1 - q)} />; })}
    </g>
  );
};

const Thermometer: React.FC<{ x: number; level: number; k: number }> = ({ x, level, k }) => {
  if (k <= 0.01) return null;
  const c = mix(BLUE, RED, level);
  return (
    <g transform={`translate(${x} 900) scale(${k})`} filter="url(#soft)">
      <rect x={-26} y={-330} width={52} height={330} rx={26} fill="#fff" />
      <rect x={-12} y={-300 + (1 - level) * 270} width={24} height={290 - (1 - level) * 270} rx={12} fill={c} />
      <circle cx={0} cy={10} r={42} fill="#fff" /><circle cx={0} cy={10} r={30} fill={c} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={18} y={-280 + i * 60} width={16} height={4} rx={2} fill="#9AA4B5" />)}
    </g>
  );
};

/* Furnace inside the customer's house (local to House, x 1700) */
const Furnace: React.FC<{ on: number; t: number }> = ({ on, t }) => (
  <g transform="translate(110 990)">
    <rect x={-50} y={-170} width={100} height={170} rx={8} fill={vg("#9AA4B5", 0.1, -0.12)} />
    <rect x={-34} y={-120} width={68} height={50} rx={6} fill="#2A2F3A" />
    {on > 0.05 && [0, 1, 2].map((i) => <path key={i} d={`M${-16 + i * 16} -74 q-6 ${-14 - Math.sin(t * 12 + i) * 5} 0 -32 q6 ${14 + Math.sin(t * 10 + i) * 5} 0 32 z`} fill={i % 2 ? "#FFB83D" : "#FF7A2E"} opacity={on} />)}
    {on > 0.05 && <circle cx={0} cy={-95} r={60} fill="url(#glow)" opacity={on} />}
    <rect x={-40} y={-160} width={80} height={20} rx={4} fill="#5C6577" />
    {[-150, -40].map((y) => <rect key={y} x={-6} y={y - 30} width={12} height={30} fill="#8C94A3" />)}
  </g>
);

type C = { skin: string; shirt: string; hair: PersonProps["hair"]; hc: string };
const CUST: C[] = [
  { skin: "#F3C9A8", shirt: "#4FA3D9", hair: "curly", hc: "#5A3A26" },
  { skin: "#8D5A3B", shirt: "#9B6BD6", hair: "bun", hc: "#1F1612" },
  { skin: "#E9B48A", shirt: "#3DBA8C", hair: "short", hc: "#2A1D18" },
];

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export const Heat: React.FC<HeatProps> = ({ total, beats: b, words, voice, music, sfx, you, domain, endCard }) => {
  loadFonts();
  const { t, fps, pop, ramp } = useT();
  const w = wordAt(words);
  const a = {
    keeps: w("keeps"), town: w("town"), warm: w("warm"), but: w("but"), business: w("business"), freezing: w("freezing"),
    meet: w("meet"), tony: w("tony"), fifteen: w("fifteen"), best: w("best"), furnace: w("furnace"),
    freezing2: w("freezing", b.check), count: w("count"), many: w("many"), have: w("have", b.check),
    one: w("one", b.cold1), dies: w("dies"), eleven: w("eleven"), call: w("call", b.cold1), voicemail: w("voicemail"), minus1: w("minus", b.cold1),
    two: w("two", b.cold2), google: w("google"), near: w("near", b.cold2), page: w("page"), three: w("three", b.cold2), minus2: w("minus", b.cold2),
    three3: w("three", b.cold3), ask: w("ask"), chatgpt: w("chatgpt", b.cold3), recommends: w("recommends"), minus3: w("minus", b.cold3),
    winter: w("winter"), thirty: w("thirty", b.total), cold: w("cold", b.total),
    turned: w("turned"), heat: w("heat", b.turn),
    seo: w("seo"), top: w("top"), aisearch: w("ai", b.fix), says: w("says"), assistant: w("assistant"), answers: w("answers"), midnight: w("midnight"),
    eleven2: w("eleven", b.result), dies2: w("dies", b.result), booked: w("booked", b.result), seconds: w("seconds"),
    same: w("same", b.close), fully: w("fully"), booked2: w("booked", b.close),
  };
  const cardAt = b.cta;

  const TOWN: Cam = [20, 860, 1.32];
  const SHOP: Cam = [1170, 950, 1.34];
  const HOME: Cam = [2000, 800, 1.3];
  const HOME_UP: Cam = [2030, 1000, 1.25];
  const SHOP_UP: Cam = [1200, 1000, 1.05];
  const WIDE: Cam = [1180, 760, 1.0];
  const keys: [number, Cam][] = [
    [0, [20, 880, 1.45]], [a.warm - 0.1, TOWN], [a.but - 0.2, TOWN], [a.but + 0.15, [1170, 930, 1.22]], [a.freezing + 0.4, SHOP],
    [b.setup - 0.1, SHOP], [a.best + 0.5, [1200, 960, 1.4]], [b.check - 0.1, [1200, 960, 1.4]], [b.check + 0.3, WIDE],
    [b.cold1 - 0.1, WIDE], [b.cold1 + 0.25, HOME], [a.call + 0.2, HOME], [a.voicemail - 0.25, HOME], [a.voicemail, SHOP], [a.minus1 + 0.3, [1180, 930, 1.2]],
    [b.cold2 - 0.2, [1180, 930, 1.2]], [b.cold2 + 0.1, HOME_UP], [a.minus2 - 0.3, HOME_UP], [a.minus2, [1180, 930, 1.2]],
    [b.cold3 - 0.2, [1180, 930, 1.2]], [b.cold3 + 0.1, HOME_UP], [a.minus3 - 0.3, HOME_UP], [a.minus3, [1180, 930, 1.2]],
    [b.total - 0.1, [1180, 930, 1.2]], [b.total + 0.4, WIDE], [b.turn - 0.1, WIDE], [b.turn + 0.3, SHOP],
    [b.fix - 0.1, SHOP], [b.fix + 0.25, SHOP_UP], [b.result - 0.25, SHOP_UP], [b.result + 0.1, HOME_UP],
    [b.close - 0.2, HOME_UP], [b.close + 0.35, WIDE], [total, [1160, 820, 1.0]],
  ];
  const camera = useCamera(keys, [a.freezing, a.voicemail, a.minus1, a.minus2, a.minus3, a.cold], [a.warm, a.tony, a.count, a.three, a.recommends, a.heat, a.booked, a.fully]);

  // time of day: 11 PM for cold1 and result
  const night = 0.85 * (ramp(b.cold1 - 0.3, b.cold1 + 0.2) * (1 - ramp(b.cold2 - 0.3, b.cold2)) + ramp(b.result - 0.3, b.result + 0.2) * (1 - ramp(b.close - 0.3, b.close)));
  const skyTop = mix("#8FB7D9", "#141C4A", night), skyBot = mix("#E3EEF6", "#33407A", night), sky = mix(skyBot, skyTop, 0.45);
  const whisper = ramp(b.turn - 0.2, b.turn + 0.15) * (1 - ramp(b.fix - 0.2, b.fix + 0.1));

  // how frozen Tony's business is
  const cold = interpolate(t, [a.business, a.freezing + 0.3, b.setup, a.minus1, a.minus1 + 0.4, a.minus2, a.minus2 + 0.4, a.minus3, a.minus3 + 0.4, a.thirty, a.cold + 0.3, a.heat, a.seo, a.aisearch + 0.3, a.assistant + 0.3, a.midnight + 0.6], [0, 0.55, 0.45, 0.45, 0.6, 0.6, 0.75, 0.75, 0.88, 0.88, 1, 1, 0.75, 0.45, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const thaw = ramp(a.heat, a.heat + 0.3) * (1 - ramp(a.midnight + 0.5, a.midnight + 1));
  const lost = t < a.minus1 ? 0 : t < a.minus2 ? 600 : t < a.minus3 ? 1500 : t < a.thirty - 0.3 ? 2700 : interpolate(t, [a.thirty - 0.3, a.cold], [2700, 30000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });

  // count-along checklist: frozen on its minus, fixed on its feature word
  const spots = [
    { icon: "📞", label: "After-hours calls", at: a.minus1, fixAt: a.assistant },
    { icon: "🔍", label: "Google “near me”", at: a.minus2, fixAt: a.seo },
    { icon: "✦", label: "ChatGPT", at: a.minus3, fixAt: a.aisearch },
  ];

  // people
  const seg = t < b.cold2 - 0.1 ? 0 : t < b.cold3 - 0.1 ? 1 : t < b.result - 0.1 ? 2 : 0;
  const swapAt = [0, b.cold2 - 0.1, b.cold3 - 0.1, b.result - 0.1][t < b.cold2 - 0.1 ? 0 : t < b.cold3 - 0.1 ? 1 : t < b.result - 0.1 ? 2 : 3];
  const cust = CUST[seg];
  const custK = swapAt === 0 ? 1 : pop(swapAt, 12);
  const furnaceOn = t < a.dies - 0.05 ? 1 : t >= b.close ? 1 : t >= b.result - 0.1 && t < a.dies2 ? 1 : 0;
  const custCold = furnaceOn < 0.5 && t >= b.cold1;
  const custPhone = t >= a.call - 0.1 && t < a.minus1;
  const custScroll = (t >= b.cold2 - 0.1 && t < b.total) || (t >= b.result - 0.1 && t < b.close);
  const custMood: PersonProps["mood"] = t >= a.booked ? "happy" : t >= b.result ? "shock" : t >= a.voicemail ? "sad" : t >= a.dies ? "shock" : "neutral";
  const tonyAway = t >= b.cold1 - 0.1 && t < b.total - 0.1; // home asleep while the calls come in
  const tonyMood: PersonProps["mood"] = t >= a.heat ? "happy" : cold > 0.5 ? "sad" : "happy";
  const shiver = cold > 0.5 && t < a.heat ? Math.sin(t * 60) * 3 * cold : 0;

  const screen = t >= b.cold2 - 0.05 && t < a.minus2 - 0.05 ? "search" : t >= b.cold3 - 0.05 && t < a.minus3 - 0.05 ? "ai" : t >= b.fix + 0.05 && t < b.result - 0.05 ? "features" : t >= b.result - 0.05 && t < b.close - 0.1 ? "chat" : null;
  const since = { search: b.cold2 - 0.05, ai: b.cold3 - 0.05, features: b.fix + 0.05, chat: b.result - 0.05 }[screen ?? "search"]!;
  const until = { search: a.minus2 - 0.05, ai: a.minus3 - 0.05, features: b.result - 0.05, chat: b.close - 0.1 }[screen ?? "search"]!;
  const cardOut = ramp(until - 0.25, until);

  const vol = (f: number) => {
    const s = f / fps;
    const duck = 1 - 0.7 * interpolate(s, [b.turn - 0.3, b.turn, b.fix - 0.2, b.fix + 0.1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (music?.volume ?? 0) * duck * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  const life = (at: number, until2: number, d = 11) => pop(at - 0.08, d) * (1 - ramp(until2 - 0.15, until2 + 0.05));
  const build = (d: number) => pop(0.02 + d, 13);

  /* ---- phone screens ---- */
  const page = t >= a.three - 0.05 ? 3 : t >= a.page - 0.05 ? 2 : 1;
  const searchScreen = (
    <div style={{ height: "100%", background: "#F3F5F9", position: "relative" }}>
      <div style={{ padding: "64px 18px 0" }}><SearchBar text="heating repair near me" from={a.google - 0.05} to={a.near + 0.35} /></div>
      <div style={{ padding: "8px 18px" }}>
        {page === 1 && [["BlueFlame HVAC", "★ 4.5"], ["Comfort Pros", "★ 4.4"], ["WarmUp Heating", "★ 4.3"]].map(([n, s], i) => {
          const k = pop(a.near + 0.3 + i * 0.1, 13);
          return <div key={n} style={{ marginTop: 12, padding: "14px 16px", borderRadius: 20, background: "#fff", boxShadow: "0 6px 20px rgba(20,30,60,0.08)", transform: `translateY(${(1 - k) * 50}px)`, opacity: Math.min(1, k * 1.4) }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: INK }}>{i + 1}. {n}</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>{s}</span> · Website · Open late</div>
          </div>;
        })}
        {page === 2 && <div style={{ filter: "blur(2px)" }}>{Array.from({ length: 5 }, (_, i) => <div key={i} style={{ marginTop: 14, height: 70, borderRadius: 18, background: "#fff" }} />)}</div>}
        {page === 3 && (
          <div>
            {["Pool Supply Co", "Hardware Depot"].map((n) => <div key={n} style={{ marginTop: 12, padding: "14px 16px", borderRadius: 20, background: "#fff", fontWeight: 800, fontSize: 19, color: "#9AA0B0" }}>{n}</div>)}
            <div style={{ marginTop: 12, padding: "16px 16px", borderRadius: 20, background: "#fff", border: `3px dashed ${RED}`, transform: `scale(${0.9 + 0.1 * pop(a.three, 12)})` }}>
              <div style={{ fontWeight: 900, fontSize: 21, color: INK }}>{you}</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>★ 4.9</span> · no website</div>
            </div>
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", gap: 10 }}>
        {[1, 2, 3].map((n) => <div key={n} style={{ width: 46, height: 46, borderRadius: 23, display: "grid", placeItems: "center", fontWeight: 900, fontSize: 20, background: n === page ? (n === 3 ? RED : INK) : "#fff", color: n === page ? "#fff" : "#7B8196", transform: `scale(${n === page ? 1.12 : 1})` }}>{n}</div>)}
      </div>
    </div>
  );
  const aiMs: Msg[] = [
    { at: a.ask - 0.05, who: "user", text: "Furnace just died 🥶 Who's the best heating repair near me?" },
    { at: a.chatgpt + 0.1, who: "typing", until: a.recommends - 0.1 },
    { at: a.recommends - 0.1, who: "ai", text: <>I'd recommend <b style={{ color: RED }}>BlueFlame HVAC</b> (★ 4.5). Open late, clear prices, and you can book online.</> },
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
      <div style={{ padding: "56px 22px 12px", background: TONY.main, color: "#fff", fontWeight: 900, fontSize: 21 }}>🔥 {domain}</div>
      <div style={{ padding: "18px 22px 16px", background: `linear-gradient(160deg, ${TONY.main}, #E0702E)`, color: "#fff" }}>
        <div style={{ fontWeight: 900, fontSize: 34, lineHeight: 1.05, letterSpacing: -1 }}>No heat?<br /><span style={{ color: TONY.accent }}>We're on it, 24/7.</span></div>
      </div>
      <Features rows={[[<SeoIcon />, "SEO", "top 3 for “heating repair near me”", a.seo], [<AiIcon />, "AI search", "ChatGPT says “Tony's Heating”", a.aisearch], [<BotFace size={44} />, "AI assistant", "answers at midnight, books the job", a.assistant]]} />
    </div>
  );
  const chatMs: Msg[] = [
    { at: a.eleven2 - 0.1, who: "bot", text: "Hi! 🔥 I'm Tony's assistant. No heat tonight? I can get someone out." },
    { at: a.dies2 - 0.1, who: "user", text: "Furnace just died, house is freezing 🥶" },
    { at: a.dies2 + 0.35, who: "typing", until: a.booked - 0.35 },
    { at: a.booked - 0.35, who: "bot", text: "Done. Tony's team will be there at 11:40 PM." },
    { at: a.booked - 0.05, who: "card", title: "Booked · Tonight 11:40 PM", sub: "took 30 seconds · Tony notified" },
  ];
  const chatScreen = (
    <div style={{ height: "100%", background: "#F3F5F9", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "56px 22px 12px", background: TONY.main, color: "#fff", fontWeight: 900, fontSize: 21 }}>🔥 {domain}</div>
      <BotHeader name="Tony's Assistant" />
      <Thread ms={chatMs} accent={TONY.main} />
      <AskBar />
    </div>
  );

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 62%)`, fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      <Soundtrack voice={voice} music={music} sfx={sfx} vol={vol} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <BaseDefs blur={camera.blur} skyBot={skyBot} />
        <defs><pattern id="frostTex" width="90" height="90" patternUnits="userSpaceOnUse"><path d="M45 10 L45 80 M10 45 L80 45 M20 20 L70 70 M70 20 L20 70" stroke="#fff" strokeWidth="2.5" opacity="0.55" /><circle cx="45" cy="45" r="5" fill="#fff" opacity="0.6" /></pattern></defs>
        <g opacity={night}>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 800} r={1.5 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}</g>
        <g filter={camera.blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camera.transform}>
            {[[-700, 60, 1.2], [100, 0, 0.9], [900, 110, 1.3], [1800, 30, 1], [2600, 90, 1.1]].map(([x, y, s], i) => <Cloud key={i} x={x + ((t * 14 + i * 220) % 700) - 350} y={y} s={s} o={Math.max(0, 0.9 - night)} />)}
            <Skyline n={night} />
            <Tree x={-760} y={1000} s={1.0} /><Tree x={690} y={1000} s={0.9} /><Tree x={1600} y={1000} s={1.0} /><Tree x={2420} y={1000} s={1.1} />
            {/* the town Tony keeps warm */}
            <Cottage x={-380} t={t} glow={0.9} c="#F2D9B5" s={0.95} />
            <Cottage x={0} t={t} glow={0.9} c="#E7C9C0" />
            <Cottage x={380} t={t} glow={0.9} c="#D7E3C8" s={0.95} />
            {t < b.setup && <Person x={190} y={1040} s={1.3} t={t} phase={0.8} skin="#E9B48A" shirt={TONY.main} hair="short" hairColor="#3B2A20" cap={TONY.dark} mustache mood="happy" armL={[150, 25 + Math.sin(t * 12) * 18]} />}

            {/* Tony's shop */}
            <Office ox={820} name={you} b={TONY} t={t} build={(d) => build(d + 0.05)} night={night} sky={sky}
              hours={t < b.cold1 ? 16 : t < b.cold2 ? 23 : 15} lights={tonyAway ? 0 : 1} ring={t >= a.call + 0.1 && t < a.voicemail + 0.3} closed={tonyAway && night > 0.3 ? pop(b.cold1 + 0.3, 11) : 0}
              badge={(() => { const k = pop(a.best - 0.05, 10); return k > 0.01 && <g transform={`translate(0 84) scale(${k})`}><rect x={-90} y={-4} width={180} height={50} rx={25} fill="#fff" /><text x={0} y={31} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#E8A33D">★ 4.9</text></g>; })()}
              people={!tonyAway && (
                <g transform={`translate(${shiver} 0)`}>
                  <Person x={250} y={1000} s={1.6} t={t} phase={1.7} skin="#E9B48A" shirt={TONY.main} hair="short" hairColor="#3B2A20" cap={TONY.dark} mustache
                    mood={tonyMood} tilt={tonyMood === "sad" ? 8 : 0}
                    armL={t >= a.fully ? [150, 25 + Math.sin(t * 12) * 18] : cold > 0.5 && t < a.heat ? [40, 120] : [4, 0]}
                    armR={t >= a.heat ? [8, -80] : cold > 0.5 ? [40, 120] : t >= a.meet && t < a.fifteen + 0.6 ? [150, 25 + Math.sin(t * 12) * 18] : [4, 0]} hold={t >= a.heat ? "mug" : null} />
                </g>
              )} />
            <Frost cold={cold} t={t} thaw={thaw} />
            <Thermometer x={1610} level={1 - cold} k={pop(a.business - 0.1, 11)} />

            {/* customer's house */}
            <House t={t} night={night} leak={0} sky={custCold ? mix(sky, "#9CC9E8", 0.4) : sky}>
              <Furnace on={furnaceOn} t={t} />
              <g transform={`translate(375 990) scale(${Math.min(1, custK)}) translate(${-375 + (custCold ? Math.sin(t * 55) * 2.5 : 0)} -990)`}>
                <Person x={375} y={990} s={1.42} t={t} phase={2.4} skin={cust.skin} shirt={cust.shirt} hair={cust.hair} hairColor={cust.hc}
                  mood={custMood} talk={t >= a.call + 0.2 && t < a.voicemail - 0.1 ? Math.abs(Math.sin(t * 14)) : 0}
                  hold={custPhone ? "handset" : custScroll ? "phone" : null}
                  armR={custPhone ? [60, 140] : custScroll ? [5, -105] : custCold ? [40, 120] : [4, 0]} armL={custScroll ? [5, -105] : custCold ? [40, 120] : [4, 0]} />
              </g>
            </House>
            {custCold && <rect x={1700} y={560} width={600} height={440} fill={ICE} opacity={0.22} />}

            <Street />
            <Bush x={-560} y={1000} s={0.9} /><Bush x={760} y={1000} s={0.8} /><Bush x={1560} y={1000} s={0.85} /><Bush x={2360} y={1000} />
            <rect x={-1800} y={998} width={5200} height={14} rx={7} fill="#fff" opacity={0.9} />

            <rect x={-1800} y={-1600} width={5200} height={5400} fill="#0A1233" opacity={0.4 * night} />
            {night > 0.05 && (
              <g opacity={night}>
                {custScroll && <circle cx={2075} cy={850} r={110} fill="url(#screenGlow)" />}
                {[-380, 0, 380].map((x) => <circle key={x} cx={x} cy={850} r={160} fill="url(#glow)" opacity={0.6} />)}
              </g>
            )}

            {/* ---- story beats ---- */}
            <Chip x={0} y={560} k={life(a.warm - 0.1, a.but)} text="WHOLE TOWN WARM 🔥" bg={TONY.main} rot={-4} size={34} />
            <Chip x={1170} y={620} k={life(a.freezing - 0.05, b.setup + 0.3)} text="BUSINESS: FREEZING ❄" bg={BLUE} rot={4} size={34} />
            <Bubble x={1080} y={640} w={170} h={58} k={life(a.meet, b.check)} color={INK}>
              <circle cx={-54} cy={-29} r={14} fill={TONY.main} /><text x={12} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">Tony</text>
            </Bubble>
            <Chip x={1330} y={700} k={life(a.fifteen, b.check)} text="15 YEARS" bg={TONY.dark} rot={-4} size={30} />
            <Chip x={1170} y={560} k={life(a.count - 0.05, b.cold1 + 0.2)} text="COUNT YOURS 👇" bg={INK} rot={-3} size={34} />

            <Bubble x={1860} y={690} w={270} h={60} k={life(a.eleven, a.voicemail)}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>MON · 11:00 PM</text>
            </Bubble>
            <Chip x={1840} y={560} k={life(a.dies, a.voicemail)} text="NO HEAT 🥶" bg={BLUE} rot={-4} size={30} />
            <Bubble x={2170} y={640} w={290} h={60} k={life(a.call, a.voicemail - 0.2)}>
              <PhoneGlyph x={-110} y={-30} c={GREEN} s={1.3} /><text x={14} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>Calling Tony…</text>
            </Bubble>
            <Bubble x={1170} y={760} w={320} h={84} k={life(a.voicemail, a.minus1 + 0.6)} color={RED}>
              <text x={0} y={-46} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">Voicemail</text>
              <text x={0} y={-16} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#fff" opacity={0.9}>they called someone else</text>
            </Bubble>
            {[[a.minus1, "−$600", b.cold2], [a.minus2, "−$900", b.cold3], [a.minus3, "−$1,200", b.total]].map(([at, txt, until2], i) => (
              <Chip key={i} x={1020 + i * 150} y={880} k={life(at as number, until2 as number)} text={txt as string} bg={RED} rot={[-6, 4, -3][i]} size={40} />
            ))}
            <Stamp x={1170} y={700} k={life(a.cold - 0.05, b.turn, 9)} text="GONE COLD" c={BLUE} size={60} />
            {/* thermostat dial: turning up the heat */}
            {(() => {
              const k = life(a.turned - 0.1, b.fix + 0.8, 10);
              if (k <= 0.01) return null;
              const rot = interpolate(t, [a.heat - 0.3, a.heat + 0.4], [-120, 110], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
              return (
                <g transform={`translate(1170 640) scale(${k})`} filter="url(#soft)">
                  <circle r={110} fill="#fff" />
                  <circle r={92} fill={mix(BLUE, RED, (rot + 120) / 230)} />
                  <g transform={`rotate(${rot})`}><rect x={-7} y={-88} width={14} height={50} rx={7} fill="#fff" /></g>
                  <text x={0} y={18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#fff">{Math.round(interpolate(rot, [-120, 110], [48, 72]))}°</text>
                </g>
              );
            })()}
            <Sparkles x={1170} y={640} at={a.heat} r={240} n={12} />
            {(() => {
              const k = pop(a.assistant - 0.1, 10) * (t >= b.result - 0.1 && t < b.close - 0.1 ? 0 : 1);
              return k > 0.01 && <Robot x={1590} y={640} s={0.68 * Math.min(1.05, k)} t={t} mood={t >= a.answers - 0.2 && t < a.midnight + 0.5 ? "talk" : "happy"} wave={t < a.assistant + 0.8 || t >= a.fully ? 1 : 0} glow={0.4} />;
            })()}
            <Stamp x={1170} y={720} k={pop(a.fully - 0.05, 9)} text="FULLY BOOKED" c={GREEN} size={56} rot={-8} />
          </g>
        </g>
        {/* winter snow, heavier while the business is frozen */}
        {Array.from({ length: 70 }, (_, i) => {
          const x = (i * 131) % 1080 + Math.sin(t * 1.3 + i) * 20, y = ((i * 263 + t * (110 + (i % 5) * 20)) % 2000) - 40;
          return <circle key={i} cx={x} cy={y} r={2.5 + (i % 4)} fill="#fff" opacity={i % 3 === 0 ? 0.85 : 0.45 + 0.4 * cold} />;
        })}
        <rect width={1080} height={1920} fill={ICE} opacity={0.12 * cold} style={{ mixBlendMode: "screen" }} />
        <Finish spot={whisper} flash={Math.max(0, 1 - Math.abs(t - a.freezing) * 8) * 0.8} />
      </svg>

      {screen && (
        <PhoneFrame key={screen} since={since} out={cardOut}>
          {screen === "search" ? searchScreen : screen === "ai" ? aiScreen : screen === "features" ? features : chatScreen}
        </PhoneFrame>
      )}
      {/* money counter */}
      {t < cardAt && t >= a.minus1 - 0.05 && (t < b.close - 0.1
        ? <TopPill show={a.minus1 - 0.05}><span style={{ fontWeight: 900, fontSize: 24, color: "#8A90A3", letterSpacing: 1 }}>LOST</span><span style={{ fontWeight: 900, fontSize: 44, color: RED, fontVariantNumeric: "tabular-nums", transform: `scale(${1 + [a.minus1, a.minus2, a.minus3, a.cold].reduce((s, at) => s + (t >= at ? 0.25 * Math.exp(-(t - at) * 6) : 0), 0)})` }}>{money(lost)}</span><span style={{ fontWeight: 800, fontSize: 20, color: "#8A90A3" }}>this winter</span></TopPill>
        : <TopPill show={a.minus1 - 0.05} bg={GREEN}><span style={{ fontWeight: 900, fontSize: 24, color: "#fff", letterSpacing: 1, opacity: 0.85 }}>WINTER</span><span style={{ fontWeight: 900, fontSize: 44, color: "#fff", transform: `scale(${1 + (t >= a.fully ? 0.3 * Math.exp(-(t - a.fully) * 6) : 0)})` }}>FULLY BOOKED ✓</span></TopPill>)}
      {/* count-along: the three cold spots */}
      {t < cardAt && t >= a.count - 0.1 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 168, display: "flex", justifyContent: "center", gap: 10, transform: `translateY(${(1 - pop(a.count - 0.1, 13)) * -120}px)`, opacity: Math.min(1, pop(a.count - 0.1, 13) * 1.5) }}>
          {spots.map((s2, i) => {
            const frozen = t >= s2.at, fixed = t >= s2.fixAt;
            const k = fixed ? pop(s2.fixAt, 9) : frozen ? pop(s2.at, 9) : 1;
            const bg = fixed ? GREEN : frozen ? BLUE : "rgba(255,255,255,0.92)";
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", borderRadius: 18, background: bg, color: frozen || fixed ? "#fff" : INK, fontWeight: 900, fontSize: 19, boxShadow: "0 10px 26px rgba(0,0,0,0.2)", transform: `scale(${0.9 + 0.1 * Math.min(1.2, k)})` }}>
                <span style={{ width: 28, height: 28, borderRadius: 14, display: "grid", placeItems: "center", background: frozen || fixed ? "rgba(255,255,255,0.25)" : "#EEF0F5", fontSize: 16 }}>{fixed ? "✓" : frozen ? "❄" : i + 1}</span>{s2.label}
              </div>
            );
          })}
        </div>
      )}
      <OneWord top={330} words={words} until={cardAt} hot={["warm", "freezing", "tony", "count", "voicemail", "minus", "three", "else", "cold", "heat", "seo", "search", "assistant", "booked", "fully"]} />
      <EndCard at={cardAt} endCard={endCard} />
    </AbsoluteFill>
  );
};
