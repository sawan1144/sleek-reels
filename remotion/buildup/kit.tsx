import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Caption } from "@remotion/captions";

/* Shared art kit for the illustrated build-up reels: palette helpers, shaded gradients, the character rig,
   nature props, bubbles and one-word captions. */

export const INK = "#1C2133";
export const CREAM = "#F7F0E1";
export const GOLD = "#E2B656";
export const GREEN = "#22B573";
export const RED = "#E8474C";
export const YOU = { main: "#1E3A5F", dark: "#142944", accent: "#F28C38", wall: "#F6EEDC", wain: "#1E3A5F" };
export const RIVAL = { main: "#7A2433", dark: "#57161F", accent: "#E9D8B4", wall: "#F3EBDD", wain: "#7A2433" };
export type Brand = typeof YOU;
export const CYAN = "#22C7E8";
export const CHAR = "#1F2430";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const inOut = Easing.inOut(Easing.cubic);
export const outCubic = Easing.out(Easing.cubic);
export const clean = (s: string) => s.trim().replace(/[^\w$']/g, "").toLowerCase();
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => `#${hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, "0")).join("")}`;
export const shade = (c: string, k: number) => (k > 0 ? mix(c, "#FFFFFF", k) : mix(c, "#000000", -k));

export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pop = (at: number, damping = 12) => spring({ frame: frame - at * fps, fps, config: { damping, stiffness: 210, mass: 0.7 } });
  const ramp = (a: number, b: number, ease = outCubic) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });
  return { t, frame, fps, pop, ramp };
};

/* ---------------- gradients registry ---------------- */
// Every shaded surface uses a vertical (or radial) gradient generated from one base colour.
const gradDefs = new Map<string, React.ReactNode>();
export const vg = (c: string, top = 0.12, bottom = -0.12) => {
  const id = `v${c.slice(1)}${Math.round(top * 100)}${Math.round(bottom * 100)}`.replace("-", "m");
  if (!gradDefs.has(id)) gradDefs.set(id, <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(c, top)} /><stop offset="1" stopColor={shade(c, bottom)} /></linearGradient>);
  return `url(#${id})`;
};
export const hg = (c: string) => {
  const id = `h${c.slice(1)}`;
  if (!gradDefs.has(id)) gradDefs.set(id, <linearGradient key={id} id={id} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={shade(c, 0.14)} /><stop offset="0.55" stopColor={c} /><stop offset="1" stopColor={shade(c, -0.16)} /></linearGradient>);
  return `url(#${id})`;
};
export const rg = (c: string) => {
  const id = `r${c.slice(1)}`;
  if (!gradDefs.has(id)) gradDefs.set(id, <radialGradient key={id} id={id} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor={shade(c, 0.22)} /><stop offset="1" stopColor={shade(c, -0.12)} /></radialGradient>);
  return `url(#${id})`;
};

// Rendered as the svg's last child, so every gradient registered by the components above exists by then.
export const GradDefs: React.FC = () => <defs>{[...gradDefs.values()]}</defs>;

/* ---------------- character rig ---------------- */

export type Arm = [number, number]; // shoulder angle, elbow bend (degrees; 0 = hanging)
export type PersonProps = {
  x: number; y: number; s?: number; t: number; phase?: number;
  skin: string; shirt: string; pants?: string;
  hair: "short" | "bald" | "curly" | "bun"; hairColor: string;
  hat?: string; cap?: string; chef?: boolean; fedora?: string; apron?: string; beard?: boolean; mustache?: boolean;
  mood?: "happy" | "shock" | "sad" | "neutral" | "smug" | "sleep";
  talk?: number; armL?: Arm; armR?: Arm; hold?: "handset" | "phone" | "mug" | "mitt" | null;
  walk?: number | null; flip?: boolean; tilt?: number; shadow?: boolean;
};

export const Person: React.FC<PersonProps> = (P) => {
  const { x, y, s = 1.6, t, phase = 0, skin, shirt, pants = "#2B3552", hair, hairColor, hat, cap, chef, fedora, apron, beard, mustache, mood = "neutral", talk = 0, hold, walk = null, flip, tilt = 0, shadow = true } = P;
  const armL = P.armL ?? [4, 0], armR = P.armR ?? [4, 0];
  const breathe = walk == null ? Math.sin(t * 2.3 + phase) * 1.4 : -Math.abs(Math.sin(walk)) * 7;
  const blink = mood === "sleep" || Math.floor((t + phase) * 30) % 96 < 4;
  const legA = walk == null ? 0 : Math.sin(walk) * 24;
  const skinD = shade(skin, -0.14);

  const arm = (side: -1 | 1, [a1, a2]: Arm) => {
    const sx = side * 32, sy = -164;
    const rot = side < 0 ? a1 : -a1;
    const rot2 = side < 0 ? a2 : -a2;
    return (
      <g transform={`rotate(${rot} ${sx} ${sy})`}>
        <rect x={sx - 9} y={sy - 6} width={18} height={50} rx={9} fill={vg(shirt, 0.06, -0.1)} />
        <g transform={`rotate(${rot2} ${sx} ${sy + 40})`}>
          <rect x={sx - 7} y={sy + 34} width={14} height={44} rx={7} fill={vg(skin, 0.04, -0.1)} />
          <circle cx={sx} cy={sy + 80} r={9} fill={skin} />
          {side > 0 && hold === "handset" && (
            <g transform={`translate(${sx} ${sy + 80}) rotate(${-rot - rot2 + 180 + 20})`}>
              <rect x={-8} y={-30} width={16} height={58} rx={8} fill="#2E3448" />
              <rect x={-4} y={-24} width={8} height={46} rx={4} fill="#9FE3C9" opacity={0.6} />
            </g>
          )}
          {side > 0 && hold === "mitt" && (
            <g transform={`translate(${sx} ${sy + 80})`}>
              {[[-12, -4, 13], [10, -6, 14], [0, 8, 14], [-10, 12, 11], [12, 10, 11], [0, -14, 11]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? "#3FA7E8" : "#55B8F0"} />)}
              {[[-14, -18, 6], [16, -20, 5], [4, -26, 4]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#fff" opacity={0.85} />)}
            </g>
          )}
          {side > 0 && hold === "mug" && (
            <g transform={`translate(${sx} ${sy + 76}) rotate(${-rot - rot2})`}>
              <rect x={-13} y={-26} width={26} height={30} rx={5} fill={vg("#FFFFFF", 0, -0.12)} />
              <path d="M13 -20 q11 0 11 9 q0 9 -11 9" stroke="#E8E8EE" strokeWidth={4.5} fill="none" />
              <rect x={-13} y={-18} width={26} height={7} fill={YOU.accent} />
            </g>
          )}
        </g>
      </g>
    );
  };

  const mouth = () => {
    if (talk > 0) return <ellipse cx={0} cy={16} rx={7.5} ry={2 + talk * 5.5} fill="#5C2424" />;
    if (mood === "happy") return <path d="M-11 11 Q0 26 11 11 Z" fill="#5C2424" />;
    if (mood === "smug") return <path d="M-8 15 Q4 19 11 11" stroke="#5C2424" strokeWidth={4} fill="none" strokeLinecap="round" />;
    if (mood === "shock") return <ellipse cx={0} cy={17} rx={7} ry={9} fill="#5C2424" />;
    if (mood === "sad") return <path d="M-9 20 Q0 12 9 20" stroke="#5C2424" strokeWidth={4} fill="none" strokeLinecap="round" />;
    if (mood === "sleep") return <ellipse cx={2} cy={17} rx={4} ry={4.5} fill="#5C2424" />;
    return <path d="M-8 15 Q0 20 8 15" stroke="#5C2424" strokeWidth={4} fill="none" strokeLinecap="round" />;
  };
  const browY = mood === "shock" ? -18 : -12;
  const bt = mood === "sad" ? -9 : mood === "shock" ? -3 : mood === "smug" ? -4 : 0;

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {shadow && <ellipse cx={0} cy={0} rx={40} ry={7} fill="#000" opacity={0.18} />}
      {[-12, 12].map((lx, i) => (
        <g key={i} transform={`rotate(${i ? -legA : legA} ${lx} -94)`}>
          <rect x={lx - 11} y={-96} width={22} height={88} rx={6} fill={vg(pants, 0.05, -0.12)} />
          <path d={`M${lx - 12} -4 q0 -9 12 -9 h8 q12 0 12 9 v4 h-32 z`} fill="#1F2230" />
        </g>
      ))}
      <g transform={`translate(0 ${breathe})`}>
        {arm(-1, armL)}
        <path d="M-34 -150 q0 -22 22 -22 h24 q22 0 22 22 v58 h-68 z" fill={hg(shirt)} />
        <path d="M-10 -172 L0 -160 L10 -172" fill={shade(shirt, -0.2)} />
        <rect x={-1.5} y={-160} width={3} height={62} fill={shade(shirt, -0.18)} />
        {[-148, -130, -112].map((by) => <circle key={by} cx={0} cy={by} r={2.6} fill={shade(shirt, 0.35)} />)}
        <rect x={-35} y={-100} width={70} height={10} rx={2} fill="#3A2A22" />
        <rect x={-6} y={-101} width={12} height={12} rx={2} fill="none" stroke={GOLD} strokeWidth={3} />
        {apron && <g><path d="M-26 -150 h52 v86 q0 8 -8 8 h-36 q-8 0 -8 -8 z" fill={vg(apron, 0.08, -0.1)} /><path d="M-26 -150 L-30 -170 M26 -150 L30 -170" stroke={apron} strokeWidth={4} /><rect x={-14} y={-118} width={28} height={18} rx={4} fill="#000" opacity={0.15} /></g>}
        <rect x={-9} y={-186} width={18} height={18} fill={skinD} />
        <g transform={`rotate(${tilt} 0 -186) translate(0 -214)`}>
          <ellipse cx={-29} cy={4} rx={7} ry={8} fill={skin} /><ellipse cx={-29} cy={4} rx={3.5} ry={4.5} fill={skinD} />
          <ellipse cx={29} cy={4} rx={7} ry={8} fill={skin} /><ellipse cx={29} cy={4} rx={3.5} ry={4.5} fill={skinD} />
          {hair === "curly" && Array.from({ length: 9 }, (_, i) => {
            const a = Math.PI * (1.06 + (i / 8) * 0.88);
            return <circle key={i} cx={Math.cos(a) * 28} cy={Math.sin(a) * 29 - 3} r={12} fill={rg(hairColor)} />;
          })}
          {hair === "bun" && <circle cx={0} cy={-38} r={13} fill={rg(hairColor)} />}
          <ellipse cx={0} cy={0} rx={30} ry={32} fill={rg(skin)} />
          {hair !== "curly" && hair !== "bald" && !hat && !cap && !chef && !fedora && <path d="M-31 -2 Q-33 -36 0 -35 Q33 -36 31 -2 Q26 -16 14 -20 Q-4 -12 -26 -16 Q-30 -10 -31 -2 Z" fill={vg(hairColor, 0.12, -0.08)} />}
          {hair === "bald" && <path d="M-30 4 Q-31 -6 -27 -12 L-25 6 Z M30 4 Q31 -6 27 -12 L25 6 Z" fill={hairColor} />}
          {hair === "curly" && <path d="M-29 -6 Q-20 -26 0 -24 Q20 -26 29 -6 Q16 -16 0 -15 Q-16 -16 -29 -6 Z" fill={hairColor} />}
          {beard && <path d="M-29 2 Q-28 38 0 40 Q28 38 29 2 Q24 18 14 20 Q0 13 -14 20 Q-24 18 -29 2 Z" fill={vg(hairColor, 0.08, -0.08)} />}
          {mustache && <path d="M-14 12 Q-7 6 0 10 Q7 6 14 12 Q7 14 0 12 Q-7 14 -14 12 Z" fill={hairColor} />}
          {blink
            ? <><path d="M-17 2 q5 4 10 0" stroke="#1D2030" strokeWidth={3.2} fill="none" strokeLinecap="round" /><path d="M7 2 q5 4 10 0" stroke="#1D2030" strokeWidth={3.2} fill="none" strokeLinecap="round" /></>
            : <><ellipse cx={-12} cy={1} rx={4.6} ry={5.6} fill="#1D2030" /><ellipse cx={12} cy={1} rx={4.6} ry={5.6} fill="#1D2030" /><circle cx={-10.5} cy={-1} r={1.7} fill="#fff" /><circle cx={13.5} cy={-1} r={1.7} fill="#fff" /></>}
          {mood !== "sleep" && <>
            <path d={`M-19 ${browY - bt * 0.5} Q-12 ${browY - 4} -5 ${browY + bt * 0.5}`} stroke={hairColor === "#E9E4DA" ? "#8B8478" : hairColor} strokeWidth={3.8} fill="none" strokeLinecap="round" />
            <path d={`M5 ${browY + bt * 0.5} Q12 ${browY - 4} 19 ${browY - bt * 0.5}`} stroke={hairColor === "#E9E4DA" ? "#8B8478" : hairColor} strokeWidth={3.8} fill="none" strokeLinecap="round" />
          </>}
          <path d="M-3 7 Q0 11 3 7" stroke={skinD} strokeWidth={3} fill="none" strokeLinecap="round" />
          <circle cx={-19} cy={11} r={5} fill="#FF7A6B" opacity={0.22} /><circle cx={19} cy={11} r={5} fill="#FF7A6B" opacity={0.22} />
          {mouth()}
          {cap && (
            <g>
              <path d="M-31 -6 Q-32 -40 0 -40 Q32 -40 31 -6 Q16 -14 0 -14 Q-16 -14 -31 -6 Z" fill={vg(cap, 0.16, -0.1)} />
              <path d="M-31 -8 Q-48 -10 -54 -2 Q-44 2 -30 -2 Z" fill={shade(cap, -0.18)} />
              <circle cx={0} cy={-38} r={4} fill={shade(cap, -0.2)} />
              <path d="M6 -36 Q10 -22 8 -12" stroke="#fff" strokeOpacity={0.25} strokeWidth={4} fill="none" />
            </g>
          )}
          {fedora && (
            <g>
              <path d="M-50 -8 Q0 -24 50 -8 Q42 2 0 -3 Q-42 2 -50 -8 Z" fill={shade(fedora, -0.18)} />
              <path d="M-29 -10 Q-31 -46 -9 -48 Q0 -40 9 -48 Q31 -46 29 -10 Z" fill={vg(fedora, 0.16, -0.1)} />
              <rect x={-29} y={-20} width={58} height={10} fill="#15171D" opacity={0.75} />
            </g>
          )}
          {chef && (
            <g>
              {[[-20, -52, 20], [20, -52, 20], [0, -64, 24]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={rg("#FFFFFF")} />)}
              <rect x={-30} y={-48} width={60} height={30} fill={vg("#FFFFFF", 0, -0.1)} />
              <rect x={-32} y={-24} width={64} height={14} rx={5} fill={vg("#F1F1F4", 0, -0.12)} />
            </g>
          )}
          {hat && (
            <g>
              <path d="M-31 -8 Q-31 -40 0 -40 Q31 -40 31 -8 Z" fill={vg(hat, 0.18, -0.08)} />
              <rect x={-40} y={-12} width={80} height={10} rx={5} fill={shade(hat, -0.1)} />
              <rect x={-4} y={-40} width={8} height={30} rx={4} fill="#fff" opacity={0.35} />
            </g>
          )}
        </g>
        {arm(1, armR)}
        {hold === "phone" && (
          <g transform="translate(0 -132)">
            <rect x={-13} y={-22} width={26} height={44} rx={6} fill="#20253A" />
            <rect x={-10} y={-18} width={20} height={34} rx={4} fill="#9FE3C9" />
          </g>
        )}
      </g>
    </g>
  );
};

export const Tree: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={60} ry={9} fill="#000" opacity={0.12} />
    <path d="M-9 0 L-7 -150 L7 -150 L9 0 Z" fill={hg("#8A5A3B")} />
    <circle cx={-40} cy={-160} r={52} fill={rg("#3F9E5E")} />
    <circle cx={38} cy={-168} r={56} fill={rg("#3A955A")} />
    <circle cx={0} cy={-212} r={62} fill={rg("#4CB36C")} />
  </g>
);

export const Palm: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={40} ry={7} fill="#000" opacity={0.12} />
    <path d="M-8 0 Q-2 -120 12 -240 L22 -240 Q8 -120 8 0 Z" fill={hg("#9A6B45")} />
    {[-150, -115, -70, -30, 10, 50].map((r, i) => (
      <path key={i} d="M17 -240 q60 -30 120 10 q-60 -10 -120 -6 z" fill={i % 2 ? "#3E9E5C" : "#4DB06C"} transform={`rotate(${r} 17 -240)`} />
    ))}
  </g>
);

export const Bush: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-24} cy={-18} r={24} fill={rg("#3E9E5C")} />
    <circle cx={22} cy={-20} r={26} fill={rg("#42A762")} />
    <circle cx={0} cy={-34} r={24} fill={rg("#52BA70")} />
  </g>
);

export const Cloud: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={6} rx={78} ry={30} fill="#E8F1F8" />
    <circle cx={-26} cy={-14} r={32} fill="#fff" />
    <circle cx={20} cy={-24} r={40} fill="#fff" />
    <ellipse cx={0} cy={0} rx={74} ry={26} fill="#fff" />
  </g>
);

export const Clock: React.FC<{ hours: number }> = ({ hours }) => (
  <g filter="url(#soft)">
    <circle r={46} fill={vg(GOLD, 0.2, -0.15)} />
    <circle r={38} fill="#fff" />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1.6} y={-34} width={3.2} height={i % 3 ? 5 : 9} fill={INK} transform={`rotate(${i * 30})`} />)}
    <rect x={-2.6} y={-21} width={5.2} height={23} rx={2.6} fill={INK} transform={`rotate(${(hours % 12) * 30})`} />
    <rect x={-2} y={-30} width={4} height={32} rx={2} fill={RED} transform={`rotate(${(hours % 1) * 360})`} />
    <circle r={4} fill={INK} />
  </g>
);

export const Bubble: React.FC<{ x: number; y: number; k: number; w: number; h?: number; color?: string; children: React.ReactNode; tail?: number }> = ({ x, y, k, w, h = 64, color = "#fff", children, tail = 0 }) => {
  if (k <= 0.001) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={Math.min(1, k * 1.5)} filter="url(#soft)">
      <rect x={-w / 2} y={-h} width={w} height={h} rx={h / 2.6} fill={color} />
      <path d={`M${tail - 12} -2 L${tail} 16 L${tail + 12} -2 Z`} fill={color} />
      {children}
    </g>
  );
};

export const PhoneGlyph: React.FC<{ x?: number; y?: number; c?: string; s?: number }> = ({ x = 0, y = 0, c = INK, s = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s}) translate(-12 -12)`} d="M6.5 3h3.5l1.5 4.5-2.3 1.4a11 11 0 005 5l1.4-2.3 4.5 1.5v3.5a2 2 0 01-2 2A15.5 15.5 0 014.5 5a2 2 0 012-2z" fill={c} />
);

export const Check: React.FC<{ size: number; c?: string }> = ({ size, c = GREEN }) => (
  <svg width={size} height={size} viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill={c} /><path d="M11 20.5 l6 6 l12 -13" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export const OneWord: React.FC<{ words: Caption[]; until: number; hot: string[]; top?: number; topFor?: (w: Caption) => number }> = ({ words, until, hot, top = 430, topFor }) => {
  const { t, fps, frame } = useT();
  if (t >= until) return null;
  const ms = t * 1000;
  const i = words.findIndex((w, k) => ms >= w.startMs - 40 && ms < Math.min(words[k + 1]?.startMs ?? Infinity, w.endMs + 450) - 40);
  if (i < 0) return null;
  const w = words[i];
  const k = spring({ frame: frame - (w.startMs / 1000) * fps + 2, fps, config: { damping: 12, stiffness: 260 } });
  const isHot = hot.includes(clean(w.text));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: topFor ? topFor(w) : top, display: "flex", justifyContent: "center" }}>
      <span style={{ fontWeight: 900, fontSize: 112, letterSpacing: -2, color: isHot ? "#FFC857" : "#fff", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", transform: `scale(${0.7 + 0.3 * k}) rotate(${isHot ? (1 - k) * -6 : 0}deg)`, textShadow: "0 10px 24px rgba(0,0,0,0.25)" }}>
        {w.text.trim().replace(/[.,!?…]+$/, "")}
      </span>
    </div>
  );
};


/* ---------------- the robot assistant ---------------- */

export const Robot: React.FC<{ x: number; y: number; s?: number; t: number; mood?: "happy" | "talk" | "wink"; wave?: number; armUp?: number; glow?: number }> = ({ x, y, s = 1, t, mood = "happy", wave = 0, armUp = 0, glow = 0 }) => {
  const bob = Math.sin(t * 3.2) * 8;
  const blink = Math.floor(t * 30) % 80 < 3;
  const eye = (cx: number, wink: boolean) =>
    mood === "happy" || wink ? <path d={`M${cx - 11} 4 Q${cx} -10 ${cx + 11} 4`} stroke={CYAN} strokeWidth={6} fill="none" strokeLinecap="round" />
      : <rect x={cx - 8} y={blink ? -1 : -10} width={16} height={blink ? 3 : 20} rx={8} fill={CYAN} />;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      {glow > 0 && <circle cx={0} cy={-20} r={170} fill="url(#botGlow)" opacity={glow} />}
      <ellipse cx={0} cy={92 - bob / s} rx={46} ry={9} fill="#000" opacity={0.12} />
      <ellipse cx={0} cy={66} rx={26} ry={10 + Math.sin(t * 30) * 2} fill={CYAN} opacity={0.55} />
      {/* antenna */}
      <rect x={-3} y={-150} width={6} height={34} fill="#C9D3DE" />
      <circle cx={0} cy={-154} r={10} fill={CYAN} opacity={0.75 + 0.25 * Math.sin(t * 8)} />
      {/* arms */}
      <g transform={`rotate(${-20 - wave * (40 + Math.sin(t * 14) * 25) - armUp * 120} -50 4)`}><rect x={-64} y={0} width={18} height={52} rx={9} fill={vg("#EEF2F7", 0.1, -0.12)} /><circle cx={-55} cy={54} r={11} fill={CYAN} /></g>
      <g transform={`rotate(${20 + armUp * 0} 50 4)`}><rect x={46} y={0} width={18} height={52} rx={9} fill={vg("#EEF2F7", 0.1, -0.12)} /><circle cx={55} cy={54} r={11} fill={CYAN} /></g>
      {/* body */}
      <rect x={-48} y={-26} width={96} height={86} rx={32} fill={vg("#F6F8FB", 0.05, -0.14)} />
      <rect x={-18} y={0} width={36} height={26} rx={8} fill={CHAR} />
      <path d="M-9 8 h18 M-9 16 h11" stroke={CYAN} strokeWidth={4} strokeLinecap="round" />
      {/* head */}
      <circle cx={-74} cy={-74} r={15} fill={vg("#D7DEE7", 0.1, -0.1)} /><circle cx={74} cy={-74} r={15} fill={vg("#D7DEE7", 0.1, -0.1)} />
      <rect x={-72} y={-120} width={144} height={94} rx={42} fill={vg("#FFFFFF", 0, -0.12)} />
      <rect x={-56} y={-104} width={112} height={60} rx={28} fill={vg(CHAR, 0.12, -0.1)} />
      <g transform="translate(0 -76)">
        {eye(-24, false)}{eye(24, mood === "wink")}
        {mood === "talk" ? <ellipse cx={0} cy={16} rx={9} ry={3 + Math.abs(Math.sin(t * 16)) * 5} fill={CYAN} /> : <path d="M-10 14 Q0 22 10 14" stroke={CYAN} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
      </g>
      <path d="M-52 -112 Q-30 -118 -10 -114" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};


export const BotFace: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill={CHAR} /><rect x="8" y="12" width="24" height="16" rx="8" fill="#2E3648" /><path d="M13 21 q3 -4 6 0 M21 21 q3 -4 6 0" stroke={CYAN} strokeWidth="2.4" fill="none" strokeLinecap="round" /><circle cx="20" cy="6" r="2.6" fill={CYAN} /></svg>
);

