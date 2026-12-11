import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile } from "remotion";
import type { Caption } from "@remotion/captions";
import { loadFonts } from "../fonts";
import { Bubble, Bush, Check, clamp, clean, Clock, Cloud, GOLD, GradDefs, GREEN, hg, INK, inOut, mix, OneWord, Palm, Person, PhoneGlyph, RED, rg, RIVAL, shade, Tree, useT, vg, YOU, type Brand, type PersonProps } from "./kit";

/**
 * "Steal customers from the roofer next door" — two rival roofing shops on one illustrated street.
 * Richer art kit than BuildUp: gradient shading on every surface, soft drop shadows, lamp light cones,
 * 3D signs, film grain and a vignette. Scenes are keyed to the voiceover's words.
 */
export type StealProps = {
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

/* ---------------- set pieces ---------------- */

export const Skyline: React.FC<{ n: number }> = ({ n }) => {
  const blocks = [[-1100, 420], [-940, 560], [-760, 330], [-620, 640], [-420, 460], [-200, 520], [1600, 420], [1780, 600], [2380, 380], [2540, 680], [2720, 450], [2900, 560]];
  return (
    <g opacity={0.6}>
      {blocks.map(([x, h], i) => (
        <g key={i}>
          <rect x={x} y={1000 - h} width={160} height={h} fill={mix("#C9DEEC", "#2A3966", n)} />
          {Array.from({ length: Math.floor(h / 48) * 3 }, (_, k) => {
            const lit = n > 0.4 && (k * 7 + i * 3) % 5 === 0;
            return <rect key={k} x={x + 20 + (k % 3) * 44} y={1000 - h + 24 + Math.floor(k / 3) * 48} width={26} height={26} rx={2} fill={lit ? "#FFD98A" : mix("#E4EFF7", "#3A4B80", n)} opacity={lit ? n : 1} />;
          })}
        </g>
      ))}
      <rect x={-1600} y={700} width={5000} height={300} fill="url(#haze)" />
    </g>
  );
};

/* One roofing office. `people` render between the back wall and the counter. */
export const Office: React.FC<{ ox: number; name: string; b: Brand; t: number; build: (d: number) => number; hours: number; night: number; lights: number; ring: boolean; closed: number; people: React.ReactNode; badge?: React.ReactNode; sky: string }> = ({ ox, name, b, t, build, hours, night, lights, ring, closed, people, badge, sky }) => {
  const k0 = build(0);
  const shake = ring ? Math.sin(t * 70) * 6 : 0;
  return (
    <g transform={`translate(${ox} 0)`}>
      <g transform={`translate(350 1000) scale(1 ${0.2 + 0.8 * k0}) translate(-350 -1000)`}>
        {/* back wall + wainscot */}
        <rect x={0} y={470} width={700} height={530} fill={vg(b.wall, 0.04, -0.06)} />
        <rect x={0} y={470} width={700} height={530} fill="url(#diamonds)" opacity={0.5} />
        <rect x={0} y={790} width={700} height={195} fill={vg(b.wain, 0.06, -0.1)} />
        <rect x={0} y={784} width={700} height={12} fill={vg(GOLD, 0.25, -0.15)} />
        {[30, 250, 470].map((x) => <rect key={x} x={x} y={818} width={200} height={140} rx={6} fill="none" stroke="#fff" strokeOpacity={0.1} strokeWidth={4} />)}
        <rect x={0} y={985} width={700} height={15} fill="url(#tiles)" />
        <rect x={0} y={470} width={700} height={40} fill="url(#ceilShade)" />
        {/* window */}
        <g filter="url(#soft)">
          <rect x={36} y={540} width={176} height={204} rx={10} fill={vg(GOLD, 0.2, -0.15)} />
          <rect x={46} y={550} width={156} height={184} rx={4} fill={sky} />
          <path d="M60 720 L130 550 L160 550 L90 720 Z" fill="#fff" opacity={0.18 * (1 - night)} />
          <path d="M124 550 V734 M46 642 H202" stroke={vg(GOLD, 0.2, -0.1)} strokeWidth={9} />
        </g>
        <g transform="translate(340 598)"><Clock hours={hours} /></g>
        {/* framed roof photo */}
        <g transform="translate(565 610)" filter="url(#soft)">
          <rect x={-74} y={-58} width={148} height={116} rx={6} fill={vg(GOLD, 0.2, -0.15)} />
          <rect x={-64} y={-48} width={128} height={96} fill={vg("#9ED0EE", 0.1, -0.05)} />
          <path d="M-50 32 L0 -24 L50 32 Z" fill={vg(b.accent === YOU.accent ? YOU.accent : "#B23A48", 0.1, -0.15)} />
          <rect x={-32} y={22} width={64} height={26} fill="#fff" />
        </g>
        {/* pendant lamps */}
        {[205, 495].map((x) => (
          <g key={x} transform={`translate(${x} 470)`}>
            <rect x={-2} y={0} width={4} height={48} fill={INK} />
            <path d="M-36 80 Q-36 46 0 46 Q36 46 36 80 Z" fill={vg(b.main, 0.15, -0.1)} />
            <ellipse cx={0} cy={81} rx={17} ry={6} fill={lights > 0.5 ? "#FFF1C6" : "#9A9486"} />
          </g>
        ))}
      </g>
      {/* light cones when lit */}
      <g opacity={lights * (0.35 + 0.65 * night)}>
        {[205, 495].map((x) => <path key={x} d={`M${x - 16} 552 L${x - 130} 985 L${x + 130} 985 L${x + 16} 552 Z`} fill="url(#cone)" />)}
      </g>
      {people}
      {/* reception counter */}
      <g transform={`translate(350 1000) scale(${build(0.5)}) translate(-350 -1000)`}>
        <rect x={86} y={834} width={528} height={20} rx={6} fill={vg("#7A4B30", 0.1, -0.1)} />
        <rect x={104} y={854} width={492} height={146} fill={vg("#B8794C", 0.04, -0.14)} />
        <rect x={104} y={854} width={492} height={12} fill="#000" opacity={0.15} />
        <rect x={250} y={884} width={200} height={84} rx={8} fill={b.main} opacity={0.9} />
        <text x={350} y={937} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={24} fill={b.accent} letterSpacing={2}>{name.split(" ")[0]}</text>
        {/* desk phone + laptop */}
        <g transform={`translate(190 834) rotate(${shake})`}>
          <path d="M-42 0 L-35 -30 L35 -30 L42 0 Z" fill={vg("#2E3448", 0.1, -0.1)} />
          <rect x={-20} y={-25} width={40} height={16} rx={4} fill="#9FE3C9" opacity={ring ? 0.6 + 0.4 * Math.sin(t * 30) : 0.45} />
          <rect x={-48} y={-46} width={96} height={18} rx={9} fill="#3A4060" />
          {ring && [0, 1].map((k) => (
            <g key={k}>
              <path d={`M${-60 - k * 16} ${-64 - k * 12} q-12 16 0 32`} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d={`M${60 + k * 16} ${-64 - k * 12} q12 16 0 32`} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" />
            </g>
          ))}
        </g>
        <path d="M520 834 L536 778 L600 778 L584 834 Z" fill={vg("#C8CEDB", 0.1, -0.1)} />
        <rect x={500} y={828} width={96} height={8} rx={3} fill="#AEB5C4" />
      </g>
      {/* potted plant */}
      <g transform={`translate(650 1000) scale(${build(0.6)})`}>
        <path d="M-26 0 L-30 -56 L30 -56 L26 0 Z" fill={vg("#D2733E", 0.1, -0.15)} />
        {[-40, -15, 10, 35].map((r, i) => <ellipse key={i} cx={Math.sin(r / 30) * 30} cy={-100} rx={13} ry={46} fill={i % 2 ? "#3E9E5C" : "#4CAF6A"} transform={`rotate(${r} 0 -56)`} />)}
      </g>
      {/* pillars + facade */}
      <rect x={-30} y={438} width={36} height={562} fill={hg("#E6DCC4")} />
      <rect x={694} y={438} width={36} height={562} fill={hg("#E6DCC4")} />
      <g opacity={build(0.1)}>
        <rect x={-34} y={432} width={768} height={46} fill={vg("#EFE6D2", 0.1, -0.08)} />
        <rect x={-34} y={472} width={768} height={8} fill="#000" opacity={0.12} />
      </g>
      {/* 3D sign */}
      <g transform={`translate(350 ${372 - (1 - build(0.15)) * 260})`} filter="url(#soft)">
        <rect x={-130} y={30} width={6} height={44} fill={INK} /><rect x={124} y={30} width={6} height={44} fill={INK} />
        <path d="M250 -64 L262 -54 L262 42 L250 32 Z" fill={b.dark} />
        <path d="M-250 32 L250 32 L262 42 L-238 42 Z" fill={shade(b.dark, -0.2)} />
        <rect x={-250} y={-64} width={500} height={96} rx={10} fill={vg(b.main, 0.12, -0.12)} />
        <rect x={-240} y={-54} width={480} height={76} rx={8} fill="none" stroke={GOLD} strokeWidth={3} />
        {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={-228 + i * 21.7} cy={-58} r={3} fill="#FFE6A8" opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />)}
        <text x={0} y={2} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={46} fill={b.accent} letterSpacing={3}>{name}</text>
        {badge}
      </g>
      {closed > 0.01 && (
        <g transform={`translate(350 700) rotate(${Math.sin(t * 3) * 3}) scale(${closed})`} filter="url(#soft)">
          <path d="M-30 -60 L0 -88 L30 -60" stroke={INK} strokeWidth={4} fill="none" />
          <rect x={-110} y={-60} width={220} height={70} rx={12} fill="#fff" stroke={RED} strokeWidth={5} />
          <text x={0} y={-14} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={36} fill={RED}>CLOSED</text>
        </g>
      )}
    </g>
  );
};

/* Mike's house (x 1700..2300 in world space). */
export const House: React.FC<{ t: number; night: number; leak: number; children: React.ReactNode; sky: string }> = ({ t, night, leak, children, sky }) => (
  <g transform="translate(1700 0)">
    <rect x={0} y={560} width={600} height={440} fill={vg("#F6E1C4", 0.04, -0.08)} />
    <rect x={0} y={880} width={600} height={105} fill={vg("#E7C49C", 0.04, -0.08)} />
    <rect x={0} y={985} width={600} height={15} fill="#A9744A" />
    <rect x={0} y={560} width={600} height={36} fill="url(#ceilShade)" />
    {/* window */}
    <g filter="url(#soft)">
      <rect x={48} y={632} width={176} height={190} rx={8} fill="#fff" />
      <rect x={58} y={642} width={156} height={170} fill={sky} />
      {night > 0.3 && <circle cx={170} cy={680} r={18} fill="#FFF4C9" opacity={night} />}
      <path d="M136 642 V812 M58 726 H214" stroke="#fff" strokeWidth={7} />
    </g>
    <path d="M36 620 Q60 720 44 838 L74 838 Q82 720 66 620 Z M236 620 Q212 720 228 838 L198 838 Q190 720 206 620 Z" fill={vg("#E0644F", 0.08, -0.12)} />
    <rect x={28} y={612} width={216} height={10} rx={5} fill="#8A5A3C" />
    <g transform="translate(360 660)" filter="url(#soft)"><rect x={-60} y={-44} width={120} height={88} rx={4} fill={vg(GOLD, 0.2, -0.15)} /><rect x={-52} y={-36} width={104} height={72} fill="#9ED3A8" /><circle cx={-20} cy={-6} r={12} fill="#FFE27A" /><path d="M-52 36 L-10 0 L20 22 L52 -6 V36 Z" fill="#4CAF6A" /></g>
    {/* lamp */}
    <rect x={528} y={800} width={6} height={185} fill="#7A6A55" />
    <path d="M496 800 L508 738 L554 738 L566 800 Z" fill={vg("#F5D38A", 0.15, -0.1)} />
    <ellipse cx={300} cy={992} rx={210} ry={14} fill={vg("#C95B4F", 0.1, -0.1)} />
    {/* leak: stain, drips, bucket */}
    {leak > 0.01 && (
      <g opacity={leak}>
        <ellipse cx={128} cy={600} rx={52} ry={12} fill="#7A6A4C" opacity={0.4} />
        {[0, 0.24, 0.48].map((o) => {
          const ph = ((t + o) % 0.72) / 0.72;
          return <path key={o} d={`M128 ${606 + ph * 330} q6 10 0 14 q-6 -4 0 -14`} fill="#5AA9F0" />;
        })}
        <path d="M96 940 L102 1000 L154 1000 L160 940 Z" fill={vg("#9AA4B5", 0.15, -0.1)} />
        <rect x={92} y={934} width={72} height={10} rx={5} fill="#B5BECC" />
        <ellipse cx={128} cy={944} rx={30} ry={5} fill="#5AA9F0" opacity={0.8} />
      </g>
    )}
    {/* couch + Mike */}
    <rect x={230} y={812} width={290} height={112} rx={30} fill={vg("#3E6FB0", 0.1, -0.1)} />
    {children}
    <rect x={215} y={896} width={320} height={84} rx={22} fill={vg("#4A7CC0", 0.1, -0.12)} />
    <rect x={200} y={856} width={44} height={124} rx={20} fill={hg("#355F99")} />
    <rect x={506} y={856} width={44} height={124} rx={20} fill={hg("#355F99")} />
    {/* roof */}
    <path d="M-40 576 L300 352 L640 576 Z" fill={vg("#D9534F", 0.06, -0.12)} />
    {[420, 470, 520].map((y) => { const half = ((y - 352) / 224) * 340; return <path key={y} d={`M${300 - half} ${y} H${300 + half}`} stroke="#B8423F" strokeWidth={4} opacity={0.6} />; })}
    <path d="M-40 576 L300 352 L640 576" stroke="#A93C39" strokeWidth={14} fill="none" strokeLinejoin="round" />
    <rect x={450} y={392} width={60} height={110} fill={hg("#B8423F")} />
    <rect x={440} y={384} width={80} height={18} fill="#9E3532" />
    <rect x={-20} y={562} width={640} height={18} fill="#A93C39" />
    {night > 0.05 && <circle cx={531} cy={770} r={200} fill="url(#glow)" opacity={night} />}
  </g>
);

/* ---------------- phone card screens ---------------- */

export const RoofTile: React.FC<{ c: string; k: number }> = ({ c, k }) => (
  <div style={{ height: 110, borderRadius: 16, background: `linear-gradient(180deg, ${c}55, ${c}22)`, overflow: "hidden", transform: `scale(${0.85 + 0.15 * k})`, opacity: k }}>
    <svg width="100%" height="100%" viewBox="0 0 200 110"><rect x="40" y="56" width="120" height="54" fill="#fff" opacity="0.9" /><path d="M26 60 L100 16 L174 60 Z" fill={c} /><rect x="88" y="78" width="24" height="32" fill={c} opacity="0.6" /></svg>
  </div>
);

export const Logo: React.FC<{ c: string }> = ({ c }) => (
  <svg width="30" height="26" viewBox="0 0 30 26"><path d="M2 14 L15 3 L28 14" stroke={c} strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M7 13 v11 h16 v-11" stroke="#fff" strokeWidth="3" fill="none" /></svg>
);

export type Anchors = Record<string, number>;
export const Screen: React.FC<{ kind: string; since: number; a: Anchors; you: string; rival: string; domain: string }> = ({ kind, since, a, you, rival, domain }) => {
  const { t, pop, ramp } = useT();
  const typed = (s: string, from: number, dur: number) => s.slice(0, Math.floor(interpolate(t, [from, from + dur], [0, s.length], clamp)));
  const caret = <span style={{ display: "inline-block", width: 2, height: 22, background: "#555", marginLeft: 2, verticalAlign: "middle", opacity: Math.floor(t * 3) % 2 }} />;

  if (kind === "apex") {
    // A tired, dated contact page: serif fonts, grey boxes, slow promise.
    const sent = pop(a.form + 0.1, 13);
    const waiting = t >= a.form + 0.1;
    return (
      <div style={{ height: "100%", background: "#ECECEA", fontFamily: "Georgia, 'Times New Roman', serif", color: "#333" }}>
        <div style={{ padding: "58px 20px 14px", background: "#D9D7D2", borderBottom: "3px solid #B8B5AE", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 26, color: RIVAL.main, letterSpacing: 1 }}>{rival}</div>
        </div>
        <div style={{ padding: "8px 20px", background: "#C9C6BF", fontSize: 15, color: "#555" }}>Home | About Us | Services | Contact</div>
        <div style={{ padding: "24px 22px" }}>
          <div style={{ fontSize: 30, fontWeight: 700 }}>Contact Us</div>
          <div style={{ fontSize: 16, marginTop: 6, color: "#666" }}>Please fill out the form below.</div>
          {[["Name", typed("Mike R.", since + 0.2, 0.4)], ["Phone", typed("(555) 014-2290", since + 0.6, 0.6)], ["Message", typed("Water coming thru ceiling, need help tonight!!", since + 1.1, 1.1)]].map(([k, v], i) => (
            <div key={k} style={{ marginTop: 14 }}>
              <div style={{ fontSize: 16, color: "#555" }}>{k}:</div>
              <div style={{ marginTop: 4, minHeight: i === 2 ? 90 : 44, background: "#fff", border: "2px solid #A9A6A0", padding: "8px 10px", fontSize: 18, fontFamily: "Inter, sans-serif" }}>{v}{t < a.form && caret}</div>
            </div>
          ))}
          <div style={{ marginTop: 16, display: "inline-block", padding: "10px 22px", background: "#D0CDC6", border: "2px solid #8F8C86", fontSize: 18 }}>Submit</div>
        </div>
        {waiting && (
          <div style={{ position: "absolute", inset: 0, background: `rgba(30,30,30,${0.4 * Math.min(1, sent)})`, display: "grid", placeItems: "center" }}>
            <div style={{ width: 380, background: "#fff", border: "2px solid #A9A6A0", padding: "26px 22px", textAlign: "center", transform: `scale(${sent})` }}>
              <div style={{ fontSize: 22, fontWeight: 700 }}>Thank you for your message.</div>
              <div style={{ fontSize: 18, color: "#666", marginTop: 10 }}>We will respond within<br /><b>2–3 business days.</b></div>
              <svg style={{ marginTop: 16, transform: `rotate(${Math.floor(t * 1.5) * 180}deg)`, transition: "none" }} width="54" height="70" viewBox="0 0 24 32"><path d="M3 2 h18 M3 30 h18 M5 2 c0 8 14 8 14 14 c0 6 -14 6 -14 14 M19 2 c0 8 -14 8 -14 14 c0 6 14 6 14 14" stroke="#8F8C86" strokeWidth="2" fill="none" /><path d="M8 26 h8 l-4 -6 z" fill="#E2B656" /></svg>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (kind === "book") {
    const sheet = pop(a.inspection - 0.1, 15);
    const tap1 = a.taps - 0.1, tap2 = a.taps + 0.15;
    const booked = pop(a.booked - 0.05, 12);
    const ripple = (at: number) => { const p = interpolate(t, [at, at + 0.4], [0, 1], clamp); return p > 0 && p < 1 ? <div style={{ position: "absolute", inset: -14, borderRadius: 99, border: `4px solid ${YOU.accent}`, transform: `scale(${0.6 + p * 0.8})`, opacity: 1 - p }} /> : null; };
    return (
      <div style={{ height: "100%", background: "#fff", position: "relative", overflow: "hidden" }}>
        <div style={{ padding: "56px 24px 14px", background: YOU.main, color: "#fff", display: "flex", alignItems: "center", gap: 10, fontWeight: 900, fontSize: 21, letterSpacing: 1.5 }}><Logo c={YOU.accent} />{you}</div>
        <div style={{ background: `linear-gradient(165deg, ${YOU.main}, #2F5585)`, color: "#fff", padding: "18px 24px 30px" }}>
          <div style={{ fontWeight: 900, fontSize: 44, lineHeight: 1.03, letterSpacing: -1.2 }}>Roof leak tonight?<br /><span style={{ color: YOU.accent }}>We've got you.</span></div>
          <div style={{ marginTop: 18, display: "inline-block", background: YOU.accent, fontWeight: 900, fontSize: 22, padding: "14px 22px", borderRadius: 99, transform: `scale(${1 + 0.04 * Math.sin(t * 7)})` }}>Book free inspection →</div>
        </div>
        <div style={{ display: "flex", gap: 8, padding: "16px 20px 0", flexWrap: "wrap" }}>{["★ 4.9 · 212 reviews", "Open 24/7", "Licensed"].map((x) => <div key={x} style={{ fontSize: 17, fontWeight: 800, color: INK, background: "#F2F4F8", padding: "9px 13px", borderRadius: 99 }}>{x}</div>)}</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: "16px 20px" }}>{["#7FB6E0", "#E7A86B", "#9DCB8F", "#C9A7E8"].map((c, i) => <RoofTile key={i} c={c} k={ramp(since + 0.2 + i * 0.08, since + 0.5 + i * 0.08)} />)}</div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 560, background: "#fff", borderRadius: "32px 32px 0 0", boxShadow: "0 -20px 50px rgba(15,25,50,0.25)", padding: "26px 22px", transform: `translateY(${(1 - sheet) * 600}px)` }}>
          <div style={{ fontWeight: 900, fontSize: 28, color: INK }}>Free inspection</div>
          <div style={{ fontSize: 17, fontWeight: 700, color: "#7B8196", marginTop: 4 }}>Pick a day</div>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            {["Mon", "Tue", "Wed", "Thu"].map((d, i) => {
              const on = d === "Tue" && t >= tap1;
              return <div key={d} style={{ position: "relative", flex: 1, textAlign: "center", padding: "14px 0", borderRadius: 18, background: on ? YOU.accent : "#F2F4F8", color: on ? "#fff" : INK, fontWeight: 900, fontSize: 20 }}>{d}<div style={{ fontSize: 15, opacity: 0.7 }}>{14 + i}</div>{d === "Tue" && ripple(tap1)}</div>;
            })}
          </div>
          <div style={{ fontSize: 17, fontWeight: 700, color: "#7B8196", marginTop: 18 }}>Pick a time</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 }}>
            {["9:00 AM", "10:30", "1:00 PM", "2:30", "4:00", "5:30"].map((h) => {
              const on = h === "9:00 AM" && t >= tap2;
              return <div key={h} style={{ position: "relative", textAlign: "center", padding: "13px 0", borderRadius: 14, background: on ? YOU.accent : "#F2F4F8", color: on ? "#fff" : INK, fontWeight: 800, fontSize: 18 }}>{h}{h === "9:00 AM" && ripple(tap2)}</div>;
            })}
          </div>
        </div>
        {t >= a.booked - 0.15 && (
          <div style={{ position: "absolute", inset: 0, background: `rgba(15,20,40,${0.45 * Math.min(1, booked)})`, display: "grid", placeItems: "center" }}>
            <div style={{ width: 380, borderRadius: 34, background: "#fff", padding: "32px 24px", textAlign: "center", transform: `scale(${booked}) translateY(${(1 - booked) * 80}px)` }}>
              <div style={{ display: "flex", justifyContent: "center" }}><Check size={92} /></div>
              <div style={{ fontWeight: 900, fontSize: 32, color: INK, marginTop: 14 }}>You're booked!</div>
              <div style={{ marginTop: 12, display: "flex", justifyContent: "center", gap: 10 }}>{["TUE", "9:00 AM"].map((x) => <div key={x} style={{ background: "#FFF1E5", borderRadius: 16, padding: "10px 16px", fontWeight: 900, fontSize: 24, color: YOU.accent }}>{x}</div>)}</div>
              <div style={{ fontSize: 17, fontWeight: 700, color: "#8A90A3", marginTop: 12 }}>Took 23 seconds</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (kind === "lead") {
    const n = pop(a.details - 0.15, 12);
    return (
      <div style={{ height: "100%", background: "linear-gradient(170deg, #22345C 0%, #3B4F86 50%, #7A5CC9 100%)", padding: "70px 18px 0", color: "#fff" }}>
        <div style={{ textAlign: "center", fontSize: 22, fontWeight: 700, opacity: 0.85 }}>Monday</div>
        <div style={{ textAlign: "center", fontSize: 96, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>11:07</div>
        <div style={{ marginTop: 30, padding: "18px 18px", borderRadius: 26, background: "rgba(255,255,255,0.94)", color: INK, transform: `translateY(${(1 - n) * -60}px) scale(${0.9 + 0.1 * n})`, opacity: Math.min(1, n * 1.4) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 800, color: "#7B8196" }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: YOU.main, display: "grid", placeItems: "center" }}><Logo c={YOU.accent} /></div>
            {you} · now
          </div>
          <div style={{ fontSize: 24, fontWeight: 900, marginTop: 10 }}>New booking: Mike R.</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#545A6E", marginTop: 6, lineHeight: 1.45 }}>Roof leak · living room ceiling<br />Free inspection · <span style={{ color: YOU.accent }}>Tue 9:00 AM</span><br />Phone + address saved</div>
        </div>
        <div style={{ marginTop: 14, display: "flex", gap: 10, opacity: ramp(a.details + 0.4, a.details + 0.8) }}>
          {["Call back", "Directions"].map((x) => <div key={x} style={{ flex: 1, textAlign: "center", padding: "14px 0", borderRadius: 99, background: "rgba(255,255,255,0.18)", fontWeight: 800, fontSize: 18 }}>{x}</div>)}
        </div>
      </div>
    );
  }

  // features: what your website does
  const rows: [string, string, number][] = [["Answers every question", "chat, 24/7", a.answers], ["Sends instant quotes", "in under a minute", a.quotes], ["Books inspections", "straight into your calendar", a.books], ["Day and night", "while you sleep", a.night]];
  return (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ padding: "56px 24px 14px", background: YOU.main, color: "#fff", display: "flex", alignItems: "center", gap: 10, fontWeight: 900, fontSize: 21 }}><Logo c={YOU.accent} />{domain}</div>
      <div style={{ padding: "26px 22px 0", fontWeight: 900, fontSize: 32, color: INK, letterSpacing: -0.6 }}>Your website, working<br />the night shift:</div>
      <div style={{ padding: "10px 18px" }}>
        {rows.map(([title, sub, at]) => {
          const k = pop(at - 0.08, 12);
          return (
            <div key={title} style={{ marginTop: 14, padding: "18px 18px", borderRadius: 22, background: k > 0.5 ? "#F0FBF5" : "#F5F6F9", display: "flex", alignItems: "center", gap: 14, transform: `scale(${0.94 + 0.06 * Math.min(1, k)})` }}>
              <div style={{ transform: `scale(${k})` }}><Check size={44} /></div>
              <div><div style={{ fontWeight: 900, fontSize: 23, color: INK }}>{title}</div><div style={{ fontWeight: 700, fontSize: 17, color: "#7B8196", marginTop: 2 }}>{sub}</div></div>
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
          <Screen kind={kind} since={since} a={a} you={you} rival={rival} domain={domain} />
          <div style={{ position: "absolute", top: W * 0.028, left: "50%", width: W * 0.28, height: W * 0.065, marginLeft: -W * 0.14, borderRadius: 99, background: "#151A2B" }} />
        </div>
      </div>
    </div>
  );
};

/* ---------------- HUD: scoreboard + one-word captions ---------------- */

export const Scoreboard: React.FC<{ show: number; apex: number; ridge: number; bumpAt: number[]; you: string; rival: string }> = ({ show, apex, ridge, bumpAt, you, rival }) => {
  const { t, pop } = useT();
  const bump = bumpAt.reduce((s, at) => s + (t >= at ? 0.25 * Math.exp(-(t - at) * 6) : 0), 0);
  const k = pop(show, 13);
  if (t < show) return null;
  const cell = (name: string, score: number, b: Brand, big: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 18px", borderRadius: 20, background: b.main, color: "#fff" }}>
      <span style={{ fontWeight: 800, fontSize: 22, letterSpacing: 1, opacity: 0.9 }}>{name.split(" ")[0]}</span>
      <span style={{ fontWeight: 900, fontSize: 40, color: b === YOU ? YOU.accent : "#fff", transform: `scale(${1 + big})`, display: "inline-block", minWidth: 30, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>{score}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", transform: `translateY(${(1 - k) * -200}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 30, background: "rgba(255,255,255,0.92)", boxShadow: "0 16px 40px rgba(0,0,0,0.22)" }}>
        {cell(rival, apex, RIVAL, 0)}
        <span style={{ fontWeight: 900, fontSize: 20, color: "#8A90A3", letterSpacing: 1 }}>JOBS</span>
        {cell(you, ridge, YOU, bump)}
      </div>
    </div>
  );
};

/* ---------------- the reel ---------------- */

type Cam = [number, number, number];
const TWO: Cam = [760, 700, 0.66];
const APEX: Cam = [350, 790, 1.42];
const RIDGE: Cam = [1170, 790, 1.42];
const HOUSE: Cam = [2000, 790, 1.42];
const RIDGE_UP: Cam = [1170, 960, 1.3];
const HOUSE_UP: Cam = [2000, 960, 1.3];

export const Steal: React.FC<StealProps> = ({ total, endAt, beats: b, words, voice, music, sfx, you, rival, domain, endCard }) => {
  loadFonts();
  const { t, fps, frame, pop, ramp } = useT();
  const w = (text: string, after = 0) => (words.find((x) => clean(x.text) === text.toLowerCase() && x.startMs / 1000 >= after)?.startMs ?? 0) / 1000;

  const a: Anchors = {
    steal: w("steal"), legal: w("legal"), great: w("great"), door2: w("door", b.same), street: w("street"), prices: w("prices"), five: w("five"), stars: w("stars"),
    storm: w("storm"), who: w("who"), job: w("job"), mike: w("mike"), eleven: w("eleven"), ceiling: w("ceiling"),
    calls: w("calls"), voicemail: w("voicemail"), fills: w("fills"), form: w("form", b.form), waits: w("waits"),
    steal2: w("steal", b.steal), him: w("him"), website: w("website", b.book), inspection: w("inspection"), taps: w("taps"), booked: w("booked"),
    ten: w("ten"), details: w("details"), phone: w("phone", b.lead), waiting: w("waiting"),
    answers: w("answers"), quotes: w("quotes"), books: w("books", b.reveal), night: w("night"),
    street2: w("street", b.close), storm2: w("storm", b.close), now: w("now", b.close), you2: w("you", b.close),
  };
  const cardAt = b.cta;

  // Camera keyframes [time, cam]
  const keys: [number, Cam][] = [
    [0, [760, 700, 0.6]], [b.same - 0.1, [760, 700, 0.64]], [b.same + 0.5, TWO], [b.storm - 0.1, TWO], [a.job, [760, 690, 0.72]],
    [b.mike - 0.25, [760, 690, 0.72]], [b.mike + 0.2, HOUSE], [a.calls - 0.05, HOUSE], [a.calls + 0.3, [2000, 800, 1.5]],
    [a.voicemail - 0.6, [2000, 800, 1.5]], [a.voicemail - 0.25, APEX], [b.form - 0.3, APEX], [b.form + 0.15, HOUSE_UP],
    [b.steal - 0.05, HOUSE_UP], [b.steal + 0.25, [2070, 820, 1.75]], [a.him + 0.15, [2070, 830, 1.85]], [b.book - 0.05, HOUSE_UP],
    [b.lead - 0.25, HOUSE_UP], [b.lead + 0.15, RIDGE_UP], [b.rival - 0.25, RIDGE_UP], [b.rival + 0.15, [350, 820, 1.55]],
    [b.reveal - 0.25, [350, 820, 1.55]], [b.reveal + 0.2, RIDGE_UP], [b.close - 0.1, RIDGE_UP], [b.close + 1.0, [1250, 690, 0.56]], [total, [1250, 680, 0.6]],
  ];
  const camAt = (time: number): Cam => {
    let i = 0;
    while (i < keys.length - 2 && time > keys[i + 1][0]) i++;
    const [t0, c0] = keys[i], [t1, c1] = keys[i + 1];
    const k = inOut(Math.min(1, Math.max(0, (time - t0) / Math.max(0.001, t1 - t0))));
    return [0, 1, 2].map((j) => c0[j] + (c1[j] - c0[j]) * k) as Cam;
  };
  const cam = camAt(t);
  const next = camAt(t + 1 / fps);
  const blur = Math.min(24, (Math.abs(next[0] - cam[0]) * cam[2] * fps) / 240);
  const shake = [a.storm, a.voicemail, a.steal2, a.legal].reduce((s, at) => s + (t >= at ? 8 * Math.exp(-(t - at) * 7) : 0), 0);
  const punch = 1 + [a.stars, a.booked, a.you2, a.job].reduce((s, at) => s + (t >= at ? 0.03 * Math.exp(-(t - at) * 5) : 0), 0);
  const camTransform = `translate(${540 + Math.sin(t * 60) * shake} 960) scale(${cam[2] * punch}) translate(${-cam[0]} ${-cam[1]})`;

  // Weather and time of day
  const storm = ramp(a.storm - 0.15, a.storm + 0.3) * (1 - ramp(b.steal - 0.3, b.steal + 0.3));
  const night = ramp(b.mike - 0.3, b.mike + 0.4, inOut) * (1 - ramp(b.reveal - 0.3, b.reveal + 0.5, inOut));
  const dawn = ramp(b.rival - 0.2, b.rival + 0.3) * (1 - ramp(b.reveal - 0.3, b.reveal + 0.3));
  const skyTop = mix(mix(mix("#5DB8EE", "#55657E", storm), "#0E1640", night), "#E79B7C", dawn * 0.5);
  const skyBot = mix(mix(mix("#CDEBFA", "#9DAABB", storm), "#2F407A", night), "#F6C9A0", dawn * 0.6);
  const sky = mix(skyBot, skyTop, 0.45);
  const dark = 0.52 * night * (1 - dawn * 0.4) + 0.22 * storm * (1 - night);
  const flash = [a.storm, a.job - 0.05].reduce((s, at) => s + Math.max(0, 1 - Math.abs(t - at - 0.05) * 9), 0);

  // Who is where
  const ownersHome = t >= b.mike - 0.3 && t < b.reveal - 0.3; // both owners gone for the night
  const rivalAsleep = t >= b.rival - 0.3 && t < b.reveal - 0.3;
  const shocked = t >= a.storm && t < a.job + 0.4;
  const lookUp = t >= a.who - 0.1 && t < b.mike;
  const talk = (from: number, to: number) => (t >= from && t < to ? Math.abs(Math.sin(t * 14)) : 0);
  const mikeOnPhone = t >= a.calls - 0.05 && t < a.voicemail + 0.5;
  const mikeScrolling = t >= b.form - 0.3 && t < b.lead + 0.3;
  const mikeHappy = t >= a.booked - 0.05;
  const mikeMood = mikeHappy ? "happy" : t >= b.mike - 0.3 ? (t >= a.waits ? "sad" : "shock") : "neutral";

  // Crowd: hook pedestrians drift from Apex to Ridge; the close sends a queue into Ridge.
  const peds = [
    { skin: "#F1C7A5", shirt: "#E86A5C", hair: "short" as const, hc: "#3B2A20" },
    { skin: "#8D5A3B", shirt: "#4FA3D9", hair: "curly" as const, hc: "#1F1612" },
    { skin: "#E9B48A", shirt: "#9B6BD6", hair: "bun" as const, hc: "#5A3A26" },
    { skin: "#C98E64", shirt: "#3DBA8C", hair: "short" as const, hc: "#2A1D18" },
    { skin: "#F6D2B8", shirt: "#F2B33D", hair: "bald" as const, hc: "#6B4A33" },
  ];
  const hookWalk = (i: number) => interpolate(t, [0.3 + i * 0.15, 3.3], [120 + i * 90, 1060 + i * 70], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const closeWalk = (i: number) => interpolate(t, [a.street2 - 0.3 + i * 0.18, a.you2 + 0.6 + i * 0.18], [2500 + i * 110, 1060 + i * 64], { ...clamp, easing: Easing.out(Easing.quad) });

  // Phone card schedule
  const screen = t >= b.form - 0.25 && t < b.steal - 0.15 ? "apex" : t >= b.book - 0.25 && t < b.lead - 0.15 ? "book" : t >= b.lead - 0.15 && t < b.rival - 0.2 ? "lead" : t >= b.reveal - 0.05 && t < b.close + 0.2 ? "features" : null;
  const since = { apex: b.form - 0.25, book: b.book - 0.25, lead: b.lead - 0.15, features: b.reveal - 0.05 }[screen ?? "apex"]!;
  const cardOut = screen === "apex" ? ramp(b.steal - 0.4, b.steal - 0.15) : screen === "features" ? ramp(b.close - 0.1, b.close + 0.2) : 0;

  const vol = (f: number) => {
    const s = f / fps;
    const duck = 1 - 0.65 * interpolate(s, [b.steal - 0.3, b.steal, a.him + 0.2, a.him + 0.5], [0, 1, 1, 0], clamp);
    return (music?.volume ?? 0) * duck * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], clamp);
  };
  const build = (d: number) => pop(0.1 + d, 13);
  const endK = pop(cardAt, 14);

  const ridgeBadge = (() => {
    const k = pop(a.great - 0.05, 10);
    return k > 0.01 && <g transform={`translate(0 -112) scale(${k})`}><rect x={-80} y={-26} width={160} height={50} rx={25} fill="#fff" /><text x={0} y={9} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#E8A33D">★ 4.9</text></g>;
  })();
  const apexBadge = (() => {
    const k = pop(a.door2 - 0.05, 10);
    return k > 0.01 && <g transform={`translate(0 -112) scale(${k})`}><rect x={-80} y={-26} width={160} height={50} rx={25} fill="#fff" /><text x={0} y={9} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#E8A33D">★ 4.9</text></g>;
  })();
  const webBadge = (() => {
    const k = pop(a.website - 0.05, 10);
    return k > 0.01 && <g transform={`translate(0 84) scale(${k})`}><rect x={-150} y={-4} width={300} height={50} rx={25} fill={GREEN} /><text x={0} y={30} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#fff">{domain}</text></g>;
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
          <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 6} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.9 0" /></filter>
          <radialGradient id="glow"><stop offset="0%" stopColor="#FFD58A" stopOpacity="0.8" /><stop offset="100%" stopColor="#FFD58A" stopOpacity="0" /></radialGradient>
          <radialGradient id="screenGlow"><stop offset="0%" stopColor="#A8F0D6" stopOpacity="0.7" /><stop offset="100%" stopColor="#A8F0D6" stopOpacity="0" /></radialGradient>
          <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#0B1020" stopOpacity="0.38" /></radialGradient>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7A8" stopOpacity="0.55" /><stop offset="1" stopColor="#FFE7A8" stopOpacity="0" /></linearGradient>
          <linearGradient id="ceilShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.16" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
          <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyBot} stopOpacity="0" /><stop offset="1" stopColor={skyBot} stopOpacity="0.85" /></linearGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#454B55" /><stop offset="1" stopColor="#33383F" /></linearGradient>
          <pattern id="tiles" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="15" height="15" fill="#2A2F3A" /><rect x="15" y="15" width="15" height="15" fill="#2A2F3A" /><rect x="15" width="15" height="15" fill="#F4F1EA" /><rect y="15" width="15" height="15" fill="#F4F1EA" /></pattern>
          <pattern id="diamonds" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 15 l6 8 l-6 8 l-6 -8 z" fill="#000" opacity="0.05" /></pattern>
          <pattern id="pavers" width="80" height="64" patternUnits="userSpaceOnUse"><rect width="80" height="64" fill="#E3E7EC" /><path d="M0 0 H80 M0 0 V64" stroke="#CDD3DA" strokeWidth="3" /></pattern>
        </defs>

        {/* stars + moon behind the world */}
        <g opacity={night * (1 - dawn)}>
          {Array.from({ length: 44 }, (_, i) => <circle key={i} cx={(i * 137) % 1080} cy={(i * 89) % 900} r={1.6 + (i % 3)} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />)}
          <circle cx={830} cy={250} r={58} fill="#FFF4C9" /><circle cx={852} cy={236} r={50} fill={skyTop} opacity={0.92} />
        </g>

        <g filter={blur > 0.4 ? "url(#mb)" : undefined}>
          <g transform={camTransform}>
            {[[-500, 60, 1.2], [300, 0, 0.9], [1100, 110, 1.3], [1900, 30, 1], [2700, 90, 1.1]].map(([x, y, s], i) => (
              <Cloud key={i} x={x + ((t * 16 + i * 220) % 700) - 350} y={y} s={s} o={Math.max(0, 1 - night * 0.9 - storm * 0.45)} />
            ))}
            <Skyline n={night} />
            <Tree x={-140} y={1000} s={1.1} />
            <Palm x={770} y={1000} s={1.05} />
            <Tree x={1600} y={1000} s={1.05} />
            <Palm x={2400} y={1000} s={1.1} />
            <Tree x={2620} y={1000} s={1.15} />

            {/* rival shop */}
            <Office ox={0} name={rival} b={RIVAL} t={t} build={build} night={night} sky={sky}
              hours={t < b.mike ? 14 + t * 0.03 : t < b.rival ? 23 : 7.9}
              lights={ownersHome && !rivalAsleep ? 0 : 1} ring={t >= a.calls + 0.1 && t < a.voicemail + 0.1} closed={pop(b.mike + 0.6, 11) * (1 - ramp(b.rival - 0.3, b.rival))}
              badge={apexBadge}
              people={(!ownersHome || rivalAsleep) && (
                <Person x={300} y={1000} s={1.6} t={t} phase={0.6} skin="#E5B08C" shirt={RIVAL.main} hair="bald" hairColor="#5A4030" mustache
                  mood={rivalAsleep ? "sleep" : shocked ? "shock" : t >= b.close ? "sad" : "neutral"} tilt={rivalAsleep ? 16 : lookUp ? -6 : 0}
                  armL={shocked ? [150, 15] : [4, 0]} armR={shocked ? [150, 15] : t >= b.close ? [30, 60] : [4, 0]} />
              )} />
            {rivalAsleep && [0, 1, 2].map((i) => {
              const p = ((t * 0.7 + i / 3) % 1);
              return <text key={i} x={360 + p * 60} y={620 - p * 120} fontFamily="Inter" fontWeight={900} fontSize={30 + p * 26} fill="#fff" opacity={(1 - p) * 0.9}>z</text>;
            })}

            {/* your shop */}
            <Office ox={820} name={you} b={YOU} t={t} build={(d) => build(d + 0.15)} night={night} sky={sky}
              hours={t < b.mike ? 14 + t * 0.03 : t < b.reveal ? 23.1 : 8}
              lights={ownersHome ? 0 : 1} ring={false} closed={0}
              badge={<>{ridgeBadge}{webBadge}</>}
              people={!ownersHome && (
                <Person x={250} y={1000} s={1.6} t={t} phase={1.7} skin="#E9B48A" shirt={YOU.accent} hair="short" hairColor="#3B2A20" hat="#FFC531" beard
                  mood={shocked ? "shock" : t >= b.reveal ? "happy" : t >= b.same ? "smug" : "neutral"} tilt={lookUp ? -6 : 0}
                  armL={t >= a.you2 ? [150, 25 + Math.sin(t * 12) * 18] : shocked ? [150, 15] : [4, 0]}
                  armR={shocked ? [150, 15] : t >= b.reveal ? [8, -80] : [4, 0]} hold={t >= b.reveal ? "mug" : null} />
              )} />
            {/* lead glow on your desk when the booking lands */}
            {t >= a.details - 0.1 && t < b.rival && <circle cx={1010} cy={810} r={130} fill="url(#screenGlow)" opacity={0.5 + 0.5 * Math.sin(t * 18)} />}

            {/* Mike's house */}
            <House t={t} night={night} leak={ramp(b.mike, b.mike + 0.4) * (1 - ramp(b.reveal - 0.3, b.reveal))} sky={sky}>
              <Person x={375} y={990} s={1.42} t={t} phase={2.4} skin="#F1C7A5" shirt="#7C5CFF" hair="curly" hairColor="#2A1D18"
                mood={mikeMood as PersonProps["mood"]} talk={talk(a.calls + 0.2, a.voicemail - 0.1)}
                hold={mikeOnPhone ? "handset" : mikeScrolling ? "phone" : null}
                armR={mikeOnPhone ? [60, 140] : mikeScrolling ? [5, -105] : mikeHappy && t < b.lead ? [150, 20] : [4, 0]}
                armL={mikeScrolling ? [5, -105] : mikeHappy && t < b.lead ? [150, 20] : [4, 0]} />
            </House>

            {/* street */}
            <rect x={-1800} y={1000} width={5200} height={64} fill="url(#pavers)" />
            <rect x={-1800} y={1000} width={5200} height={5} fill="#fff" />
            <rect x={-1800} y={1064} width={5200} height={16} fill={vg("#BFC6CE", 0.1, -0.15)} />
            <rect x={-1800} y={1080} width={5200} height={280} fill="url(#road)" />
            {Array.from({ length: 44 }, (_, i) => <rect key={i} x={-1800 + i * 120} y={1212} width={70} height={12} rx={6} fill="#E9DDB0" />)}
            <rect x={-1800} y={1360} width={5200} height={2400} fill="#2A2F37" />
            <Bush x={-260} y={1000} /><Bush x={730} y={1000} s={0.9} /><Bush x={1590} y={1000} s={0.85} /><Bush x={2340} y={1000} />
            {[1620, -230].map((x) => (
              <g key={x} transform={`translate(${x} 1000)`}>
                <rect x={-6} y={-340} width={12} height={340} fill={hg("#5C6577")} />
                <path d="M0 -340 q0 -22 32 -22 h22" stroke="#5C6577" strokeWidth={9} fill="none" />
                <rect x={44} y={-368} width={32} height={13} rx={4} fill={night > 0.3 ? "#FFE6A8" : "#AEB5C4"} />
              </g>
            ))}

            {/* pedestrians */}
            {t < b.same + 0.6 && peds.slice(0, 3).map((p, i) => {
              const x = hookWalk(i);
              const moving = t > 0.3 + i * 0.15 && t < 3.3;
              return <Person key={i} x={x} y={1040} s={1.0} t={t} phase={i} skin={p.skin} shirt={p.shirt} hair={p.hair} hairColor={p.hc} walk={moving ? t * 10 + i : null} mood="happy" />;
            })}
            {t >= a.street2 - 0.4 && peds.map((p, i) => {
              const x = closeWalk(i);
              const moving = t < a.you2 + 0.6 + i * 0.18;
              return <Person key={i} x={x} y={1040} s={1.05} t={t} phase={i} skin={p.skin} shirt={p.shirt} hair={p.hair} hairColor={p.hc} walk={moving ? t * 10 + i : null} flip={moving} mood="happy" />;
            })}

            {/* night / storm tint */}
            <rect x={-1800} y={-1600} width={5200} height={5400} fill="#0A1233" opacity={dark} />
            {/* lights that glow through */}
            {night > 0.05 && (
              <g opacity={night}>
                <circle cx={1700 + 531} cy={770} r={210} fill="url(#glow)" />
                {[1620 + 60, -230 + 60].map((x) => <circle key={x} cx={x} cy={640} r={130} fill="url(#glow)" opacity={0.7} />)}
                {mikeScrolling && <circle cx={2075} cy={850} r={110} fill="url(#screenGlow)" />}
                {rivalAsleep && [205, 495].map((x) => <circle key={x} cx={x} cy={620} r={230} fill="url(#glow)" opacity={0.75} />)}
              </g>
            )}

            {/* ---- story beats drawn over everything ---- */}
            {/* magnet pull in the hook */}
            {(() => {
              const k = pop(a.steal - 0.1, 10) * (1 - ramp(b.same - 0.2, b.same + 0.1));
              return k > 0.01 && (
                <g transform={`translate(1170 230) scale(${k * 1.3})`} filter="url(#soft)">
                  <path d="M-40 -40 v40 a40 40 0 0 0 80 0 v-40 h-24 v40 a16 16 0 0 1 -32 0 v-40 z" fill={RED} />
                  <rect x={-40} y={-56} width={24} height={18} fill="#E6E9EE" /><rect x={16} y={-56} width={24} height={18} fill="#E6E9EE" />
                  {[0, 1, 2].map((i) => <path key={i} d={`M${-70 - i * 22} ${30 + i * 4} q-16 -20 0 -40`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 12 + i)} />)}
                </g>
              );
            })()}
            {(() => {
              const k = pop(a.legal - 0.05, 9) * (1 - ramp(b.same - 0.1, b.same + 0.2));
              return k > 0.01 && (
                <g transform={`translate(760 520) rotate(-8) scale(${(2.2 - Math.min(1, k)) * 1.25})`} opacity={Math.min(1, k)}>
                  <rect x={-260} y={-70} width={520} height={130} rx={18} fill="rgba(255,255,255,0.92)" stroke={GREEN} strokeWidth={9} />
                  <text x={0} y={22} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill={GREEN} letterSpacing={2}>100% LEGAL</text>
                </g>
              );
            })()}
            {/* equal stats over both shops */}
            {[[350, a.prices], [1170, a.prices + 0.1]].map(([x, at], i) => (
              <Bubble key={`p${i}`} x={x} y={200} w={200} h={60} k={pop(at, 11) * (1 - ramp(b.storm, b.storm + 0.3))} tail={0}>
                <text x={0} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>$8,400</text>
              </Bubble>
            ))}
            {[[350, a.five], [1170, a.five + 0.1]].map(([x, at], i) => (
              <Bubble key={`s${i}`} x={x} y={120} w={240} h={60} k={pop(at, 11) * (1 - ramp(b.storm, b.storm + 0.3))}>
                <text x={0} y={-17} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill="#E8A33D">★★★★★</text>
              </Bubble>
            ))}
            {(() => {
              const k = pop(a.street - 0.05, 11) * (1 - ramp(b.storm, b.storm + 0.3));
              return k > 0.01 && <g transform={`translate(760 940) scale(${k})`} filter="url(#soft)"><rect x={-170} y={-40} width={340} height={70} rx={35} fill={INK} /><text x={0} y={8} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">SAME STREET</text></g>;
            })()}
            {/* who gets the job? */}
            {[350, 1170].map((x, i) => (
              <Bubble key={`q${i}`} x={x} y={260} w={110} h={110} k={pop(a.who + i * 0.1, 10) * (1 - ramp(b.mike - 0.3, b.mike - 0.1))}>
                <text x={0} y={-30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill={RED}>?</text>
              </Bubble>
            ))}
            {/* Mike tags */}
            <Bubble x={2075} y={600} w={170} h={58} k={pop(a.mike, 11) * (1 - ramp(b.call - 0.2, b.call))} color={INK}>
              <circle cx={-52} cy={-29} r={14} fill="#7C5CFF" /><text x={12} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">Mike</text>
            </Bubble>
            <Bubble x={1850} y={660} w={230} h={60} k={pop(a.eleven, 11) * (1 - ramp(b.call - 0.2, b.call))}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill={INK}>🕚 11:04 PM</text>
            </Bubble>
            {/* the call */}
            <Bubble x={2160} y={640} w={300} h={60} k={pop(a.calls + 0.15, 11) * (1 - ramp(a.voicemail - 0.7, a.voicemail - 0.5))} color="#fff">
              <PhoneGlyph x={-112} y={-30} c={GREEN} s={1.3} />
              <text x={14} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>Calling {rival.split(" ")[0]}…</text>
            </Bubble>
            <Bubble x={350} y={720} w={340} h={84} k={pop(a.voicemail - 0.05, 9) * (1 - ramp(b.form - 0.35, b.form - 0.15))} color={RED}>
              <text x={0} y={-46} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">Voicemail</text>
              <text x={0} y={-16} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#fff" opacity={0.9}>Mailbox is full</text>
            </Bubble>
            {/* the steal: magnet beam toward Mike */}
            {(() => {
              const k = pop(a.steal2 - 0.1, 10) * (1 - ramp(b.book - 0.15, b.book + 0.1));
              return k > 0.01 && (
                <g opacity={Math.min(1, k)}>
                  <g transform={`translate(1880 700) rotate(-90) scale(${k * 1.3})`} filter="url(#soft)">
                    <path d="M-40 -40 v40 a40 40 0 0 0 80 0 v-40 h-24 v40 a16 16 0 0 1 -32 0 v-40 z" fill={RED} />
                    <rect x={-40} y={-56} width={24} height={18} fill="#E6E9EE" /><rect x={16} y={-56} width={24} height={18} fill="#E6E9EE" />
                  </g>
                  {[0, 1, 2].map((i) => <path key={i} d={`M${1950 + i * 30} ${640 + i * 10} q20 60 0 120`} stroke={YOU.accent} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 14 + i)} />)}
                </g>
              );
            })()}
            {/* rival asleep: unread form */}
            <Bubble x={430} y={520} w={300} h={60} k={pop(a.waiting - 0.1, 11) * (1 - ramp(b.reveal - 0.35, b.reveal - 0.15))}>
              <text x={0} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>📩 1 unread form</text>
            </Bubble>
          </g>
        </g>

        {/* rain + lightning + grade */}
        {storm > 0.01 && (
          <g opacity={storm}>
            {Array.from({ length: 80 }, (_, i) => {
              const x = (i * 131) % 1180 - 50;
              const y = ((i * 263 + frame * 54) % 2100) - 120;
              return <rect key={i} x={x} y={y} width={5} height={62} rx={3} fill="#DCE6F5" opacity={0.5} transform={`rotate(14 ${x} ${y})`} />;
            })}
          </g>
        )}
        <rect width={1080} height={1920} fill="#fff" opacity={flash * 0.6} />
        <rect width={1080} height={1920} fill="url(#vignette)" />
        <rect width={1080} height={1920} filter="url(#grain)" opacity={0.07} style={{ mixBlendMode: "overlay" }} />
        <GradDefs />
      </svg>

      {screen && <PhoneCard key={screen} kind={screen} since={since} a={a} you={you} rival={rival} domain={domain} out={cardOut} />}
      {t < cardAt && (
        <Scoreboard show={a.who - 0.1} apex={0} ridge={t >= a.booked ? (t >= a.now ? Math.min(12, 1 + Math.floor((t - a.now) * 9)) : 1) : 0}
          bumpAt={[a.booked, a.now, a.you2]} you={you} rival={rival} />
      )}
      <OneWord words={words} until={cardAt} hot={["steal", "legal", "voicemail", "waits", "steal", "booked", "tuesday", "waiting", "website", "night", "you"]} />

      {/* end card */}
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
