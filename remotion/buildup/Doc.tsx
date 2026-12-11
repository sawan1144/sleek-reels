import { AbsoluteFill, Easing, Img, interpolate, staticFile } from "remotion";
import type { Caption } from "@remotion/captions";
import { loadFonts } from "../fonts";
import { clamp, inOut, useT } from "./kit";
import { Soundtrack, wordAt, type ReelProps } from "./parts";

/**
 * Documentary format (after the @hyperskalers study): dark void, one continuous camera that flies between
 * floating "sets" (no cuts), real interface objects, odometer numbers, small reveal-as-spoken captions with
 * highlighted key words, calm narrator over a constant music bed, share CTA.
 */
export type DocProps = ReelProps;

const BG = "#0A0A0C";
const ACC = "#8B7CFF"; // sleek purple accent
const GOLD = "#F5C451";
const TXT = "#E8E8EC";
const DIM = "#6B6B76";
const RED = "#FF5A5F";
const GREEN = "#3DDC97";

type Cam = [number, number, number];
const P = {
  phone: [0, 0], town: [0, 1700], burst: [1500, 1700], read: [1500, 0], old: [3000, 0],
  ads: [3000, 1700], math: [3000, 3400], loop: [1500, 3400], pitch: [0, 3400], share: [0, 5100],
} as const;

/* camera: keyframes; transitions dip the zoom so the move reads as a dolly over the void */
const flight = (keys: [number, Cam][], t: number): Cam => {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, c0] = keys[i], [t1, c1] = keys[i + 1];
  const k = inOut(Math.min(1, Math.max(0, (t - t0) / Math.max(0.001, t1 - t0))));
  const dist = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]);
  const dip = dist > 400 ? Math.sin(k * Math.PI) * Math.min(0.45, dist / 5000) : 0;
  return [c0[0] + (c1[0] - c0[0]) * k, c0[1] + (c1[1] - c0[1]) * k, (c0[2] + (c1[2] - c0[2]) * k) * (1 - dip)];
};

/* ---------- small building blocks ---------- */
const Card: React.FC<{ x: number; y: number; w: number; h?: number; k?: number; rot?: number; tilt?: number; glow?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, k = 1, rot = 0, tilt = 0, glow, children, style }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - (h ?? 0) / 2, width: w, height: h, transform: `perspective(1400px) rotateX(${tilt}deg) rotate(${rot}deg) scale(${0.85 + 0.15 * Math.min(1, k)}) translateY(${(1 - Math.min(1, k)) * 60}px)`, opacity: Math.min(1, k * 1.4),
    background: "linear-gradient(160deg, #1C1C22, #121216)", borderRadius: 28, border: "1px solid rgba(255,255,255,0.08)", boxShadow: `0 40px 90px rgba(0,0,0,0.65)${glow ? `, 0 0 60px ${glow}` : ""}`, color: TXT, fontFamily: "Inter, sans-serif", overflow: "hidden", ...style }}>
    {children}
  </div>
);

const Phone: React.FC<{ x: number; y: number; s?: number; k?: number; tilt?: number; children: React.ReactNode }> = ({ x, y, s = 1, k = 1, tilt = 0, children }) => {
  const W = 500 * s, H = 1010 * s;
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2, width: W, height: H, transform: `perspective(1600px) rotateY(${tilt}deg) scale(${0.85 + 0.15 * Math.min(1, k)})`, opacity: Math.min(1, k * 1.4) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 70 * s, background: "linear-gradient(145deg, #3A3A42, #141418)", padding: 14 * s, boxShadow: "0 60px 120px rgba(0,0,0,0.8), inset 0 0 0 2px rgba(255,255,255,0.08)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 58 * s, overflow: "hidden", background: "#0E0E12", fontFamily: "Inter, sans-serif" }}>
          {children}
          <div style={{ position: "absolute", top: 16 * s, left: "50%", width: 130 * s, height: 36 * s, marginLeft: -65 * s, borderRadius: 99, background: "#000" }} />
        </div>
      </div>
    </div>
  );
};

const Odo: React.FC<{ value: number; prefix?: string; size?: number; color?: string }> = ({ value, prefix = "", size = 96, color = TXT }) => (
  <span style={{ fontFamily: "Inter", fontWeight: 800, fontSize: size, color, letterSpacing: -2, fontVariantNumeric: "tabular-nums" }}>{prefix}{Math.round(value).toLocaleString("en-US")}</span>
);

const Spark: React.FC<{ s?: number }> = ({ s = 22 }) => <svg width={s} height={s} viewBox="-12 -12 24 24"><path d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6 Z" fill={ACC} /></svg>;

/* reveal-as-spoken caption: small, top, 2 lines; key words in a blue pill */
export const DocCaption: React.FC<{ words: Caption[]; until: number; hot: string[] }> = ({ words, until, hot }) => {
  const { t } = useT();
  if (t >= until) return null;
  const ms = t * 1000;
  // chunks: break after sentence punctuation or 6 words
  const chunks: number[][] = [];
  let cur: number[] = [];
  words.forEach((w, i) => { cur.push(i); if (/[.?!,]$/.test(w.text.trim()) && cur.length >= 3 || cur.length >= 6 || /[.?!]$/.test(w.text.trim())) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const ci = chunks.findIndex((c, k) => ms >= words[c[0]].startMs - 60 && ms < (chunks[k + 1] ? words[chunks[k + 1][0]].startMs - 60 : words[c[c.length - 1]].endMs + 500));
  if (ci < 0) return null;
  const shown = chunks[ci].filter((i) => ms >= words[i].startMs - 60);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: 210, textAlign: "center", fontFamily: "Inter", fontSize: 46, lineHeight: 1.3, fontWeight: 600, color: "#8E8E99", textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>
      {shown.map((i) => {
        const raw = words[i].text.trim();
        const key = raw.toLowerCase().replace(/[^\w$']/g, "");
        const isNow = i === shown[shown.length - 1];
        const isHot = hot.includes(key);
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 7px", color: isHot ? "#CFE0FF" : isNow ? "#FFFFFF" : "#B9B9C4", fontWeight: isHot || isNow ? 800 : 600,
            background: isHot ? "rgba(46,88,190,0.55)" : "transparent", border: isHot ? "2px solid rgba(120,160,255,0.7)" : "none", borderRadius: 8, padding: isHot ? "0 8px" : 0 }}>{raw}</span>
        );
      })}
    </div>
  );
};

/* ---------- the reel ---------- */
export const Doc: React.FC<DocProps> = ({ total, beats: b, words, voice, music, sfx, you, endCard }) => {
  loadFonts();
  const { t, fps, frame, pop, ramp } = useT();
  const w = wordAt(words);
  const a = {
    google: w("google"), ask: w("ask"), call: w("call", b.hook), mention: w("mention"),
    picture: w("picture"), twenty: w("twenty", b.picture), four: w("four"), three: w("three", b.picture), stars: w("fivestar") || w("five", b.picture), facebook: w("facebook"),
    bursts: w("bursts"), nine: w("nine", b.burst), opens: w("opens"), asks: w("asks"), best: w("best", b.burst), near: w("near", b.burst),
    seconds: w("seconds", b.answer), names: w("names"), not: w("not", b.answer), read: w("read", b.answer),
    drive: w("drive"), reads: w("reads"), websites: w("websites", b.reads), service: w("service", b.reads), reviews: w("reviews", b.reads), prices: w("prices"), hours: w("hours"),
    two: w("twopage") || w("two", b.empty), fourteen: w("fourteen"), nothing: w("nothing"), list: w("list", b.empty),
    everyone: w("everyone"), buys: w("buys"), ads: w("ads"), still: w("still"), same: w("same"), companies: w("companies", b.ads),
    say: w("say", b.math), fifteen: w("fifteen"), two2: w("two", b.math), week: w("week"), hundred: w("hundred", b.math), year: w("year", b.math),
    compounds: w("compounds"), review: w("review"), mention2: w("mention", b.loop), recommends: w("recommends"), harder: w("harder"), month: w("month"),
    fix: w("fix"), sleek: w("sleek"), build: w("build"), answers: w("answers"), assistant: w("assistant"), books: w("books"), nine2: w("nine", b.pitch),
    send: w("send"), plumbing: w("plumbing", b.cta), hvac: w("hvac"), roofing: w("roofing"), comment: w("comment"),
  };
  const cardAt = total - 3.2; // end card in the last few seconds (the CTA beat plays over the share scene first)
  const endK = pop(cardAt, 14);

  const at = (p: readonly number[], z = 1, dx = 0, dy = 0): Cam => [p[0] + dx, p[1] + dy, z];
  const keys: [number, Cam][] = [
    [0, at(P.phone, 1.44, 0, 120)], [a.ask, at(P.phone, 1.21, 0, 60)], [a.mention + 0.6, at(P.phone, 1.29, 0, 160)],
    [b.picture - 0.1, at(P.phone, 1.26, 0, 160)], [b.picture + 1.0, at(P.town, 1.03, 0, -80)], [a.four - 0.2, at(P.town, 1.32, 0, 60)], [a.facebook + 0.3, at(P.town, 1.44, 40, 220)],
    [b.burst - 0.1, at(P.town, 1.44, 40, 220)], [b.burst + 1.0, at(P.burst, 1.26)], [a.opens, at(P.burst, 1.32, 0, 80)],
    [a.asks, at(P.phone, 1.15, 0, 40)], [a.near + 0.4, at(P.phone, 1.21, 0, 80)], [b.answer, at(P.phone, 1.24, 0, 140)], [a.read + 0.6, at(P.phone, 1.31, 0, 200)],
    [b.reads - 0.1, at(P.phone, 1.31, 0, 200)], [b.reads + 1.0, at(P.read, 1.09)], [a.hours + 0.4, at(P.read, 1.21, 0, 60)],
    [b.empty - 0.1, at(P.read, 1.21, 0, 60)], [b.empty + 0.9, at(P.old, 1.15)], [a.list + 0.4, at(P.old, 1.26, 0, 80)],
    [b.ads - 0.1, at(P.old, 1.26, 0, 80)], [b.ads + 1.0, at(P.ads, 1.09)], [a.companies + 0.3, at(P.ads, 1.21, 0, 40)],
    [b.math - 0.1, at(P.ads, 1.21, 0, 40)], [b.math + 0.9, at(P.math, 1.15)], [a.year + 0.5, at(P.math, 1.29, 0, 60)],
    [b.loop - 0.1, at(P.math, 1.29, 0, 60)], [b.loop + 0.9, at(P.loop, 1.15)], [a.month + 0.4, at(P.loop, 1.26)],
    [b.pitch - 0.1, at(P.loop, 1.26)], [b.pitch + 0.9, at(P.pitch, 1.09)], [a.books + 0.4, at(P.pitch, 1.17, 0, 40)],
    [b.cta - 0.1, at(P.pitch, 1.17, 0, 40)], [b.cta + 0.9, at(P.share, 1.21, 0, 60)], [total, at(P.share, 1.29, 0, 80)],
  ];
  const [cx, cy, cz] = flight(keys, t);
  const [nx, ny] = flight(keys, t + 1 / fps);
  const speed = Math.hypot(nx - cx, ny - cy) * fps;
  const blur = Math.min(10, speed / 900);
  const drift = Math.sin(t * 0.6) * 6;

  const life = (from: number, to: number, d = 12) => pop(from - 0.08, d) * (1 - ramp(to - 0.2, to + 0.1));
  const vol = (f: number) => {
    const s = f / fps;
    return (music?.volume ?? 0) * interpolate(s, [0, 0.6, total - 1.2, total], [0, 1, 1, 0], clamp);
  };

  /* ---- phone: the AI answer (hook, burst and answer beats) ---- */
  const q1 = "best emergency plumber near me?";
  const typed = q1.slice(0, Math.floor(interpolate(t, [a.ask - 0.1, a.call + 0.3], [0, q1.length], clamp)));
  const answerK = pop(a.mention - 0.6, 13);
  const rivals = [["FlowRight Plumbing", "47 pages · 520 reviews"], ["PipeMasters", "31 pages · 388 reviews"], ["QuickFix Drains", "22 pages · 260 reviews"]];
  const srcK = pop(a.read - 0.1, 12);
  const missing = life(a.mention, b.picture);
  const phoneAI = (
    <Phone x={P.phone[0]} y={P.phone[1]} k={pop(0, 14)} tilt={Math.sin(t * 0.5) * 4}>
      <div style={{ padding: "84px 30px 0", display: "flex", alignItems: "center", gap: 12, color: TXT, fontWeight: 800, fontSize: 30 }}><Spark s={34} /> Ask AI</div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 180 }}>
        <div style={{ marginLeft: "auto", width: "fit-content", maxWidth: "88%", padding: "18px 22px", borderRadius: 26, background: "#24242C", color: TXT, fontSize: 30, fontWeight: 600 }}>{typed || " "}<span style={{ opacity: Math.floor(t * 3) % 2 }}>|</span></div>
        {answerK > 0.01 && (
          <div style={{ marginTop: 30, opacity: Math.min(1, answerK * 1.4), transform: `translateY(${(1 - answerK) * 30}px)` }}>
            <div style={{ display: "flex", gap: 10, alignItems: "center", color: ACC, fontWeight: 800, fontSize: 24 }}><Spark /> Top picks near you</div>
            {rivals.map(([n, src], i) => {
              const k = pop(a.mention - 0.5 + i * 0.12, 13);
              const glow = t >= a.names - 0.1 && t < b.reads ? Math.abs(Math.sin(t * 4 + i)) : 0;
              return (
                <div key={n} style={{ marginTop: 18, padding: "20px 22px", borderRadius: 22, background: "#17171C", border: `1px solid rgba(139,124,255,${0.15 + glow * 0.5})`, transform: `scale(${0.9 + 0.1 * Math.min(1, k)})`, opacity: Math.min(1, k) }}>
                  <div style={{ fontSize: 30, fontWeight: 800 }}>{i + 1}. {n}</div>
                  <div style={{ fontSize: 22, fontWeight: 600, color: GOLD, marginTop: 6 }}>★ 4.{7 - i}</div>
                  {srcK > 0.01 && <div style={{ marginTop: 10, display: "inline-block", fontSize: 20, fontWeight: 700, color: "#B8B0FF", background: "rgba(139,124,255,0.15)", borderRadius: 10, padding: "6px 12px", opacity: Math.min(1, srcK) }}>read: {src}</div>}
                </div>
              );
            })}
            {(missing > 0.01 || t >= a.read) && (
              <div style={{ marginTop: 22, padding: "18px 22px", borderRadius: 22, border: `2px dashed ${RED}`, color: RED, fontSize: 26, fontWeight: 800, opacity: Math.max(missing, t >= a.read ? 1 : 0) }}>✗ {you}: not mentioned</div>
            )}
          </div>
        )}
      </div>
    </Phone>
  );

  /* ---- town: aerial, then the shop and its stats ---- */
  const townK = pop(b.picture - 0.3, 14);
  const town = (
    <div style={{ position: "absolute", left: P.town[0] - 900, top: P.town[1] - 900, width: 1800, height: 1800, opacity: townK, transform: `perspective(1800px) rotateX(${interpolate(t, [b.picture, a.four], [50, 38], clamp)}deg)` }}>
      <svg width={1800} height={1800} viewBox="0 0 1800 1800">
        <rect width={1800} height={1800} fill="#101014" />
        {Array.from({ length: 14 }, (_, i) => <path key={`h${i}`} d={`M0 ${80 + i * 130 + Math.sin(i) * 30} C600 ${60 + i * 130} 1200 ${110 + i * 130} 1800 ${80 + i * 130 + Math.cos(i) * 30}`} stroke="#23232B" strokeWidth={i % 4 === 0 ? 22 : 10} fill="none" />)}
        {Array.from({ length: 12 }, (_, i) => <path key={`v${i}`} d={`M${100 + i * 150} 0 C${130 + i * 150} 600 ${70 + i * 150} 1200 ${100 + i * 150} 1800`} stroke="#23232B" strokeWidth={i % 3 === 0 ? 20 : 9} fill="none" />)}
        {Array.from({ length: 260 }, (_, i) => <rect key={`b${i}`} x={(i * 97) % 1760 + 10} y={(i * 151) % 1760 + 10} width={26 + (i % 3) * 6} height={22 + (i % 4) * 5} rx={3} fill={i % 9 === 0 ? "#2A2A33" : "#1A1A20"} />)}
        <path d="M100 1600 C500 1300 700 1100 900 900" stroke={ACC} strokeWidth={8} fill="none" strokeDasharray="1400" strokeDashoffset={1400 * (1 - ramp(b.picture + 0.2, b.picture + 1.6))} opacity={0.8} />
        <circle cx={900} cy={900} r={30 + Math.sin(t * 4) * 6} fill={ACC} opacity={0.35} /><circle cx={900} cy={900} r={14} fill={ACC} />
      </svg>
    </div>
  );
  const shopK = pop(a.twenty - 0.2, 13);
  const yearsN = interpolate(t, [a.twenty - 0.1, a.twenty + 0.6], [0, 20], clamp);
  const shop = shopK > 0.01 && (
    <Card x={P.town[0] + 120} y={P.town[1] + 220} w={760} k={shopK} style={{ padding: 34 }} glow="rgba(139,124,255,0.15)">
      <div style={{ fontSize: 22, color: DIM, fontWeight: 700, letterSpacing: 3 }}>LOCAL PLUMBING CO.</div>
      <div style={{ fontSize: 50, fontWeight: 800, marginTop: 6 }}>{you}</div>
      <div style={{ display: "flex", gap: 40, marginTop: 26, alignItems: "flex-end" }}>
        <div><Odo value={yearsN} size={84} /><div style={{ color: DIM, fontWeight: 700, fontSize: 22 }}>YEARS</div></div>
        <div style={{ display: "flex", gap: 10 }}>{[0, 1, 2, 3].map((i) => { const k = pop(a.four - 0.05 + i * 0.1, 12); return <svg key={i} width={84} height={52} viewBox="0 0 84 52" style={{ transform: `scale(${Math.min(1, k)})`, opacity: Math.min(1, k) }}><rect x={2} y={8} width={56} height={34} rx={5} fill="#E9E9EF" /><path d="M58 16 h14 l10 12 v14 h-24 z" fill="#D5D5DD" /><circle cx={18} cy={44} r={7} fill="#2A2A33" /><circle cx={66} cy={44} r={7} fill="#2A2A33" /></svg>; })}</div>
      </div>
      {t >= a.three - 0.1 && (
        <div style={{ marginTop: 28, padding: "20px 22px", borderRadius: 20, background: "#16161B", display: "flex", alignItems: "center", gap: 16, transform: `scale(${0.9 + 0.1 * Math.min(1, pop(a.three - 0.1, 12))})` }}>
          <span style={{ color: GOLD, fontSize: 34, fontWeight: 800 }}>★★★★★</span>
          <Odo value={interpolate(t, [a.three, a.stars + 0.5], [0, 300], clamp)} size={44} /><span style={{ color: DIM, fontSize: 24, fontWeight: 700 }}>reviews</span>
          {t >= a.facebook - 0.1 && <span style={{ marginLeft: "auto", fontSize: 20, fontWeight: 800, color: "#9DB8FF", background: "rgba(66,103,178,0.25)", padding: "8px 12px", borderRadius: 10 }}>social page only</span>}
        </div>
      )}
    </Card>
  );

  /* ---- burst: 9 PM ---- */
  const burstK = pop(b.burst - 0.2, 13);
  const burst = burstK > 0.01 && (
    <>
      <Card x={P.burst[0]} y={P.burst[1] - 260} w={520} k={pop(b.burst + 0.3, 12)} style={{ padding: "26px 0", textAlign: "center" }} glow="rgba(255,90,95,0.18)">
        <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -4, color: TXT, fontVariantNumeric: "tabular-nums" }}>9:00<span style={{ fontSize: 50, color: DIM }}> PM</span></div>
      </Card>
      <div style={{ position: "absolute", left: P.burst[0] - 340, top: P.burst[1] - 60, width: 680, height: 520, opacity: Math.min(1, burstK) }}>
        <svg width={680} height={520} viewBox="0 0 680 520">
          <path d="M60 220 L340 40 L620 220 V500 H60 Z" fill="#17171C" stroke="#2A2A33" strokeWidth={4} />
          <rect x={120} y={300} width={140} height={110} rx={8} fill="#F5C45133" /><rect x={420} y={300} width={140} height={110} rx={8} fill="#F5C45122" />
          <path d="M100 250 H580" stroke="#5C6577" strokeWidth={12} />
          {Array.from({ length: 18 }, (_, i) => { const q = (t * 1.8 + i / 18) % 1, side = i % 2 ? 1 : -1; return <circle key={i} cx={340 + side * q * 160} cy={250 + q * q * 240} r={9 - q * 4} fill="#5AA9F0" opacity={0.9 - q * 0.5} />; })}
        </svg>
      </div>
    </>
  );

  /* ---- reads: AI scanning pages ---- */
  const pages: [string, string, number][] = [["Website", "Emergency plumbing · 24/7", a.websites], ["Service pages", "Water heaters · Drains · Leaks", a.service], ["Reviews", "★ 4.8 · 412 reviews", a.reviews], ["Prices", "Call-out from $89", a.prices], ["Opening hours", "Open now · 24/7", a.hours]];
  const scanY = ((t * 0.9) % 1) * 1100 - 550;
  const reads = pop(b.reads - 0.2, 13) > 0.01 && (
    <>
      {pages.map(([title, sub, at2], i) => {
        const k = pop(b.reads + 0.2 + i * 0.12, 12);
        const lit = t >= at2 - 0.05;
        return (
          <Card key={title} x={P.read[0] + (i % 2 ? 150 : -150)} y={P.read[1] - 520 + i * 250} w={620} k={k} rot={(i % 2 ? 1 : -1) * 2} glow={lit ? "rgba(139,124,255,0.35)" : undefined} style={{ padding: "26px 30px" }}>
            <div style={{ fontSize: 22, color: lit ? ACC : DIM, fontWeight: 800, letterSpacing: 2 }}>{title.toUpperCase()}</div>
            <div style={{ fontSize: 34, fontWeight: 800, marginTop: 6 }}>{sub}</div>
            {[0, 1].map((l) => <div key={l} style={{ marginTop: 12, height: 10, width: `${80 - l * 25}%`, borderRadius: 5, background: lit ? "rgba(139,124,255,0.45)" : "#24242C" }} />)}
          </Card>
        );
      })}
      {t >= b.reads && t < b.empty && <div style={{ position: "absolute", left: P.read[0] - 520, width: 1040, top: P.read[1] + scanY, height: 4, background: `linear-gradient(90deg, transparent, ${ACC}, transparent)`, boxShadow: `0 0 30px ${ACC}` }} />}
    </>
  );

  /* ---- old site: nothing to read ---- */
  const oldK = pop(b.empty - 0.2, 13);
  const old = oldK > 0.01 && (
    <>
      <Card x={P.old[0]} y={P.old[1] - 120} w={640} h={640} k={oldK} style={{ background: "#2A2925", padding: 26 }} rot={-3}>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 30, color: "#B9B4A8" }}>~ {you} ~</div>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 18, color: "#8A857A", marginTop: 8 }}>Home | Contact · © 2014</div>
        <div style={{ marginTop: 30, height: 240, background: "#38362F", display: "grid", placeItems: "center", color: "#6E6A60", fontSize: 22 }}>[ image not found ]</div>
        {[0, 1, 2].map((l) => <div key={l} style={{ marginTop: 16, height: 8, width: `${70 - l * 18}%`, background: "#45423A" }} />)}
        <div style={{ position: "absolute", left: 0, right: 0, top: ((t * 1.2) % 1) * 640, height: 4, background: `linear-gradient(90deg, transparent, ${ACC}, transparent)`, opacity: t < a.list ? 1 : 0 }} />
      </Card>
      <Card x={P.old[0]} y={P.old[1] + 340} w={520} k={pop(a.nothing - 0.1, 12)} style={{ padding: "22px 28px", textAlign: "center" }}>
        <div style={{ fontSize: 26, color: DIM, fontWeight: 700 }}>pages AI could read</div>
        <Odo value={interpolate(t, [a.nothing, a.nothing + 0.6], [47, 2], clamp)} size={110} color={RED} />
      </Card>
      {(() => { const k = pop(a.list - 0.1, 9); return k > 0.01 && <div style={{ position: "absolute", left: P.old[0] - 260, top: P.old[1] - 200, width: 520, textAlign: "center", padding: "16px 0", border: `6px solid ${RED}`, borderRadius: 16, color: RED, fontFamily: "Inter", fontWeight: 900, fontSize: 52, letterSpacing: 3, transform: `rotate(-10deg) scale(${2.1 - 1.1 * Math.min(1, k)})`, opacity: Math.min(1, k), background: "rgba(10,10,12,0.7)" }}>NOT ON THE LIST</div>; })()}
    </>
  );

  /* ---- ads: more spend, same three names ---- */
  const adsK = pop(b.ads - 0.2, 13);
  const spent = interpolate(t, [a.buys, a.still + 0.4], [0, 2400], clamp);
  const ads = adsK > 0.01 && (
    <>
      {Array.from({ length: 7 }, (_, i) => {
        const k = pop(b.ads + 0.35 + i * 0.1, 12);
        return (
          <Card key={i} x={P.ads[0] - 260 + (i % 3) * 260} y={P.ads[1] - 560 + Math.floor(i / 3) * 230} w={240} k={k} rot={(i % 2 ? 1 : -1) * 4} style={{ padding: 18 }}>
            <div style={{ fontSize: 16, color: GOLD, fontWeight: 800 }}>SPONSORED</div>
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>Fast plumbing!</div>
            <div style={{ marginTop: 10, height: 50, borderRadius: 10, background: "#24242C" }} />
          </Card>
        );
      })}
      <Card x={P.ads[0]} y={P.ads[1] + 170} w={560} k={pop(b.ads + 0.8, 12)} style={{ padding: "22px 28px", textAlign: "center" }}>
        <div style={{ fontSize: 24, color: DIM, fontWeight: 700 }}>ad spend / month</div>
        <Odo value={spent} prefix="$" size={96} color={GOLD} />
      </Card>
      <Card x={P.ads[0]} y={P.ads[1] + 470} w={640} k={pop(a.still - 0.1, 12)} style={{ padding: "22px 26px" }} glow="rgba(139,124,255,0.25)">
        <div style={{ display: "flex", gap: 10, alignItems: "center", color: ACC, fontWeight: 800, fontSize: 22 }}><Spark /> still recommends</div>
        <div style={{ fontSize: 30, fontWeight: 800, marginTop: 8 }}>FlowRight · PipeMasters · QuickFix</div>
      </Card>
    </>
  );

  /* ---- math: the cost ---- */
  const mathK = pop(b.math - 0.2, 13);
  const total$ = interpolate(t, [a.year - 1.0, a.year + 0.3], [0, 156000], { ...clamp, easing: Easing.out(Easing.cubic) });
  const stacks = Math.floor(interpolate(t, [a.year - 1.0, a.year + 0.6], [0, 12], clamp));
  const math = mathK > 0.01 && (
    <>
      <div style={{ position: "absolute", left: P.math[0] - 480, top: P.math[1] - 330, width: 960, display: "flex", justifyContent: "center", gap: 26, alignItems: "baseline", fontFamily: "Inter", color: TXT }}>
        {[[a.fifteen, "$1,500", "per job"], [a.two2, "× 2", "a week"], [a.week + 0.3, "× 52", "weeks"]].map(([at2, v, l], i) => {
          const k = pop(b.math + 0.3 + i * 0.12, 12), lit = t >= (at2 as number) - 0.1;
          return <div key={i} style={{ textAlign: "center", opacity: Math.min(1, k) * (lit ? 1 : 0.3), transform: `translateY(${(1 - Math.min(1, k)) * 40}px) scale(${lit ? 1 + 0.12 * Math.exp(-(t - (at2 as number)) * 5) : 1})` }}><div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2 }}>{v}</div><div style={{ fontSize: 24, color: DIM, fontWeight: 700 }}>{l}</div></div>;
        })}
      </div>
      <div style={{ position: "absolute", left: P.math[0] - 480, top: P.math[1] - 110, width: 960, textAlign: "center", opacity: Math.min(1, pop(b.math + 0.6, 12)) }}>
        <Odo value={total$} prefix="$" size={150} color={GOLD} />
        <div style={{ fontSize: 30, color: DIM, fontWeight: 700 }}>a year, to someone else</div>
      </div>
      <div style={{ position: "absolute", left: P.math[0] - 330, top: P.math[1] + 150, width: 660, height: 380 }}>
        {Array.from({ length: stacks }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: 60 + (i % 4) * 150, bottom: Math.floor(i / 4) * 92, width: 140, height: 84, borderRadius: 8, background: "linear-gradient(180deg, #CFE3C4, #8FAF85)", boxShadow: "0 10px 20px rgba(0,0,0,0.5), inset 0 -10px 0 rgba(0,0,0,0.12)", border: "2px solid #6E8F64" }}>
            <div style={{ margin: "26px auto 0", width: 46, height: 30, borderRadius: 6, border: "3px solid #6E8F64" }} />
          </div>
        ))}
      </div>
    </>
  );

  /* ---- loop: it compounds ---- */
  const loopK = pop(b.loop - 0.2, 13);
  const nodes: [string, number][] = [["Job won", a.compounds], ["New review", a.review], ["New mention", a.mention2], ["AI recommends", a.recommends]];
  const spin = t * 40;
  const loop = loopK > 0.01 && (
    <>
      <svg style={{ position: "absolute", left: P.loop[0] - 420, top: P.loop[1] - 520, overflow: "visible" }} width={840} height={840} viewBox="-420 -420 840 840">
        <circle r={300} fill="none" stroke="#24242C" strokeWidth={6} />
        <circle r={300} fill="none" stroke={ACC} strokeWidth={6} strokeDasharray={`${300 * 2 * Math.PI * ramp(a.compounds, a.recommends + 0.4)} 9999`} transform="rotate(-90)" />
        <g transform={`rotate(${spin})`}>{[0, 1, 2, 3].map((i) => <path key={i} d="M0 -312 l14 12 l-14 12 z" fill={ACC} transform={`rotate(${i * 90 + 45})`} />)}</g>
      </svg>
      {nodes.map(([label, at2], i) => {
        const ang = -Math.PI / 2 + (i * Math.PI) / 2, k = pop(b.loop + 0.3 + i * 0.12, 12);
        return <Card key={label} x={P.loop[0] + Math.cos(ang) * 300} y={P.loop[1] - 100 + Math.sin(ang) * 300} w={300} k={k} style={{ padding: "18px 0", textAlign: "center", fontSize: 30, fontWeight: 800 }} glow={t >= at2 ? "rgba(139,124,255,0.3)" : undefined}>{label}</Card>;
      })}
      <Card x={P.loop[0]} y={P.loop[1] - 100} w={260} k={pop(a.compounds, 12)} style={{ padding: "16px 0", textAlign: "center" }}>
        <div style={{ fontSize: 20, color: DIM, fontWeight: 700 }}>their lead</div>
        <Odo value={interpolate(t, [a.compounds, a.month + 0.5], [3, 41], clamp)} prefix="×" size={70} color={ACC} />
      </Card>
      <Card x={P.loop[0]} y={P.loop[1] + 400} w={620} k={pop(a.harder - 0.1, 12)} style={{ padding: "20px 26px", textAlign: "center", fontSize: 32, fontWeight: 800 }}>
        harder to get on, every month you wait
      </Card>
    </>
  );

  /* ---- pitch: what we build ---- */
  const pitchK = pop(b.pitch - 0.2, 13);
  const pitch = pitchK > 0.01 && (
    <>
      <div style={{ position: "absolute", left: P.pitch[0] - 360, top: P.pitch[1] - 610, width: 720, textAlign: "center", opacity: Math.min(1, pop(b.pitch + 0.2, 12)) }}>
        <Img src={staticFile(endCard.logo)} style={{ width: 460, filter: "invert(1)" }} />
      </div>
      {[["Service pages", 0], ["Reviews on-site", 1], ["Prices & hours", 2], ["Structured for AI", 3]].map(([l, i]) => {
        const k = pop(Math.min(a.build + 0.1, b.pitch + 0.9) + (i as number) * 0.15, 12);
        return <Card key={l as string} x={P.pitch[0] - 250 + ((i as number) % 2) * 500} y={P.pitch[1] - 420 + Math.floor((i as number) / 2) * 130} w={440} k={k} style={{ padding: "18px 22px", fontSize: 28, fontWeight: 800 }} glow="rgba(61,220,151,0.18)"><span style={{ color: GREEN }}>✓ </span>{l}</Card>;
      })}
      <Phone x={P.pitch[0] - 230} y={P.pitch[1] + 260} s={0.62} k={pop(Math.min(a.answers - 0.2, b.pitch + 1.6), 12)}>
        <div style={{ padding: "62px 20px 0", display: "flex", alignItems: "center", gap: 8, color: TXT, fontWeight: 800, fontSize: 20 }}><Spark /> Top picks near you</div>
        {[you, "FlowRight Plumbing", "PipeMasters"].map((n, i) => (
          <div key={n} style={{ margin: "14px 16px 0", padding: "14px 16px", borderRadius: 16, background: i === 0 ? "rgba(61,220,151,0.15)" : "#17171C", border: i === 0 ? `2px solid ${GREEN}` : "1px solid #24242C", color: TXT, fontSize: 21, fontWeight: 800 }}>{i + 1}. {n}</div>
        ))}
      </Phone>
      <Phone x={P.pitch[0] + 230} y={P.pitch[1] + 260} s={0.62} k={pop(Math.min(a.assistant - 0.2, b.pitch + 1.9), 12)}>
        <div style={{ padding: "62px 20px 0", color: TXT, fontWeight: 800, fontSize: 20 }}>AI assistant · 9:02 PM</div>
        <div style={{ margin: "16px", padding: "14px 16px", borderRadius: 16, background: "#24242C", color: TXT, fontSize: 19, fontWeight: 600 }}>Pipe burst, need someone tonight!</div>
        {t >= a.books - 0.1 && <div style={{ margin: "0 16px", padding: "16px", borderRadius: 16, background: "rgba(61,220,151,0.15)", border: `2px solid ${GREEN}`, color: TXT, fontSize: 20, fontWeight: 800, transform: `scale(${pop(a.books - 0.1, 11)})` }}>✓ Booked · 9:40 PM tonight</div>}
      </Phone>
    </>
  );

  /* ---- share: send this to someone who owns... ---- */
  const shareK = pop(b.cta - 0.2, 13);
  const contacts: [string, string, number][] = [["Mike", "Plumbing", a.plumbing], ["Dana", "HVAC", a.hvac], ["Tom", "Roofing", a.roofing]];
  const share = shareK > 0.01 && (
    <Phone x={P.share[0]} y={P.share[1]} k={shareK}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 300, background: "#1A1A20", borderRadius: "36px 36px 0 0", padding: "34px 28px" }}>
        <div style={{ color: TXT, fontSize: 30, fontWeight: 800 }}>Send to</div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 30 }}>
          {contacts.map(([n, trade, at2]) => {
            const sent = t >= at2;
            return (
              <div key={n} style={{ textAlign: "center", width: 130, position: "relative" }}>
                <div style={{ width: 110, height: 110, margin: "0 auto", borderRadius: 55, background: sent ? ACC : "#2A2A33", display: "grid", placeItems: "center", color: "#fff", fontSize: 42, fontWeight: 800, transform: `scale(${sent ? 1 + 0.15 * Math.exp(-(t - at2) * 6) : 1})` }}>{sent ? "✓" : n[0]}</div>
                <div style={{ color: TXT, fontSize: 24, fontWeight: 800, marginTop: 12 }}>{n}</div>
                <div style={{ color: DIM, fontSize: 19, fontWeight: 700 }}>{trade} owner</div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 50, padding: "22px 0", textAlign: "center", borderRadius: 20, background: ACC, color: "#fff", fontSize: 28, fontWeight: 800 }}>Send</div>
      </div>
    </Phone>
  );

  return (
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <Soundtrack voice={voice} music={music} sfx={sfx} vol={vol} />
      {/* void floor: faint dot grid that moves with the camera for parallax */}
      <div style={{ position: "absolute", inset: -200, backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1.5px, transparent 1.5px)", backgroundSize: "60px 60px", backgroundPosition: `${-cx * 0.35 * cz}px ${-cy * 0.35 * cz}px` }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, filter: blur > 0.6 ? `blur(${blur}px)` : undefined }}>
        <div style={{ position: "absolute", left: 540, top: 1000 + drift, transform: `scale(${cz}) translate(${-cx}px, ${-cy}px)`, transformOrigin: "0 0" }}>
          {town}
          {shop}
          {burst}
          {phoneAI}
          {reads}
          {old}
          {ads}
          {math}
          {loop}
          {pitch}
          {share}
        </div>
      </div>
      {/* lighting: top glow + heavy vignette + grain */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 55%, rgba(139,124,255,0.07), transparent 60%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 52%, transparent 45%, rgba(0,0,0,0.85) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, transparent 18%, transparent 82%, rgba(0,0,0,0.8) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.12 }}>
        <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 7} /></filter>
        <rect width={1080} height={1920} filter="url(#g)" />
      </svg>

      <DocCaption words={words} until={cardAt} hot={["chatgpt", "mention", "twenty", "four", "facebook", "nine", "three", "read", "reads", "nothing", "list", "ads", "same", "fifteen", "week", "year", "compounds", "harder", "sleek", "assistant", "send", "ai"]} />

      {t >= cardAt && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1180, transform: `translateY(${(1 - endK) * 600}px)`, opacity: Math.min(1, endK * 1.4), background: "linear-gradient(160deg, #1C1C22, #121216)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 40, padding: "46px 40px", display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 40px 90px rgba(0,0,0,0.7)" }}>
          <Img src={staticFile(endCard.logo)} style={{ width: 520, filter: "invert(1)" }} />
          <div style={{ marginTop: 18, fontFamily: "Inter", fontWeight: 600, fontSize: 32, color: "#A9A9B6", textAlign: "center" }}>{endCard.tagline}</div>
          <div style={{ marginTop: 28, padding: "22px 50px", borderRadius: 999, background: ACC, color: "#fff", fontFamily: "Inter", fontWeight: 800, fontSize: 48 }}>{endCard.cta}</div>
          <div style={{ marginTop: 20, fontFamily: "Inter", fontWeight: 600, fontSize: 28, color: "#77778A" }}>{endCard.handle}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
