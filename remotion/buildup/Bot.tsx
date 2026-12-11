import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile } from "remotion";
import type { Caption } from "@remotion/captions";
import { loadFonts } from "../fonts";
import { BotFace, Bubble, Bush, CHAR, clamp, clean, Cloud, CYAN, GOLD, GradDefs, GREEN, hg, INK, inOut, mix, OneWord, Palm, Person, RED, rg, Robot, shade, Tree, useT, vg } from "./kit";

/**
 * "This detailer hired an employee who isn't human" — the AI website assistant story.
 * Close framing on a prop-dense garage (LED tubes, light cones, neon, shelves, whiteboard, glossy car),
 * full-body characters, foreground depth, and a robot mascot for the chatbot.
 */
export type BotProps = {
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
  you: string;
  domain: string;
  endCard: { logo: string; tagline: string; cta: string; handle: string };
};

const CAR = "#C8162E";
type A = Record<string, number>;

/* ---------------- props ---------------- */

const Car: React.FC<{ x: number; t: number; foam: number; shine: number }> = ({ x, t, foam, shine }) => (
  <g transform={`translate(${x} 1000) scale(1.2)`}>
    <ellipse cx={360} cy={-2} rx={380} ry={16} fill="#000" opacity={0.22} />
    <path d="M10 -44 Q6 -100 52 -110 L180 -122 Q240 -196 344 -204 L476 -202 Q548 -194 606 -128 L692 -112 Q724 -102 724 -64 L718 -40 Q712 -30 690 -30 L22 -30 Q10 -32 10 -44 Z" fill={vg(CAR, 0.22, -0.28)} />
    <path d="M40 -98 L700 -98" stroke="#fff" strokeOpacity={0.35} strokeWidth={6} strokeLinecap="round" />
    <path d="M200 -124 Q250 -186 346 -192 L470 -190 Q530 -184 580 -128 Z" fill={vg("#1C2433", 0.18, -0.05)} />
    <path d="M396 -191 L388 -126" stroke={CAR} strokeWidth={9} />
    <path d="M260 -130 L320 -186 L346 -186 L288 -130 Z M430 -130 L478 -186 L494 -186 L448 -130 Z" fill="#fff" opacity={0.22} />
    <path d="M384 -124 L388 -40 M240 -110 L236 -40" stroke="#000" strokeOpacity={0.18} strokeWidth={3} />
    <rect x={300} y={-100} width={34} height={7} rx={3.5} fill="#000" opacity={0.25} /><rect x={446} y={-100} width={34} height={7} rx={3.5} fill="#000" opacity={0.25} />
    <path d="M690 -96 L722 -90 L720 -74 L686 -78 Z" fill="#FFF3C4" /><path d="M10 -90 L28 -96 L30 -70 L12 -66 Z" fill="#FF4D5E" />
    <path d="M572 -136 L600 -146 L604 -132 Z" fill={shade(CAR, -0.3)} />
    {[150, 590].map((wx) => (
      <g key={wx} transform={`translate(${wx} -40)`}>
        <circle r={66} fill="#1A1C22" opacity={0.6} />
        <circle r={58} fill={rg("#2A2D35")} />
        <circle r={38} fill={rg("#C9D0DA")} />
        {[0, 72, 144, 216, 288].map((a) => <rect key={a} x={-5} y={-34} width={10} height={28} rx={4} fill="#8C94A3" transform={`rotate(${a + t * 0})`} />)}
        <circle r={9} fill="#5C6577" />
      </g>
    ))}
    {foam > 0.01 && (
      <g opacity={foam}>
        {Array.from({ length: 26 }, (_, i) => {
          const fx = 60 + ((i * 97) % 600), fy = -60 - ((i * 53) % 130);
          return <circle key={i} cx={fx} cy={fy + Math.sin(t * 2 + i) * 2} r={14 + (i % 4) * 5} fill={i % 3 ? "#FFFFFF" : "#E8F4FC"} />;
        })}
        {Array.from({ length: 8 }, (_, i) => <circle key={`b${i}`} cx={100 + i * 75} cy={-140 - ((t * 40 + i * 30) % 90)} r={5} fill="none" stroke="#BDE3F7" strokeWidth={2} />)}
      </g>
    )}
    {shine > 0.01 && [[140, -150], [430, -200], [640, -110], [300, -90]].map(([sx, sy], i) => {
      const k = Math.max(0, Math.sin(t * 5 + i * 1.7));
      return <path key={i} d="M0 -18 L4 -4 L18 0 L4 4 L0 18 L-4 4 L-18 0 L-4 -4 Z" fill="#fff" transform={`translate(${sx} ${sy}) scale(${k * shine})`} />;
    })}
  </g>
);

const Bottles: React.FC = () => (
  <g>
    {["#22C7E8", "#F2B33D", "#7C5CFF", "#E8474C", "#3DBA8C", "#22C7E8", "#F28C38"].map((c, i) => (
      <g key={i} transform={`translate(${78 + i * 40} 470)`}>
        <rect x={-13} y={-58} width={26} height={58} rx={6} fill={vg(c, 0.2, -0.15)} />
        <rect x={-6} y={-70} width={12} height={14} rx={3} fill="#2E3448" />
        <rect x={-9} y={-40} width={18} height={18} rx={2} fill="#fff" opacity={0.7} />
      </g>
    ))}
    <rect x={50} y={470} width={300} height={12} rx={3} fill={vg("#8B5A3C", 0.1, -0.1)} />
    {["#3FA7E8", "#F2B33D", "#E8474C"].map((c, i) => <rect key={i} x={70 + i * 90} y={540} width={70} height={46} rx={8} fill={vg(c, 0.15, -0.15)} />)}
    <rect x={50} y={586} width={300} height={12} rx={3} fill={vg("#8B5A3C", 0.1, -0.1)} />
  </g>
);

const Whiteboard: React.FC<{ fill: [number, number, number][]; t: number; pop: (at: number, d?: number) => number }> = ({ fill, pop }) => {
  const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  const colors = ["#FFD86B", "#8FE3C9", "#FFB3C1", "#A9D3FF"];
  return (
    <g filter="url(#soft)">
      <rect x={430} y={380} width={420} height={270} rx={10} fill={vg("#C9D0DA", 0.2, -0.1)} />
      <rect x={442} y={392} width={396} height={246} rx={6} fill="#FBFCFE" />
      <text x={640} y={424} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill={INK} letterSpacing={2}>THIS WEEK</text>
      {days.map((d, i) => (
        <g key={d}>
          <text x={470 + i * 56} y={452} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={14} fill="#7B8196">{d}</text>
          {i > 0 && <rect x={442 + i * 56} y={436} width={2} height={196} fill="#E3E7EE" />}
        </g>
      ))}
      {fill.map(([at, col, row], k) => {
        const p = pop(at, 11);
        return p > 0.01 && <rect key={k} x={448 + col * 56} y={464 + row * 54} width={44} height={44} rx={4} fill={colors[k % 4]} transform={`rotate(${(k % 3) * 3 - 3} ${470 + col * 56} ${486 + row * 54}) translate(${470 + col * 56} ${486 + row * 54}) scale(${p}) translate(${-(470 + col * 56)} ${-(486 + row * 54)})`} />;
      })}
    </g>
  );
};

const EmployeeFrame: React.FC<{ robotFace: number; t: number }> = ({ robotFace, t }) => (
  <g filter="url(#soft)">
    <rect x={960} y={360} width={190} height={230} rx={8} fill={vg(GOLD, 0.25, -0.18)} />
    <rect x={972} y={372} width={166} height={170} fill={robotFace > 0.5 ? "#DFF6FC" : "#E6E2DA"} />
    {robotFace > 0.5
      ? <Robot x={1055} y={490} s={0.62 * robotFace} t={t} mood="wink" />
      : <g opacity={1 - robotFace}><circle cx={1055} cy={440} r={32} fill="#B8B1A4" /><path d="M1003 542 Q1005 480 1055 478 Q1105 480 1107 542 Z" fill="#B8B1A4" /><text x={1055} y={455} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#fff">?</text></g>}
    <rect x={972} y={548} width={166} height={34} fill={CHAR} />
    <text x={1055} y={571} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={15} fill={GOLD} letterSpacing={1}>EMPLOYEE OF THE MONTH</text>
  </g>
);

const Garage: React.FC<{ t: number; a: A; b: A; night: number; lights: number; people: React.ReactNode; front: React.ReactNode; boardFill: [number, number, number][]; robotFace: number; pop: (at: number, d?: number) => number; webBadge: React.ReactNode; you: string }> = ({ t, night, lights, people, front, boardFill, robotFace, pop, webBadge, you }) => (
  <g>
    {/* facade + sign */}
    <rect x={-40} y={180} width={1380} height={64} fill={vg("#2A3140", 0.12, -0.1)} />
    <rect x={-40} y={236} width={1380} height={8} fill={CYAN} opacity={0.8} />
    <g transform="translate(650 120)" filter="url(#soft)">
      <path d="M300 -60 L314 -48 L314 52 L300 40 Z" fill="#11151E" />
      <path d="M-300 40 L300 40 L314 52 L-286 52 Z" fill="#0B0E15" />
      <rect x={-300} y={-60} width={600} height={100} rx={12} fill={vg(CHAR, 0.15, -0.12)} />
      <rect x={-288} y={-48} width={576} height={76} rx={9} fill="none" stroke={CYAN} strokeWidth={3} opacity={0.8} />
      <text x={0} y={8} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={50} fill="#fff" letterSpacing={3}>{you}</text>
      {webBadge}
    </g>
    {/* back wall */}
    <rect x={0} y={244} width={1300} height={756} fill={vg("#E9EEF4", 0.05, -0.08)} />
    <rect x={0} y={244} width={1300} height={60} fill="url(#ceilShade)" />
    <rect x={0} y={700} width={1300} height={285} fill={vg("#2A3140", 0.06, -0.1)} />
    <rect x={0} y={694} width={1300} height={8} fill={CYAN} />
    {[40, 300, 560, 820, 1080].map((x) => <rect key={x} x={x} y={724} width={220} height={236} rx={8} fill="none" stroke="#fff" strokeOpacity={0.07} strokeWidth={4} />)}
    <rect x={0} y={985} width={1300} height={15} fill={vg("#3A4252", 0.2, -0.1)} />
    {/* wall light bloom under each tube */}
    {[220, 650, 1080].map((x) => <ellipse key={x} cx={x} cy={420} rx={260} ry={200} fill="url(#wallBloom)" opacity={lights} />)}
    {/* neon */}
    <text x={650} y={322} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontStyle="italic" fontSize={40} fill={CYAN} filter="url(#neon)" opacity={0.35 + 0.65 * Math.max(lights, night)}>shine on.</text>
    <Bottles />
    <Whiteboard fill={boardFill} t={t} pop={pop} />
    <g transform="translate(0 -62)"><EmployeeFrame robotFace={robotFace} t={t} /></g>
    {/* pegboard */}
    <g transform="translate(1170 380)">
      <rect x={0} y={0} width={110} height={250} rx={6} fill={vg("#C99B6B", 0.1, -0.1)} />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={14 + (i % 5) * 21} cy={14 + Math.floor(i / 5) * 30} r={2.4} fill="#8A6440" />)}
      <path d="M30 40 v70 M22 40 h16" stroke="#5C6577" strokeWidth={8} strokeLinecap="round" />
      <path d="M78 40 v80" stroke="#E8474C" strokeWidth={10} strokeLinecap="round" />
      <circle cx={55} cy={180} r={26} fill="none" stroke="#2E3448" strokeWidth={9} />
    </g>
    {/* LED tubes + cones */}
    {[220, 650, 1080].map((x) => (
      <g key={x}>
        <rect x={x - 2} y={244} width={4} height={20} fill="#5C6577" />
        <rect x={x - 130} y={262} width={260} height={14} rx={7} fill={lights > 0.5 ? "#FFFFFF" : "#8C94A3"} />
        <rect x={x - 130} y={262} width={260} height={14} rx={7} fill="#CFF6FF" opacity={0.5 * lights} filter="url(#neon)" />
      </g>
    ))}
    <g opacity={lights * 0.85}>{[220, 650, 1080].map((x) => <path key={x} d={`M${x - 120} 278 L${x - 240} 985 L${x + 240} 985 L${x + 120} 278 Z`} fill="url(#cone)" />)}</g>
    {people}
    {/* tool cart */}
    <g transform="translate(1180 1000)">
      <rect x={0} y={-176} width={110} height={160} rx={8} fill={vg("#E8474C", 0.15, -0.15)} />
      {[0, 1, 2].map((i) => <g key={i}><rect x={8} y={-166 + i * 50} width={94} height={40} rx={4} fill={shade("#E8474C", -0.08)} /><rect x={40} y={-150 + i * 50} width={30} height={6} rx={3} fill="#C9D0DA" /></g>)}
      <rect x={-4} y={-184} width={118} height={12} rx={4} fill="#5C6577" />
      <circle cx={16} cy={-8} r={9} fill="#2A2D35" /><circle cx={94} cy={-8} r={9} fill="#2A2D35" />
    </g>
    <rect x={-30} y={244} width={34} height={756} fill={hg("#3A4252")} />
    <rect x={1296} y={244} width={34} height={756} fill={hg("#3A4252")} />
    {front}
  </g>
);

const Bedroom: React.FC<{ t: number; night: number; dawn: number; sleeping: boolean; phoneGlow: number }> = ({ t, night, dawn, sleeping, phoneGlow }) => (
  <g transform="translate(1520 0)">
    <path d="M-40 440 L300 260 L640 440 Z" fill={vg("#5B6B8C", 0.1, -0.15)} />
    <path d="M-40 440 L300 260 L640 440" stroke="#47557A" strokeWidth={14} fill="none" strokeLinejoin="round" />
    <rect x={0} y={436} width={600} height={564} fill={vg("#ECE5F7", 0.04, -0.08)} />
    <rect x={0} y={436} width={600} height={40} fill="url(#ceilShade)" />
    <rect x={0} y={985} width={600} height={15} fill="#9C7A5A" />
    {/* window */}
    <g filter="url(#soft)">
      <rect x={360} y={520} width={180} height={190} rx={8} fill="#fff" />
      <rect x={370} y={530} width={160} height={170} fill={mix(mix("#9FD6F5", "#1A2452", night), "#F6B98A", dawn * 0.7)} />
      {night > 0.3 && <><circle cx={480} cy={570} r={20} fill="#FFF4C9" opacity={night} /><circle cx={490} cy={563} r={17} fill={mix("#9FD6F5", "#1A2452", night)} opacity={night} /></>}
      {dawn > 0.05 && <circle cx={420} cy={690} r={34} fill="#FFD27A" opacity={dawn} />}
      <path d="M450 530 V700 M370 614 H530" stroke="#fff" strokeWidth={7} />
    </g>
    {/* wall art, shelf, rug, plant */}
    <g transform="translate(200 640)" filter="url(#soft)"><rect x={-70} y={-52} width={140} height={104} rx={4} fill={vg(GOLD, 0.2, -0.15)} /><rect x={-60} y={-42} width={120} height={84} fill={vg("#F4B183", 0.2, -0.1)} /><circle cx={-18} cy={-8} r={16} fill="#FFE27A" /><path d="M-60 42 L-20 6 L10 26 L60 -12 V42 Z" fill="#7C5CFF" opacity={0.8} /></g>
    <rect x={60} y={560} width={30} height={60} rx={4} fill={vg(CYAN, 0.15, -0.15)} /><rect x={96} y={572} width={24} height={48} rx={4} fill={vg("#F2B33D", 0.15, -0.15)} />
    <ellipse cx={230} cy={992} rx={210} ry={13} fill={vg("#7C5CFF", 0.2, -0.1)} opacity={0.75} />
    <g transform="translate(560 985)"><path d="M-22 0 L-26 -46 L26 -46 L22 0 Z" fill={vg("#D2733E", 0.1, -0.15)} />{[-35, -10, 15, 38].map((r, i) => <ellipse key={i} cx={Math.sin(r / 30) * 26} cy={-90} rx={12} ry={42} fill={i % 2 ? "#3E9E5C" : "#4CAF6A"} transform={`rotate(${r} 0 -46)`} />)}</g>
    <rect x={530} y={760} width={5} height={110} fill="#7A6A55" transform="translate(-100 0)" />
    {/* bed */}
    <rect x={40} y={760} width={26} height={225} rx={8} fill={vg("#8B5A3C", 0.1, -0.1)} />
    <rect x={54} y={872} width={300} height={56} rx={10} fill={vg("#FFFFFF", 0, -0.1)} />
    <rect x={54} y={924} width={300} height={40} rx={6} fill={vg("#8B5A3C", 0.06, -0.12)} />
    <rect x={64} y={964} width={14} height={21} fill="#5C3E28" /><rect x={330} y={964} width={14} height={21} fill="#5C3E28" />
    <rect x={70} y={838} width={110} height={44} rx={20} fill={vg("#F4F6FB", 0, -0.08)} />
    {sleeping && (
      <g transform="translate(330 876) rotate(-90)">
        <Person x={0} y={0} s={1.0} t={t} skin="#C98E64" shirt={CYAN} hair="short" hairColor="#1F1612" mood="sleep" shadow={false} />
      </g>
    )}
    {sleeping && <path d="M150 856 Q240 836 352 852 L352 930 L150 930 Z" fill={vg("#7C5CFF", 0.15, -0.15)} />}
    {sleeping && [0, 1, 2].map((i) => {
      const p = (t * 0.6 + i / 3) % 1;
      return <text key={i} x={120 + p * 50} y={800 - p * 110} fontFamily="Inter" fontWeight={900} fontSize={28 + p * 24} fill={INK} opacity={(1 - p) * 0.8}>z</text>;
    })}
    {/* nightstand + phone */}
    <rect x={380} y={880} width={110} height={105} rx={6} fill={vg("#A9754C", 0.1, -0.12)} />
    <rect x={392} y={920} width={86} height={8} rx={4} fill="#000" opacity={0.15} />
    <rect x={410} y={866} width={50} height={14} rx={4} fill="#20253A" />
    {phoneGlow > 0.01 && <circle cx={435} cy={866} r={90} fill="url(#botGlow)" opacity={phoneGlow} />}
  </g>
);

/* ---------------- phone screens ---------------- */

const Avatar: React.FC<{ c: string; l: string; size?: number }> = ({ c, l, size = 40 }) => (
  <div style={{ width: size, height: size, borderRadius: 99, background: c, color: "#fff", display: "grid", placeItems: "center", fontWeight: 900, fontSize: size * 0.45, flexShrink: 0 }}>{l}</div>
);

const Screen: React.FC<{ kind: string; since: number; a: A; you: string; domain: string }> = ({ kind, since, a, you, domain }) => {
  const { t, pop } = useT();
  if (kind === "texts") {
    const msgs: [string, string, string, string, number][] = [["#E86A5C", "S", "Sarah", "How much for a full detail?", a.much - 0.1], ["#4FA3D9", "M", "Marcus", "Do you do ceramic coating??", a.ceramic1 - 0.1], ["#9B6BD6", "A", "Ana", "Any spots this Saturday?", a.spots - 0.1]];
    return (
      <div style={{ height: "100%", background: "linear-gradient(170deg, #2B3550 0%, #1D2333 100%)", padding: "70px 16px 0", color: "#fff" }}>
        <div style={{ textAlign: "center", fontSize: 20, fontWeight: 700, opacity: 0.8 }}>Friday</div>
        <div style={{ textAlign: "center", fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>2:41</div>
        <div style={{ marginTop: 26 }}>
          {msgs.map(([c, l, name, text, at], i) => {
            const k = pop(at, 12);
            const missed = t >= a.booked1;
            return k > 0.01 && (
              <div key={i} style={{ marginTop: 10, padding: "14px 14px", borderRadius: 22, background: missed ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.94)", color: INK, display: "flex", gap: 12, alignItems: "center", transform: `translateY(${(1 - k) * -40}px) scale(${0.9 + 0.1 * k})`, opacity: Math.min(1, k * 1.4) }}>
                <Avatar c={c} l={l} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 900, display: "flex", justifyContent: "space-between" }}><span>{name}</span><span style={{ color: "#8A90A3", fontWeight: 700 }}>now</span></div>
                  <div style={{ fontSize: 19, fontWeight: 600, color: "#3A4055", marginTop: 2 }}>{text}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  if (kind === "chat") {
    type M = { at: number; who: "user" | "bot" | "typing" | "booked" | "price"; text?: string; until?: number };
    const ms: M[] = [
      { at: a.asks - 0.35, who: "user", text: "How much for a full detail?" },
      { at: a.price + 0.1, who: "typing", until: a.answers - 0.05 },
      { at: a.answers - 0.05, who: "bot", text: "Full detail is $149 ✨ Inside + out, about 3 hours. Want me to find you a time?" },
      { at: a.ceramic2 - 0.05, who: "user", text: "Do you do ceramic coating?" },
      { at: a.ceramic2 + 0.5, who: "typing", until: a.explains - 0.05 },
      { at: a.explains - 0.05, who: "bot", text: "Yes! It locks in 2 years of gloss and protection. Water just slides off 💧" },
      { at: a.quotes - 0.05, who: "price", text: "Ceramic coating · $499" },
      { at: a.books - 0.05, who: "bot", text: "Saturday 10 AM is open. Want it?" },
      { at: a.saturday - 0.05, who: "booked" },
    ];
    const shown = ms.filter((m) => t >= m.at && !(m.who === "typing" && t >= (m.until ?? 0)));
    return (
      <div style={{ height: "100%", background: "#F3F5F9", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "54px 20px 12px", background: CHAR, color: "#fff", display: "flex", alignItems: "center", gap: 10 }}>
          <BotFace size={42} />
          <div><div style={{ fontWeight: 900, fontSize: 20 }}>Jay's Assistant</div><div style={{ fontSize: 14, fontWeight: 700, color: CYAN }}>● online · {domain}</div></div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 14px 18px", overflow: "hidden" }}>
          {shown.map((m, i) => {
            const k = pop(m.at, 13);
            const style: React.CSSProperties = { marginTop: 10, maxWidth: "82%", padding: "14px 18px", borderRadius: 22, fontSize: 22, fontWeight: 600, lineHeight: 1.3, transform: `translateY(${(1 - k) * 30}px) scale(${0.92 + 0.08 * k})`, opacity: Math.min(1, k * 1.5) };
            if (m.who === "user") return <div key={i} style={{ ...style, alignSelf: "flex-end", background: CYAN, color: "#fff", borderBottomRightRadius: 6 }}>{m.text}</div>;
            if (m.who === "typing") return <div key={i} style={{ ...style, alignSelf: "flex-start", background: "#fff", display: "flex", gap: 6 }}>{[0, 1, 2].map((d) => <span key={d} style={{ width: 10, height: 10, borderRadius: 9, background: "#9AA2B4", opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 8 + d)) }} />)}</div>;
            if (m.who === "price") return <div key={i} style={{ ...style, alignSelf: "flex-start", background: "#FFF6E0", color: INK, fontWeight: 900, border: `2px solid ${GOLD}` }}>{m.text}</div>;
            if (m.who === "booked") return (
              <div key={i} style={{ ...style, alignSelf: "stretch", maxWidth: "100%", background: "#EAFBF3", border: `2px solid ${GREEN}`, display: "flex", alignItems: "center", gap: 12 }}>
                <svg width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill={GREEN} /><path d="M11 20.5 l6 6 l12 -13" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <div><div style={{ fontWeight: 900, fontSize: 21, color: INK }}>Booked: Sat 10:00 AM</div><div style={{ fontSize: 15, color: "#5B7A6B", fontWeight: 700 }}>Ceramic coating · confirmation sent</div></div>
              </div>
            );
            return <div key={i} style={{ ...style, alignSelf: "flex-start", background: "#fff", color: INK, borderBottomLeftRadius: 6, display: "flex", gap: 8 }}>{m.text}</div>;
          })}
        </div>
        <div style={{ margin: "0 14px 26px", height: 56, borderRadius: 28, background: "#fff", border: "2px solid #E2E6EE", display: "flex", alignItems: "center", padding: "0 20px", color: "#9AA2B4", fontSize: 18, fontWeight: 600 }}>Ask anything…</div>
      </div>
    );
  }
  // inbox: every lead captured overnight
  const leads: [string, string, string, string][] = [["#E86A5C", "Sarah K.", "Full detail · Sat 8:00 AM", "booked 9:12 PM"], ["#4FA3D9", "Marcus T.", "Ceramic coating · Sat 10:00", "booked 2:07 PM"], ["#9B6BD6", "Ana P.", "Interior refresh · Sat 1:30", "booked 11:48 PM"], ["#3DBA8C", "Devin R.", "Paint correction · Sun 9:00", "booked 2:03 AM"], ["#F2B33D", "Lena M.", "Full detail · Sun 12:00", "booked 3:41 AM"], ["#E8474C", "Omar S.", "Ceramic coating · Sun 3:00", "booked 6:15 AM"]];
  return (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ padding: "56px 22px 16px", background: CHAR, color: "#fff" }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: CYAN }}>{you}</div>
        <div style={{ fontWeight: 900, fontSize: 30, marginTop: 2 }}>Inbox <span style={{ background: GREEN, borderRadius: 99, padding: "2px 12px", fontSize: 20, verticalAlign: "middle" }}>9 new</span></div>
      </div>
      {leads.map(([c, name, what, when], i) => {
        const k = pop(since + 0.15 + i * 0.14, 13);
        return (
          <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", padding: "14px 18px", borderBottom: "1px solid #EEF0F4", transform: `translateX(${(1 - k) * 260}px)`, opacity: Math.min(1, k * 1.4) }}>
            <Avatar c={c} l={name[0]} size={46} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 900, fontSize: 19, color: INK }}>{name}</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#5B6175" }}>{what}</div>
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: GREEN, textAlign: "right" }}>{when}</div>
          </div>
        );
      })}
    </div>
  );
};

const PhoneCard: React.FC<{ kind: string; since: number; a: A; you: string; domain: string; out: number }> = ({ kind, since, a, you, domain, out }) => {
  const { pop } = useT();
  const k = pop(since, 15);
  const W = 480;
  return (
    <div style={{ position: "absolute", left: 540 - W / 2, top: 890, transform: `translateY(${(1 - k) * 1100 + out * 1200}px) rotate(${(1 - k) * 4}deg)` }}>
      <div style={{ width: W, height: W * 2.02, borderRadius: W * 0.13, background: "#151A2B", padding: W * 0.03, boxShadow: "0 40px 90px rgba(10,15,40,0.45), 0 10px 24px rgba(10,15,40,0.2)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: W * 0.105, overflow: "hidden", background: "#fff", fontFamily: "Inter, sans-serif" }}>
          <Screen kind={kind} since={since} a={a} you={you} domain={domain} />
          <div style={{ position: "absolute", top: W * 0.028, left: "50%", width: W * 0.28, height: W * 0.065, marginLeft: -W * 0.14, borderRadius: 99, background: "#151A2B" }} />
        </div>
      </div>
    </div>
  );
};

const Counters: React.FC<{ show: number; missed: number; booked: number; bumps: number[] }> = ({ show, missed, booked, bumps }) => {
  const { t, pop } = useT();
  if (t < show) return null;
  const k = pop(show, 13);
  const bump = bumps.reduce((s, at) => s + (t >= at ? 0.3 * Math.exp(-(t - at) * 7) : 0), 0);
  const pill = (label: string, n: number, c: string, big: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 20px", borderRadius: 22, background: c, color: "#fff" }}>
      <span style={{ fontWeight: 800, fontSize: 22, letterSpacing: 1.5 }}>{label}</span>
      <span style={{ fontWeight: 900, fontSize: 40, display: "inline-block", minWidth: 28, textAlign: "center", transform: `scale(${1 + big})`, fontVariantNumeric: "tabular-nums" }}>{n}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", transform: `translateY(${(1 - k) * -200}px)` }}>
      <div style={{ display: "flex", gap: 12, padding: 12, borderRadius: 30, background: "rgba(255,255,255,0.92)", boxShadow: "0 16px 40px rgba(0,0,0,0.22)" }}>
        {pill("MISSED", missed, RED, 0)}
        {pill("BOOKED", booked, GREEN, bump)}
      </div>
    </div>
  );
};

/* ---------------- the reel ---------------- */

type Cam = [number, number, number];
const FRAME: Cam = [1055, 450, 2.0];
const SCENE: Cam = [860, 820, 1.32];
const UP: Cam = [980, 900, 1.22];
const CART: Cam = [1140, 760, 1.55];
const BED: Cam = [1770, 830, 1.5];
const ROOM: Cam = [650, 740, 0.86];
const BOARD: Cam = [640, 560, 1.75];
const HANDS: Cam = [1000, 790, 1.85];
const PHONE: Cam = [1190, 790, 1.9];

export const Bot: React.FC<BotProps> = ({ total, beats: b, words, voice, music, sfx, you, domain, endCard }) => {
  loadFonts();
  const { t, fps, frame, pop, ramp } = useT();
  const w = (text: string, after = 0) => (words.find((x) => clean(x.text) === text.toLowerCase() && x.startMs / 1000 >= after)?.startMs ?? 0) / 1000;
  const a: A = {
    hired: w("hired"), sleeps: w("sleeps"), off: w("off"), human: w("human"), never1: w("never"), never2: w("never", w("never") + 0.2), isnt: w("isn't"),
    one: w("one"), booked0: w("booked", b.meet), every: w("every"),
    jay: w("jay"), bay: w("bay"), solid: w("solid"), foam: w("foam"), phone: w("phone", b.busy), blows: w("blows"),
    much: w("much"), ceramic1: w("ceramic", b.qs), spots: w("spots"), calls: w("calls"), booked1: w("booked", b.miss), road: w("road"),
    ai: w("ai"), website: w("website", b.hire), asks: w("asks"), price: w("price"), answers: w("answers"),
    ceramic2: w("ceramic", b.ceramic), explains: w("explains"), quotes: w("quotes"), books: w("books"), saturday: w("saturday", b.ceramic),
    asleep: w("asleep"), taking: w("taking"), bookings: w("bookings"), wakes: w("wakes"), full: w("full", b.morning), lead: w("lead"),
    stopped: w("stopped"), wait: w("wait"),
  };
  const cardAt = b.cta;

  const keys: [number, Cam][] = [
    [0, [650, 520, 0.86]], [a.hired - 0.3, [720, 500, 0.98]], [a.hired - 0.05, FRAME], [a.isnt - 0.1, FRAME], [a.human, [1055, 470, 2.3]],
    [b.meet - 0.15, [1055, 470, 2.3]], [b.meet + 0.35, SCENE], [a.booked0 - 0.25, SCENE], [a.booked0 + 0.1, BOARD],
    [b.busy - 0.15, BOARD], [b.busy + 0.3, HANDS], [a.phone - 0.15, HANDS], [a.phone + 0.1, PHONE], [b.qs - 0.25, PHONE], [b.qs + 0.15, UP],
    [b.miss - 0.1, UP], [b.miss + 0.3, [930, 790, 1.35]], [b.hire - 0.2, [930, 790, 1.35]], [b.hire + 0.25, CART],
    [a.ai + 0.1, CART], [a.website + 0.2, [1010, 800, 1.32]], [b.answer - 0.25, [1010, 800, 1.32]], [b.answer + 0.15, UP],
    [b.night - 0.1, UP], [b.night + 0.4, [950, 800, 1.3]], [a.asleep - 0.35, [950, 800, 1.3]], [a.asleep, BED],
    [b.morning - 0.05, BED], [a.wakes + 0.25, ROOM], [a.lead - 0.3, ROOM], [a.lead + 0.1, [700, 900, 1.2]],
    [b.reveal - 0.1, [700, 900, 1.2]], [b.reveal + 0.4, [800, 790, 1.08]], [cardAt - 0.1, [800, 790, 1.08]], [cardAt + 0.9, [880, 600, 0.66]], [total, [880, 600, 0.7]],
  ];
  const camAt = (time: number): Cam => {
    let i = 0;
    while (i < keys.length - 2 && time > keys[i + 1][0]) i++;
    const [t0, c0] = keys[i], [t1, c1] = keys[i + 1];
    const k = inOut(Math.min(1, Math.max(0, (time - t0) / Math.max(0.001, t1 - t0))));
    return [0, 1, 2].map((j) => c0[j] + (c1[j] - c0[j]) * k) as Cam;
  };
  const cam = camAt(t), next = camAt(t + 1 / fps);
  const blur = Math.min(24, (Math.abs(next[0] - cam[0]) * cam[2] * fps) / 240);
  const shake = [a.isnt, a.blows, a.booked1, a.ai].reduce((s, at) => s + (t >= at ? 8 * Math.exp(-(t - at) * 7) : 0), 0);
  const punch = 1 + [a.hired, a.never1, a.never2, a.saturday, a.full, a.wait, a.solid].reduce((s, at) => s + (t >= at ? 0.03 * Math.exp(-(t - at) * 5) : 0), 0);
  const camTransform = `translate(${540 + Math.sin(t * 60) * shake} 960) scale(${cam[2] * punch}) translate(${-cam[0]} ${-cam[1]})`;

  // time of day
  const night = ramp(b.night - 0.2, b.night + 0.5, inOut) * (1 - ramp(b.morning - 0.1, b.morning + 0.8, inOut));
  const dawn = ramp(b.morning - 0.2, b.morning + 0.3) * (1 - ramp(b.reveal - 0.5, b.reveal + 0.3));
  const skyTop = mix(mix("#5DB8EE", "#0E1640", night), "#E79B7C", dawn * 0.5);
  const skyBot = mix(mix("#CDEBFA", "#2F407A", night), "#F6C9A0", dawn * 0.6);
  const lights = 1 - night;
  const dark = 0.55 * night;

  // Jay
  const jayAway = t >= b.night + 0.2 && t < a.wakes + 0.1;
  const walkIn = t >= a.wakes + 0.1 && t < a.wakes + 1.5;
  const jayX = walkIn ? interpolate(t, [a.wakes + 0.1, a.wakes + 1.5], [-120, 1035], { ...clamp, easing: Easing.out(Easing.quad) }) : 1035;
  const scrub = (from: number, to: number) => (t >= from && t < to ? Math.sin(t * 11) : null);
  const scrubNow = scrub(0, a.phone - 0.1) ?? scrub(b.answer, b.night) ?? scrub(b.reveal + 0.3, a.wait - 0.2);
  const onPhone = t >= a.calls - 0.1 && t < b.hire - 0.2;
  const shocked = (t >= a.phone && t < b.miss) || (t >= a.ai - 0.1 && t < a.website);
  const jayMood = t >= a.booked1 && t < b.hire ? "sad" : shocked ? "shock" : "happy";
  const faceRight = (t >= a.phone && t < b.answer) || t >= a.wait - 0.3 || walkIn;
  const hiFive = t >= a.wait - 0.25;
  const jayArmR: [number, number] = hiFive ? [150, 20] : onPhone ? [60, 140] : scrubNow != null ? [60 + scrubNow * 16, 70 + scrubNow * 20] : walkIn || (t >= a.wakes && t < b.reveal) ? [8, -80] : shocked ? [140, 20] : [4, 0];
  const jayArmL: [number, number] = shocked && !onPhone ? [140, 20] : [4, 0];
  const jayHold = onPhone ? "handset" : walkIn || (t >= a.wakes && t < b.reveal + 0.3) ? "mug" : hiFive ? null : "mitt";

  // Robot
  const robotHook = pop(a.isnt - 0.08, 10) * (1 - ramp(b.meet - 0.1, b.meet + 0.15));
  const robotIn = pop(a.ai - 0.1, 9);
  const robotPos = hiFive ? { x: 1150, y: 690 } : { x: 1235, y: 630 };
  const robotX = interpolate(t, [a.wait - 0.6, a.wait - 0.25], [1235, robotPos.x], clamp);
  const robotY = interpolate(t, [a.wait - 0.6, a.wait - 0.25], [630, robotPos.y], clamp) + (1 - Math.min(1, robotIn)) * 160;
  const robotTalk = (t >= a.answers - 0.3 && t < a.saturday + 0.3) || (t >= a.taking - 0.3 && t < b.morning);

  // Phone card schedule
  const screen = t >= b.qs - 0.2 && t < b.miss + 0.1 ? "texts" : t >= b.answer - 0.15 && t < b.night + 0.15 ? "chat" : t >= a.lead - 0.2 && t < b.reveal + 0.15 ? "inbox" : null;
  const since = { texts: b.qs - 0.2, chat: b.answer - 0.15, inbox: a.lead - 0.2 }[screen ?? "texts"]!;
  const cardOut = screen === "texts" ? ramp(b.miss - 0.2, b.miss + 0.1) : screen === "chat" ? ramp(b.night - 0.15, b.night + 0.15) : screen === "inbox" ? ramp(b.reveal - 0.15, b.reveal + 0.15) : 0;

  // Counters
  const missed = t < a.booked1 ? 0 : Math.min(3, 1 + Math.floor((t - a.booked1) * 6));
  const nightBooks = [a.taking - 0.1, a.taking + 0.25, a.bookings + 0.1];
  const weekendAt = [a.full - 0.1, a.full, a.full + 0.1, a.full + 0.2, a.full + 0.3, a.full + 0.4, a.full + 0.5, a.full + 0.6, a.full + 0.7];
  const boardFill: [number, number, number][] = [
    ...Array.from({ length: 12 }, (_, i) => [a.booked0 - 0.05 + i * 0.05, i % 4, Math.floor(i / 4)] as [number, number, number]),
    ...weekendAt.map((at, i) => [at, 4 + (i % 3), Math.floor(i / 3)] as [number, number, number]),
  ];
  const booked = t < a.saturday ? 0 : t < nightBooks[0] ? 1 : t < a.full - 0.1 ? 1 + nightBooks.filter((x) => t >= x).length : Math.min(9, 4 + weekendAt.filter((x) => t >= x).length);

  const vol = (f: number) => {
    const s = f / fps;
    const duck = 1 - 0.5 * interpolate(s, [b.hire - 0.3, b.hire, a.ai + 0.2, a.ai + 0.5], [0, 1, 1, 0], clamp);
    return (music?.volume ?? 0) * duck * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], clamp);
  };
  const endK = pop(cardAt, 14);

  const webBadge = (() => {
    const k = pop(a.website - 0.05, 10);
    return k > 0.01 && (
      <g transform={`translate(0 92) scale(${k})`}>
        <rect x={-220} y={-6} width={440} height={54} rx={27} fill={CYAN} />
        <text x={0} y={30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill={CHAR}>{domain} · AI assistant</text>
      </g>
    );
  })();

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBot} 62%)`, fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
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
          <filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#1B2033" floodOpacity="0.22" /></filter>
          <filter id="neon" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 6} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.9 0" /></filter>
          <filter id="fg" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.5" /></filter>
          <radialGradient id="glow"><stop offset="0%" stopColor="#FFD58A" stopOpacity="0.8" /><stop offset="100%" stopColor="#FFD58A" stopOpacity="0" /></radialGradient>
          <radialGradient id="botGlow"><stop offset="0%" stopColor={CYAN} stopOpacity="0.6" /><stop offset="100%" stopColor={CYAN} stopOpacity="0" /></radialGradient>
          <radialGradient id="wallBloom"><stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" /><stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" /></radialGradient>
          <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#0B1020" stopOpacity="0.38" /></radialGradient>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2FBFF" stopOpacity="0.5" /><stop offset="1" stopColor="#F2FBFF" stopOpacity="0" /></linearGradient>
          <linearGradient id="ceilShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.18" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#454B55" /><stop offset="1" stopColor="#33383F" /></linearGradient>
          <linearGradient id="apron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D5D9DF" /><stop offset="1" stopColor="#BAC0C8" /></linearGradient>
        </defs>

        <g opacity={night}>
          {Array.from({ length: 44 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 900} r={1.6 + (i % 3)} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />)}
        </g>

        <g filter={blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camTransform}>
            {[[-400, 0, 1.2], [400, -60, 0.9], [1200, 20, 1.3], [2000, -40, 1]].map(([x, y, s], i) => (
              <Cloud key={i} x={x + ((t * 16 + i * 220) % 700) - 350} y={y} s={s} o={Math.max(0, 1 - night)} />
            ))}
            <Tree x={-180} y={1000} s={1.2} />
            <Palm x={1410} y={1000} s={1.15} />
            <Tree x={2230} y={1000} s={1.1} />

            <Garage t={t} a={a} b={b} night={night} lights={lights} you={you} pop={pop} webBadge={webBadge}
              boardFill={boardFill} robotFace={ramp(a.isnt - 0.1, a.isnt + 0.05)}
              people={!jayAway && (
                <Person x={jayX} y={1000} s={1.62} t={t} phase={1.1} skin="#C98E64" shirt={CYAN} pants="#2A3140" hair="short" hairColor="#1F1612" cap={CHAR} apron={CHAR}
                  mood={jayMood} talk={onPhone && t < a.booked1 ? Math.abs(Math.sin(t * 14)) : 0} flip={!faceRight}
                  walk={walkIn ? t * 10 : null} armR={jayArmR} armL={jayArmL} hold={jayHold as "mitt"} />
              )}
              front={
                <g>
                  <Car x={70} t={t} foam={(1 - ramp(b.answer, b.answer + 0.6)) * (t < b.answer + 0.6 ? 1 : 0)} shine={ramp(b.reveal, b.reveal + 0.5)} />
                  {/* foreground: foam bucket + hose for depth */}
                  <g transform="translate(990 1010) scale(1.35)" filter="url(#fg)">
                    <path d="M-40 -70 L-32 0 L32 0 L40 -70 Z" fill={vg("#3FA7E8", 0.15, -0.15)} />
                    <rect x={-44} y={-76} width={88} height={12} rx={6} fill="#2E7FC0" />
                    {[-24, -6, 12, 28].map((fx, i) => <circle key={i} cx={fx} cy={-82 - (i % 2) * 8} r={13} fill="#fff" />)}
                  </g>
                  <path d="M1300 990 C 1200 1030, 1120 960, 1060 1000" stroke="#2E3448" strokeWidth={9} fill="none" strokeLinecap="round" />
                </g>
              } />

            <Bedroom t={t} night={night} dawn={dawn} sleeping={t >= b.night && t < b.morning + 0.3} phoneGlow={nightBooks.reduce((s, at) => s + (t >= at ? Math.exp(-(t - at) * 2.5) : 0), 0)} />

            {/* driveway + street */}
            <rect x={-1600} y={1000} width={4400} height={70} fill="url(#apron)" />
            <rect x={-1600} y={1000} width={4400} height={5} fill="#fff" opacity={0.6} />
            <rect x={-1600} y={1070} width={4400} height={14} fill={vg("#B9C0C8", 0.1, -0.15)} />
            <rect x={-1600} y={1084} width={4400} height={276} fill="url(#road)" />
            {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-1600 + i * 120} y={1214} width={70} height={12} rx={6} fill="#E9DDB0" />)}
            <rect x={-1600} y={1360} width={4400} height={2400} fill="#2A2F37" />
            <Bush x={-300} y={1000} /><Bush x={1360} y={1000} s={0.9} /><Bush x={2160} y={1000} />

            <rect x={-1600} y={-1600} width={4400} height={5400} fill="#0A1233" opacity={dark} />

            {/* glows over the dark */}
            {night > 0.05 && <g opacity={night}><circle cx={1235} cy={640} r={200} fill="url(#botGlow)" /></g>}

            {/* robot: hook cameo, then the real hire */}
            {robotHook > 0.01 && <Robot x={1055} y={500} s={1.15 * robotHook} t={t} mood="wink" wave={1} />}
            {t >= a.ai - 0.1 && (
              <g transform={`translate(${robotX} ${robotY}) scale(${Math.min(1.08, robotIn)}) translate(${-robotX} ${-robotY})`}>
                <Robot x={robotX} y={robotY} s={0.9} t={t} mood={robotTalk ? "talk" : "happy"} wave={t < a.website + 0.3 ? 1 : 0} armUp={hiFive ? 1 : 0} glow={night > 0.1 ? night : 0.25} />
              </g>
            )}
            {/* sparkle burst when the robot appears */}
            {t >= a.ai - 0.1 && t < a.ai + 0.8 && Array.from({ length: 10 }, (_, i) => {
              const p = (t - a.ai + 0.1) / 0.9, ang = (i / 10) * Math.PI * 2;
              return <path key={i} d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z" fill={i % 2 ? CYAN : "#FFE27A"} transform={`translate(${1235 + Math.cos(ang) * p * 200} ${640 + Math.sin(ang) * p * 200}) scale(${1 - p})`} />;
            })}

            {/* hook badges around the frame */}
            {[["HIRED!", a.hired, 1055, 520, RED, -8, 2.0]].map(([label, at, x, y, c, r, s], i) => {
              const k = pop((at as number) - 0.05, 9) * (1 - ramp(b.meet - 0.1, b.meet + 0.1));
              return k > 0.01 && (
                <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${k * (s as number) * 0.5})`} filter="url(#soft)">
                  <rect x={-130} y={-36} width={260} height={64} rx={label === "HIRED!" ? 10 : 32} fill={label === "HIRED!" ? "rgba(255,255,255,0.95)" : (c as string)} stroke={label === "HIRED!" ? RED : "none"} strokeWidth={8} />
                  <text x={0} y={10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={label === "HIRED!" ? 44 : 32} fill={label === "HIRED!" ? RED : c === CYAN ? CHAR : "#fff"}>{label}</text>
                </g>
              );
            })}
            {/* meet Jay: name + "1 man / 1 bay" tags */}
            <Bubble x={1035} y={548} w={150} h={58} k={pop(a.jay - 0.1, 10) * (1 - ramp(a.booked0 - 0.3, a.booked0))} color={CHAR}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill={CYAN}>Jay</text>
            </Bubble>
            <Bubble x={1140} y={680} w={170} h={56} k={pop(a.one - 0.08, 10) * (1 - ramp(a.booked0 - 0.3, a.booked0))}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill={INK}>1 man</text>
            </Bubble>
            <Bubble x={560} y={760} w={170} h={56} k={pop(a.bay - 0.2, 10) * (1 - ramp(a.booked0 - 0.3, a.booked0))}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill={INK}>1 bay</text>
            </Bubble>
            {(() => {
              const k = pop(a.solid - 0.08, 9) * (1 - ramp(b.busy - 0.2, b.busy));
              return k > 0.01 && (
                <g transform={`translate(640 545) rotate(-8) scale(${(2.1 - Math.min(1, k)) * 0.62})`} opacity={Math.min(1, k)}>
                  <rect x={-230} y={-56} width={460} height={104} rx={14} fill="rgba(255,255,255,0.94)" stroke={GREEN} strokeWidth={9} />
                  <text x={0} y={20} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={62} fill={GREEN} letterSpacing={2}>BOOKED SOLID</text>
                </g>
              );
            })()}
            {/* foam burst on "foam" */}
            {t >= a.foam - 0.2 && t < a.foam + 1.2 && Array.from({ length: 14 }, (_, i) => {
              const p = Math.min(1, (t - a.foam + 0.2) / 1.0), ang = (i / 14) * Math.PI * 2;
              return <circle key={i} cx={975 + Math.cos(ang) * p * (90 + (i % 3) * 30)} cy={745 + Math.sin(ang) * p * (70 + (i % 4) * 20) - p * 40} r={(8 + (i % 4) * 5) * (1 - p * 0.6)} fill="#fff" opacity={1 - p * 0.7} stroke="#BDE3F7" strokeWidth={2} />;
            })}
            {/* phone blows up: message bubbles burst out */}
            {t >= a.blows - 0.1 && t < b.qs + 0.2 && Array.from({ length: 7 }, (_, i) => {
              const p = Math.min(1, (t - a.blows + 0.1) / 0.6), ang = -Math.PI * (0.12 + (i / 6) * 0.76);
              const r = 80 + p * (110 + (i % 3) * 40);
              return (
                <g key={i} transform={`translate(${1235 + Math.cos(ang) * r} ${790 + Math.sin(ang) * r}) scale(${Math.min(1, p * 2) * (1 - ramp(b.qs - 0.1, b.qs + 0.2))})`} filter="url(#soft)">
                  <rect x={-34} y={-24} width={68} height={44} rx={16} fill={i % 2 ? "#fff" : CYAN} />
                  {[-14, 0, 14].map((dx) => <circle key={dx} cx={dx} cy={-2} r={4.5} fill={i % 2 ? CYAN : "#fff"} />)}
                </g>
              );
            })}
            {t >= a.blows - 0.1 && t < b.miss && (
              <g transform={`translate(1262 770) scale(${pop(a.blows, 9)})`}><circle r={24} fill={RED} /><text y={9} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={24} fill="#fff">12</text></g>
            )}
            {/* phone buzzing on the cart */}
            {(() => {
              const buzzing = t >= a.phone - 0.1 && t < b.miss;
              const sh = buzzing ? Math.sin(t * 80) * 4 : 0;
              return (
                <g transform={`translate(${1235 + sh} 812)`}>
                  <rect x={-26} y={-8} width={52} height={14} rx={4} fill="#20253A" />
                  {buzzing && <circle cx={0} cy={-6} r={60} fill="url(#botGlow)" opacity={0.6 + 0.4 * Math.sin(t * 20)} />}
                </g>
              );
            })()}
            {/* customers lost: three avatars stamped "booked elsewhere" */}
            {[[700, "S", "#E86A5C"], [925, "M", "#4FA3D9"], [1150, "A", "#9B6BD6"]].map(([x, l, c], i) => {
              const k = pop(a.calls - 0.2 + i * 0.12, 11) * (1 - ramp(b.hire - 0.3, b.hire - 0.1));
              const lost = t >= a.booked1 + i * 0.15;
              const drift = lost ? interpolate(t, [a.booked1 + i * 0.15, a.road + 0.4], [0, -260], clamp) : 0;
              return k > 0.01 && (
                <g key={i} transform={`translate(${(x as number) + drift} 450) scale(${k * 1.3})`} opacity={lost ? 1 - ramp(a.road, a.road + 0.5) : 1} filter="url(#soft)">
                  <circle r={46} fill={lost ? "#B8BCC6" : (c as string)} />
                  <text y={16} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill="#fff">{l}</text>
                  {lost && <g transform="rotate(-10)"><rect x={-74} y={50} width={148} height={44} rx={8} fill="#fff" stroke={RED} strokeWidth={5} /><text y={81} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill={RED}>TOO LATE</text></g>}
                </g>
              );
            })}
            {/* "calling back..." bubble */}
            <Bubble x={940} y={560} w={260} h={58} k={pop(a.calls, 11) * (1 - ramp(a.booked1 - 0.1, a.booked1 + 0.1))}>
              <text x={0} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>Calling back…</text>
            </Bubble>
            {/* overnight booking pings over the bedroom */}
            {nightBooks.map((at, i) => (
              <Bubble key={i} x={1950 + (i - 1) * 40} y={800 - i * 76} w={300} h={58} k={pop(at, 11) * (1 - ramp(b.morning - 0.2, b.morning))} color={GREEN}>
                <text x={0} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={24} fill="#fff">✓ New booking · {["2:07", "2:41", "3:15"][i]} AM</text>
              </Bubble>
            ))}
          </g>
        </g>

        <rect width={1080} height={1920} fill="url(#vignette)" />
        <rect width={1080} height={1920} filter="url(#grain)" opacity={0.07} style={{ mixBlendMode: "overlay" }} />
        <GradDefs />
      </svg>

      {/* hook cards, snapped to the start of each phrase */}
      {([["Never sleeps", a.never1 - 0.12, a.never2 - 0.12, "moon"], ["0 days off", a.never2 - 0.12, a.isnt - 0.12, "cal"], ["Not even human", a.isnt - 0.1, b.meet - 0.1, "bot"]] as [string, number, number, string][]).map(([label, from, to, icon]) => {
        if (t < from || t >= to + 0.25) return null;
        const k = pop(from, 11);
        const out = ramp(to, to + 0.2);
        return (
          <div key={label} style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", transform: `translateX(${out * -900}px) scale(${0.5 + 0.5 * Math.min(1.1, k)}) rotate(${(1 - Math.min(1, k)) * -8}deg)`, opacity: Math.min(1, k * 2) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "26px 44px", borderRadius: 999, background: icon === "bot" ? CYAN : CHAR, color: icon === "bot" ? CHAR : "#fff", fontWeight: 900, fontSize: 70, letterSpacing: -1.5, boxShadow: "0 30px 70px rgba(10,15,40,0.4)" }}>
              {icon === "moon" && <svg width="70" height="70" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" fill="#FFE27A" /></svg>}
              {icon === "cal" && <svg width="70" height="70" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="#fff" /><rect x="3" y="5" width="18" height="5" rx="2" fill={RED} /><path d="M8 3v4M16 3v4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /><text x="12" y="19" textAnchor="middle" fontFamily="Inter" fontWeight="900" fontSize="8" fill={CHAR}>365</text></svg>}
              {icon === "bot" && <BotFace size={74} />}
              {label}
            </div>
          </div>
        );
      })}
      {screen && <PhoneCard key={screen} kind={screen} since={since} a={a} you={you} domain={domain} out={cardOut} />}
      {t < cardAt && <Counters show={b.qs - 0.2} missed={missed} booked={booked} bumps={[a.saturday, ...nightBooks, ...weekendAt]} />}
      <OneWord words={words} until={cardAt} hot={["human", "foam", "blows", "booked", "ai", "assistant", "seconds", "saturday", "asleep", "bookings", "weekend", "wait"]} />

      {t >= cardAt && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1160, transform: `translateY(${(1 - endK) * 700}px)`, background: "#fff", borderRadius: 48, padding: "50px 40px 44px", display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 40px 90px rgba(10,15,40,0.35)" }}>
          <Img src={staticFile(endCard.logo)} style={{ width: 580 }} />
          <div style={{ marginTop: 20, fontWeight: 600, fontSize: 36, color: "#5E5873" }}>{endCard.tagline}</div>
          <div style={{ marginTop: 32, padding: "24px 50px", borderRadius: 999, background: "#7C5CFF", color: "#fff", fontWeight: 800, fontSize: 52, letterSpacing: -1, transform: `scale(${pop(cardAt + 0.35, 11)}) translateY(${Math.sin(frame / 14) * 4}px)`, boxShadow: "0 24px 60px rgba(124,92,255,0.45)" }}>{endCard.cta}</div>
          <div style={{ marginTop: 24, fontWeight: 600, fontSize: 30, color: "#8A84A3" }}>{endCard.handle}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
