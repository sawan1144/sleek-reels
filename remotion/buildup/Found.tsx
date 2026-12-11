import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile } from "remotion";
import type { Caption } from "@remotion/captions";
import { loadFonts } from "../fonts";
import { BotFace, Bubble, Bush, CHAR, Check, clamp, Cloud, clean, CYAN, GOLD, GradDefs, GREEN, hg, INK, inOut, OneWord, Palm, Person, RED, rg, Robot, shade, Tree, useT, vg, type Brand, type PersonProps } from "./kit";
import { House, Skyline, type Anchors } from "./Steal";

/**
 * "ChatGPT just sent your next customer to the mechanic across the street."
 * Offer: SEO (near-me searches) + AI search visibility + website with an AI assistant.
 */
export type FoundProps = {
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

const MILLER: Brand = { main: "#1F4E79", dark: "#143656", accent: "#F5B841", wall: "#E9EEF3", wain: "#33404F" };
const TURBO: Brand = { main: "#E4572E", dark: "#A8381A", accent: "#FFFFFF", wall: "#F4EFEA", wain: "#3A3F4A" };
const PURPLE = "#7C5CFF";

/* ---------------- art ---------------- */

export const Car: React.FC<{ x: number; y: number; s: number; c: string; t: number; shake?: number; smoke?: number; flip?: boolean }> = ({ x, y, s, c, t, shake = 0, smoke = 0, flip }) => {
  const jx = shake * Math.sin(t * 61) * 5, jy = shake * Math.abs(Math.sin(t * 47)) * -6, rot = shake * Math.sin(t * 37) * 1.5;
  return (
    <g transform={`translate(${x + jx} ${y + jy}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={360} cy={-2} rx={380} ry={16} fill="#000" opacity={0.22} />
      <path d="M10 -44 Q6 -100 52 -110 L180 -122 Q240 -196 344 -204 L476 -202 Q548 -194 606 -128 L692 -112 Q724 -102 724 -64 L718 -40 Q712 -30 690 -30 L22 -30 Q10 -32 10 -44 Z" fill={vg(c, 0.22, -0.28)} />
      <path d="M40 -98 L700 -98" stroke="#fff" strokeOpacity={0.35} strokeWidth={6} strokeLinecap="round" />
      <path d="M200 -124 Q250 -186 346 -192 L470 -190 Q530 -184 580 -128 Z" fill={vg("#1C2433", 0.18, -0.05)} />
      <path d="M396 -191 L388 -126" stroke={c} strokeWidth={9} />
      <path d="M260 -130 L320 -186 L346 -186 L288 -130 Z M430 -130 L478 -186 L494 -186 L448 -130 Z" fill="#fff" opacity={0.22} />
      <path d="M384 -124 L388 -40 M240 -110 L236 -40" stroke="#000" strokeOpacity={0.18} strokeWidth={3} />
      <path d="M690 -96 L722 -90 L720 -74 L686 -78 Z" fill="#FFF3C4" /><path d="M10 -90 L28 -96 L30 -70 L12 -66 Z" fill="#FF4D5E" />
      {[150, 590].map((wx) => (
        <g key={wx} transform={`translate(${wx} -40)`}>
          <circle r={66} fill="#1A1C22" opacity={0.6} />
          <circle r={58} fill={rg("#2A2D35")} />
          <circle r={38} fill={rg("#C9D0DA")} />
          {[0, 72, 144, 216, 288].map((a) => <rect key={a} x={-5} y={-34} width={10} height={28} rx={4} fill="#8C94A3" transform={`rotate(${a})`} />)}
          <circle r={9} fill="#5C6577" />
        </g>
      ))}
      {smoke > 0.01 && [0, 1, 2, 3, 4].map((i) => {
        const q = (t * 0.8 + i / 5) % 1;
        return <circle key={i} cx={720 + q * 90} cy={-70 - q * 160} r={22 + q * 46} fill="#8A8F99" opacity={smoke * (1 - q) * 0.55} />;
      })}
    </g>
  );
};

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

const Pin: React.FC<{ x: number; y: number; k: number; c: string; label: string }> = ({ x, y, k, c, label }) => k > 0.01 ? (
  <g transform={`translate(${x} ${y}) scale(${k})`} filter="url(#soft)">
    <path d="M0 0 C-30 -40 -52 -62 -52 -92 A52 52 0 0 1 52 -92 C52 -62 30 -40 0 0 Z" fill={c} />
    <circle cx={0} cy={-92} r={32} fill="#fff" />
    <text x={0} y={-80} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill={c}>{label}</text>
  </g>
) : null;

/* One garage (local x 0..700). */
const Garage: React.FC<{
  ox: number; name: string; b: Brand; t: number; build: (d: number) => number; owner: React.ReactNode; badge?: React.ReactNode;
  car: { c: string; k: number } | null; lift: number; checker?: boolean;
}> = ({ ox, name, b, t, build, owner, badge, car, lift, checker }) => {
  const k0 = build(0);
  return (
    <g transform={`translate(${ox} 0)`}>
      <g transform={`translate(350 1000) scale(1 ${0.2 + 0.8 * k0}) translate(-350 -1000)`}>
        <rect x={0} y={470} width={700} height={530} fill={vg(b.wall, 0.04, -0.08)} />
        <rect x={0} y={820} width={700} height={165} fill={vg(b.wain, 0.06, -0.1)} />
        <rect x={0} y={814} width={700} height={10} fill={vg(b.main, 0.2, -0.15)} />
        <rect x={0} y={985} width={700} height={15} fill="url(#hazard)" />
        <rect x={0} y={470} width={700} height={40} fill="url(#ceilShade)" />
        {/* pegboard with tools */}
        <g transform="translate(40 560)" filter="url(#soft)">
          <rect x={0} y={0} width={200} height={150} rx={8} fill={vg("#C9A27A", 0.1, -0.1)} />
          <rect x={0} y={0} width={200} height={150} rx={8} fill="url(#peg)" />
          <path d="M30 24 l14 0 l0 70 a10 10 0 1 1 -14 0 z" fill="#8C94A3" />
          <path d="M80 30 h40 v16 h-14 v70 h-12 v-70 h-14 z" fill="#5C6577" />
          <path d="M150 22 l10 0 l0 50 l6 0 l0 50 l-22 0 l0 -50 l6 0 z" fill={b.main} />
        </g>
        {/* tyre stack */}
        {[0, 1, 2].map((i) => <g key={i}><ellipse cx={300} cy={960 - i * 34} rx={52} ry={22} fill={rg("#2A2D35")} /><ellipse cx={300} cy={960 - i * 34} rx={24} ry={9} fill="#555B66" /></g>)}
        {/* window */}
        <g filter="url(#soft)">
          <rect x={290} y={560} width={150} height={120} rx={8} fill="#fff" />
          <rect x={300} y={570} width={130} height={100} fill="#BFE3F5" />
          <path d="M320 660 L370 570 L390 570 L340 660 Z" fill="#fff" opacity={0.35} />
        </g>
        {/* lift posts */}
        {[400, 680].map((x) => <rect key={x} x={x - 9} y={600} width={18} height={385} fill={vg("#F5B841", 0.15, -0.15)} />)}
      </g>
      {/* car on the lift */}
      {car && car.k > 0.01 && (
        <g>
          <rect x={410} y={960 - lift * 110} width={262} height={10} fill="#5C6577" />
          <Car x={390} y={960 - lift * 110} s={0.42 * Math.min(1, car.k)} c={car.c} t={t} />
        </g>
      )}
      {owner}
      {/* roll-up door, pillars, beam, sign */}
      <g opacity={build(0.1)}>
        <rect x={-10} y={440} width={720} height={60} fill={vg(shade(b.main, 0.5), 0.1, -0.1)} />
        {[452, 466, 480, 494].map((y) => <rect key={y} x={-10} y={y} width={720} height={3} fill="#000" opacity={0.12} />)}
      </g>
      <rect x={-30} y={430} width={36} height={570} fill={hg("#C8CED6")} />
      <rect x={694} y={430} width={36} height={570} fill={hg("#C8CED6")} />
      <g opacity={build(0.1)}>
        <rect x={-34} y={410} width={768} height={34} fill={checker ? "url(#flag)" : vg(b.main, 0.1, -0.1)} />
        <rect x={-34} y={440} width={768} height={6} fill="#000" opacity={0.15} />
      </g>
      <g transform={`translate(350 ${352 - (1 - build(0.15)) * 260})`} filter="url(#soft)">
        <rect x={-130} y={30} width={6} height={30} fill={INK} /><rect x={124} y={30} width={6} height={30} fill={INK} />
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

const Spark: React.FC<{ s?: number; c?: string }> = ({ s = 22, c = PURPLE }) => (
  <svg width={s} height={s} viewBox="-12 -12 24 24"><path d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6 Z" fill={c} /></svg>
);

const Screen: React.FC<{ kind: string; a: Anchors; you: string; rival: string; domain: string }> = ({ kind, a, you, rival, domain }) => {
  const { t, pop } = useT();
  const ring = (at: number, c: string) => { const q = interpolate(t, [at, at + 0.45], [0, 1], clamp); return q > 0 && q < 1 ? <div style={{ position: "absolute", inset: -10, borderRadius: 22, border: `4px solid ${c}`, transform: `scale(${0.9 + q * 0.15})`, opacity: 1 - q }} /> : null; };
  const bubbleStyle = (k: number): React.CSSProperties => ({ marginTop: 10, maxWidth: "86%", padding: "14px 18px", borderRadius: 22, fontSize: 21, fontWeight: 600, lineHeight: 1.32, transform: `translateY(${(1 - k) * 30}px) scale(${0.92 + 0.08 * k})`, opacity: Math.min(1, k * 1.5) });
  const dots = <div style={{ display: "flex", gap: 6 }}>{[0, 1, 2].map((d) => <span key={d} style={{ width: 10, height: 10, borderRadius: 9, background: "#9AA2B4", opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 8 + d)) }} />)}</div>;

  if (kind === "google") {
    const query = "best mechanic near me";
    const typed = query.slice(0, Math.floor(interpolate(t, [a.googles - 0.05, a.near + 0.3], [0, query.length], clamp)));
    const page = t >= a.page ? 4 : t >= a.yours ? Math.min(4, 2 + Math.floor((t - a.yours) / Math.max(0.12, (a.page - a.yours) / 2))) : 1;
    const rows: [string, string, string, boolean][] = [[rival, "★ 4.6", "Website · Book online · Open Sat", true], ["QuickLube Express", "★ 4.3", "Website · Oil & tyres", false], ["AutoPro Service", "★ 4.1", "Website · Open Sat", false]];
    const p4 = pop(a.four - 0.1, 12);
    return (
      <div style={{ height: "100%", background: "#F3F5F9", position: "relative", overflow: "hidden" }}>
        <div style={{ padding: "64px 18px 0" }}>
          <div style={{ height: 60, borderRadius: 30, background: "#fff", boxShadow: "0 4px 16px rgba(20,30,60,0.1)", display: "flex", alignItems: "center", gap: 12, padding: "0 20px", fontSize: 22, fontWeight: 700, color: INK }}>
            <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" stroke="#7B8196" strokeWidth="3" fill="none" /><path d="M15 15 l6 6" stroke="#7B8196" strokeWidth="3" strokeLinecap="round" /></svg>
            {typed}<span style={{ width: 2, height: 26, background: "#555", opacity: Math.floor(t * 3) % 2 }} />
          </div>
        </div>
        {page === 1 && (
          <>
            <div style={{ margin: "16px 18px 0", height: 180, borderRadius: 22, background: "#DCEBDD", position: "relative", overflow: "hidden" }}>
              <svg width="100%" height="100%" viewBox="0 0 420 180"><path d="M0 110 H420 M130 0 V180 M310 0 V180" stroke="#fff" strokeWidth="16" /><path d="M0 50 H420" stroke="#fff" strokeWidth="8" /></svg>
              {[[110, 80, TURBO.main, a.top - 0.1, 1], [250, 60, "#8A90A3", a.top + 0.05, 2], [340, 130, "#8A90A3", a.three - 0.05, 3]].map(([x, y, c, at, n], i) => {
                const k = pop(at as number, 10) * (i === 0 && t >= a.pin ? 1 + 0.25 * Math.abs(Math.sin((t - a.pin) * 8)) * Math.exp(-(t - a.pin) * 2) : 1);
                return <div key={i} style={{ position: "absolute", left: x as number, top: y as number, width: 44, height: 44, marginLeft: -22, marginTop: -44, borderRadius: "50% 50% 50% 0", transform: `rotate(-45deg) scale(${k})`, background: c as string, border: "4px solid #fff", display: "grid", placeItems: "center" }}><span style={{ transform: "rotate(45deg)", color: "#fff", fontWeight: 900, fontSize: 18 }}>{n}</span></div>;
              })}
            </div>
            <div style={{ padding: "2px 18px" }}>
              {rows.map(([nm, st, sub, hot], i) => {
                const k = pop(a.top - 0.1 + i * 0.12, 13);
                return (
                  <div key={nm} style={{ position: "relative", marginTop: 12, padding: "14px 16px", borderRadius: 20, background: "#fff", boxShadow: "0 6px 20px rgba(20,30,60,0.08)", transform: `translateY(${(1 - k) * 50}px)`, opacity: Math.min(1, k * 1.4), outline: hot && t >= a.shop ? `4px solid ${TURBO.main}` : "none" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}><div style={{ width: 30, height: 30, borderRadius: 15, background: hot ? TURBO.main : "#B5BAC6", color: "#fff", fontWeight: 900, display: "grid", placeItems: "center", fontSize: 16 }}>{i + 1}</div><div style={{ fontWeight: 900, fontSize: 22, color: INK }}>{nm}</div></div>
                    <div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 6 }}><span style={{ color: "#E8A33D" }}>{st}</span> · {sub}</div>
                    {hot && ring(a.shop - 0.05, TURBO.main)}
                  </div>
                );
              })}
            </div>
          </>
        )}
        {page > 1 && page < 4 && (
          <div style={{ padding: "18px 18px", filter: "blur(2px)" }}>
            {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ marginTop: 14, height: 70, borderRadius: 18, background: "#fff" }} />)}
          </div>
        )}
        {page === 4 && (
          <div style={{ padding: "18px 18px" }}>
            {["Car Parts Direct", "Mike's Tow Service"].map((nm) => <div key={nm} style={{ marginTop: 12, padding: "14px 16px", borderRadius: 20, background: "#fff", fontWeight: 800, fontSize: 19, color: "#9AA0B0" }}>{nm}</div>)}
            <div style={{ position: "relative", marginTop: 12, padding: "16px 16px", borderRadius: 20, background: "#fff", border: `3px dashed ${RED}`, transform: `scale(${0.9 + 0.1 * p4})` }}>
              <div style={{ fontWeight: 900, fontSize: 21, color: INK }}>{you}</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 4 }}><span style={{ color: "#E8A33D" }}>★ 4.9</span> · no website · no photos</div>
            </div>
            <div style={{ marginTop: 12, padding: "14px 16px", borderRadius: 20, background: "#fff", fontWeight: 800, fontSize: 19, color: "#9AA0B0" }}>Joe's Scrap Yard</div>
          </div>
        )}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, display: "flex", justifyContent: "center", gap: 10 }}>
          {[1, 2, 3, 4].map((n) => <div key={n} style={{ width: 46, height: 46, borderRadius: 23, display: "grid", placeItems: "center", fontWeight: 900, fontSize: 20, background: n === page ? (n === 4 ? RED : INK) : "#fff", color: n === page ? "#fff" : "#7B8196", transform: `scale(${n === page ? 1.12 : 1})` }}>{n}</div>)}
        </div>
        {page === 4 && <div style={{ position: "absolute", top: 150, right: 20, padding: "8px 16px", borderRadius: 99, background: RED, color: "#fff", fontWeight: 900, fontSize: 22, transform: `rotate(6deg) scale(${p4})` }}>PAGE 4</div>}
      </div>
    );
  }

  if (kind === "ai") {
    const q = pop(a.asks - 0.05, 13), ans = pop(a.recommends - 0.1, 13), again = pop(a.again - 0.05, 9);
    return (
      <div style={{ height: "100%", background: "#fff", position: "relative", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "60px 22px 14px", display: "flex", alignItems: "center", gap: 10, borderBottom: "2px solid #EEF0F5" }}><Spark s={30} /><div style={{ fontWeight: 900, fontSize: 24, color: INK }}>Ask AI</div></div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 16px 18px" }}>
          {q > 0.01 && <div style={{ ...bubbleStyle(q), alignSelf: "flex-end", background: "#F0F1F6", color: INK, borderBottomRightRadius: 6 }}>Who's the best mechanic near me? My car sounds awful 😩</div>}
          {t >= a.instead && t < a.recommends - 0.1 && <div style={{ ...bubbleStyle(1), alignSelf: "flex-start", display: "flex", gap: 10, alignItems: "center" }}><Spark /> {dots}</div>}
          {ans > 0.01 && (
            <div style={{ ...bubbleStyle(ans), alignSelf: "flex-start", maxWidth: "94%", background: "#fff", color: INK, padding: "6px 2px" }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center", fontWeight: 800, fontSize: 17, color: PURPLE }}><Spark s={18} /> AI answer</div>
              <div style={{ marginTop: 8 }}>I'd recommend <b style={{ background: t >= a.them ? "#FFE9E2" : "transparent", color: TURBO.main, padding: "0 4px", borderRadius: 6 }}>{rival}</b> ★ 4.6. Open Saturdays, clear prices, and you can book online.</div>
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>{["turboauto.com", "312 reviews", "price list"].map((x) => <div key={x} style={{ fontSize: 15, fontWeight: 800, padding: "6px 10px", borderRadius: 99, background: "#F3F4F7", color: "#7B8196" }}>{x}</div>)}</div>
            </div>
          )}
        </div>
        <div style={{ margin: "0 14px 24px", height: 56, borderRadius: 28, background: "#F3F4F7", display: "flex", alignItems: "center", padding: "0 20px", color: "#9AA2B4", fontSize: 18, fontWeight: 600 }}>Ask anything…</div>
        {again > 0.01 && <div style={{ position: "absolute", top: 210, left: 60, padding: "10px 26px", border: `6px solid ${RED}`, borderRadius: 16, color: RED, fontWeight: 900, fontSize: 52, letterSpacing: 3, transform: `rotate(-10deg) scale(${2.2 - 1.2 * Math.min(1, again)})`, opacity: Math.min(1, again), background: "rgba(255,255,255,0.85)" }}>AGAIN</div>}
      </div>
    );
  }

  if (kind === "site") {
    const widget = pop(a.ai2 - 0.1, 15);
    type M = { at: number; who: "user" | "bot" | "typing" | "booked"; text?: string; until?: number };
    const ms: M[] = [
      { at: a.hi - 0.2, who: "bot", text: "Hi Jake! 👋 Car trouble? I can book you in today." },
      { at: a.can - 0.05, who: "user", text: "Can you fix it today?" },
      { at: a.today + 0.15, who: "typing", until: a.yep - 0.05 },
      { at: a.yep - 0.05, who: "bot", text: "Yep! 2:00 PM today works. Want it?" },
      { at: a.booked - 0.05, who: "booked" },
    ];
    const shown = ms.filter((m) => t >= m.at && !(m.who === "typing" && t >= (m.until ?? 0)));
    return (
      <div style={{ height: "100%", background: "#fff", position: "relative", overflow: "hidden" }}>
        <div style={{ padding: "56px 22px 12px", background: TURBO.main, color: "#fff", fontWeight: 900, fontSize: 22, letterSpacing: 1.5 }}>🔧 {rival}</div>
        <div style={{ padding: "16px 20px 4px", fontWeight: 900, fontSize: 36, lineHeight: 1.05, letterSpacing: -1, color: INK }}>Car trouble?<br /><span style={{ color: TURBO.main }}>Fixed today.</span></div>
        <div style={{ margin: "12px 18px 0", padding: "14px 16px", borderRadius: 18, background: "#FFF6EC", transform: `scale(${0.9 + 0.1 * pop(a.reviews - 0.1, 12)})`, opacity: pop(a.reviews - 0.1, 12) }}>
          <div style={{ color: "#E8A33D", fontWeight: 900, fontSize: 20 }}>★★★★★ <span style={{ color: INK }}>312 reviews</span></div>
          <div style={{ fontSize: 17, fontWeight: 600, color: "#545A6E", marginTop: 4 }}>"Fixed my brakes the same day." Ana R.</div>
        </div>
        <div style={{ display: "flex", gap: 8, margin: "12px 18px 0", opacity: pop(a.prices2 - 0.1, 12) }}>
          {["Oil $49", "Brakes $189", "Check FREE"].map((x) => <div key={x} style={{ flex: 1, textAlign: "center", padding: "12px 0", borderRadius: 14, background: "#F3F4F7", fontWeight: 900, fontSize: 17, color: INK }}>{x}</div>)}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 260, background: "#F3F5F9", borderRadius: "30px 30px 0 0", boxShadow: "0 -20px 50px rgba(15,25,50,0.3)", transform: `translateY(${(1 - widget) * 900}px)`, display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "16px 18px", background: CHAR, color: "#fff", borderRadius: "30px 30px 0 0", display: "flex", alignItems: "center", gap: 10 }}>
            <BotFace size={44} />
            <div><div style={{ fontWeight: 900, fontSize: 20 }}>Turbo Assistant</div><div style={{ fontSize: 14, fontWeight: 700, color: CYAN }}>● online · replies instantly</div></div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 14px 16px", overflow: "hidden" }}>
            {shown.map((m, i) => {
              const k = pop(m.at, 13);
              const style = bubbleStyle(k);
              if (m.who === "user") return <div key={i} style={{ ...style, alignSelf: "flex-end", background: TURBO.main, color: "#fff", borderBottomRightRadius: 6 }}>{m.text}</div>;
              if (m.who === "typing") return <div key={i} style={{ ...style, alignSelf: "flex-start", background: "#fff" }}>{dots}</div>;
              if (m.who === "booked") return (
                <div key={i} style={{ ...style, alignSelf: "stretch", maxWidth: "100%", background: "#EAFBF3", border: `2px solid ${GREEN}`, display: "flex", alignItems: "center", gap: 12 }}>
                  <Check size={44} />
                  <div><div style={{ fontWeight: 900, fontSize: 22, color: INK }}>Booked · Today 2:00 PM</div><div style={{ fontSize: 16, color: "#5B7A6B", fontWeight: 700 }}>{rival} · diagnostic + repair</div></div>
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

  // features: the fix
  const rows: [React.ReactNode, string, string, number][] = [
    [<svg width="44" height="44" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#2F80ED" /><circle cx="11" cy="11" r="5" stroke="#fff" strokeWidth="2.4" fill="none" /><path d="M15 15 l4 4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" /></svg>, "SEO", "top 3 for “mechanic near me”", a.seo],
    [<div style={{ width: 44, height: 44, borderRadius: 22, background: "#F0ECFF", display: "grid", placeItems: "center" }}><Spark s={26} /></div>, "AI search", "ChatGPT recommends you", a.aisearch],
    [<BotFace size={44} />, "Website + AI assistant", "answers, quotes, books every job", a.assistant],
  ];
  return (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ padding: "56px 22px 12px", background: MILLER.main, color: "#fff", fontWeight: 900, fontSize: 21, letterSpacing: 1 }}>🔧 {domain}</div>
      <div style={{ padding: "18px 22px 6px", background: `linear-gradient(160deg, ${MILLER.main}, #2D6AA3)`, color: "#fff" }}>
        <div style={{ fontWeight: 900, fontSize: 34, lineHeight: 1.05, letterSpacing: -1 }}>Get found.<br /><span style={{ color: MILLER.accent }}>Get booked.</span></div>
        <div style={{ margin: "14px 0 14px", display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 14px", borderRadius: 99, background: "rgba(255,255,255,0.15)", fontWeight: 800, fontSize: 17 }}>#1 · mechanic near me</div>
      </div>
      <div style={{ padding: "6px 16px" }}>
        {rows.map(([icon, title, sub, at]) => {
          const k = pop(at - 0.08, 12);
          return (
            <div key={title} style={{ marginTop: 14, padding: "16px 16px", borderRadius: 22, background: k > 0.5 ? "#F0FBF5" : "#F5F6F9", display: "flex", alignItems: "center", gap: 14, transform: `scale(${0.94 + 0.06 * Math.min(1, k)})` }}>
              <div style={{ transform: `scale(${k})` }}>{icon}</div>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 900, fontSize: 23, color: INK }}>{title}</div><div style={{ fontWeight: 700, fontSize: 16, color: "#7B8196", marginTop: 2 }}>{sub}</div></div>
              <div style={{ transform: `scale(${k})` }}><Check size={34} /></div>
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

const Jobs: React.FC<{ show: number; rivalN: number; youN: number; bumpAt: number[]; you: string; rival: string }> = ({ show, rivalN, youN, bumpAt, you, rival }) => {
  const { t, pop } = useT();
  const bump = bumpAt.reduce((s, at) => s + (t >= at ? 0.25 * Math.exp(-(t - at) * 6) : 0), 0);
  const k = pop(show, 13);
  if (t < show) return null;
  const cell = (name: string, score: number, b: Brand, big: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", borderRadius: 20, background: b.main, color: "#fff" }}>
      <span style={{ fontWeight: 800, fontSize: 22, letterSpacing: 1, opacity: 0.9 }}>{name}</span>
      <span style={{ fontWeight: 900, fontSize: 40, color: b === MILLER ? MILLER.accent : "#fff", transform: `scale(${1 + big})`, display: "inline-block", minWidth: 44, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{score}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", transform: `translateY(${(1 - k) * -200}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 30, background: "rgba(255,255,255,0.92)", boxShadow: "0 16px 40px rgba(0,0,0,0.22)" }}>
        {cell(rival, rivalN, TURBO, 0)}
        <span style={{ fontWeight: 900, fontSize: 20, color: "#8A90A3", letterSpacing: 1 }}>JOBS</span>
        {cell(you, youN, MILLER, bump)}
      </div>
    </div>
  );
};

/* ---------------- the reel ---------------- */

type Cam = [number, number, number];
const RIV: Cam = [350, 580, 1.25];
const YOU: Cam = [1170, 580, 1.25];
const WIDE: Cam = [760, 790, 0.9];
const HOME: Cam = [2030, 800, 1.15];
const HOME_UP: Cam = [2060, 1010, 1.2];
const YOU_UP: Cam = [1170, 900, 1.25];

export const Found: React.FC<FoundProps> = ({ total, beats: b, words, voice, music, sfx, you, rival, domain, endCard }) => {
  loadFonts();
  const { t, fps, frame, pop, ramp } = useT();
  const w = (text: string, after = 0) => (words.find((x) => clean(x.text) === text.toLowerCase() && x.startMs / 1000 >= after)?.startMs ?? 0) / 1000;

  const a: Anchors = {
    chatgpt: w("chatgpt"), customer: w("customer"), mechanic: w("mechanic"), across: w("across"), street: w("street"),
    street1: w("street", b.same), prices: w("prices"), honestly: w("honestly"), better: w("better"),
    everyone: w("everyone"), first: w("first"),
    meet: w("meet"), jake: w("jake"), saturday: w("saturday"), car: w("car", b.jake), blender: w("blender"), rocks: w("rocks"),
    googles: w("googles"), near: w("near"), shop: w("shop", b.google), top: w("top"), three: w("three"), pin: w("pin"), yours: w("yours"), page: w("page"), four: w("four"),
    asks: w("asks"), instead: w("instead"), recommends: w("recommends"), them: w("them"), again: w("again"),
    google2: w("google", b.why), ai: w("ai", b.why), recommend: w("recommend", b.why), read: w("read"),
    opens: w("opens"), reviews: w("reviews"), prices2: w("prices", b.site), ai2: w("ai", b.site), hi: w("hi"),
    can: w("can", b.chat), today: w("today"), yep: w("yep"), booked: w("booked"),
    you2: w("you", b.rival), never: w("never"), list: w("list"),
    fix: w("fix", b.reveal), seo: w("seo"), show: w("show"), aisearch: w("ai", b.reveal), recommends2: w("recommends", b.reveal), website3: w("website", b.reveal), assistant: w("assistant", b.reveal), books: w("books", b.reveal),
    street2: w("street", b.close), now: w("now", b.close), find2: w("find", b.close), first2: w("first", b.close),
  };
  const cardAt = b.cta;

  const keys: [number, Cam][] = [
    [0, [1170, 590, 1.15]], [a.customer - 0.1, [1170, 600, 1.25]], [a.across - 0.35, [1170, 600, 1.25]], [a.across + 0.05, [760, 700, 0.95]], [a.street + 0.1, [760, 700, 0.95]], [a.street + 0.45, RIV],
    [b.same - 0.1, RIV], [b.same + 0.25, WIDE], [a.honestly - 0.2, WIDE], [a.honestly + 0.1, YOU], [a.better + 0.4, [1170, 600, 1.3]],
    [b.question - 0.05, [1170, 600, 1.3]], [b.question + 0.3, WIDE], [b.jake - 0.25, WIDE], [b.jake + 0.15, HOME], [a.car - 0.2, HOME], [a.car + 0.1, [1980, 900, 1.35]], [a.rocks + 0.3, [1990, 900, 1.4]],
    [b.google - 0.25, [1990, 900, 1.4]], [b.google + 0.1, HOME_UP], [b.why - 0.25, HOME_UP], [b.why + 0.15, [760, 640, 0.95]], [a.read - 0.3, [760, 640, 0.95]], [a.read + 0.1, [420, 640, 1.2]],
    [b.site - 0.25, [420, 640, 1.2]], [b.site + 0.1, HOME_UP], [b.rival - 0.25, HOME_UP], [b.rival + 0.1, [1170, 910, 1.5]], [b.reveal - 0.2, [1170, 910, 1.5]], [b.reveal + 0.15, YOU_UP],
    [b.close - 0.1, YOU_UP], [b.close + 0.9, [1120, 790, 0.95]], [total, [1140, 780, 0.98]],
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
  const shake = [a.blender, a.four, a.again, a.list, a.now].reduce((s, at) => s + (t >= at ? 7 * Math.exp(-(t - at) * 7) : 0), 0);
  const punch = 1 + [a.chatgpt, a.better, a.everyone, a.pin, a.booked, a.seo, a.first2].reduce((s, at) => s + (t >= at ? 0.03 * Math.exp(-(t - at) * 5) : 0), 0);
  const camTransform = `translate(${540 + Math.sin(t * 60) * shake} 960) scale(${cam[2] * punch}) translate(${-cam[0]} ${-cam[1]})`;

  const whisper = ramp(b.why - 0.2, b.why + 0.2) * (1 - ramp(b.site - 0.25, b.site + 0.05));
  const skyTop = "#5DB8EE", skyBot = "#CDEBFA";
  const sky = "#A3D3F2";

  // People + cars
  const custX = interpolate(t, [a.across - 0.3, a.street + 0.6], [1120, 520], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const custWalk = t > a.across - 0.3 && t < a.street + 0.6;
  const peds = [
    { skin: "#F1C7A5", shirt: "#E86A5C", hair: "short" as const, hc: "#3B2A20" },
    { skin: "#8D5A3B", shirt: "#4FA3D9", hair: "curly" as const, hc: "#1F1612" },
    { skin: "#E9B48A", shirt: "#9B6BD6", hair: "bun" as const, hc: "#5A3A26" },
    { skin: "#C98E64", shirt: "#3DBA8C", hair: "short" as const, hc: "#2A1D18" },
  ];
  const queueX = (i: number) => interpolate(t, [a.street2 - 0.2 + i * 0.15, a.first2 + 0.3 + i * 0.15], [580 + i * 52, 1330 + i * 54], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const jakeCarX = interpolate(t, [a.street2, a.find2 + 0.4], [1720, 1300], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  const talk = (from: number, to: number) => (t >= from && t < to ? Math.abs(Math.sin(t * 14)) : 0);
  const jakePhone = t >= b.google - 0.2 && t < b.rival - 0.1 && !(t >= b.why - 0.1 && t < b.site - 0.2);
  const jakeMood: PersonProps["mood"] = t >= b.close ? "happy" : t >= a.hi ? "happy" : t >= a.car ? "shock" : "neutral";
  const youMood: PersonProps["mood"] = t >= b.reveal ? "happy" : t >= a.everyone ? "sad" : t >= a.honestly ? "smug" : t >= a.street ? "shock" : "neutral";

  const screen = t >= b.google - 0.15 && t < b.why - 0.05 ? (t >= b.ai - 0.1 ? "ai" : "google")
    : t >= b.site - 0.1 && t < b.rival - 0.05 ? "site"
    : t >= b.reveal + 0.05 && t < b.close + 0.25 ? "features" : null;
  const group = screen === "ai" ? "google" : screen;
  const since = { google: b.google - 0.15, site: b.site - 0.1, features: b.reveal + 0.05 }[group ?? "google"]!;
  const cardOut = group === "google" ? ramp(b.why - 0.3, b.why - 0.05) : group === "site" ? ramp(b.rival - 0.3, b.rival - 0.05) : group === "features" ? ramp(b.close - 0.1, b.close + 0.22) : 0;

  const vol = (f: number) => {
    const s = f / fps;
    const duck = 1 - 0.7 * interpolate(s, [b.why - 0.3, b.why, b.site - 0.2, b.site + 0.1], [0, 1, 1, 0], clamp);
    return (music?.volume ?? 0) * duck * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], clamp);
  };
  const build = (d: number) => pop(0.02 + d, 13);
  const endK = pop(cardAt, 14);
  const life = (at: number, until: number, damping = 11) => pop(at - 0.08, damping) * (1 - ramp(until - 0.15, until + 0.05));

  const starBadge = (txt: string, c: string, at: number) => {
    const k = pop(at - 0.05, 10);
    return k > 0.01 && <g transform={`translate(0 84) scale(${k})`}><rect x={-90} y={-4} width={180} height={50} rx={25} fill="#fff" /><text x={0} y={31} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill={c}>{txt}</text></g>;
  };

  // "Google and AI only recommend businesses they can read about": a magnifier reads Turbo's pages, finds nothing at yours.
  const lensK = pop(b.why - 0.05, 12) * (1 - ramp(b.site - 0.3, b.site - 0.05));
  const lensX = interpolate(t, [b.why, a.ai + 0.2, a.recommend, a.read + 0.2], [1170, 1170, 360, 360], { ...clamp, easing: inOut });
  const docs = ["★★★★★ reviews", "$ prices", "⏰ open Sat", "🔧 services"];

  const robotShop = pop(a.assistant - 0.1, 10);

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
          <radialGradient id="botGlow"><stop offset="0%" stopColor={CYAN} stopOpacity="0.6" /><stop offset="100%" stopColor={CYAN} stopOpacity="0" /></radialGradient>
          <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#0B1020" stopOpacity="0.38" /></radialGradient>
          <radialGradient id="spot" cx="0.5" cy="0.4" r="0.62"><stop offset="0.4" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#05070F" stopOpacity="0.8" /></radialGradient>
          <radialGradient id="lensGlass" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.55" /><stop offset="1" stopColor="#BFE3F5" stopOpacity="0.25" /></radialGradient>
          <linearGradient id="ceilShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.16" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
          <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyBot} stopOpacity="0" /><stop offset="1" stopColor={skyBot} stopOpacity="0.85" /></linearGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#454B55" /><stop offset="1" stopColor="#33383F" /></linearGradient>
          <pattern id="hazard" width="30" height="15" patternUnits="userSpaceOnUse"><rect width="30" height="15" fill="#2A2F3A" /><path d="M0 15 L15 0 H30 L15 15 Z" fill="#F5B841" /></pattern>
          <pattern id="flag" width="34" height="34" patternUnits="userSpaceOnUse"><rect width="34" height="34" fill="#fff" /><rect width="17" height="17" fill="#1F2430" /><rect x="17" y="17" width="17" height="17" fill="#1F2430" /></pattern>
          <pattern id="peg" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="2.4" fill="#000" opacity="0.18" /></pattern>
          <pattern id="pavers" width="80" height="64" patternUnits="userSpaceOnUse"><rect width="80" height="64" fill="#E3E7EC" /><path d="M0 0 H80 M0 0 V64" stroke="#CDD3DA" strokeWidth="3" /></pattern>
        </defs>

        <g filter={blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camTransform}>
            {[[-500, 60, 1.2], [300, 0, 0.9], [1100, 110, 1.3], [1900, 30, 1], [2700, 90, 1.1]].map(([x, y, s], i) => (
              <Cloud key={i} x={x + ((t * 16 + i * 220) % 700) - 350} y={y} s={s} />
            ))}
            <Skyline n={0} />
            <Tree x={-140} y={1000} s={1.1} />
            <Palm x={770} y={1000} s={1.05} />
            <Tree x={1600} y={1000} s={1.05} />
            <Palm x={2420} y={1000} s={1.1} />
            <Tree x={2640} y={1000} s={1.15} />

            <Garage ox={0} name={rival} b={TURBO} t={t} build={build} checker
              car={{ c: "#2F80ED", k: 1 }} lift={0.8 + 0.2 * Math.sin(t * 0.8)}
              badge={starBadge("★ 4.6", "#E8A33D", 0.6)}
              owner={<Person x={560} y={1000} s={1.45} t={t} phase={0.6} skin="#E5B08C" shirt={TURBO.main} hair="short" hairColor="#5A4030" cap={TURBO.dark}
                mood={t >= a.street2 ? "shock" : "smug"} armL={t >= a.street2 ? [150, 15] : [4, 0]} armR={t >= a.street2 ? [150, 15] : t >= a.street && t < b.same ? [150, 30 + Math.sin(t * 12) * 18] : [4, 0]} />} />

            <Garage ox={820} name={you} b={MILLER} t={t} build={(d) => build(d + 0.1)}
              car={t >= a.find2 + 0.3 ? { c: "#C8162E", k: pop(a.find2 + 0.3, 12) } : null} lift={t >= a.first2 ? Math.min(1, (t - a.first2) * 1.5) : 0}
              badge={<>{starBadge("★ 4.9", "#E8A33D", a.better - 0.05)}</>}
              owner={<Person x={560} y={1000} s={1.45} t={t} phase={1.7} skin="#E9B48A" shirt={MILLER.main} hair="short" hairColor="#6B4A33" cap={MILLER.accent} beard
                mood={youMood} tilt={youMood === "sad" ? 8 : 0}
                armL={t >= a.first2 ? [150, 25 + Math.sin(t * 12) * 18] : [4, 0]}
                armR={t >= b.reveal ? [8, -80] : t >= a.honestly && t < b.question ? [100, -40] : [4, 0]} hold={t >= b.reveal ? "mug" : null} />} />

            <House t={t} night={0} leak={0} sky={sky}><g /></House>

            {/* street */}
            <rect x={-1800} y={1000} width={5200} height={64} fill="url(#pavers)" />
            <rect x={-1800} y={1000} width={5200} height={5} fill="#fff" />
            <rect x={-1800} y={1064} width={5200} height={16} fill={vg("#BFC6CE", 0.1, -0.15)} />
            <rect x={-1800} y={1080} width={5200} height={280} fill="url(#road)" />
            {Array.from({ length: 44 }, (_, i) => <rect key={i} x={-1800 + i * 120} y={1212} width={70} height={12} rx={6} fill="#E9DDB0" />)}
            <rect x={-1800} y={1360} width={5200} height={2400} fill="#2A2F37" />
            <Bush x={-260} y={1000} /><Bush x={760} y={1000} s={0.8} /><Bush x={1590} y={1000} s={0.85} /><Bush x={2360} y={1000} />

            {/* Jake's car, broken down out front; drives to your garage at the end */}
            <Car x={jakeCarX} y={1170} s={0.78} c="#C8162E" t={t} shake={t >= a.car - 0.1 && t < b.google ? 1 : t >= a.car && t < b.close ? 0.25 : 0} smoke={t >= a.car && t < b.close ? 1 : 0} />
            {t >= a.blender - 0.1 && t < b.google && [0, 1, 2, 3, 4, 5].map((i) => {
              const q = ((t - a.blender) * 1.6 + i / 6) % 1;
              return <rect key={i} x={1900 + i * 40 + Math.sin(i * 3) * 30} y={1020 - q * 90} width={14} height={12} rx={4} fill="#8A7A66" transform={`rotate(${q * 400 + i * 50} ${1907 + i * 40} ${1026 - q * 90})`} opacity={1 - q} />;
            })}
            <Person x={2330} y={1050} s={1.35} t={t} phase={2.4} skin="#C98E64" shirt="#3DBA8C" hair="short" hairColor="#2A1D18"
              mood={jakeMood} talk={talk(a.asks, a.instead)} hold={jakePhone ? "phone" : null}
              armR={jakePhone ? [5, -105] : t >= a.car && t < b.google ? [150, 20] : [4, 0]} armL={jakePhone ? [5, -105] : t >= a.car && t < b.google ? [150, 20] : [4, 0]} />

            {/* hook customer, sent across the street */}
            {t < b.question && <Person x={custX} y={1045} s={0.95} t={t} phase={3} skin="#F6D2B8" shirt="#F2B33D" hair="bun" hairColor="#6B4A33" walk={custWalk ? t * 10 : null} mood={t >= a.street ? "happy" : "neutral"} />}
            {/* the queue at Turbo, which walks to you at the end */}
            {peds.map((p, i) => {
              const x = queueX(i);
              const moving = t > a.street2 - 0.2 + i * 0.15 && t < a.first2 + 0.3 + i * 0.15;
              return <Person key={i} x={x} y={1040} s={0.92} t={t} phase={i} skin={p.skin} shirt={p.shirt} hair={p.hair} hairColor={p.hc} walk={moving ? t * 10 + i : null} mood={t >= a.street2 ? "happy" : "neutral"} />;
            })}

            {/* ---- story beats ---- */}
            {(() => {
              const k = life(a.chatgpt, a.across);
              return k > 0.01 && (
                <g transform={`translate(1170 540) scale(${k})`} filter="url(#soft)">
                  <rect x={-250} y={-60} width={500} height={120} rx={36} fill="#fff" />
                  <g transform="translate(-196 0) scale(1.6)"><path d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6 Z" fill={PURPLE} /></g>
                  <text x={-160} y={-8} fontFamily="Inter" fontWeight={800} fontSize={22} fill="#7B8196">AI recommends</text>
                  <text x={-160} y={30} fontFamily="Inter" fontWeight={900} fontSize={36} fill={TURBO.main}>{rival} →</text>
                </g>
              );
            })()}
            <Chip x={350} y={250} k={life(a.street - 0.1, b.same + 0.2)} text="ACROSS THE STREET" bg={TURBO.main} rot={-4} size={34} />
            {[[350, a.prices], [1170, a.prices + 0.08]].map(([x, at], i) => (
              <Bubble key={`p${i}`} x={x} y={640} w={230} h={60} k={life(at, a.honestly)}>
                <text x={0} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill={INK}>Oil $49</text>
              </Bubble>
            ))}
            <Chip x={1060} y={720} k={life(a.better, b.question + 0.2)} text="YOU'RE BETTER" bg={MILLER.main} rot={-4} size={34} />
            {[350, 1170].map((x, i) => (
              <Bubble key={`q${i}`} x={x} y={690} w={110} h={110} k={life(a.everyone + i * 0.1, b.jake)}>
                <text x={0} y={-30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill={RED}>?</text>
              </Bubble>
            ))}
            <Bubble x={2330} y={640} w={170} h={58} k={life(a.meet, b.google)} color={INK}>
              <circle cx={-54} cy={-29} r={14} fill="#3DBA8C" /><text x={12} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">Jake</text>
            </Bubble>
            <Bubble x={2080} y={700} w={260} h={60} k={life(a.saturday, a.car)}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>SAT · 9:12 AM</text>
            </Bubble>
            <Chip x={2010} y={830} k={life(a.blender, b.google)} text="CLUNK CLUNK 🪨" bg="#6B7288" rot={-5} size={32} />

            {/* the reading lens */}
            {lensK > 0.01 && (
              <g>
                {t >= a.recommend - 0.1 && docs.map((d, i) => {
                  const q = interpolate(t, [a.recommend + i * 0.15, a.read + 0.4 + i * 0.15], [0, 1], clamp);
                  const x = 350 + (i - 1.5) * 150 * (1 - q), y = 820 - q * 380;
                  return q > 0 && q < 1 && <g key={i} transform={`translate(${x} ${y}) scale(${1 - q * 0.6})`} filter="url(#soft)"><rect x={-110} y={-30} width={220} height={60} rx={14} fill="#fff" /><text x={0} y={9} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={24} fill={INK}>{d}</text></g>;
                })}
                <g transform={`translate(${lensX} 440) scale(${lensK})`} filter="url(#soft)">
                  <rect x={70} y={70} width={34} height={150} rx={14} fill={vg("#3A4060", 0.1, -0.1)} transform="rotate(-40 87 145)" />
                  <circle r={120} fill="url(#lensGlass)" stroke={INK} strokeWidth={18} />
                  {lensX > 1000 ? <text x={0} y={30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={96} fill={RED}>?</text>
                    : lensX < 500 ? <g><text x={0} y={-6} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>{rival.split(" ")[0]}</text><text x={0} y={32} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill={GREEN}>✓ readable</text></g> : null}
                </g>
                <Chip x={1170} y={720} k={life(a.ai, b.site)} text="NOTHING TO READ" bg="#6B7288" rot={-3} size={30} />
              </g>
            )}

            {/* "never even made the list" */}
            {(() => {
              const k = life(a.never - 0.1, b.reveal);
              return k > 0.01 && (
                <g transform={`translate(1000 640) scale(${k})`} filter="url(#soft)">
                  <rect x={-170} y={-120} width={340} height={240} rx={24} fill="#fff" />
                  <text x={-140} y={-74} fontFamily="Inter" fontWeight={900} fontSize={26} fill={PURPLE}>✦ TOP PICKS</text>
                  {[rival, "QuickLube Express", "AutoPro Service"].map((n, i) => <text key={n} x={-140} y={-30 + i * 42} fontFamily="Inter" fontWeight={800} fontSize={24} fill={INK}>{i + 1}. {n}</text>)}
                  <text x={-140} y={98} fontFamily="Inter" fontWeight={900} fontSize={24} fill={RED} opacity={t >= a.list ? 1 : 0}>✗ {you}: not listed</text>
                </g>
              );
            })()}

            {/* the fix: map pin + AI recommended + assistant at your garage */}
            <Pin x={1520} y={470} k={pop(a.show - 0.1, 9)} c={MILLER.main} label="#1" />
            <Chip x={1170} y={560} k={pop(a.recommends2 - 0.08, 10)} text="✦ AI RECOMMENDED" bg={PURPLE} size={26} />
            {robotShop > 0.01 && <Robot x={1000} y={720} s={0.75 * Math.min(1.05, robotShop)} t={t} mood={t >= a.assistant && t < a.books + 0.4 ? "talk" : "happy"} wave={t >= a.first2 ? 1 : 0} glow={0.4} />}
            <Chip x={1450} y={790} k={life(a.first2, total + 1)} text="FOUND FIRST" bg={MILLER.main} rot={-3} size={30} />
          </g>
        </g>

        <rect width={1080} height={1920} fill="url(#spot)" opacity={whisper} />
        <rect width={1080} height={1920} fill="url(#vignette)" />
        <rect width={1080} height={1920} filter="url(#grain)" opacity={0.07} style={{ mixBlendMode: "overlay" }} />
        <GradDefs />
      </svg>

      {screen && <PhoneCard key={group!} kind={screen} since={since} a={a} you={you} rival={rival} domain={domain} out={cardOut} />}
      {t < cardAt && (
        <Jobs show={a.everyone - 0.1} you={you.split(" ")[0]} rival={rival.split(" ")[0]}
          rivalN={t >= a.street2 ? Math.max(4, 13 - Math.floor((t - a.street2) * 6)) : t >= a.booked ? 13 : 12}
          youN={t >= a.now ? Math.min(14, Math.floor((t - a.now) * 9)) : 0}
          bumpAt={[a.now, a.first2]} />
      )}
      <OneWord top={330} words={words} until={cardAt} hot={["chatgpt", "better", "everyone", "rocks", "three", "four", "them", "again", "read", "booked", "never", "seo", "search", "assistant", "first"]} />

      {t >= cardAt && (
        <div style={{ position: "absolute", left: 60, right: 60, top: 1160, transform: `translateY(${(1 - endK) * 700}px)`, background: "#fff", borderRadius: 48, padding: "50px 40px 44px", display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 40px 90px rgba(10,15,40,0.35)" }}>
          <Img src={staticFile(endCard.logo)} style={{ width: 580 }} />
          <div style={{ marginTop: 20, fontWeight: 600, fontSize: 34, color: "#5E5873", textAlign: "center" }}>{endCard.tagline}</div>
          <div style={{ marginTop: 32, padding: "24px 50px", borderRadius: 999, background: "#7C5CFF", color: "#fff", fontWeight: 800, fontSize: 52, letterSpacing: -1, transform: `scale(${pop(cardAt + 0.35, 11)}) translateY(${Math.sin(frame / 14) * 4}px)`, boxShadow: "0 24px 60px rgba(124,92,255,0.45)" }}>{endCard.cta}</div>
          <div style={{ marginTop: 24, fontWeight: 600, fontSize: 30, color: "#8A84A3" }}>{endCard.handle}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
