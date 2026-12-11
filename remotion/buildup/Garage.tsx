import { AbsoluteFill, Easing, interpolate } from "remotion";
import { BotFace, Bubble, Bush, Check, Cloud, GOLD, GREEN, hg, INK, mix, OneWord, Palm, Person, PhoneGlyph, RED, rg, Robot, shade, Tree, useT, vg, type PersonProps } from "./kit";
import { loadFonts } from "../fonts";
import { House, Skyline } from "./Steal";
import { Car } from "./Found";
import { AiIcon, AskBar, BaseDefs, BotHeader, EndCard, Finish, PhoneFrame, SearchBar, Soundtrack, Sparkles, Stamp, Street, Thread, useCamera, wordAt, type Cam, type Msg, type ReelProps } from "./parts";

/**
 * "You opened a garage..." — the ehleqli recipe: ONE dense hero set that fills the frame and evolves in place,
 * a crowd of characters, continuous camera drift (one whip pan away and back), and a feature-tracker bar that
 * fills in as you "build" the business. Problem -> patch -> next problem -> "Congrats, you just built...".
 */
export type GarageProps = ReelProps;

const BR = "#B3261E";       // brand red
const BR_D = "#7E1712";
const CREAM = "#F6EEDC";
const CHAR = "#2A2E36";

type C = { skin: string; shirt: string; hair: PersonProps["hair"]; hc: string };
const CROWD: C[] = [
  { skin: "#F1C7A5", shirt: "#3FA7E8", hair: "short", hc: "#3B2A20" },
  { skin: "#8D5A3B", shirt: "#F2B33D", hair: "curly", hc: "#1F1612" },
  { skin: "#E9B48A", shirt: "#9B6BD6", hair: "bun", hc: "#5A3A26" },
  { skin: "#C98E64", shirt: "#3DBA8C", hair: "short", hc: "#2A1D18" },
  { skin: "#F6D2B8", shirt: "#E86A5C", hair: "bald", hc: "#6B4A33" },
  { skin: "#B07A55", shirt: "#F28C38", hair: "curly", hc: "#2A1D18" },
  { skin: "#EBC4A4", shirt: "#E85D9A", hair: "bun", hc: "#3B2A20" },
];

/* tools on the pegboard */
const Tools: React.FC = () => (
  <g>
    <rect x={150} y={520} width={330} height={170} rx={10} fill={vg("#C9A27A", 0.1, -0.1)} />
    <rect x={150} y={520} width={330} height={170} rx={10} fill="url(#peg)" />
    {[[180, "#8C94A3"], [215, "#5C6577"], [250, BR], [285, "#8C94A3"], [320, "#2F80ED"], [355, "#5C6577"], [390, "#F2B33D"], [430, "#8C94A3"]].map(([x, c], i) => (
      i % 3 === 0 ? <g key={i}><rect x={(x as number) - 4} y={540} width={8} height={90} rx={3} fill={c as string} /><circle cx={x as number} cy={540} r={12} fill="none" stroke={c as string} strokeWidth={7} /></g>
        : i % 3 === 1 ? <g key={i}><rect x={(x as number) - 5} y={560} width={10} height={70} rx={4} fill={c as string} /><rect x={(x as number) - 14} y={548} width={28} height={16} rx={4} fill={shade(c as string, -0.2)} /></g>
          : <g key={i}><rect x={(x as number) - 4} y={545} width={8} height={55} fill="#B5BECC" /><rect x={(x as number) - 8} y={598} width={16} height={36} rx={6} fill={c as string} /></g>
    ))}
    {[0, 1, 2].map((i) => <rect key={i} x={170 + i * 105} y={650} width={80} height={24} rx={6} fill={["#3DBA8C", "#F28C38", "#2F80ED"][i]} opacity={0.9} />)}
  </g>
);

/* the hero set: bay (x 20-520) + office (x 560-900) */
const Shop: React.FC<{ t: number; door: number; night: number; calFill: number; ring: boolean; lift: number; you: string; badge: React.ReactNode; pin: number; sky: string }> = ({ t, door, night, calFill, ring, lift, you, badge, pin, sky }) => (
  <g>
    {/* back walls */}
    <rect x={0} y={460} width={920} height={540} fill={vg(CREAM, 0.04, -0.06)} />
    <rect x={0} y={460} width={920} height={540} fill="url(#bricks)" opacity={0.35} />
    <rect x={0} y={820} width={920} height={165} fill={vg("#3A3F4A", 0.06, -0.1)} />
    <rect x={0} y={814} width={920} height={10} fill={vg(GOLD, 0.25, -0.15)} />
    <rect x={0} y={985} width={920} height={15} fill="url(#hazard)" />
    <rect x={0} y={460} width={920} height={40} fill="url(#ceilShade)" />
    <Tools />
    {/* oil shelf */}
    <rect x={30} y={690} width={100} height={8} fill="#8A5A3B" />
    {["#F2B33D", "#2F80ED", BR, "#3DBA8C"].map((c, i) => <rect key={i} x={36 + i * 24} y={650} width={18} height={40} rx={4} fill={vg(c, 0.15, -0.15)} />)}
    {/* tyre stack */}
    {[0, 1, 2].map((i) => <g key={i}><ellipse cx={80} cy={975 - i * 30} rx={50} ry={20} fill={rg("#2A2D35")} /><ellipse cx={80} cy={975 - i * 30} rx={22} ry={8} fill="#555B66" /></g>)}
    {/* lift posts */}
    {[110, 500].map((x) => <rect key={x} x={x - 10} y={590} width={20} height={395} fill={vg("#F5B841", 0.15, -0.15)} />)}
    <rect x={120} y={940 - lift * 330} width={370} height={12} fill="#5C6577" />
    {/* office: window, clock, calendar board, neon */}
    <g filter="url(#soft)">
      <rect x={585} y={520} width={120} height={120} rx={8} fill="#fff" />
      <rect x={593} y={528} width={104} height={104} fill={sky} />
      {night > 0.3 && <circle cx={670} cy={555} r={14} fill="#FFF4C9" opacity={night} />}
      <path d="M645 528 V632 M593 580 H697" stroke="#fff" strokeWidth={5} />
    </g>
    <g transform="translate(770 540)" filter="url(#soft)">
      <circle r={30} fill={vg(GOLD, 0.2, -0.15)} /><circle r={24} fill="#fff" />
      <rect x={-2} y={-17} width={4} height={18} rx={2} fill={INK} transform={`rotate(${(night > 0.5 ? 0 : 3) * 30})`} />
      <rect x={-1.5} y={-21} width={3} height={22} rx={1.5} fill={RED} transform={`rotate(${t * 40})`} />
    </g>
    <g transform="translate(830 600)" filter="url(#soft)">
      <rect x={-70} y={-30} width={140} height={110} rx={8} fill="#fff" />
      <rect x={-70} y={-30} width={140} height={22} rx={8} fill={BR} />
      <text x={0} y={-14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={13} fill="#fff">THIS WEEK</text>
      {Array.from({ length: 15 }, (_, i) => {
        const filled = i < Math.floor(calFill * 15);
        return <rect key={i} x={-62 + (i % 5) * 25} y={0 + Math.floor(i / 5) * 24} width={21} height={19} rx={4} fill={filled ? GREEN : "#E9ECF2"} />;
      })}
    </g>
    <g transform="translate(650 700)">
      <rect x={-48} y={-22} width={96} height={44} rx={10} fill="#1F2430" />
      <text x={0} y={10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill={door > 0.5 ? "#FF5A5F" : "#5C2424"} style={{ filter: door > 0.5 ? "drop-shadow(0 0 6px #FF5A5F)" : "none" }}>OPEN</text>
    </g>
    {/* counter + phone + monitor */}
    <rect x={590} y={846} width={300} height={18} rx={6} fill={vg("#7A4B30", 0.1, -0.1)} />
    <rect x={600} y={864} width={280} height={136} fill={vg(BR, 0.06, -0.14)} />
    <text x={740} y={945} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill={CREAM} letterSpacing={2}>{you.split(" ")[0]} {you.split(" ")[1] ?? ""}</text>
    <g transform={`translate(640 846) rotate(${ring ? Math.sin(t * 70) * 7 : 0})`}>
      <path d="M-30 0 L-25 -22 L25 -22 L30 0 Z" fill={vg("#2E3448", 0.1, -0.1)} />
      <rect x={-34} y={-34} width={68} height={14} rx={7} fill="#3A4060" />
      {ring && [0, 1].map((k) => <path key={k} d={`M${-44 - k * 14} ${-50 - k * 10} q-10 14 0 28 M${44 + k * 14} ${-50 - k * 10} q10 14 0 28`} stroke={RED} strokeWidth={5} fill="none" strokeLinecap="round" />)}
    </g>
    <path d="M790 846 L806 790 L870 790 L854 846 Z" fill={vg("#C8CED6", 0.1, -0.1)} />
    {/* facade: pillars, roll-up door, beam, sign */}
    <rect x={-30} y={430} width={40} height={570} fill={hg("#B9583F")} />
    <rect x={520} y={430} width={40} height={570} fill={hg("#B9583F")} />
    <rect x={900} y={430} width={40} height={570} fill={hg("#B9583F")} />
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => <rect key={i} x={-30} y={440 + i * 46} width={40} height={4} fill="#000" opacity={0.08} />)}
    <g>
      <rect x={10} y={460} width={510} height={Math.max(14, 540 * (1 - door))} fill={vg("#C9CED6", 0.1, -0.12)} />
      {Array.from({ length: Math.max(1, Math.floor(18 * (1 - door))) }, (_, i) => <rect key={i} x={10} y={470 + i * 30} width={510} height={4} fill="#000" opacity={0.12} />)}
    </g>
    <rect x={-40} y={420} width={990} height={44} fill={vg(BR, 0.1, -0.12)} />
    {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={-20 + i * 41} cy={442} r={5} fill="#FFE6A8" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />)}
    <g transform="translate(460 330)" filter="url(#soft)">
      <rect x={-150} y={36} width={8} height={56} fill={INK} /><rect x={142} y={36} width={8} height={56} fill={INK} />
      <path d="M300 -64 L314 -52 L314 46 L300 34 Z" fill={BR_D} />
      <rect x={-300} y={-64} width={600} height={100} rx={12} fill={vg(BR, 0.12, -0.12)} />
      <rect x={-288} y={-52} width={576} height={76} rx={8} fill="none" stroke={GOLD} strokeWidth={3} />
      <text x={0} y={6} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={54} fill={CREAM} letterSpacing={3}>{you}</text>
      {badge}
    </g>
    {pin > 0.01 && (
      <g transform={`translate(830 ${200 - (1 - Math.min(1, pin)) * 300}) scale(${Math.min(1.1, pin)})`} filter="url(#soft)">
        <path d="M0 0 C-34 -44 -58 -70 -58 -104 A58 58 0 0 1 58 -104 C58 -70 34 -44 0 0 Z" fill="#2F80ED" />
        <circle cx={0} cy={-104} r={38} fill="#fff" />
        <text x={0} y={-90} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={40} fill="#2F80ED">#1</text>
      </g>
    )}
  </g>
);

export const Garage: React.FC<GarageProps> = ({ total, beats: b, words, voice, music, sfx, you, domain, endCard }) => {
  loadFonts();
  const { t, fps, pop, ramp } = useT();
  const w = wordAt(words);
  const a = {
    opened: w("opened"), garage: w("garage", b.open), first: w("first"), rolls: w("rolls"), fix: w("fix", b.open), brakes: w("brakes"), drives: w("drives"), happy: w("happy"),
    word: w("word"), everyone: w("everyone"), once: w("once"),
    rings: w("rings"), under: w("under"), half: w("half"), voicemail: w("voicemail"),
    website: w("website", b.site), prices: w("prices"), photos: w("photos"), reviews: w("reviews", b.site), fewer: w("fewer"),
    still: w("still"), five: w("five"), questions: w("questions"),
    assistant: w("assistant"), answers: w("answers"), midnight: w("midnight"),
    booking: w("booking"), calendar: w("calendar"),
    happy2: w("happy", b.reviews), reviews2: w("reviews", b.reviews), google: w("google"), first2: w("first", b.reviews),
    cars: w("cars"), itself: w("itself"),
    congrats: w("congrats"), built: w("built"), sleek: w("sleek"),
  };
  const cardAt = b.cta;

  /* camera: continuous drift; one whip to the customer's house at midnight and back */
  const WIDE0: Cam = [470, 690, 0.52];
  const SET: Cam = [460, 760, 1.12];
  const BAY: Cam = [290, 790, 1.4];
  const DESK: Cam = [730, 790, 1.42];
  const SET_UP: Cam = [460, 960, 1.0];
  const HOME_UP: Cam = [2030, 1000, 1.25];
  const keys: [number, Cam][] = [
    [0, [460, 740, 1.3]], [a.opened + 0.05, [460, 745, 1.32]], [a.garage + 0.3, SET], [a.rolls - 0.1, [380, 780, 1.22]], [a.fix, BAY], [a.drives - 0.1, [300, 790, 1.42]], [a.happy + 0.3, [520, 780, 1.18]],
    [b.rush - 0.1, [520, 780, 1.18]], [a.once + 0.3, [600, 760, 0.95]],
    [b.phone - 0.1, [600, 760, 0.95]], [a.under + 0.1, [470, 780, 1.08]], [a.voicemail - 0.2, DESK], [b.site - 0.1, DESK],
    [b.site + 0.4, SET_UP], [b.same - 0.25, SET_UP], [b.same + 0.2, [720, 760, 1.3]],
    [a.answers + 0.2, [720, 760, 1.3]], [a.midnight - 0.35, [720, 760, 1.3]], [a.midnight - 0.05, HOME_UP], [b.book - 0.35, HOME_UP], [b.book - 0.05, [780, 700, 1.55]],
    [b.reviews - 0.1, [780, 700, 1.55]], [a.google - 0.1, [520, 620, 0.88]], [b.end - 0.1, [520, 620, 0.88]], [b.end + 0.5, [300, 790, 1.35]],
    [b.congrats - 0.1, [320, 790, 1.35]], [b.congrats + 0.9, [470, 700, 0.6]], [total, [470, 690, 0.56]],
  ];
  const camera = useCamera(keys, [a.opened + 0.1, a.everyone, a.voicemail, a.google], [a.rolls, a.brakes, a.once, a.voicemail, a.website, a.questions, a.assistant, a.calendar, a.first2, a.congrats]);

  // day -> midnight -> day
  const night = 0.85 * ramp(a.midnight - 0.4, a.midnight) * (1 - ramp(b.book - 0.3, b.book + 0.1));
  const skyTop = mix("#5DB8EE", "#141C4A", night), skyBot = mix("#CDEBFA", "#33407A", night), sky = mix(skyBot, skyTop, 0.45);

  // shop state
  const door = ramp(a.opened - 0.05, a.garage + 0.2);
  const lift = Math.max(interpolate(t, [a.fix - 0.2, a.fix + 0.3, a.drives - 0.2, a.drives + 0.2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), interpolate(t, [b.end - 0.2, b.end + 0.4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), interpolate(t, [b.phone - 0.5, b.phone - 0.1, b.site - 0.2, b.site + 0.2], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const carX = interpolate(t, [a.rolls - 0.2, a.fix - 0.3, a.drives, a.happy + 0.6], [-900, 105, 105, 1500], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const carY = 1000 - lift * 330;
  const ring = t >= a.rings - 0.05 && t < b.site - 0.2;
  const missed = t < a.half ? 0 : Math.min(9, 1 + Math.floor((t - a.half) * 5));
  const calFill = interpolate(t, [a.booking - 0.1, a.calendar + 0.6, b.end, b.congrats], [0, 0.6, 0.8, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const youWorking = (t >= a.fix - 0.2 && t < a.drives) || (t >= b.phone - 0.1 && t < b.site) || t >= b.end;
  const youMood: PersonProps["mood"] = t >= b.end ? "happy" : t >= a.voicemail && t < b.site ? "shock" : t >= b.rush && t < b.site ? "sad" : "happy";

  // crowd: walks in on "everyone", waits, leaves at "end"
  const crowdIn = (i: number) => ramp(a.everyone - 0.2 + i * 0.1, a.everyone + 0.5 + i * 0.1);
  const crowdOut = ramp(b.end - 0.1, b.end + 0.9);
  const crowdX = (i: number) => {
    const home = i < 4 ? 610 + i * 70 : 960 + (i - 4) * 90;
    const from = i % 2 ? 1600 : -500;
    return interpolate(crowdIn(i), [0, 1], [from, home]) + crowdOut * (1700 - home);
  };
  const crowdMood: PersonProps["mood"] = t >= b.bot ? "happy" : t >= a.voicemail ? "sad" : "neutral";

  const screen = t >= b.site + 0.05 && t < b.same - 0.15 ? "site" : t >= a.midnight - 0.05 && t < b.book - 0.3 ? "chat" : t >= a.first2 - 0.3 && t < b.end - 0.1 ? "google" : null;
  const since = { site: b.site + 0.05, chat: a.midnight - 0.05, google: a.first2 - 0.3 }[screen ?? "site"]!;
  const until = { site: b.same - 0.15, chat: b.book - 0.3, google: b.end - 0.1 }[screen ?? "site"]!;
  const cardOut = ramp(until - 0.25, until);
  // captions sit low over the road (clear of the shop sign); above the phone while a card is up
  const phoneWins = [[b.site + 0.05, b.same - 0.15], [a.midnight - 0.05, b.book - 0.3], [a.first2 - 0.3, b.end - 0.1]];
  const capTop = (cw: { startMs: number; endMs: number }) => {
    const s = cw.startMs / 1000 - 0.04, e = cw.endMs / 1000 + 0.45;
    return phoneWins.some(([p0, p1]) => s < p1 && e > p0 - 0.1) ? 750 : 1300;
  };

  // feature tracker: website, assistant, booking, reviews, google #1
  const tracker = [
    { icon: "🌐", label: "Website", at: a.website },
    { icon: "💬", label: "AI chat", at: a.assistant },
    { icon: "📅", label: "Booking", at: a.booking },
    { icon: "⭐", label: "Reviews", at: a.reviews2 },
    { icon: "🔍", label: "Google #1", at: a.first2 },
  ];
  const trackerTop = !!screen;

  const vol = (f: number) => {
    const s = f / fps;
    return (music?.volume ?? 0) * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  const life = (at: number, until2: number, d = 11) => pop(at - 0.08, d) * (1 - ramp(until2 - 0.15, until2 + 0.05));

  /* ---- phone screens ---- */
  const siteScreen = (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ padding: "56px 22px 12px", background: BR, color: "#fff", fontWeight: 900, fontSize: 22, letterSpacing: 1 }}>🔧 {domain}</div>
      <div style={{ padding: "18px 22px 14px", background: `linear-gradient(160deg, ${BR}, #D8452E)`, color: "#fff" }}>
        <div style={{ fontWeight: 900, fontSize: 36, lineHeight: 1.05, letterSpacing: -1 }}>Honest repairs.<br /><span style={{ color: GOLD }}>Fixed today.</span></div>
      </div>
      <div style={{ padding: "12px 18px", opacity: pop(a.prices - 0.1, 12) }}>
        {[["Brakes", "$189"], ["Oil change", "$49"], ["Diagnostics", "FREE"]].map(([n, p]) => <div key={n} style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", marginTop: 8, borderRadius: 14, background: "#F5F6F9", fontWeight: 800, fontSize: 20, color: INK }}><span>{n}</span><span style={{ color: BR }}>{p}</span></div>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, padding: "4px 18px", opacity: pop(a.photos - 0.1, 12) }}>
        {["#7FB6E0", "#E7A86B", "#9DCB8F"].map((c, i) => <div key={i} style={{ height: 90, borderRadius: 14, background: `linear-gradient(160deg, ${c}, ${shade(c, -0.25)})`, display: "grid", placeItems: "center", fontSize: 36 }}>{["🚗", "🔧", "🛞"][i]}</div>)}
      </div>
      <div style={{ margin: "12px 18px", padding: "14px", borderRadius: 16, background: "#FFF6EC", opacity: pop(a.reviews - 0.1, 12) }}>
        <div style={{ color: "#E8A33D", fontWeight: 900, fontSize: 20 }}>★★★★★ <span style={{ color: INK }}>4.9 · 180 reviews</span></div>
        <div style={{ fontSize: 16, fontWeight: 600, color: "#545A6E", marginTop: 4 }}>"Fair price, done same day."</div>
      </div>
    </div>
  );
  const chatMs: Msg[] = [
    { at: a.midnight - 0.05, who: "user", text: "Car's making a weird noise 😬 can I bring it in tomorrow?" },
    { at: a.midnight + 0.35, who: "typing", until: a.midnight + 0.9 },
    { at: a.midnight + 0.9, who: "bot", text: "Yes! 8:30 AM is free. Want me to book it?" },
    { at: b.book - 0.9, who: "card", title: "Booked · Tomorrow 8:30 AM", sub: "12:04 AM · while you slept" },
  ];
  const chatScreen = (
    <div style={{ height: "100%", background: "#F3F5F9", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "56px 22px 12px", background: BR, color: "#fff", fontWeight: 900, fontSize: 21 }}>🔧 {domain}</div>
      <BotHeader name="Red Line Assistant" />
      <Thread ms={chatMs} accent={BR} />
      <AskBar />
    </div>
  );
  const googleScreen = (
    <div style={{ height: "100%", background: "#F3F5F9" }}>
      <div style={{ padding: "64px 18px 0" }}><SearchBar text="mechanic near me" from={a.google - 0.4} to={a.first2} /></div>
      <div style={{ padding: "8px 18px" }}>
        {[[you, "★ 4.9 · 180 reviews", true], ["QuickLube Express", "★ 4.3", false], ["AutoPro Service", "★ 4.1", false]].map(([n, s2, hot], i) => {
          const k = pop(a.first2 - 0.2 + i * 0.1, 13);
          return <div key={n as string} style={{ marginTop: 12, padding: "14px 16px", borderRadius: 20, background: hot ? "#FFF1EF" : "#fff", border: hot ? `3px solid ${BR}` : "none", boxShadow: "0 6px 20px rgba(20,30,60,0.08)", transform: `translateY(${(1 - k) * 40}px)`, opacity: Math.min(1, k * 1.4) }}>
            <div style={{ fontWeight: 900, fontSize: 22, color: INK }}>{i + 1}. {n as string}</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>{s2 as string}</span> · Website · Book online</div>
          </div>;
        })}
      </div>
    </div>
  );

  const badge = (() => {
    const k = pop(a.reviews2 - 0.05, 10);
    return k > 0.01 && <g transform={`translate(0 96) scale(${k})`}><rect x={-140} y={-4} width={280} height={54} rx={27} fill="#fff" /><text x={0} y={33} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#E8A33D">★ 4.9 · 180</text></g>;
  })();

  const questions = ["Open Saturday?", "How much for brakes?", "Do you do tyres?", "Where are you?", "Can I come today?"];

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 62%)`, fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      <Soundtrack voice={voice} music={music} sfx={sfx} vol={vol} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <BaseDefs blur={camera.blur} skyBot={skyBot} />
        <defs>
          <pattern id="peg" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="2.4" fill="#000" opacity="0.18" /></pattern>
          <pattern id="hazard" width="30" height="15" patternUnits="userSpaceOnUse"><rect width="30" height="15" fill="#2A2F3A" /><path d="M0 15 L15 0 H30 L15 15 Z" fill="#F5B841" /></pattern>
          <pattern id="bricks" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="none" /><path d="M0 1 H64 M0 17 H64 M32 1 V17 M1 17 V32 M63 17 V32" stroke="#D9C8AE" strokeWidth="3" /></pattern>
        </defs>
        <g opacity={night}>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 800} r={1.5 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}</g>
        <g filter={camera.blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camera.transform}>
            {[[-700, 60, 1.2], [100, 0, 0.9], [900, 110, 1.3], [1800, 30, 1], [2600, 90, 1.1]].map(([x, y, s], i) => <Cloud key={i} x={x + ((t * 14 + i * 220) % 700) - 350} y={y} s={s} o={Math.max(0, 1 - night)} />)}
            <Skyline n={night} />
            <Tree x={-260} y={1000} s={1.1} /><Palm x={1180} y={1000} s={1.05} /><Tree x={1480} y={1000} s={1.0} /><Palm x={2420} y={1000} s={1.1} />

            <Shop t={t} door={door} night={night} calFill={calFill} ring={ring} lift={lift} you={you} badge={badge} pin={pop(a.first2 - 0.1, 9)} sky={sky} />
            {/* the car on the lift */}
            {carX > -800 && carX < 1450 && t < b.rush + 1 && <Car x={carX} y={carY} s={0.6} c="#2F80ED" t={t} shake={0} />}
            {(t >= b.end - 0.2 || (t >= b.phone - 0.5 && t < b.site + 0.2)) && <Car x={105} y={carY} s={0.6} c={t >= b.end - 0.2 ? "#E86A5C" : "#3DBA8C"} t={t} />}
            {/* you */}
            <Person x={youWorking ? 300 : 585} y={1000} s={1.55} t={t} phase={0.4} skin="#E9B48A" shirt="#1F3B66" pants="#2B3552" hair="short" hairColor="#3B2A20" cap={BR} beard
              mood={youMood} armL={youWorking ? [165, 15 + Math.sin(t * 10) * 10] : t >= b.congrats ? [150, 25 + Math.sin(t * 12) * 18] : [4, 0]} armR={youWorking ? [160, 10 - Math.sin(t * 10) * 10] : [4, 0]} />
            {youWorking && <g transform={`translate(${300 + 40} ${700 + Math.sin(t * 10) * 8}) rotate(${Math.sin(t * 10) * 25})`}><rect x={-5} y={-40} width={10} height={60} rx={4} fill="#8C94A3" /><circle cx={0} cy={-44} r={13} fill="none" stroke="#8C94A3" strokeWidth={7} /></g>}
            {youWorking && t < b.site && [0, 1, 2, 3].map((i) => { const q = (t * 2 + i / 4) % 1; return <circle key={i} cx={330 + Math.cos(i * 2) * q * 60} cy={700 - q * 50} r={4} fill="#FFD27A" opacity={1 - q} />; })}
            {/* first customer + happy bubble */}
            <Bubble x={Math.min(1300, carX + 300)} y={760} w={150} h={64} k={life(a.happy - 0.1, b.rush)}><text x={0} y={-20} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill={INK}>😄👍</text></Bubble>

            {/* the crowd */}
            {CROWD.map((p, i) => {
              const k = crowdIn(i);
              if (k <= 0.001 || crowdOut >= 0.999) return null;
              const moving = (k > 0 && k < 1) || (crowdOut > 0 && crowdOut < 1);
              return <Person key={i} x={crowdX(i)} y={1000 + (i % 2) * 18} s={1.15} t={t} phase={i} skin={p.skin} shirt={p.shirt} hair={p.hair} hairColor={p.hc} walk={moving ? t * 10 + i : null} flip={crowdOut > 0 ? false : i % 2 === 1}
                mood={crowdMood} hold={t >= b.bot && t < b.end ? "phone" : null} armR={t >= b.bot && t < b.end ? [5, -105] : [4, 0]} armL={t >= b.bot && t < b.end ? [5, -105] : [4, 0]} />;
            })}
            {/* robot at the desk */}
            {(() => { const k = pop(a.assistant - 0.1, 9); return k > 0.01 && <Robot x={860} y={740} s={0.62 * Math.min(1.05, k)} t={t} mood={t >= a.answers - 0.2 && t < a.midnight ? "talk" : "happy"} wave={t < a.assistant + 0.8 || t >= b.congrats ? 1 : 0} glow={0.6} />; })()}

            {/* customer at home, midnight */}
            <House t={t} night={Math.max(night, 0.2)} leak={0} sky={sky}>
              <Person x={375} y={990} s={1.42} t={t} phase={2.4} skin="#F1C7A5" shirt="#7C5CFF" hair="curly" hairColor="#2A1D18" mood={t >= b.book - 0.9 ? "happy" : "neutral"} hold="phone" armR={[5, -105]} armL={[5, -105]} />
            </House>

            <Street />
            <Bush x={-200} y={1000} /><Bush x={1100} y={1000} s={0.9} /><Bush x={2360} y={1000} />
            {/* cars lining up outside during the rush */}
            {t >= a.everyone && t < b.end + 0.5 && [0, 1].map((i) => <Car key={i} x={interpolate(t, [a.everyone + i * 0.2, a.once + 0.6 + i * 0.2], [2200, 960 + i * 420], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.quad) })} y={1200} s={0.52} c={["#3DBA8C", "#F2B33D"][i]} t={t} />)}

            <rect x={-2400} y={-1600} width={5200} height={5400} fill="#0A1233" opacity={0.4 * night} />
            {night > 0.05 && <g opacity={night}><circle cx={2231} cy={770} r={160} fill="url(#glow)" opacity={0.6} /><circle cx={2075} cy={850} r={110} fill="url(#screenGlow)" /></g>}

            {/* ---- beats in the set ---- */}
            <Sparkles x={270} y={720} at={a.garage} r={300} n={12} />
            {missed > 0 && t < b.site && (
              <g transform={`translate(720 680) scale(${pop(a.half - 0.05, 9)})`} filter="url(#soft)">
                <rect x={-90} y={-36} width={180} height={64} rx={32} fill={RED} />
                <text x={0} y={8} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">📞 missed {missed}</text>
              </g>
            )}
            <Stamp x={720} y={575} k={life(a.voicemail - 0.05, b.site)} text="VOICEMAIL" c={RED} size={40} rot={-10} />
            {questions.map((q, i) => {
              const k = life(a.five - 0.2 + i * 0.12, b.book - 0.4);
              const answered = t >= a.answers + i * 0.12;
              const pos = [[640, 560], [820, 470], [600, 400], [790, 650], [700, 720]][i];
              return <Bubble key={q} x={pos[0]} y={pos[1]} w={q.length * 15 + 60} h={56} k={k} color={answered ? "#E8FBF2" : "#fff"}>
                <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill={answered ? "#15925F" : INK}>{answered ? "✓ " : ""}{q}</text>
              </Bubble>;
            })}
            {t >= a.reviews2 - 0.2 && t < b.end && Array.from({ length: 10 }, (_, i) => {
              const q = Math.min(1, Math.max(0, (t - a.reviews2 + 0.2 - i * 0.08) / 0.8));
              return q > 0 && q < 1 && <text key={i} x={interpolate(q, [0, 1], [620 + (i % 4) * 70, 460])} y={interpolate(q, [0, 1], [820, 420]) - Math.sin(q * Math.PI) * 120} textAnchor="middle" fontSize={46} opacity={1 - q * 0.3}>⭐</text>;
            })}
            {(() => { const k = pop(a.congrats - 0.1, 10); return k > 0.01 && Array.from({ length: 70 }, (_, i) => { const q = Math.min(1, (t - a.congrats) / 2.2), ang = (i / 70) * Math.PI * 2; return <rect key={i} x={460 + Math.cos(ang) * q * (300 + (i % 5) * 80)} y={500 + Math.sin(ang) * q * 260 + q * q * 400} width={34} height={18} fill={["#FFD23F", BR, "#3DBA8C", "#2F80ED", "#E85D9A"][i % 5]} transform={`rotate(${q * 720 + i * 30} ${460 + Math.cos(ang) * q * (300 + (i % 5) * 80)} ${500 + Math.sin(ang) * q * 260 + q * q * 400})`} opacity={1 - q * 0.5} />; }); })()}
          </g>
        </g>
        <Finish spot={0} flash={Math.max(0, 1 - Math.abs(t - a.congrats) * 8) * 0.6} />
      </svg>

      {screen && <PhoneFrame key={screen} since={since} out={cardOut}>{screen === "site" ? siteScreen : screen === "chat" ? chatScreen : googleScreen}</PhoneFrame>}

      {/* feature tracker (bottom; jumps to the top while a phone is up) */}
      {t < cardAt && t >= a.garage && (
        <div style={{ position: "absolute", left: 0, right: 0, top: trackerTop ? 70 : 1690, display: "flex", justifyContent: "center", transform: `translateY(${(1 - pop(a.garage, 12)) * 200}px)` }}>
          <div style={{ display: "flex", gap: 12, padding: 12, borderRadius: 28, background: "rgba(31,36,48,0.88)", boxShadow: "0 16px 40px rgba(0,0,0,0.3)" }}>
            {tracker.map((f) => {
              const on = t >= f.at - 0.05;
              const k = on ? pop(f.at - 0.05, 9) : 1;
              return (
                <div key={f.label} style={{ position: "relative", width: 92, height: 92, borderRadius: 22, display: "grid", placeItems: "center", background: on ? BR : "rgba(255,255,255,0.08)", border: `3px solid ${on ? GOLD : "rgba(255,255,255,0.15)"}`, transform: `scale(${on ? Math.min(1.25, 0.6 + 0.4 * k + 0.2 * Math.exp(-(t - f.at) * 5)) : 1})`, opacity: on ? 1 : 0.45 }}>
                  <span style={{ fontSize: 42, filter: on ? "none" : "grayscale(1)" }}>{f.icon}</span>
                  {on && <div style={{ position: "absolute", right: -8, top: -8 }}><Check size={30} /></div>}
                </div>
              );
            })}
          </div>
        </div>
      )}
      <OneWord topFor={capTop} words={words} until={cardAt} hot={["garage", "brakes", "everyone", "voicemail", "website", "five", "assistant", "midnight", "calendar", "google", "first", "itself", "congrats", "built"]} />
      <EndCard at={cardAt} endCard={endCard} />
    </AbsoluteFill>
  );
};
