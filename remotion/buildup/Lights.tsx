import { AbsoluteFill, Easing, interpolate } from "remotion";
import { BotFace, Bubble, Bush, Cloud, GREEN, INK, mix, OneWord, Person, PhoneGlyph, RED, Robot, Tree, useT, vg, type Brand } from "./kit";
import { loadFonts } from "../fonts";
import { House, Office, Skyline } from "./Steal";
import { AiIcon, AskBar, BaseDefs, BotHeader, Chip, EndCard, Features, Finish, PhoneFrame, SearchBar, SeoIcon, Soundtrack, Sparkles, Stamp, Street, Thread, TopPill, wordAt, type Cam, type Msg, type ReelProps } from "./parts";

/**
 * Short, fast-cut reel: "This electrician keeps the whole town's lights on... but his business is in the dark."
 * Hard cuts (no pans) every ~1-1.5s with a punch-in settle and a flash frame; three switches click off, then back on.
 */
export type LightsProps = ReelProps;

const MIKE: Brand = { main: "#1F2A44", dark: "#141B2D", accent: "#FFD23F", wall: "#F4F1E8", wain: "#1F2A44" };
const YEL = "#FFD23F";

const Cottage: React.FC<{ x: number; t: number; glow: number; c: string; s?: number }> = ({ x, t, glow, c, s = 1 }) => (
  <g transform={`translate(${x} 1000) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={170} ry={12} fill="#000" opacity={0.15} />
    <rect x={-140} y={-230} width={280} height={230} fill={vg(c, 0.06, -0.1)} />
    <path d="M-170 -222 L0 -360 L170 -222 Z" fill={vg("#C8664E", 0.08, -0.12)} />
    <rect x={70} y={-350} width={40} height={80} fill={vg("#8A4A38", 0.1, -0.1)} />
    {[0, 1, 2].map((i) => { const q = (t * 0.45 + i / 3) % 1; return <circle key={i} cx={90 + Math.sin(q * 6 + i) * 14 + q * 30} cy={-366 - q * 140} r={14 + q * 26} fill="#E9EEF4" opacity={(1 - q) * 0.6} />; })}
    {[-80, 80].map((wx) => (
      <g key={wx}>
        <rect x={wx - 34} y={-170} width={68} height={70} rx={4} fill={mix("#3A4060", "#FFD27A", glow)} />
        <path d={`M${wx} -170 V-100 M${wx - 34} -135 H${wx + 34}`} stroke="#fff" strokeWidth={5} />
        {glow > 0.1 && <circle cx={wx} cy={-135} r={90} fill="url(#glow)" opacity={glow} />}
      </g>
    ))}
    <rect x={-26} y={-90} width={52} height={90} rx={6} fill={vg("#5A2E22", 0.1, -0.1)} />
  </g>
);

const StreetLamp: React.FC<{ x: number; on: number }> = ({ x, on }) => (
  <g transform={`translate(${x} 1000)`}>
    <rect x={-8} y={-420} width={16} height={420} fill={vg("#5C6577", 0.1, -0.1)} />
    <path d="M0 -420 q0 -30 50 -30 h30" stroke="#5C6577" strokeWidth={12} fill="none" />
    <path d="M60 -460 h70 l-12 30 h-46 z" fill="#3A4152" />
    <ellipse cx={95} cy={-428} rx={22} ry={8} fill={mix("#AEB5C4", "#FFF4C9", on)} />
    {on > 0.05 && <path d="M72 -428 L0 0 L190 0 L118 -428 Z" fill="url(#cone)" opacity={on} />}
    {on > 0.05 && <circle cx={95} cy={-428} r={80} fill="url(#glow)" opacity={on} />}
  </g>
);

/* the three switches (centre x) */
const Switchboard: React.FC<{ x: number; on: number[]; t: number; k: number }> = ({ x, on, t, k }) => {
  const labels = ["AFTER-HOURS", "GOOGLE", "CHATGPT"];
  return (
    <g transform={`translate(${x} 760) scale(${k})`} filter="url(#soft)">
      <rect x={-330} y={-230} width={660} height={460} rx={40} fill={vg("#F7F5F0", 0.04, -0.08)} />
      <rect x={-330} y={-230} width={660} height={460} rx={40} fill="none" stroke="#D6D1C6" strokeWidth={6} />
      {[-200, 0, 200].map((cx, i) => {
        const o = on[i];
        const ang = interpolate(o, [0, 1], [28, -28]);
        return (
          <g key={i} transform={`translate(${cx} 0)`}>
            <circle cx={0} cy={-150} r={14} fill={o > 0.5 ? GREEN : RED} />
            <circle cx={0} cy={-150} r={30} fill={o > 0.5 ? GREEN : RED} opacity={0.25 + 0.15 * Math.sin(t * 6 + i)} />
            <rect x={-62} y={-110} width={124} height={190} rx={22} fill={vg("#E6E2D8", 0.04, -0.1)} stroke="#CFC9BC" strokeWidth={4} />
            <rect x={-36} y={-70} width={72} height={110} rx={14} fill="#B9B2A3" />
            <g transform={`rotate(${ang} 0 -15)`}>
              <rect x={-30} y={-80} width={60} height={70} rx={16} fill={vg(o > 0.5 ? "#FFFFFF" : "#D9D3C6", 0.1, -0.12)} stroke="#A59E8F" strokeWidth={3} />
            </g>
            <text x={0} y={140} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill={INK} letterSpacing={1}>{labels[i]}</text>
            <text x={0} y={180} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={o > 0.5 ? GREEN : RED}>{o > 0.5 ? "ON" : "OFF"}</text>
          </g>
        );
      })}
    </g>
  );
};

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export const Lights: React.FC<LightsProps> = ({ total, beats: b, words, voice, music, sfx, you, domain, endCard }) => {
  loadFonts();
  const { t, fps, pop, ramp } = useT();
  const w = wordAt(words);
  const a = {
    electrician: w("electrician"), keeps: w("keeps"), lights: w("lights", b.hook), but: w("but"), business: w("business"), dark: w("dark", b.hook),
    switching: w("switching"), off: w("off", b.three),
    one: w("one", b.one), calls: w("calls"), voicemail: w("voicemail"), click1: w("click", b.one),
    two: w("two", b.two), page: w("page"), three: w("three", b.two), near: w("near"), click2: w("click", b.two),
    three3: w("three", b.three2), chatgpt: w("chatgpt"), recommends: w("recommends"), click3: w("click", b.three2),
    forty: w("forty"), year: w("year"), out: w("out", b.cost),
    flip: w("flip"), all: w("all", b.fix), seo: w("seo"), aisearch: w("ai", b.fix), assistant: w("assistant"), midnight: w("midnight"),
    same: w("same", b.close), lights2: w("lights", b.close), ringing: w("ringing"),
  };
  const cardAt = b.cta;

  /* ---- hard-cut camera: each shot holds with a slow push-in; a cut lands with a punch + flash ---- */
  const LAMP: Cam = [-1820, 800, 1.45], TOWN: Cam = [-1150, 820, 1.2], SHOP: Cam = [350, 920, 1.3], SHOP_IN: Cam = [330, 860, 1.65];
  const BOARD: Cam = [-350, 800, 1.35], HOME: Cam = [2000, 820, 1.35], HOME_UP: Cam = [2030, 1000, 1.25], BOARD_UP: Cam = [-350, 1000, 1.05], WIDE: Cam = [-120, 830, 0.82];
  const sw = (i: number): Cam => [-350 + (i - 1) * 200, 790, 1.9];
  const shots: [number, Cam][] = [
    [0, LAMP], [a.keeps - 0.05, TOWN], [a.business - 0.15, SHOP], [a.dark - 0.05, SHOP_IN],
    [b.three - 0.05, BOARD],
    [b.one - 0.05, HOME], [a.click1 - 0.05, sw(0)], [a.click1 + 0.45, SHOP_IN],
    [b.two - 0.05, HOME_UP], [a.click2 - 0.05, sw(1)], [a.click2 + 0.45, SHOP_IN],
    [b.three2 - 0.05, HOME_UP], [a.click3 - 0.05, sw(2)], [a.click3 + 0.45, SHOP],
    [a.forty - 0.1, SHOP_IN], [a.out - 0.05, WIDE],
    [b.fix - 0.05, BOARD], [a.seo - 0.1, BOARD_UP],
    [b.close - 0.05, SHOP_IN], [a.lights2 - 0.05, WIDE], [a.ringing - 0.05, SHOP],
    [total, SHOP],
  ];
  let si = 0;
  while (si < shots.length - 2 && t >= shots[si + 1][0]) si++;
  const [s0, c0] = shots[si];
  const s1 = shots[si + 1][0];
  const inShot = Math.max(0, t - s0);
  const push = 1 + 0.06 * Math.min(1, inShot / Math.max(0.5, s1 - s0));
  const punch = 1 + 0.09 * Math.exp(-inShot * 9);
  const shake = Math.exp(-inShot * 12) * 6;
  const z = c0[2] * push * punch;
  const camTransform = `translate(${540 + Math.sin(t * 70) * shake} 960) scale(${z}) translate(${-c0[0]} ${-c0[1]})`;
  const flash = si > 0 ? Math.max(0, 1 - inShot * 14) * 0.5 : 0;

  /* ---- state ---- */
  const townOn = (i: number) => ramp(a.keeps + 0.15 + i * 0.18, a.keeps + 0.35 + i * 0.18);
  const lamp = ramp(a.electrician + 0.2, a.electrician + 0.5);
  const offAt = [a.click1, a.click2, a.click3];
  const onAt = [a.flip, a.flip + 0.15, a.flip + 0.3];
  const sws = [0, 1, 2].map((i) => (t < offAt[i] ? 1 : t < onAt[i] - 0.05 ? 0 : 1));
  const shopLight = t < a.dark - 0.05 ? 1 : t >= b.fix ? interpolate(t, [b.fix, a.midnight], [0.3, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : interpolate(t, [a.dark - 0.05, a.dark + 0.1, a.click1, a.click2, a.click3, a.out], [1, 0.65, 0.5, 0.35, 0.2, 0.05], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flicker = t >= a.dark - 0.1 && t < a.dark + 0.4 ? (Math.floor(t * 30) % 3 === 0 ? 0.3 : 0) : 0;
  const lost = t < a.click1 ? 0 : t < a.click2 ? 600 : t < a.click3 ? 1500 : t < a.forty - 0.2 ? 2700 : interpolate(t, [a.forty - 0.2, a.year + 0.2], [2700, 40000], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) });
  const blackout = t >= a.out - 0.02 && t < a.out + 0.25 ? 0.85 : 0;

  const screen = t >= b.two - 0.05 && t < a.click2 - 0.05 ? "search" : t >= b.three2 - 0.05 && t < a.click3 - 0.05 ? "ai" : t >= a.seo - 0.1 && t < b.close - 0.05 ? "features" : null;
  const since = { search: b.two - 0.05, ai: b.three2 - 0.05, features: a.seo - 0.1 }[screen ?? "search"]!;

  const vol = (f: number) => {
    const s = f / fps;
    return (music?.volume ?? 0) * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  const life = (at: number, until: number, d = 10) => pop(at - 0.06, d) * (1 - ramp(until - 0.1, until));

  /* ---- phone screens ---- */
  const page = t >= a.three - 0.05 ? 3 : t >= a.page - 0.05 ? 2 : 1;
  const searchScreen = (
    <div style={{ height: "100%", background: "#F3F5F9", position: "relative" }}>
      <div style={{ padding: "64px 18px 0" }}><SearchBar text="electrician near me" from={b.two} to={a.page} /></div>
      <div style={{ padding: "8px 18px" }}>
        {page < 3 ? [["BrightLine Electric", "★ 4.5"], ["VoltPro", "★ 4.4"], ["SparkRight", "★ 4.3"]].map(([n, s2]) => (
          <div key={n} style={{ marginTop: 12, padding: "14px 16px", borderRadius: 20, background: "#fff", boxShadow: "0 6px 20px rgba(20,30,60,0.08)", filter: page === 2 ? "blur(2px)" : "none" }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: INK }}>{n}</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>{s2}</span> · Website · Open late</div>
          </div>
        )) : (
          <div style={{ marginTop: 12, padding: "16px 16px", borderRadius: 20, background: "#fff", border: `3px dashed ${RED}`, transform: `scale(${0.9 + 0.1 * pop(a.three, 12)})` }}>
            <div style={{ fontWeight: 900, fontSize: 21, color: INK }}>{you}</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>★ 4.9</span> · page 3 · no website</div>
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", gap: 10 }}>
        {[1, 2, 3].map((n) => <div key={n} style={{ width: 46, height: 46, borderRadius: 23, display: "grid", placeItems: "center", fontWeight: 900, fontSize: 20, background: n === page ? (n === 3 ? RED : INK) : "#fff", color: n === page ? "#fff" : "#7B8196" }}>{n}</div>)}
      </div>
    </div>
  );
  const aiMs: Msg[] = [
    { at: b.three2, who: "user", text: "Best electrician near me? Power's out 😩" },
    { at: a.chatgpt + 0.1, who: "typing", until: a.recommends - 0.1 },
    { at: a.recommends - 0.1, who: "ai", text: <>I'd recommend <b style={{ color: RED }}>BrightLine Electric</b> (★ 4.5). Open late, books online.</> },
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
      <div style={{ padding: "56px 22px 12px", background: MIKE.main, color: "#fff", fontWeight: 900, fontSize: 21 }}>⚡ {domain}</div>
      <div style={{ padding: "18px 22px 16px", background: `linear-gradient(160deg, ${MIKE.main}, #34497A)`, color: "#fff" }}>
        <div style={{ fontWeight: 900, fontSize: 34, lineHeight: 1.05, letterSpacing: -1 }}>Power out?<br /><span style={{ color: YEL }}>We're on it, 24/7.</span></div>
      </div>
      <Features rows={[[<SeoIcon />, "SEO", "page 1 for “electrician near me”", a.seo], [<AiIcon />, "AI search", "ChatGPT says “Mike's Electric”", a.aisearch], [<BotFace size={44} />, "AI assistant", "books jobs at midnight", a.assistant]]} />
    </div>
  );

  const skyTop = "#4F5FA8", skyBot = "#F4A47C";

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 62%)`, fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      <Soundtrack voice={voice} music={music} sfx={sfx} vol={vol} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <BaseDefs blur={0} skyBot={skyBot} />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 600} r={1.5 + (i % 3)} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
        <g transform={camTransform}>
          {[[-1800, 60, 1.2], [-900, 0, 0.9], [100, 110, 1.3], [1100, 30, 1], [2000, 90, 1.1]].map(([x, y, s], i) => <Cloud key={i} x={x + ((t * 14 + i * 220) % 700) - 350} y={y} s={s} o={0.5} />)}
          <Skyline n={0.6} />
          <Tree x={-2150} y={1000} s={1.0} /><Tree x={-620} y={1000} s={0.85} /><Tree x={800} y={1000} s={0.9} /><Tree x={2420} y={1000} s={1.1} />
          {[-1500, -1150, -800].map((x, i) => <Cottage key={x} x={x} t={t} glow={t >= b.close ? 1 : townOn(i)} c={["#F2D9B5", "#E7C9C0", "#D7E3C8"][i]} s={0.9} />)}
          <StreetLamp x={-2000} on={lamp} />
          <Person x={-1830} y={1000} s={1.35} t={t} phase={0.4} skin="#E9B48A" shirt={MIKE.main} hair="short" hairColor="#3B2A20" cap={YEL} mustache mood="happy"
            armR={[150, 25 + Math.sin(t * 12) * 18]} />

          <Switchboard x={-350} on={sws} t={t} k={pop(b.three - 0.1, 12)} />

          {/* the shop: lights dim with every click */}
          <Office ox={0} name={you} b={MIKE} t={t} build={(d) => pop(0.02 + d, 13)} night={0.6} sky={mix(skyBot, skyTop, 0.45)}
            hours={t < b.one ? 17 : 18.2} lights={shopLight > 0.5 ? 1 : 0} ring={t >= a.ringing - 0.1} closed={0}
            badge={(() => { const k = pop(0.4, 10); return k > 0.01 && <g transform={`translate(0 84) scale(${k})`}><rect x={-90} y={-4} width={180} height={50} rx={25} fill="#fff" /><text x={0} y={31} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#E8A33D">★ 4.9</text></g>; })()}
            people={<Person x={250} y={1000} s={1.6} t={t} phase={1.7} skin="#E9B48A" shirt={MIKE.main} hair="short" hairColor="#3B2A20" cap={YEL} mustache
              mood={shopLight < 0.5 && t < b.fix ? "sad" : "happy"} tilt={shopLight < 0.5 && t < b.fix ? 8 : 0}
              armL={t >= a.same ? [150, 25 + Math.sin(t * 12) * 18] : [4, 0]} armR={t >= a.ringing ? [60, 140] : [4, 0]} hold={t >= a.ringing ? "handset" : null} />} />
          <rect x={-40} y={300} width={780} height={700} fill="#0A1233" opacity={Math.max(0, 0.62 * (1 - shopLight)) + flicker} />

          {/* customer's house */}
          <House t={t} night={0.75} leak={0} sky={mix(skyBot, skyTop, 0.45)}>
            <Person x={375} y={990} s={1.42} t={t} phase={2.4} skin="#F1C7A5" shirt="#E86A5C" hair="curly" hairColor="#5A3A26"
              mood={t >= a.voicemail ? "sad" : "neutral"} talk={t >= a.calls && t < a.voicemail - 0.1 ? Math.abs(Math.sin(t * 14)) : 0}
              hold={t >= b.one && t < b.two - 0.1 ? "handset" : t >= b.two ? "phone" : null}
              armR={t >= b.one && t < b.two - 0.1 ? [60, 140] : t >= b.two ? [5, -105] : [4, 0]} armL={t >= b.two ? [5, -105] : [4, 0]} />
          </House>

          <Street />
          <Bush x={-1300} y={1000} s={0.8} /><Bush x={760} y={1000} s={0.8} /><Bush x={1560} y={1000} s={0.85} />
          <rect x={-2400} y={-1600} width={5200} height={5400} fill="#0A1233" opacity={0.18} />

          {/* beats */}
          <Chip x={-1800} y={420} k={life(a.electrician, a.keeps)} text="ELECTRICIAN ⚡" bg={MIKE.main} fg={YEL} rot={-4} size={34} />
          <Chip x={-1150} y={460} k={life(a.lights - 0.1, a.business)} text="WHOLE TOWN: ON" bg={YEL} fg={INK} rot={3} size={34} />
          <Chip x={350} y={620} k={life(a.dark - 0.05, b.three)} text="HIS BUSINESS: DARK" bg={INK} fg="#fff" rot={-4} size={32} />
          <Bubble x={1860} y={690} w={250} h={60} k={life(a.calls - 0.1, a.click1)}><text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>📞 6:40 PM</text></Bubble>
          <Bubble x={2170} y={640} w={300} h={84} k={life(a.voicemail - 0.05, a.click1)} color={RED}>
            <text x={0} y={-46} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">Voicemail</text>
            <text x={0} y={-16} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#fff" opacity={0.9}>they called someone else</text>
          </Bubble>
          {[0, 1, 2].map((i) => <Stamp key={i} x={-350 + (i - 1) * 200} y={760} k={life(offAt[i] + 0.05, offAt[i] + 0.45)} text="OFF" c={RED} size={44} rot={-12} />)}
          <Sparkles x={-350} y={760} at={b.fix + 0.2} r={340} n={14} />
          {onAt.map((at2, i) => <Sparkles key={i} x={-350 + ([2, 0, 1][i] - 1) * 200} y={760} at={at2} r={160} n={8} />)}
          <Stamp x={350} y={720} k={life(a.forty - 0.05, b.fix)} text="−$40,000/yr" c={RED} size={54} />
          {(() => { const k = pop(a.assistant - 0.1, 10) * (t < b.close - 0.05 ? 1 : 0); return k > 0.01 && <Robot x={80} y={640} s={0.62 * Math.min(1.05, k)} t={t} mood="talk" wave={1} glow={0.5} />; })()}
          <Stamp x={350} y={700} k={pop(a.ringing - 0.05, 9)} text="FULLY BOOKED" c={GREEN} size={54} rot={-8} />
          <Bubble x={620} y={660} w={250} h={60} k={life(a.ringing, total + 1)}><PhoneGlyph x={-90} y={-30} c={GREEN} s={1.2} /><text x={14} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={24} fill={INK}>Ring ring!</text></Bubble>
        </g>
        <rect width={1080} height={1920} fill="#000" opacity={blackout} />
        <Finish spot={0} flash={flash} />
      </svg>

      {screen && <PhoneFrame key={screen} since={since} out={0}>{screen === "search" ? searchScreen : screen === "ai" ? aiScreen : features}</PhoneFrame>}
      {t < cardAt && t >= a.click1 - 0.05 && (t < b.close - 0.05
        ? <TopPill show={a.click1 - 0.05}><span style={{ fontWeight: 900, fontSize: 24, color: "#8A90A3", letterSpacing: 1 }}>LOST</span><span style={{ fontWeight: 900, fontSize: 44, color: RED, fontVariantNumeric: "tabular-nums", transform: `scale(${1 + [a.click1, a.click2, a.click3, a.year].reduce((s, at2) => s + (t >= at2 ? 0.3 * Math.exp(-(t - at2) * 7) : 0), 0)})` }}>{money(lost)}</span><span style={{ fontWeight: 800, fontSize: 20, color: "#8A90A3" }}>/ year</span></TopPill>
        : <TopPill show={a.click1 - 0.05} bg={GREEN}><span style={{ fontWeight: 900, fontSize: 40, color: "#fff" }}>⚡ LIGHTS ON</span></TopPill>)}
      <OneWord top={330} words={words} until={cardAt} hot={["dark", "off", "voicemail", "click", "three", "else", "forty", "out", "flip", "seo", "search", "assistant", "ringing", "lights"]} />
      <EndCard at={cardAt} endCard={endCard} />
    </AbsoluteFill>
  );
};
