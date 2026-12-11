import { Audio } from "@remotion/media";
import { Img, interpolate, Sequence, staticFile } from "remotion";
import type { Caption } from "@remotion/captions";
import { BotFace, Check, clamp, CYAN, CHAR, GradDefs, GREEN, INK, inOut, useT, vg } from "./kit";

/* Shared building blocks for the story reels (Leak, Case): camera, sound, phone frame, chat, chips, end card. */

export type ReelProps = {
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
export type Cam = [number, number, number];
export const PURPLE = "#7C5CFF";

/** Find a spoken word's start time (s), optionally only after a given time. */
export const wordAt = (words: Caption[]) => {
  const clean = (s: string) => s.trim().replace(/[^\w$']/g, "").toLowerCase();
  return (text: string, after = 0) => (words.find((x) => clean(x.text) === text.toLowerCase() && x.startMs / 1000 >= after)?.startMs ?? 0) / 1000;
};

/** Keyframed camera with motion blur from pan speed, impact shakes and zoom punches. */
export const useCamera = (keys: [number, Cam][], shakes: number[], punches: number[]) => {
  const { t, fps } = useT();
  const camAt = (time: number): Cam => {
    let i = 0;
    while (i < keys.length - 2 && time > keys[i + 1][0]) i++;
    const [t0, c0] = keys[i], [t1, c1] = keys[i + 1];
    const k = inOut(Math.min(1, Math.max(0, (time - t0) / Math.max(0.001, t1 - t0))));
    return [0, 1, 2].map((j) => c0[j] + (c1[j] - c0[j]) * k) as Cam;
  };
  const cam = camAt(t), next = camAt(t + 1 / fps);
  const blur = Math.min(24, (Math.hypot(next[0] - cam[0], (next[1] - cam[1]) * 0.5) * cam[2] * fps) / 240);
  const shake = shakes.reduce((s, at) => s + (t >= at ? 7 * Math.exp(-(t - at) * 7) : 0), 0);
  const punch = 1 + punches.reduce((s, at) => s + (t >= at ? 0.03 * Math.exp(-(t - at) * 5) : 0), 0);
  return { blur, transform: `translate(${540 + Math.sin(t * 60) * shake} 960) scale(${cam[2] * punch}) translate(${-cam[0]} ${-cam[1]})` };
};

export const Soundtrack: React.FC<{ voice: ReelProps["voice"]; music: ReelProps["music"]; sfx: ReelProps["sfx"]; vol: (f: number) => number }> = ({ voice, music, sfx, vol }) => {
  const { fps } = useT();
  return (
    <>
      <Audio src={staticFile(voice.src)} />
      {music && <Audio src={staticFile(music.src)} trimBefore={Math.round(music.startFrom * fps)} volume={vol} />}
      {sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} layout="none">
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </>
  );
};

/** Common svg defs: blur, shadows, grain, glows, vignette, spotlight, street fills. */
export const BaseDefs: React.FC<{ blur: number; skyBot: string }> = ({ blur, skyBot }) => {
  const { frame } = useT();
  return (
    <defs>
      <filter id="mb" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${blur} ${blur * 0.25}`} /></filter>
      <filter id="soft" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#1B2033" floodOpacity="0.22" /></filter>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 6} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.9 0" /></filter>
      <radialGradient id="glow"><stop offset="0%" stopColor="#FFD58A" stopOpacity="0.8" /><stop offset="100%" stopColor="#FFD58A" stopOpacity="0" /></radialGradient>
      <radialGradient id="botGlow"><stop offset="0%" stopColor={CYAN} stopOpacity="0.6" /><stop offset="100%" stopColor={CYAN} stopOpacity="0" /></radialGradient>
      <radialGradient id="screenGlow"><stop offset="0%" stopColor="#A8F0D6" stopOpacity="0.7" /><stop offset="100%" stopColor="#A8F0D6" stopOpacity="0" /></radialGradient>
      <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#0B1020" stopOpacity="0.38" /></radialGradient>
      <radialGradient id="spot" cx="0.5" cy="0.4" r="0.62"><stop offset="0.4" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05070F" stopOpacity="0.82" /></radialGradient>
      <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7A8" stopOpacity="0.5" /><stop offset="1" stopColor="#FFE7A8" stopOpacity="0" /></linearGradient>
      <linearGradient id="ceilShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.16" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
      <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyBot} stopOpacity="0" /><stop offset="1" stopColor={skyBot} stopOpacity="0.85" /></linearGradient>
      <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#454B55" /><stop offset="1" stopColor="#33383F" /></linearGradient>
      <pattern id="pavers" width="80" height="64" patternUnits="userSpaceOnUse"><rect width="80" height="64" fill="#E3E7EC" /><path d="M0 0 H80 M0 0 V64" stroke="#CDD3DA" strokeWidth="3" /></pattern>
      <pattern id="tiles" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="15" height="15" fill="#2A2F3A" /><rect x="15" y="15" width="15" height="15" fill="#2A2F3A" /><rect x="15" width="15" height="15" fill="#F4F1EA" /><rect y="15" width="15" height="15" fill="#F4F1EA" /></pattern>
    </defs>
  );
};

export const Street: React.FC = () => (
  <g>
    <rect x={-1800} y={1000} width={5200} height={64} fill="url(#pavers)" />
    <rect x={-1800} y={1000} width={5200} height={5} fill="#fff" />
    <rect x={-1800} y={1064} width={5200} height={16} fill={vg("#BFC6CE", 0.1, -0.15)} />
    <rect x={-1800} y={1080} width={5200} height={280} fill="url(#road)" />
    {Array.from({ length: 44 }, (_, i) => <rect key={i} x={-1800 + i * 120} y={1212} width={70} height={12} rx={6} fill="#E9DDB0" />)}
    <rect x={-1800} y={1360} width={5200} height={2400} fill="#2A2F37" />
  </g>
);

/** Screen-space finish: spotlight, flash, vignette, grain, then the gradient registry (must be last). */
export const Finish: React.FC<{ spot: number; flash: number }> = ({ spot, flash }) => (
  <>
    <rect width={1080} height={1920} fill="url(#spot)" opacity={spot} />
    <rect width={1080} height={1920} fill="#fff" opacity={flash * 0.45} />
    <rect width={1080} height={1920} fill="url(#vignette)" />
    <rect width={1080} height={1920} filter="url(#grain)" opacity={0.07} style={{ mixBlendMode: "overlay" }} />
    <GradDefs />
  </>
);

export const Chip: React.FC<{ x: number; y: number; k: number; text: string; bg?: string; fg?: string; rot?: number; size?: number }> = ({ x, y, k, text, bg = INK, fg = "#fff", rot = 0, size = 34 }) => {
  if (k <= 0.01) return null;
  const w = [...text].length * size * 0.66 + 56;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} filter="url(#soft)" opacity={Math.min(1, k * 1.5)}>
      <rect x={-w / 2} y={-size * 1.02} width={w} height={size * 2.04} rx={size * 1.02} fill={bg} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={size} fill={fg} letterSpacing={1}>{text}</text>
    </g>
  );
};

/** Rubber stamp that slams in (big → normal). */
export const Stamp: React.FC<{ x: number; y: number; k: number; text: string; c: string; rot?: number; size?: number }> = ({ x, y, k, text, c, rot = -10, size = 64 }) => {
  if (k <= 0.01) return null;
  const w = [...text].length * size * 0.68 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${2.2 - 1.2 * Math.min(1, k)})`} opacity={Math.min(1, k * 1.6)}>
      <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.7} rx={14} fill="rgba(255,255,255,0.82)" stroke={c} strokeWidth={size * 0.12} />
      <text x={0} y={size * 0.33} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={size} fill={c} letterSpacing={4}>{text}</text>
    </g>
  );
};

export const Sparkles: React.FC<{ x: number; y: number; at: number; r?: number; n?: number }> = ({ x, y, at, r = 220, n = 10 }) => {
  const { t } = useT();
  if (t < at || t > at + 0.9) return null;
  const q = (t - at) / 0.9;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const ang = (i / n) * Math.PI * 2;
        return <path key={i} d="M0 -15 L3.5 -3.5 L15 0 L3.5 3.5 L0 15 L-3.5 3.5 L-15 0 L-3.5 -3.5 Z" fill={i % 2 ? CYAN : "#FFE27A"} transform={`translate(${x + Math.cos(ang) * q * r} ${y + Math.sin(ang) * q * r * 0.8}) scale(${1.2 - q})`} />;
      })}
    </g>
  );
};

export const Spark: React.FC<{ s?: number; c?: string }> = ({ s = 22, c = PURPLE }) => (
  <svg width={s} height={s} viewBox="-12 -12 24 24"><path d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6 Z" fill={c} /></svg>
);

export const Dots: React.FC = () => {
  const { t } = useT();
  return <div style={{ display: "flex", gap: 6 }}>{[0, 1, 2].map((d) => <span key={d} style={{ width: 10, height: 10, borderRadius: 9, background: "#9AA2B4", opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 8 + d)) }} />)}</div>;
};

export const SearchBar: React.FC<{ text: string; from: number; to: number }> = ({ text, from, to }) => {
  const { t } = useT();
  const typed = text.slice(0, Math.floor(interpolate(t, [from, to], [0, text.length], clamp)));
  return (
    <div style={{ height: 60, borderRadius: 30, background: "#fff", boxShadow: "0 4px 16px rgba(20,30,60,0.1)", display: "flex", alignItems: "center", gap: 12, padding: "0 20px", fontSize: 22, fontWeight: 700, color: INK }}>
      <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" stroke="#7B8196" strokeWidth="3" fill="none" /><path d="M15 15 l6 6" stroke="#7B8196" strokeWidth="3" strokeLinecap="round" /></svg>
      {typed}<span style={{ width: 2, height: 26, background: "#555", opacity: Math.floor(t * 3) % 2 }} />
    </div>
  );
};

export type Msg = { at: number; who: "user" | "bot" | "ai" | "typing" | "card"; text?: React.ReactNode; until?: number; title?: string; sub?: string };
export const bubble = (k: number): React.CSSProperties => ({ marginTop: 10, maxWidth: "86%", padding: "14px 18px", borderRadius: 22, fontSize: 21, fontWeight: 600, lineHeight: 1.32, transform: `translateY(${(1 - k) * 30}px) scale(${0.92 + 0.08 * k})`, opacity: Math.min(1, k * 1.5) });

/** A chat thread that fills from the bottom; typing bubbles vanish at `until`. */
export const Thread: React.FC<{ ms: Msg[]; accent: string; userBg?: string }> = ({ ms, accent, userBg }) => {
  const { t, pop } = useT();
  const shown = ms.filter((m) => t >= m.at && !(m.who === "typing" && t >= (m.until ?? 0)));
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 14px 16px", overflow: "hidden" }}>
      {shown.map((m, i) => {
        const k = pop(m.at, 13);
        const st = bubble(k);
        if (m.who === "user") return <div key={i} style={{ ...st, alignSelf: "flex-end", background: userBg ?? accent, color: userBg ? INK : "#fff", borderBottomRightRadius: 6 }}>{m.text}</div>;
        if (m.who === "typing") return <div key={i} style={{ ...st, alignSelf: "flex-start", background: "#fff", display: "flex", gap: 10, alignItems: "center" }}><Dots /></div>;
        if (m.who === "card") return (
          <div key={i} style={{ ...st, alignSelf: "stretch", maxWidth: "100%", background: "#EAFBF3", border: `2px solid ${GREEN}`, display: "flex", alignItems: "center", gap: 12 }}>
            <Check size={44} />
            <div><div style={{ fontWeight: 900, fontSize: 22, color: INK }}>{m.title}</div><div style={{ fontSize: 16, color: "#5B7A6B", fontWeight: 700 }}>{m.sub}</div></div>
          </div>
        );
        if (m.who === "ai") return (
          <div key={i} style={{ ...st, alignSelf: "flex-start", maxWidth: "96%", background: "transparent", color: INK, padding: "6px 2px" }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 800, fontSize: 17, color: PURPLE }}><Spark s={18} /> AI answer</div>
            <div style={{ marginTop: 8 }}>{m.text}</div>
          </div>
        );
        return <div key={i} style={{ ...st, alignSelf: "flex-start", background: "#fff", color: INK, borderBottomLeftRadius: 6 }}>{m.text}</div>;
      })}
    </div>
  );
};

export const BotHeader: React.FC<{ name: string }> = ({ name }) => (
  <div style={{ padding: "16px 18px", background: CHAR, color: "#fff", borderRadius: "30px 30px 0 0", display: "flex", alignItems: "center", gap: 10 }}>
    <BotFace size={44} />
    <div><div style={{ fontWeight: 900, fontSize: 20 }}>{name}</div><div style={{ fontSize: 14, fontWeight: 700, color: CYAN }}>● online · replies instantly</div></div>
  </div>
);

export const AskBar: React.FC<{ bg?: string }> = ({ bg = "#fff" }) => (
  <div style={{ margin: "0 14px 24px", height: 56, borderRadius: 28, background: bg, border: "2px solid #E2E6EE", display: "flex", alignItems: "center", padding: "0 20px", color: "#9AA2B4", fontSize: 18, fontWeight: 600 }}>Ask anything…</div>
);

/** Feature checklist rows that pop on their spoken word. */
export const Features: React.FC<{ rows: [React.ReactNode, string, string, number][] }> = ({ rows }) => {
  const { pop } = useT();
  return (
    <div style={{ padding: "6px 16px" }}>
      {rows.map(([icon, title, sub, at]) => {
        const k = pop(at - 0.08, 12);
        return (
          <div key={title} style={{ marginTop: 14, padding: "16px 16px", borderRadius: 22, background: k > 0.5 ? "#F0FBF5" : "#F5F6F9", display: "flex", alignItems: "center", gap: 14, transform: `scale(${0.94 + 0.06 * Math.min(1, k)})` }}>
            <div style={{ transform: `scale(${k})` }}>{icon}</div>
            <div style={{ flex: 1 }}><div style={{ fontWeight: 900, fontSize: 22, color: INK }}>{title}</div><div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 2 }}>{sub}</div></div>
            <div style={{ transform: `scale(${k})` }}><Check size={34} /></div>
          </div>
        );
      })}
    </div>
  );
};

export const SeoIcon: React.FC = () => (
  <svg width="44" height="44" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#2F80ED" /><circle cx="11" cy="11" r="5" stroke="#fff" strokeWidth="2.4" fill="none" /><path d="M15 15 l4 4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></svg>
);
export const AiIcon: React.FC = () => <div style={{ width: 44, height: 44, borderRadius: 22, background: "#F0ECFF", display: "grid", placeItems: "center" }}><Spark s={26} /></div>;

export const PhoneFrame: React.FC<{ since: number; out: number; children: React.ReactNode }> = ({ since, out, children }) => {
  const { pop } = useT();
  const k = pop(since, 15);
  const W = 480;
  return (
    <div style={{ position: "absolute", left: 540 - W / 2, top: 890, transform: `translateY(${(1 - k) * 1100 + out * 1200}px) rotate(${(1 - k) * 4}deg)` }}>
      <div style={{ width: W, height: W * 2.02, borderRadius: W * 0.13, background: "#151A2B", padding: W * 0.03, boxShadow: "0 40px 90px rgba(10,15,40,0.45), 0 10px 24px rgba(10,15,40,0.2)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: W * 0.105, overflow: "hidden", background: "#fff", fontFamily: "Inter, sans-serif" }}>
          {children}
          <div style={{ position: "absolute", top: W * 0.028, left: "50%", width: W * 0.28, height: W * 0.065, marginLeft: -W * 0.14, borderRadius: 99, background: "#151A2B" }} />
        </div>
      </div>
    </div>
  );
};

export const EndCard: React.FC<{ at: number; endCard: ReelProps["endCard"] }> = ({ at, endCard }) => {
  const { t, pop, frame } = useT();
  if (t < at) return null;
  const k = pop(at, 14);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1160, transform: `translateY(${(1 - k) * 700}px)`, background: "#fff", borderRadius: 48, padding: "50px 40px 44px", display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 40px 90px rgba(10,15,40,0.35)" }}>
      <Img src={staticFile(endCard.logo)} style={{ width: 580 }} />
      <div style={{ marginTop: 20, fontWeight: 600, fontSize: 34, color: "#5E5873", textAlign: "center" }}>{endCard.tagline}</div>
      <div style={{ marginTop: 32, padding: "24px 50px", borderRadius: 999, background: PURPLE, color: "#fff", fontWeight: 800, fontSize: 52, letterSpacing: -1, transform: `scale(${pop(at + 0.35, 11)}) translateY(${Math.sin(frame / 14) * 4}px)`, boxShadow: "0 24px 60px rgba(124,92,255,0.45)" }}>{endCard.cta}</div>
      <div style={{ marginTop: 24, fontWeight: 600, fontSize: 30, color: "#8A84A3" }}>{endCard.handle}</div>
    </div>
  );
};

/** Top-of-screen pill (counters, scoreboards). */
export const TopPill: React.FC<{ show: number; children: React.ReactNode; bg?: string }> = ({ show, children, bg = "rgba(255,255,255,0.94)" }) => {
  const { t, pop } = useT();
  if (t < show) return null;
  const k = pop(show, 13);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", transform: `translateY(${(1 - k) * -200}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 22px", borderRadius: 30, background: bg, boxShadow: "0 16px 40px rgba(0,0,0,0.22)" }}>{children}</div>
    </div>
  );
};

export { CYAN };
