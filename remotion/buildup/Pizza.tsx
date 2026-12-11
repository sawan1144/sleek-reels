import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile } from "remotion";
import type { Caption } from "@remotion/captions";
import { loadFonts } from "../fonts";
import { BotFace, Bubble, Bush, CHAR, Check, clamp, Cloud, clean, CYAN, GOLD, GradDefs, GREEN, hg, INK, inOut, mix, OneWord, Palm, Person, PhoneGlyph, RED, rg, Robot, shade, Tree, useT, vg, type Brand, type PersonProps } from "./kit";
import { House, Skyline, type Anchors } from "./Steal";

/**
 * "Why is the worst pizza in town always packed?" Your pizza is better, theirs has the website + AI assistant.
 * Two pizzerias on one street and Sarah's flat. Every visual is keyed to a spoken word.
 */
export type PizzaProps = {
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
  rival: string;
  domain: string;
  endCard: { logo: string; tagline: string; cta: string; handle: string };
};

const NONNA: Brand = { main: "#2E6B45", dark: "#1D4A2F", accent: "#FFD27A", wall: "#F6E7CF", wain: "#7A3B2A" };
const PALACE: Brand = { main: "#D63A2F", dark: "#9E2219", accent: "#FFE14D", wall: "#FFF4E6", wain: "#D63A2F" };

/* ---------------- art ---------------- */

// Flat colours only, so it also works inside the phone screens (no gradient ids needed).
const PizzaG: React.FC<{ r: number; frozen?: boolean; rot?: number }> = ({ r, frozen, rot = 0 }) => (
  <g transform={`rotate(${rot})`}>
    <circle r={r} fill={frozen ? "#D8C6A2" : "#E0A04F"} />
    <circle r={r * 0.86} fill={frozen ? "#B9664A" : "#D2452E"} />
    <circle r={r * 0.8} fill={frozen ? "#E9E1CB" : "#FFD97A"} />
    {!frozen && [[0.3, -0.25, 0.34], [-0.35, 0.05, 0.28], [0.2, 0.4, 0.3], [-0.1, -0.5, 0.22], [0.55, 0.15, 0.2]].map(([x, y, s], i) => <ellipse key={i} cx={x * r} cy={y * r} rx={r * s * 0.55} ry={r * s * 0.45} fill="#FFF3C4" opacity={0.85} />)}
    {[[0.38, -0.3], [-0.42, -0.2], [0.05, 0.45], [-0.25, 0.42], [0.1, -0.05], [0.5, 0.25]].map(([x, y], i) => <circle key={i} cx={x * r} cy={y * r} r={r * 0.13} fill={frozen ? "#A0574A" : "#B8322A"} />)}
    {!frozen && [[-0.1, -0.3, 30], [0.32, 0.12, -40], [-0.42, 0.25, 70]].map(([x, y, a], i) => <ellipse key={i} cx={x * r} cy={y * r} rx={r * 0.13} ry={r * 0.06} fill="#3E9E4C" transform={`rotate(${a} ${x * r} ${y * r})`} />)}
  </g>
);

const Chip: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; rot?: number; size?: number }> = ({ x, y, k, text, bg = INK, fg = "#fff", rot = 0, size = 34 }) => {
  if (k <= 0.01) return null;
  const w = text.length * size * 0.66 + 56;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} filter="url(#soft)" opacity={Math.min(1, k * 1.5)}>
      <rect x={-w / 2} y={-size * 1.02} width={w} height={size * 2.04} rx={size * 1.02} fill={bg} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={size} fill={fg} letterSpacing={1}>{text}</text>
    </g>
  );
};

/* One pizzeria (local x 0..700). Owner stands between the oven/freezer and the counter. */
const Pizzeria: React.FC<{
  ox: number; name: string; b: Brand; kind: "nonna" | "palace"; t: number; build: (d: number) => number; night: number;
  diners: number[]; owner: React.ReactNode; ring: boolean; badge?: React.ReactNode; fire: number; freezer: number; steam: number; droop: number;
}> = ({ ox, name, b, kind, t, build, night, diners, owner, ring, badge, fire, freezer, steam, droop }) => {
  const k0 = build(0);
  const nonna = kind === "nonna";
  const shake = ring ? Math.sin(t * 70) * 6 : 0;
  const dinerLook = [
    { skin: "#F1C7A5", shirt: "#4FA3D9", hair: "short" as const, hc: "#3B2A20" },
    { skin: "#8D5A3B", shirt: "#F2B33D", hair: "curly" as const, hc: "#1F1612" },
    { skin: "#E9B48A", shirt: "#9B6BD6", hair: "bun" as const, hc: "#5A3A26" },
    { skin: "#C98E64", shirt: "#3DBA8C", hair: "short" as const, hc: "#2A1D18" },
  ];
  return (
    <g transform={`translate(${ox} 0)`}>
      <g transform={`translate(350 1000) scale(1 ${0.2 + 0.8 * k0}) translate(-350 -1000)`}>
        <rect x={0} y={470} width={700} height={530} fill={vg(b.wall, 0.04, -0.06)} />
        {nonna ? <rect x={0} y={470} width={700} height={350} fill="url(#bricks)" opacity={0.5} /> : <rect x={0} y={470} width={700} height={350} fill="url(#diamonds)" opacity={0.6} />}
        <rect x={0} y={820} width={700} height={165} fill={nonna ? vg(b.wain, 0.06, -0.1) : "url(#checks)"} />
        <rect x={0} y={814} width={700} height={10} fill={vg(nonna ? GOLD : "#FFFFFF", 0.2, -0.15)} />
        <rect x={0} y={985} width={700} height={15} fill="url(#tiles)" />
        <rect x={0} y={470} width={700} height={40} fill="url(#ceilShade)" />

        {/* wall decor: Nonna's portrait or a flickering neon */}
        {nonna ? (
          <g transform="translate(205 575)" filter="url(#soft)">
            <rect x={-50} y={-60} width={100} height={120} rx={8} fill={vg(GOLD, 0.2, -0.15)} />
            <ellipse cx={0} cy={0} rx={40} ry={50} fill="#F3DDBB" />
            <circle cx={0} cy={-30} r={13} fill="#D9D4CC" />
            <circle cx={0} cy={-6} r={22} fill="#F1C7A5" />
            <path d="M-22 -8 Q-22 -30 0 -29 Q22 -30 22 -8 Q12 -20 0 -19 Q-12 -20 -22 -8 Z" fill="#E4DFD6" />
            <path d="M-8 2 q8 7 16 0" stroke="#7A3B2A" strokeWidth={3} fill="none" strokeLinecap="round" />
            <circle cx={-8} cy={-8} r={2.6} fill={INK} /><circle cx={8} cy={-8} r={2.6} fill={INK} />
            <path d="M-26 50 Q-26 22 0 22 Q26 22 26 50 Z" fill="#B85A5A" />
          </g>
        ) : (
          <g transform="translate(205 575)">
            <rect x={-80} y={-50} width={160} height={100} rx={18} fill="#2A1C2E" />
            <text x={0} y={-2} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={42} fill={PALACE.accent} opacity={Math.floor(t * 7) % 9 === 0 ? 0.35 : 1} style={{ filter: "drop-shadow(0 0 8px #FFE14D)" }}>PIZZA!</text>
            <text x={0} y={34} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={20} fill="#FF7AB8">2 FOR $9</text>
          </g>
        )}

        {/* wood-fired oven or the freezer */}
        {nonna ? (
          <g>
            <rect x={580} y={590} width={30} height={110} fill={hg("#A9583A")} />
            <rect x={574} y={582} width={42} height={14} rx={4} fill="#8E4630" />
            <path d="M505 805 Q505 690 595 690 Q685 690 685 805 Z" fill={vg("#C9754A", 0.12, -0.12)} />
            {[730, 760, 790].map((y) => <path key={y} d={`M${515 + (y - 730) * 0.1} ${y} Q595 ${y - 12} ${675 - (y - 730) * 0.1} ${y}`} stroke="#A95F3A" strokeWidth={3} fill="none" opacity={0.6} />)}
            <rect x={496} y={800} width={198} height={50} fill={hg("#9E5236")} />
            <path d="M552 805 Q552 752 595 752 Q638 752 638 805 Z" fill="#2A1610" />
            <circle cx={595} cy={792} r={70 + fire * 40} fill="url(#fireGlow)" opacity={0.55 + 0.25 * Math.sin(t * 17) + fire * 0.3} />
            {[0, 1, 2, 3, 4].map((i) => {
              const h = 18 + fire * 30 + Math.sin(t * (13 + i * 3) + i) * 6;
              return <path key={i} d={`M${566 + i * 14} 804 q-8 ${-h * 0.5} ${4} ${-h} q10 ${h * 0.5} ${4} ${h} z`} fill={i % 2 ? "#FFB83D" : "#FF7A2E"} />;
            })}
            <rect x={566} y={798} width={58} height={8} rx={4} fill="#6B3B22" />
          </g>
        ) : (
          <g>
            <rect x={505} y={540} width={190} height={26} rx={6} fill="#2F6FC7" />
            <text x={600} y={560} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={20} fill="#fff" letterSpacing={3}>FROZEN</text>
            <rect x={510} y={566} width={180} height={290} rx={8} fill={vg("#DDE3EA", 0.1, -0.12)} />
            <rect x={524} y={580} width={152} height={262} fill="#CFE9F7" />
            {[640, 710, 780].map((y) => <rect key={y} x={524} y={y} width={152} height={5} fill="#9BB6C8" />)}
            {[[530, 600], [580, 606], [628, 600], [536, 668], [590, 672], [536, 738], [600, 744]].map(([x, y], i) => (
              <g key={i}><rect x={x} y={y} width={44} height={36} rx={3} fill={i % 2 ? "#F0E0B0" : "#F5C9A6"} /><circle cx={x + 22} cy={y + 18} r={11} fill="#C9603F" opacity={0.7} /></g>
            ))}
            <g transform={`translate(524 0) scale(${1 - freezer * 0.85} 1) translate(-524 0)`}>
              <rect x={524} y={580} width={152} height={262} fill="#E8F6FF" opacity={0.45} />
              <rect x={660} y={680} width={8} height={60} rx={4} fill="#9BB6C8" />
            </g>
            {freezer > 0.05 && [0, 1, 2, 3, 4, 5].map((i) => {
              const q = ((t * 0.9 + i / 6) % 1);
              return <circle key={i} cx={560 + i * 22 - q * 120} cy={700 + Math.sin(i * 2) * 60 - q * 40} r={20 + q * 30} fill="#fff" opacity={freezer * (1 - q) * 0.75} />;
            })}
          </g>
        )}

        {/* pendant lamps over the tables */}
        {[125, 295].map((x) => (
          <g key={x} transform={`translate(${x} 470)`}>
            <rect x={-2} y={0} width={4} height={44} fill={INK} />
            <path d="M-34 76 Q-34 42 0 42 Q34 42 34 76 Z" fill={vg(b.main, 0.15, -0.1)} />
            <ellipse cx={0} cy={77} rx={16} ry={6} fill="#FFF1C6" />
          </g>
        ))}
      </g>
      <g opacity={0.3 + 0.7 * night}>
        {[125, 295].map((x) => <path key={x} d={`M${x - 15} 548 L${x - 110} 985 L${x + 110} 985 L${x + 15} 548 Z`} fill="url(#cone)" />)}
      </g>

      {/* tables + diners */}
      {[125, 295].map((cx, ti) => (
        <g key={cx} transform={`translate(${cx} 1000) scale(${build(0.4 + ti * 0.1)}) translate(${-cx} -1000)`}>
          {[0, 1].map((j) => {
            const i = ti * 2 + j, k = diners[i] ?? 0;
            if (k <= 0.01) return null;
            const d = dinerLook[i];
            return <Person key={j} x={cx - 44 + j * 88} y={985} s={1.02 * Math.min(1, k)} t={t} phase={i * 1.3} skin={d.skin} shirt={d.shirt} hair={d.hair} hairColor={d.hc} mood="happy" talk={Math.sin(t * 3 + i) > 0.6 ? Math.abs(Math.sin(t * 14)) : 0} armL={[30, 70]} armR={[30, 70]} />;
          })}
          <rect x={cx - 92} y={862} width={184} height={14} rx={6} fill={vg("#8A5A3B", 0.1, -0.1)} />
          <path d={`M${cx - 86} 876 H${cx + 86} L${cx + 80} 985 H${cx - 80} Z`} fill={nonna ? "url(#cloth)" : "#FFFFFF"} />
          <path d={`M${cx - 86} 876 H${cx + 86} V888 H${cx - 86} Z`} fill="#000" opacity={0.1} />
          {(diners[ti * 2] ?? 0) > 0.5 && <g transform={`translate(${cx} 860) scale(1 0.42)`}><PizzaG r={44} frozen={!nonna} /></g>}
        </g>
      ))}

      {owner}

      {/* counter */}
      <g transform={`translate(545 1000) scale(${build(0.5)}) translate(-545 -1000)`}>
        <rect x={392} y={846} width={306} height={20} rx={6} fill={vg("#7A4B30", 0.1, -0.1)} />
        <rect x={404} y={866} width={282} height={134} fill={vg(nonna ? "#B8794C" : "#E9E2D6", 0.04, -0.14)} />
        <rect x={404} y={866} width={282} height={12} fill="#000" opacity={0.14} />
        <rect x={460} y={896} width={170} height={70} rx={8} fill={b.main} />
        <text x={545} y={941} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill={b.accent} letterSpacing={2}>{name.split(" ")[0]}</text>
        {nonna ? (
          <g>
            <rect x={530} y={838} width={120} height={10} rx={4} fill="#9A6A40" />
            <g transform="translate(590 832) scale(1 0.4)"><PizzaG r={52} /></g>
            {steam > 0.01 && [0, 1, 2].map((i) => <path key={i} d={`M${570 + i * 20} ${800 - ((t * 30 + i * 12) % 30)} q-10 -16 0 -32 q10 -16 0 -32`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={steam * 0.7} />)}
          </g>
        ) : (
          <g>
            <rect x={540} y={800} width={110} height={46} rx={4} fill={vg("#F5C9A6", 0.1, -0.1)} />
            <text x={595} y={830} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={16} fill="#2F6FC7">FROZEN</text>
            {droop > 0.01 && (
              <g transform={`translate(445 846) scale(${Math.min(1, droop * 2)})`}>
                <ellipse cx={0} cy={0} rx={52} ry={10} fill="#fff" />
                <path d={`M-30 -6 L30 -6 Q${36 - droop * 10} ${10 + droop * 30} ${-2} ${14 + droop * 46} Q-34 ${8 + droop * 20} -30 -6 Z`} fill="#E9D9A6" />
                <circle cx={-6} cy={6 + droop * 18} r={5} fill="#A0574A" />
                {droop > 0.6 && <circle cx={-2} cy={22 + droop * 50} r={4} fill="#C9A86A" opacity={0.8} />}
              </g>
            )}
          </g>
        )}
        <g transform={`translate(${nonna ? 432 : 660} 846) rotate(${shake})`}>
          <path d="M-30 0 L-25 -22 L25 -22 L30 0 Z" fill={vg("#2E3448", 0.1, -0.1)} />
          <rect x={-34} y={-34} width={68} height={14} rx={7} fill="#3A4060" />
          {ring && [0, 1].map((k) => (
            <g key={k}>
              <path d={`M${-44 - k * 14} ${-50 - k * 10} q-10 14 0 28`} stroke={RED} strokeWidth={5} fill="none" strokeLinecap="round" />
              <path d={`M${44 + k * 14} ${-50 - k * 10} q10 14 0 28`} stroke={RED} strokeWidth={5} fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
      </g>

      {/* pillars, striped awning, sign */}
      <rect x={-30} y={438} width={36} height={562} fill={hg("#E6DCC4")} />
      <rect x={694} y={438} width={36} height={562} fill={hg("#E6DCC4")} />
      <g opacity={build(0.1)}>
        {Array.from({ length: 12 }, (_, i) => {
          const c = i % 2 ? "#FFFFFF" : b.main;
          return <g key={i}><rect x={-34 + i * 64} y={428} width={64} height={52} fill={vg(c, 0.08, -0.1)} /><path d={`M${-34 + i * 64} 480 a32 22 0 0 0 64 0 z`} fill={vg(c, 0, -0.14)} /></g>;
        })}
        <rect x={-34} y={424} width={768} height={8} fill={shade(b.main, -0.2)} />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={-20 + i * 49} cy={516 + Math.sin(i * 1.3) * 4} r={6} fill="#FFE6A8" opacity={0.35 + night * (0.5 + 0.3 * Math.sin(t * 4 + i))} />)}
        <path d={`M-34 512 ${Array.from({ length: 16 }, (_, i) => `Q${-10 + i * 49} 526 ${15 + i * 49} 512`).join(" ")}`} stroke={INK} strokeWidth={2} fill="none" opacity={0.5} />
      </g>
      <g transform={`translate(350 ${352 - (1 - build(0.15)) * 260})`} filter="url(#soft)">
        <rect x={-130} y={30} width={6} height={44} fill={INK} /><rect x={124} y={30} width={6} height={44} fill={INK} />
        <path d="M250 -64 L262 -54 L262 42 L250 32 Z" fill={b.dark} />
        <path d="M-250 32 L250 32 L262 42 L-238 42 Z" fill={shade(b.dark, -0.2)} />
        <rect x={-250} y={-64} width={500} height={96} rx={10} fill={vg(b.main, 0.12, -0.12)} />
        <rect x={-240} y={-54} width={480} height={76} rx={8} fill="none" stroke={GOLD} strokeWidth={3} />
        {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={-228 + i * 21.7} cy={-58} r={3} fill="#FFE6A8" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />)}
        <text x={0} y={2} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={44} fill={b.accent} letterSpacing={2}>{name}</text>
        {badge}
      </g>
    </g>
  );
};

/* ---------------- phone screens ---------------- */

const PizzaTile: React.FC<{ k: number; rot: number; bg: string }> = ({ k, rot, bg }) => (
  <div style={{ height: 120, borderRadius: 18, background: bg, overflow: "hidden", transform: `scale(${0.85 + 0.15 * k})`, opacity: k }}>
    <svg width="100%" height="100%" viewBox="-100 -60 200 120"><g transform="translate(0 6)"><PizzaG r={52} rot={rot} /></g></svg>
  </div>
);

const Screen: React.FC<{ kind: string; a: Anchors; you: string; rival: string; domain: string }> = ({ kind, a, you, rival, domain }) => {
  const { t, pop, ramp } = useT();
  const ring = (at: number, c: string) => { const q = interpolate(t, [at, at + 0.45], [0, 1], clamp); return q > 0 && q < 1 ? <div style={{ position: "absolute", inset: -10, borderRadius: 22, border: `4px solid ${c}`, transform: `scale(${0.9 + q * 0.15})`, opacity: 1 - q }} /> : null; };

  if (kind === "search" || kind === "listing") {
    const query = "pizza near me";
    const typed = query.slice(0, Math.floor(interpolate(t, [a.types - 0.05, a.near + 0.25], [0, query.length], clamp)));
    const r1 = pop(a.two - 0.05, 13), r2 = pop(a.places - 0.05, 13);
    const sheet = kind === "listing" ? pop(a.taps - 0.05, 14) : 0;
    const result = (nm: string, stars: string, reviews: string, chips: [string, boolean][], k: number, hot: number, c: string) => (
      <div style={{ position: "relative", marginTop: 14, padding: "16px 16px", borderRadius: 22, background: "#fff", boxShadow: "0 6px 20px rgba(20,30,60,0.1)", transform: `translateY(${(1 - k) * 60}px)`, opacity: Math.min(1, k * 1.4), outline: t >= hot ? `4px solid ${c}` : "none" }}>
        <div style={{ fontWeight: 900, fontSize: 24, color: INK }}>{nm}</div>
        <div style={{ fontWeight: 700, fontSize: 17, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>{stars}</span> · {reviews} · Pizza · 0.2 mi</div>
        <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
          {chips.map(([x, good]) => <div key={x} style={{ fontSize: 16, fontWeight: 800, padding: "7px 12px", borderRadius: 99, background: good ? "#E9F8F0" : "#F3F4F7", color: good ? "#16804F" : "#9AA0B0", textDecoration: good ? "none" : "line-through" }}>{x}</div>)}
        </div>
        {ring(hot, c)}
      </div>
    );
    return (
      <div style={{ height: "100%", background: "#F3F5F9", position: "relative", overflow: "hidden" }}>
        <div style={{ padding: "64px 18px 0" }}>
          <div style={{ height: 60, borderRadius: 30, background: "#fff", boxShadow: "0 4px 16px rgba(20,30,60,0.1)", display: "flex", alignItems: "center", gap: 12, padding: "0 20px", fontSize: 23, fontWeight: 700, color: INK }}>
            <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" stroke="#7B8196" strokeWidth="3" fill="none" /><path d="M15 15 l6 6" stroke="#7B8196" strokeWidth="3" strokeLinecap="round" /></svg>
            {typed}<span style={{ width: 2, height: 26, background: "#555", opacity: Math.floor(t * 3) % 2 }} />
          </div>
        </div>
        {/* map strip with two pins */}
        <div style={{ margin: "16px 18px 0", height: 190, borderRadius: 22, background: "#DCEBDD", position: "relative", overflow: "hidden" }}>
          <svg width="100%" height="100%" viewBox="0 0 420 190"><path d="M0 120 H420 M140 0 V190 M300 0 V190" stroke="#fff" strokeWidth="16" /><path d="M0 60 H420" stroke="#fff" strokeWidth="8" /></svg>
          {[[110, 70, NONNA.main, r1], [300, 100, PALACE.main, r2]].map(([x, y, c, k], i) => (
            <div key={i} style={{ position: "absolute", left: x as number, top: y as number, width: 40, height: 40, marginLeft: -20, marginTop: -40, borderRadius: "50% 50% 50% 0", transform: `rotate(-45deg) scale(${k})`, background: c as string, border: "4px solid #fff" }} />
          ))}
        </div>
        <div style={{ padding: "4px 18px" }}>
          {result(you, "★ 4.9", "212", [["No website", false], ["Call", true]], r1, a.yours2 - 0.05, NONNA.main)}
          {result(rival, "★ 2.1", "88", [["Website", true], ["Book a table", true], ["AI chat", true]], r2, a.theirs2 - 0.05, PALACE.main)}
        </div>
        {/* tapping yours: the bare listing slides up */}
        {sheet > 0.01 && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 150, background: "#fff", borderRadius: "30px 30px 0 0", boxShadow: "0 -20px 50px rgba(15,25,50,0.3)", transform: `translateY(${(1 - sheet) * 900}px)`, padding: "26px 22px" }}>
            <div style={{ fontWeight: 900, fontSize: 32, color: INK }}>{you}</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>★ 4.9</span> · Pizza · Open now</div>
            <div style={{ marginTop: 18, height: 150, borderRadius: 18, background: "#ECEEF3", display: "grid", placeItems: "center", fontSize: 20, fontWeight: 800, color: "#A3A9B8" }}>No photos yet</div>
            {[["🌐", "Website", "Not listed", a.website], ["📞", "(555) 014-7721", "Phone", a.number]].map(([icon, title, sub, at], i) => {
              const k = pop((at as number) - 0.08, 12);
              return (
                <div key={i} style={{ position: "relative", marginTop: 14, padding: "16px 18px", borderRadius: 20, background: i === 0 ? (k > 0.5 ? "#FDECEC" : "#F5F6F9") : (k > 0.5 ? "#E9F8F0" : "#F5F6F9"), display: "flex", alignItems: "center", gap: 14, transform: `scale(${0.96 + 0.04 * Math.min(1, k)})` }}>
                  <div style={{ fontSize: 30 }}>{icon}</div>
                  <div><div style={{ fontWeight: 900, fontSize: 22, color: i === 0 && k > 0.5 ? RED : INK }}>{i === 0 && k > 0.5 ? "No website" : title}</div><div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196" }}>{sub}</div></div>
                  {i === 1 && ring(a.calls - 0.05, GREEN)}
                </div>
              );
            })}
            <div style={{ marginTop: 18, padding: "16px 0", textAlign: "center", borderRadius: 99, background: t >= a.calls - 0.05 ? GREEN : "#F5F6F9", color: t >= a.calls - 0.05 ? "#fff" : INK, fontWeight: 900, fontSize: 22 }}>📞 Call</div>
          </div>
        )}
      </div>
    );
  }

  if (kind === "palace") {
    const widget = pop(a.ai - 0.1, 15);
    type M = { at: number; who: "user" | "bot" | "typing" | "booked"; text?: string; until?: number };
    const ms: M[] = [
      { at: a.hi - 0.2, who: "bot", text: "Hi Sarah! 👋 Hungry? I can book you a table right now." },
      { at: a.table2 - 0.05, who: "user", text: "Table for six at eight?" },
      { at: a.eight + 0.1, who: "typing", until: a.done - 0.05 },
      { at: a.done - 0.05, who: "bot", text: "Done! ✅ Table for 6 · 8:00 PM tonight." },
      { at: a.vegan - 0.1, who: "user", text: "Any vegan options?" },
      { at: a.vegan + 0.35, who: "typing", until: a.three - 0.05 },
      { at: a.three - 0.05, who: "bot", text: "Three! 🌱 Vegan margherita, garden & spicy veg." },
      { at: a.booked - 0.05, who: "booked" },
    ];
    const shown = ms.filter((m) => t >= m.at && !(m.who === "typing" && t >= (m.until ?? 0)));
    return (
      <div style={{ height: "100%", background: "#fff", position: "relative", overflow: "hidden" }}>
        <div style={{ padding: "56px 22px 12px", background: PALACE.main, color: "#fff", fontWeight: 900, fontSize: 22, letterSpacing: 1.5 }}>🍕 {rival}</div>
        <div style={{ padding: "16px 20px 6px", fontWeight: 900, fontSize: 36, lineHeight: 1.05, letterSpacing: -1, color: INK }}>Hot pizza.<br /><span style={{ color: PALACE.main }}>Table in 30 sec.</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: "12px 18px" }}>
          {["#FFE3C2", "#FFD6D1", "#FFF0B8", "#E5F2D6"].map((c, i) => <PizzaTile key={i} bg={c} rot={i * 50} k={ramp(a.taps2 + i * 0.07, a.taps2 + 0.3 + i * 0.07) * (1 + 0.08 * Math.exp(-Math.max(0, t - a.photos) * 4) * (t >= a.photos ? 1 : 0))} />)}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 200, background: "#F3F5F9", borderRadius: "30px 30px 0 0", boxShadow: "0 -20px 50px rgba(15,25,50,0.3)", transform: `translateY(${(1 - widget) * 900}px)`, display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "16px 18px", background: CHAR, color: "#fff", borderRadius: "30px 30px 0 0", display: "flex", alignItems: "center", gap: 10 }}>
            <BotFace size={44} />
            <div><div style={{ fontWeight: 900, fontSize: 20 }}>Palace Assistant</div><div style={{ fontSize: 14, fontWeight: 700, color: CYAN }}>● online · replies instantly</div></div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 14px 16px", overflow: "hidden" }}>
            {shown.map((m, i) => {
              const k = pop(m.at, 13);
              const style: React.CSSProperties = { marginTop: 10, maxWidth: "84%", padding: "14px 18px", borderRadius: 22, fontSize: 22, fontWeight: 600, lineHeight: 1.3, transform: `translateY(${(1 - k) * 30}px) scale(${0.92 + 0.08 * k})`, opacity: Math.min(1, k * 1.5) };
              if (m.who === "user") return <div key={i} style={{ ...style, alignSelf: "flex-end", background: PALACE.main, color: "#fff", borderBottomRightRadius: 6 }}>{m.text}</div>;
              if (m.who === "typing") return <div key={i} style={{ ...style, alignSelf: "flex-start", background: "#fff", display: "flex", gap: 6 }}>{[0, 1, 2].map((d) => <span key={d} style={{ width: 10, height: 10, borderRadius: 9, background: "#9AA2B4", opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 8 + d)) }} />)}</div>;
              if (m.who === "booked") return (
                <div key={i} style={{ ...style, alignSelf: "stretch", maxWidth: "100%", background: "#EAFBF3", border: `2px solid ${GREEN}`, display: "flex", alignItems: "center", gap: 12 }}>
                  <Check size={44} />
                  <div><div style={{ fontWeight: 900, fontSize: 22, color: INK }}>Table booked · 6 people</div><div style={{ fontSize: 16, color: "#5B7A6B", fontWeight: 700 }}>Tonight 8:00 PM · took 30 seconds</div></div>
                </div>
              );
              return <div key={i} style={{ ...style, alignSelf: "flex-start", background: "#fff", color: INK, borderBottomLeftRadius: 6 }}>{m.text}</div>;
            })}
          </div>
          <div style={{ margin: "0 14px 24px", height: 56, borderRadius: 28, background: "#fff", border: "2px solid #E2E6EE", display: "flex", alignItems: "center", padding: "0 20px", color: "#9AA2B4", fontSize: 18, fontWeight: 600 }}>Ask anything…</div>
        </div>
      </div>
    );
  }

  // features: your new website + AI assistant
  const rows: [string, string, number][] = [["Photos that make people hungry", "every pizza, shot right", a.photos2], ["AI assistant answers", "menu, vegan, gluten-free, 24/7", a.answers], ["Books every table", "straight into your calendar", a.books]];
  return (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ padding: "56px 22px 12px", background: NONNA.main, color: "#fff", fontWeight: 900, fontSize: 21, letterSpacing: 1 }}>🍕 {domain}</div>
      <div style={{ position: "relative", height: 230, background: "linear-gradient(160deg, #2E6B45, #1D4A2F)", overflow: "hidden" }}>
        <svg style={{ position: "absolute", right: -40, top: 10 }} width="260" height="260" viewBox="-70 -70 140 140"><PizzaG r={62} rot={t * 8} /></svg>
        <div style={{ position: "absolute", left: 22, top: 30, color: "#fff", fontWeight: 900, fontSize: 38, lineHeight: 1.05, letterSpacing: -1 }}>Wood-fired.<br /><span style={{ color: NONNA.accent }}>Since 1962.</span></div>
        <div style={{ position: "absolute", left: 22, top: 150, padding: "12px 20px", borderRadius: 99, background: NONNA.accent, color: INK, fontWeight: 900, fontSize: 19, transform: `scale(${1 + 0.04 * Math.sin(t * 7)})` }}>Book a table →</div>
      </div>
      <div style={{ padding: "6px 16px" }}>
        {rows.map(([title, sub, at]) => {
          const k = pop(at - 0.08, 12);
          return (
            <div key={title} style={{ marginTop: 14, padding: "16px 16px", borderRadius: 22, background: k > 0.5 ? "#F0FBF5" : "#F5F6F9", display: "flex", alignItems: "center", gap: 14, transform: `scale(${0.94 + 0.06 * Math.min(1, k)})` }}>
              <div style={{ transform: `scale(${k})` }}>{title.startsWith("AI") ? <BotFace size={44} /> : <Check size={44} />}</div>
              <div><div style={{ fontWeight: 900, fontSize: 22, color: INK }}>{title}</div><div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 2 }}>{sub}</div></div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PhoneCard: React.FC<{ kind: string; since: number; a: Anchors; you: string; rival: string; domain: string; out: number }> = ({ kind, since, a, you, rival, domain, out }) => {
  const { pop } = useT();
  const k = pop(since, 15);
  const W = 480;
  return (
    <div style={{ position: "absolute", left: 540 - W / 2, top: 890, transform: `translateY(${(1 - k) * 1100 + out * 1200}px) rotate(${(1 - k) * 4}deg)` }}>
      <div style={{ width: W, height: W * 2.02, borderRadius: W * 0.13, background: "#151A2B", padding: W * 0.03, boxShadow: "0 40px 90px rgba(10,15,40,0.45), 0 10px 24px rgba(10,15,40,0.2)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: W * 0.105, overflow: "hidden", background: "#fff", fontFamily: "Inter, sans-serif" }}>
          <Screen kind={kind} a={a} you={you} rival={rival} domain={domain} />
          <div style={{ position: "absolute", top: W * 0.028, left: "50%", width: W * 0.28, height: W * 0.065, marginLeft: -W * 0.14, borderRadius: 99, background: "#151A2B" }} />
        </div>
      </div>
    </div>
  );
};

const Tables: React.FC<{ show: number; palace: number; nonna: number; bumpAt: number[]; you: string; rival: string }> = ({ show, palace, nonna, bumpAt, you, rival }) => {
  const { t, pop } = useT();
  const bump = bumpAt.reduce((s, at) => s + (t >= at ? 0.25 * Math.exp(-(t - at) * 6) : 0), 0);
  const k = pop(show, 13);
  if (t < show) return null;
  const cell = (name: string, score: number, b: Brand, big: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", borderRadius: 20, background: b.main, color: "#fff" }}>
      <span style={{ fontWeight: 800, fontSize: 22, letterSpacing: 1, opacity: 0.9 }}>{name}</span>
      <span style={{ fontWeight: 900, fontSize: 40, color: b.accent, transform: `scale(${1 + big})`, display: "inline-block", minWidth: 44, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{score}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", transform: `translateY(${(1 - k) * -200}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 30, background: "rgba(255,255,255,0.92)", boxShadow: "0 16px 40px rgba(0,0,0,0.22)" }}>
        {cell(rival, palace, PALACE, 0)}
        <span style={{ fontWeight: 900, fontSize: 20, color: "#8A90A3", letterSpacing: 1 }}>TABLES</span>
        {cell(you, nonna, NONNA, bump)}
      </div>
    </div>
  );
};

/* ---------------- the reel ---------------- */

type Cam = [number, number, number];
const PAL: Cam = [350, 580, 1.25];
const NON: Cam = [1170, 580, 1.25];
const WIDE: Cam = [760, 790, 0.9];
const HOME: Cam = [2000, 690, 1.3];
const HOME_UP: Cam = [2030, 940, 1.3];
const NON_UP: Cam = [1170, 1000, 1.25];

export const Pizza: React.FC<PizzaProps> = ({ total, beats: b, words, voice, music, sfx, you, rival, domain, endCard }) => {
  loadFonts();
  const { t, fps, frame, pop, ramp } = useT();
  const w = (text: string, after = 0) => (words.find((x) => clean(x.text) === text.toLowerCase() && x.startMs / 1000 >= after)?.startMs ?? 0) / 1000;

  const a: Anchors = {
    why: w("why"), worst: w("worst"), packed: w("packed"), yours: w("yours"), empty: w("empty"),
    woodfired: w("woodfired"), fresh: w("fresh"), dough: w("dough"), grandmas: w("grandma's"), theirs: w("theirs", b.better), frozen: w("frozen"), soggy: w("soggy"), sad: w("sad"),
    every: w("every", b.question), table: w("table", b.question),
    meet: w("meet"), sarah: w("sarah"), friday: w("friday"), five: w("five"), hungry: w("hungry"),
    types: w("types"), near: w("near"), two: w("two", b.search), places: w("places"), yours2: w("yours", b.search), theirs2: w("theirs", b.search),
    taps: w("taps", b.yours), website: w("website", b.yours), number: w("number"), calls: w("calls"), answer: w("answer"),
    taps2: w("taps", b.theirs), photos: w("photos", b.theirs), ai: w("ai", b.theirs), hi: w("hi"),
    table2: w("table", b.chat), eight: w("eight"), done: w("done"), vegan: w("vegan"), three: w("three"),
    booked: w("booked", b.booked), never: w("never", b.booked), tried: w("tried"),
    never2: w("never", b.reveal), website2: w("website", b.reveal),
    best: w("best", b.flip), website3: w("website", b.flip), photos2: w("photos", b.flip), assistant: w("assistant", b.flip), answers: w("answers"), books: w("books"),
    street: w("street", b.close), now2: w("now", b.close), door: w("door", b.close),
  };
  const cardAt = b.cta;

  const keys: [number, Cam][] = [
    [0, [380, 600, 1.1]], [a.worst - 0.15, [370, 590, 1.2]], [a.packed - 0.2, [380, 600, 1.28]],
    [a.yours - 0.3, [380, 600, 1.3]], [a.yours + 0.05, NON], [a.empty + 0.4, [1170, 600, 1.32]],
    [a.woodfired - 0.3, [1170, 600, 1.32]], [a.woodfired, [1380, 790, 1.6]], [a.fresh - 0.25, [1380, 790, 1.6]], [a.fresh + 0.05, [1270, 800, 1.55]],
    [a.grandmas - 0.25, [1270, 800, 1.55]], [a.grandmas + 0.05, [1060, 810, 1.5]],
    [a.theirs - 0.3, [1060, 810, 1.5]], [a.theirs + 0.05, PAL], [a.frozen - 0.15, PAL], [a.frozen + 0.1, [560, 800, 1.6]],
    [a.soggy - 0.15, [560, 800, 1.6]], [a.soggy + 0.1, [400, 830, 1.8]], [a.sad, [400, 830, 1.85]],
    [b.question - 0.1, [400, 830, 1.85]], [b.question + 0.3, WIDE], [b.sarah - 0.25, WIDE], [b.sarah + 0.15, HOME], [a.five - 0.2, HOME], [a.five + 0.1, [2000, 700, 1.15]],
    [b.search - 0.25, [2000, 700, 1.15]], [b.search + 0.1, HOME_UP], [a.calls - 0.05, HOME_UP], [a.calls + 0.3, [1230, 810, 1.4]],
    [b.theirs - 0.3, [1230, 810, 1.4]], [b.theirs + 0.05, HOME_UP],
    [a.never - 0.25, HOME_UP], [a.never + 0.1, [1230, 820, 1.45]], [b.reveal - 0.2, [1230, 820, 1.45]], [b.reveal + 0.2, [350, 600, 1.3]],
    [a.website2 - 0.1, [350, 600, 1.3]], [a.website2 + 0.2, [350, 520, 1.45]],
    [b.flip - 0.2, [350, 520, 1.45]], [b.flip + 0.2, NON], [a.website3 - 0.3, NON], [a.website3 + 0.05, NON_UP],
    [b.close - 0.1, NON_UP], [b.close + 0.9, [1120, 790, 0.95]], [total, [1140, 780, 0.98]],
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
  const shake = [a.packed, a.frozen, a.answer, a.website2, a.door].reduce((s, at) => s + (t >= at ? 7 * Math.exp(-(t - at) * 7) : 0), 0);
  const punch = 1 + [a.worst, a.empty, a.every, a.done, a.booked, a.best, a.door].reduce((s, at) => s + (t >= at ? 0.03 * Math.exp(-(t - at) * 5) : 0), 0);
  const camTransform = `translate(${540 + Math.sin(t * 60) * shake} 960) scale(${cam[2] * punch}) translate(${-cam[0]} ${-cam[1]})`;

  // Friday evening from Sarah onward
  const night = 0.85 * ramp(b.sarah - 0.3, b.sarah + 0.5, inOut);
  const skyTop = mix("#5DB8EE", "#2B2E6E", night);
  const skyBot = mix("#CDEBFA", "#F2A070", night);
  const sky = mix(skyBot, skyTop, 0.45);
  const dark = 0.38 * night;
  const reveal = ramp(b.reveal - 0.2, b.reveal + 0.25) * (1 - ramp(b.flip - 0.2, b.flip + 0.15));
  const flash = Math.max(0, 1 - Math.abs(t - a.website2 - 0.05) * 9);

  const talk = (from: number, to: number) => (t >= from && t < to ? Math.abs(Math.sin(t * 14)) : 0);
  const tossing = (t >= a.fresh - 0.1 && t < a.grandmas - 0.1) || (t >= a.calls && t < b.theirs);
  const chefMood: PersonProps["mood"] = t >= b.flip ? "happy" : t >= a.never - 0.1 ? "sad" : t >= b.sarah ? "neutral" : t >= b.question ? "sad" : t >= b.better ? "happy" : t >= a.empty ? "sad" : "neutral";
  const palMood: PersonProps["mood"] = t >= a.street ? "shock" : t >= a.soggy - 0.1 && t < b.question ? "neutral" : "smug";
  const sarahPhone = (t >= b.search - 0.2 && t < a.calls) || (t >= b.theirs - 0.2 && t < a.never);
  const sarahCall = t >= a.calls && t < b.theirs - 0.2;
  const sarahMood: PersonProps["mood"] = t >= a.hi ? "happy" : t >= a.answer ? "sad" : t >= a.sarah ? "happy" : "neutral";

  const peds = [
    { skin: "#F1C7A5", shirt: "#E86A5C", hair: "short" as const, hc: "#3B2A20" },
    { skin: "#8D5A3B", shirt: "#4FA3D9", hair: "curly" as const, hc: "#1F1612" },
    { skin: "#E9B48A", shirt: "#9B6BD6", hair: "bun" as const, hc: "#5A3A26" },
    { skin: "#C98E64", shirt: "#3DBA8C", hair: "short" as const, hc: "#2A1D18" },
    { skin: "#F6D2B8", shirt: "#F2B33D", hair: "bald" as const, hc: "#6B4A33" },
  ];
  const queueX = (i: number) => interpolate(t, [a.street - 0.2 + i * 0.15, a.door + 0.2 + i * 0.15], [590 + i * 50, 1400 + i * 52], { ...clamp, easing: Easing.inOut(Easing.quad) });

  const palDiners = [0, 1, 2, 3].map((i) => pop(0.15 + i * 0.12, 11) * (1 - ramp(a.street + i * 0.12, a.street + 0.3 + i * 0.12)));
  const nonDiners = [0, 1, 2, 3].map((i) => pop(a.now2 + i * 0.12, 11));

  const screen = t >= b.search - 0.15 && t < a.calls + 0.3 ? (t >= a.taps - 0.1 ? "listing" : "search")
    : t >= b.theirs - 0.1 && t < a.never - 0.02 ? "palace"
    : t >= a.website3 - 0.1 && t < b.close + 0.25 ? "features" : null;
  const group = screen === "listing" ? "search" : screen;
  const since = { search: b.search - 0.15, palace: b.theirs - 0.1, features: a.website3 - 0.1 }[group ?? "search"]!;
  const cardOut = group === "search" ? ramp(a.calls + 0.02, a.calls + 0.28) : group === "palace" ? ramp(a.never - 0.3, a.never - 0.04) : group === "features" ? ramp(b.close - 0.1, b.close + 0.22) : 0;

  const vol = (f: number) => {
    const s = f / fps;
    const duck = 1 - 0.7 * interpolate(s, [b.reveal - 0.3, b.reveal, b.flip - 0.2, b.flip + 0.1], [0, 1, 1, 0], clamp);
    return (music?.volume ?? 0) * duck * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], clamp);
  };
  const build = (d: number) => pop(0.02 + d, 13);
  const endK = pop(cardAt, 14);
  const life = (at: number, until: number, damping = 11) => pop(at - 0.08, damping) * (1 - ramp(until - 0.15, until + 0.05));

  const palBadge = (() => {
    const k1 = pop(a.worst - 0.05, 10) * (1 - ramp(a.website2 - 0.2, a.website2));
    const k2 = pop(a.website2 - 0.05, 9);
    return <>
      {k1 > 0.01 && <g transform={`translate(0 84) scale(${k1})`}><rect x={-90} y={-4} width={180} height={50} rx={25} fill="#fff" /><text x={0} y={31} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#9AA0B0">★ 2.1</text></g>}
      {k2 > 0.01 && <g transform={`translate(0 84) scale(${k2 * (1 + 0.04 * Math.sin(t * 9))})`}><rect x={-200} y={-4} width={400} height={56} rx={28} fill={CYAN} /><text x={0} y={34} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill={CHAR}>🌐 WEBSITE + AI</text></g>}
    </>;
  })();
  const nonBadge = (() => {
    const k1 = pop(a.yours - 0.02, 10) * (1 - ramp(a.website3 - 0.2, a.website3));
    const k2 = pop(a.website3 - 0.05, 9);
    return <>
      {k1 > 0.01 && <g transform={`translate(0 84) scale(${k1})`}><rect x={-90} y={-4} width={180} height={50} rx={25} fill="#fff" /><text x={0} y={31} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#E8A33D">★ 4.9</text></g>}
      {k2 > 0.01 && <g transform={`translate(0 84) scale(${k2 * (1 + 0.04 * Math.sin(t * 9))})`}><rect x={-200} y={-4} width={400} height={56} rx={28} fill={CYAN} /><text x={0} y={34} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={26} fill={CHAR}>🌐 WEBSITE + AI</text></g>}
    </>;
  })();

  const robotSarah = pop(a.ai - 0.1, 9) * (1 - ramp(a.never - 0.3, a.never));
  const robotShop = pop(a.assistant - 0.1, 10);
  const doughY = 610 - Math.abs(Math.sin(t * 5.5)) * 70;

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
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 6} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.9 0" /></filter>
          <radialGradient id="glow"><stop offset="0%" stopColor="#FFD58A" stopOpacity="0.8" /><stop offset="100%" stopColor="#FFD58A" stopOpacity="0" /></radialGradient>
          <radialGradient id="fireGlow"><stop offset="0%" stopColor="#FF9A3D" stopOpacity="0.9" /><stop offset="100%" stopColor="#FF9A3D" stopOpacity="0" /></radialGradient>
          <radialGradient id="screenGlow"><stop offset="0%" stopColor="#A8F0D6" stopOpacity="0.7" /><stop offset="100%" stopColor="#A8F0D6" stopOpacity="0" /></radialGradient>
          <radialGradient id="botGlow"><stop offset="0%" stopColor={CYAN} stopOpacity="0.6" /><stop offset="100%" stopColor={CYAN} stopOpacity="0" /></radialGradient>
          <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#0B1020" stopOpacity="0.38" /></radialGradient>
          <radialGradient id="spot" cx="0.5" cy="0.36" r="0.6"><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05070F" stopOpacity="0.85" /></radialGradient>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7A8" stopOpacity="0.5" /><stop offset="1" stopColor="#FFE7A8" stopOpacity="0" /></linearGradient>
          <linearGradient id="ceilShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.16" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
          <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyBot} stopOpacity="0" /><stop offset="1" stopColor={skyBot} stopOpacity="0.85" /></linearGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#454B55" /><stop offset="1" stopColor="#33383F" /></linearGradient>
          <pattern id="tiles" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="15" height="15" fill="#2A2F3A" /><rect x="15" y="15" width="15" height="15" fill="#2A2F3A" /><rect x="15" width="15" height="15" fill="#F4F1EA" /><rect y="15" width="15" height="15" fill="#F4F1EA" /></pattern>
          <pattern id="diamonds" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 15 l6 8 l-6 8 l-6 -8 z" fill="#D63A2F" opacity="0.12" /></pattern>
          <pattern id="bricks" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="#E8C7A2" /><path d="M0 1 H64 M0 17 H64 M32 1 V17 M1 17 V32 M63 17 V32" stroke="#C99A72" strokeWidth="3" /></pattern>
          <pattern id="checks" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#FFFFFF" /><rect width="22" height="22" fill="#D63A2F" /><rect x="22" y="22" width="22" height="22" fill="#D63A2F" /></pattern>
          <pattern id="cloth" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#FFFFFF" /><rect width="13" height="26" fill="#C8372D" opacity="0.55" /><rect width="26" height="13" fill="#C8372D" opacity="0.55" /></pattern>
          <pattern id="pavers" width="80" height="64" patternUnits="userSpaceOnUse"><rect width="80" height="64" fill="#E3E7EC" /><path d="M0 0 H80 M0 0 V64" stroke="#CDD3DA" strokeWidth="3" /></pattern>
        </defs>

        <g opacity={night}>
          {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 700} r={1.4 + (i % 3)} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
        </g>

        <g filter={blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camTransform}>
            {[[-500, 60, 1.2], [300, 0, 0.9], [1100, 110, 1.3], [1900, 30, 1], [2700, 90, 1.1]].map(([x, y, s], i) => (
              <Cloud key={i} x={x + ((t * 16 + i * 220) % 700) - 350} y={y} s={s} o={Math.max(0, 1 - night * 0.8)} />
            ))}
            <Skyline n={night * 0.8} />
            <Tree x={-140} y={1000} s={1.1} />
            <Palm x={770} y={1000} s={1.05} />
            <Tree x={1600} y={1000} s={1.05} />
            <Palm x={2400} y={1000} s={1.1} />
            <Tree x={2620} y={1000} s={1.15} />

            <Pizzeria ox={0} name={rival} b={PALACE} kind="palace" t={t} build={build} night={night}
              diners={palDiners} ring={false} badge={palBadge} fire={0} steam={0}
              freezer={ramp(a.frozen - 0.15, a.frozen + 0.15) * (1 - ramp(b.question, b.question + 0.3))}
              droop={ramp(a.soggy - 0.1, a.sad + 0.3) * (1 - ramp(b.sarah - 0.3, b.sarah))}
              owner={<Person x={440} y={1000} s={1.5} t={t} phase={0.6} skin="#E5B08C" shirt={PALACE.main} hair="short" hairColor="#5A4030" cap={PALACE.main}
                mood={palMood} armL={t >= a.street ? [150, 15] : [4, 0]} armR={t >= a.street ? [150, 15] : t >= a.packed && t < a.yours ? [100, -40] : [4, 0]} />} />

            <Pizzeria ox={820} name={you} b={NONNA} kind="nonna" t={t} build={(d) => build(d + 0.1)} night={night}
              diners={nonDiners} ring={t >= a.calls + 0.1 && t < b.theirs - 0.1} badge={nonBadge}
              fire={pop(a.woodfired - 0.1, 8) * (1 - ramp(a.fresh, a.fresh + 0.4)) + (t >= b.flip ? 0.5 : 0)} freezer={0} droop={0}
              steam={t < a.never ? 1 : 1 - ramp(a.never, a.tried + 0.5) + (t >= b.flip ? 1 : 0)}
              owner={<Person x={460} y={1000} s={1.5} t={t} phase={1.7} skin="#E9B48A" shirt="#FFFFFF" apron={NONNA.main} hair="short" hairColor="#3B2A20" chef mustache
                mood={chefMood} tilt={chefMood === "sad" ? 8 : 0}
                armL={tossing ? [158, 12] : t >= a.door ? [150, 25 + Math.sin(t * 12) * 18] : [4, 0]}
                armR={tossing ? [158, 12] : t >= a.woodfired - 0.1 && t < a.fresh - 0.1 ? [92, 0] : t >= a.grandmas - 0.1 && t < a.theirs ? [70, -20] : [4, 0]} />} />
            {tossing && (
              <g transform={`translate(1280 ${doughY})`}>
                <ellipse cx={0} cy={0} rx={52} ry={13 + Math.sin(t * 11) * 4} fill={vg("#F6E3B8", 0.1, -0.1)} />
                <ellipse cx={0} cy={-3} rx={40} ry={8} fill="#FFF4D6" opacity={0.6} />
                {[0, 1, 2, 3].map((i) => <circle key={i} cx={-40 + i * 26} cy={30 + ((t * 80 + i * 20) % 60)} r={4} fill="#fff" opacity={0.6} />)}
              </g>
            )}
            {/* tumbleweed rolls through the empty shop */}
            {t >= a.empty - 0.3 && t < b.better + 0.4 && (() => {
              const x = interpolate(t, [a.empty - 0.3, b.better + 0.4], [880, 1460], clamp);
              return <g transform={`translate(${x} ${960 - Math.abs(Math.sin(t * 7)) * 24}) rotate(${t * 400})`}>
                {[0, 1, 2, 3].map((i) => <circle key={i} r={26 - i * 5} fill="none" stroke="#B08A55" strokeWidth={4} strokeDasharray="10 7" transform={`rotate(${i * 40})`} />)}
              </g>;
            })()}

            <House t={t} night={night} leak={0} sky={sky}>
              {[[100, 0], [455, 1]].map(([x, i]) => {
                const k = pop(a.five - 0.05 + i * 0.12, 11);
                return k > 0.01 && <Person key={i} x={x} y={990} s={1.3 * Math.min(1, k)} t={t} phase={i * 2} skin={i ? "#8D5A3B" : "#F6D2B8"} shirt={i ? "#F2B33D" : "#3DBA8C"} hair={i ? "curly" : "short"} hairColor={i ? "#1F1612" : "#6B4A33"}
                  mood={t >= a.hi ? "happy" : t >= a.hungry ? "shock" : "neutral"} armL={t >= a.hungry && t < b.search ? [20, 80] : [4, 0]} armR={t >= a.hungry && t < b.search ? [20, 80] : [4, 0]} />;
              })}
              <Person x={320} y={990} s={1.42} t={t} phase={2.4} skin="#F3C9A8" shirt="#E85D9A" hair="bun" hairColor="#5A3A26"
                mood={sarahMood} talk={talk(a.calls + 0.2, a.answer - 0.1)}
                hold={sarahCall ? "handset" : sarahPhone ? "phone" : null}
                armR={sarahCall ? [60, 140] : sarahPhone ? [5, -105] : [4, 0]} armL={sarahPhone ? [5, -105] : [4, 0]} />
            </House>

            {/* street */}
            <rect x={-1800} y={1000} width={5200} height={64} fill="url(#pavers)" />
            <rect x={-1800} y={1000} width={5200} height={5} fill="#fff" />
            <rect x={-1800} y={1064} width={5200} height={16} fill={vg("#BFC6CE", 0.1, -0.15)} />
            <rect x={-1800} y={1080} width={5200} height={280} fill="url(#road)" />
            {Array.from({ length: 44 }, (_, i) => <rect key={i} x={-1800 + i * 120} y={1212} width={70} height={12} rx={6} fill="#E9DDB0" />)}
            <rect x={-1800} y={1360} width={5200} height={2400} fill="#2A2F37" />
            <Bush x={-260} y={1000} /><Bush x={760} y={1000} s={0.8} /><Bush x={1590} y={1000} s={0.85} /><Bush x={2340} y={1000} />
            {[1620, -230].map((x) => (
              <g key={x} transform={`translate(${x} 1000)`}>
                <rect x={-6} y={-340} width={12} height={340} fill={hg("#5C6577")} />
                <path d="M0 -340 q0 -22 32 -22 h22" stroke="#5C6577" strokeWidth={9} fill="none" />
                <rect x={44} y={-368} width={32} height={13} rx={4} fill={night > 0.3 ? "#FFE6A8" : "#AEB5C4"} />
              </g>
            ))}

            {/* the queue outside Pizza Palace, which walks to your door at the end */}
            {peds.map((p, i) => {
              const x = queueX(i);
              const moving = t > a.street - 0.2 + i * 0.15 && t < a.door + 0.2 + i * 0.15;
              return <Person key={i} x={x} y={1040} s={0.92} t={t} phase={i} skin={p.skin} shirt={p.shirt} hair={p.hair} hairColor={p.hc} walk={moving ? t * 10 + i : null} mood={t >= a.street ? "happy" : "neutral"} />;
            })}

            <rect x={-1800} y={-1600} width={5200} height={5400} fill="#0A1233" opacity={dark} />
            {night > 0.05 && (
              <g opacity={night}>
                <circle cx={1700 + 531} cy={770} r={210} fill="url(#glow)" />
                {[1620 + 60, -230 + 60].map((x) => <circle key={x} cx={x} cy={640} r={130} fill="url(#glow)" opacity={0.7} />)}
                {[125, 295, 945, 1115].map((x) => <circle key={x} cx={x} cy={640} r={200} fill="url(#glow)" opacity={0.5} />)}
                <circle cx={1415} cy={790} r={150} fill="url(#fireGlow)" opacity={0.5} />
                {sarahPhone && <circle cx={2020} cy={850} r={110} fill="url(#screenGlow)" />}
              </g>
            )}

            {/* ---- story beats ---- */}
            <Chip x={350} y={250} k={life(a.worst, b.better)} text="WORST PIZZA IN TOWN" bg={RED} rot={-4} size={36} />
            <Chip x={350} y={720} k={life(a.packed, a.yours)} text="PACKED" bg={PALACE.main} rot={3} size={44} />
            <Chip x={1170} y={720} k={life(a.empty, b.better)} text="EMPTY" bg="#8A90A3" rot={-3} size={44} />
            <Chip x={1410} y={640} k={life(a.woodfired, a.fresh)} text="🔥 WOOD-FIRED" bg={NONNA.main} rot={-3} />
            <Chip x={1110} y={760} k={life(a.fresh, a.grandmas)} text="FRESH DOUGH" bg={NONNA.main} rot={3} />
            <Chip x={1060} y={720} k={life(a.grandmas, a.theirs)} text="GRANDMA'S RECIPE ♥" bg={NONNA.main} rot={-3} size={30} />
            <Chip x={600} y={640} k={life(a.frozen, a.soggy)} text="❄ FROZEN" bg="#2F6FC7" rot={-4} />
            <Chip x={280} y={720} k={life(a.soggy, a.sad)} text="SOGGY" bg="#B08A55" rot={4} />
            <Chip x={280} y={720} k={life(a.sad, b.question)} text="SAD 😢" bg="#6B7288" rot={-4} />
            {[350, 1170].map((x, i) => (
              <Bubble key={`q${i}`} x={x} y={i ? 650 : 690} w={110} h={110} k={life(a.every + i * 0.1, b.sarah)}>
                <text x={0} y={-30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill={RED}>?</text>
              </Bubble>
            ))}
            <Bubble x={2020} y={600} w={190} h={58} k={life(a.meet, b.search)} color={INK}>
              <circle cx={-60} cy={-29} r={14} fill="#E85D9A" /><text x={12} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">Sarah</text>
            </Bubble>
            <Bubble x={1860} y={680} w={250} h={60} k={life(a.friday, a.hungry)}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>FRI · 7:00 PM</text>
            </Bubble>
            {[[1800, 0], [2160, 1]].map(([x, i]) => (
              <Bubble key={`h${i}`} x={x} y={690} w={130} h={64} k={life(a.hungry + i * 0.1, b.search)}>
                <text x={0} y={-20} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill={INK}>🍕?</text>
              </Bubble>
            ))}
            <Bubble x={2170} y={640} w={310} h={60} k={life(a.calls, a.answer - 0.3)}>
              <PhoneGlyph x={-118} y={-30} c={GREEN} s={1.3} />
              <text x={14} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>Calling Nonna's…</text>
            </Bubble>
            <Bubble x={1290} y={560} w={320} h={84} k={life(a.answer, b.theirs)} color={RED}>
              <text x={0} y={-46} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">No answer</text>
              <text x={0} y={-16} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#fff" opacity={0.9}>hands full of dough</text>
            </Bubble>
            {/* their assistant pops up next to Sarah */}
            {robotSarah > 0.01 && (
              <g>
                <Robot x={2290} y={720} s={0.8 * Math.min(1.05, robotSarah)} t={t} mood={t >= a.done - 0.2 && t < a.booked ? "talk" : "happy"} wave={t < a.hi + 0.6 ? 1 : 0} glow={0.9} />
                <Chip x={2290} y={850} k={robotSarah} text="PALACE AI" bg={PALACE.main} size={24} />
                {t >= a.ai - 0.1 && t < a.ai + 0.8 && Array.from({ length: 10 }, (_, i) => {
                  const q = (t - a.ai + 0.1) / 0.9, ang = (i / 10) * Math.PI * 2;
                  return <path key={i} d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z" fill={i % 2 ? CYAN : "#FFE27A"} transform={`translate(${2290 + Math.cos(ang) * q * 200} ${680 + Math.sin(ang) * q * 200}) scale(${1 - q})`} />;
                })}
              </g>
            )}
            <Bubble x={1060} y={700} w={330} h={64} k={life(a.tried, b.reveal)}>
              <text x={0} y={-20} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>🍕 getting cold…</text>
            </Bubble>
            {(() => {
              const k = life(a.never2, a.website2);
              return k > 0.01 && (
                <g transform={`translate(225 700) scale(${k})`} filter="url(#soft)">
                  <circle r={92} fill="#fff" />
                  <PizzaG r={70} />
                  <path d="M-80 -80 L80 80 M80 -80 L-80 80" stroke={RED} strokeWidth={18} strokeLinecap="round" />
                </g>
              );
            })()}
            {t >= a.website2 - 0.05 && t < a.website2 + 0.9 && Array.from({ length: 12 }, (_, i) => {
              const q = (t - a.website2 + 0.05) / 0.95, ang = (i / 12) * Math.PI * 2;
              return <path key={i} d="M0 -16 L3.5 -3.5 L16 0 L3.5 3.5 L0 16 L-3.5 3.5 L-16 0 L-3.5 -3.5 Z" fill={i % 2 ? CYAN : "#FFE27A"} transform={`translate(${350 + Math.cos(ang) * q * 330} ${430 + Math.sin(ang) * q * 200}) scale(${1.2 - q})`} />;
            })}
            <Chip x={1170} y={250} k={life(a.best, a.website3 + 0.2)} text="👑 BEST PIZZA" bg={GOLD} fg={INK} rot={-4} size={38} />
            {robotShop > 0.01 && <Robot x={1060} y={700} s={0.75 * Math.min(1.05, robotShop)} t={t} mood={t >= a.answers - 0.2 && t < a.books + 0.4 ? "talk" : "happy"} wave={t >= a.door ? 1 : 0} glow={0.4} />}
            <Chip x={1480} y={790} k={life(a.door, total + 1)} text="LINE AT YOUR DOOR" bg={NONNA.main} rot={-3} size={30} />
          </g>
        </g>

        <rect width={1080} height={1920} fill="url(#spot)" opacity={reveal} />
        <rect width={1080} height={1920} fill="#fff" opacity={flash * 0.45} />
        <rect width={1080} height={1920} fill="url(#vignette)" />
        <rect width={1080} height={1920} filter="url(#grain)" opacity={0.07} style={{ mixBlendMode: "overlay" }} />
        <GradDefs />
      </svg>

      {screen && <PhoneCard key={group!} kind={screen} since={since} a={a} you={you} rival={rival} domain={domain} out={cardOut} />}
      {t < cardAt && (
        <Tables show={a.every - 0.1} you={you.split(" ")[0]} rival={rival.split(" ").at(-1)!}
          palace={t >= a.street ? Math.max(3, 25 - Math.floor((t - a.street) * 10)) : t >= a.booked ? 25 : 24}
          nonna={t >= a.now2 ? Math.min(28, Math.floor((t - a.now2) * 12)) : 0}
          bumpAt={[a.now2, a.door]} />
      )}
      <OneWord top={330} words={words} until={cardAt} hot={["worst", "packed", "empty", "frozen", "soggy", "sad", "every", "hungry", "answer", "ai", "done", "three", "booked", "never", "website", "best", "door"]} />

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
