import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Caption } from "@remotion/captions";
import { loadFonts } from "../fonts";
import { EndCard } from "../story/EndCard";
import type { Palette } from "../story/types";

export type ScenarioProps = {
  fps: number;
  width: number;
  height: number;
  total: number;
  endAt: number;
  beats: Record<string, number>;
  words: Caption[];
  highlight: string[];
  voice: { src: string; at: number };
  music: { src: string; startFrom: number; volume: number } | null;
  sfx: { at: number; src: string; volume: number }[];
  endCard: { logo: string; tagline: string; cta: string; handle: string };
  palette: Palette;
};

const INK = "#17142A";
const VIOLET = "#7C5CFF";
const RED = "#FF4D5E";
const GREEN = "#16C47F";
const GRAY = "#8E8AA3";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const outCubic = Easing.out(Easing.cubic);

/* ---------- small building blocks ---------- */

const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pop = (at: number, damping = 13) => spring({ frame: frame - at * fps, fps, config: { damping, stiffness: 190, mass: 0.8 } });
  const ramp = (a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: outCubic });
  return { t, frame, fps, pop, ramp };
};

const Phone: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => {
  const h = w * 2.05;
  return (
    <div style={{ width: w, height: h, borderRadius: w * 0.14, background: INK, padding: w * 0.032, boxShadow: "0 40px 80px rgba(40,24,110,0.22), 0 10px 24px rgba(40,24,110,0.14)", ...style }}>
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: w * 0.11, overflow: "hidden", background: "#fff" }}>
        {children}
        <div style={{ position: "absolute", top: w * 0.03, left: "50%", width: w * 0.28, height: w * 0.065, marginLeft: -w * 0.14, borderRadius: 99, background: INK }} />
      </div>
    </div>
  );
};

const StatusBar: React.FC<{ dark?: boolean; time?: string }> = ({ dark, time = "10:04" }) => (
  <div style={{ display: "flex", justifyContent: "space-between", padding: "18px 30px 0", fontSize: 20, fontWeight: 800, color: dark ? "#fff" : INK }}>
    <span>{time}</span>
    <span style={{ letterSpacing: 2 }}>●●● ▮</span>
  </div>
);

const House: React.FC<{ size: number; lit?: number; leak?: number }> = ({ size, lit = 0, leak = 0 }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 200 160">
    <rect x="30" y="70" width="140" height="85" rx="6" fill="#EDE7FF" />
    <path d="M18 78 L100 18 L182 78 Z" fill={INK} strokeLinejoin="round" />
    <rect x="86" y="105" width="28" height="50" rx="4" fill="#5B47C9" />
    <rect x="45" y="92" width="28" height="26" rx="4" fill={lit ? "#FFD36E" : "#C9BFF2"} opacity={0.6 + 0.4 * lit} />
    <rect x="127" y="92" width="28" height="26" rx="4" fill={lit ? "#FFD36E" : "#C9BFF2"} opacity={0.6 + 0.4 * lit} />
    {leak > 0 && <path d={`M60 ${84 + leak * 4} q4 7 0 11 q-4 -4 0 -11`} fill="#4DA3FF" opacity={leak} />}
  </svg>
);

const HardHat: React.FC<{ color: string; size: number }> = ({ color, size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="32" fill={color} opacity="0.14" />
    <path d="M14 38 a18 18 0 0 1 36 0 Z" fill={color} />
    <rect x="10" y="37" width="44" height="7" rx="3.5" fill={color} />
    <rect x="29" y="18" width="6" height="14" rx="3" fill="#fff" opacity="0.5" />
  </svg>
);

const Chip: React.FC<{ color: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ color, children, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "12px 22px", borderRadius: 99, background: "#fff", color, fontWeight: 800, fontSize: 26, boxShadow: "0 8px 24px rgba(40,24,110,0.1)", ...style }}>
    {children}
  </div>
);

const Check: React.FC<{ size: number; color?: string }> = ({ size, color = GREEN }) => (
  <svg width={size} height={size} viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill={color} /><path d="M11 20.5 l6 6 l12 -13" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Cross: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill={RED} /><path d="M13 13 l14 14 M27 13 l-14 14" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" /></svg>
);

/* ---------- scenes ---------- */

const Storm: React.FC<{ until: number; split: number }> = ({ until, split }) => {
  const { t, frame, pop, ramp } = useT();
  const inn = pop(0, 15);
  const flash = Math.max(0, 1 - Math.abs(t - 0.32) * 7) + Math.max(0, 1 - Math.abs(t - 0.5) * 10) * 0.6;
  const out = ramp(until - 0.25, until);
  const two = pop(split);
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - out }}>
      <div style={{ marginTop: 230, width: 900, height: 860, borderRadius: 60, overflow: "hidden", position: "relative", transform: `scale(${0.85 + 0.15 * inn}) translateY(${-two * 60}px)`,
        background: `linear-gradient(180deg, #221B4D 0%, #3B2F7A 70%, #514296 100%)`, boxShadow: "0 50px 100px rgba(40,24,110,0.3)" }}>
        {/* rain */}
        {Array.from({ length: 46 }, (_, i) => {
          const x = (i * 97) % 900;
          const y = ((i * 211 + frame * 38) % 980) - 80;
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: 4, height: 46, borderRadius: 4, background: "rgba(200,190,255,0.45)", transform: "rotate(14deg)" }} />;
        })}
        <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: flash * 0.75 }} />
        <svg style={{ position: "absolute", left: 560, top: 40, opacity: flash }} width="140" height="260" viewBox="0 0 70 130"><path d="M40 0 L10 70 L32 70 L18 130 L62 52 L38 52 L52 0 Z" fill="#FFE27A" /></svg>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, display: "flex", justifyContent: "center" }}><House size={560} leak={ramp(0.6, 1.2)} /></div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 60, background: "#2A2160" }} />
      </div>
      <div style={{ display: "flex", gap: 40, marginTop: -40, transform: `translateY(${-two * 60}px)` }}>
        {[["ROOFER A", GRAY], ["ROOFER B", VIOLET]].map(([name, c], i) => {
          const k = pop(split + i * 0.12);
          return (
            <div key={name} style={{ transform: `translateY(${(1 - k) * 80}px) scale(${0.6 + 0.4 * k})`, opacity: k, display: "flex", alignItems: "center", gap: 16, padding: "20px 34px 20px 22px", borderRadius: 32, background: "#fff", boxShadow: "0 16px 40px rgba(40,24,110,0.16)" }}>
              <HardHat color={c} size={74} />
              <span style={{ fontWeight: 900, fontSize: 40, color: INK, letterSpacing: 1 }}>{name}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Search: React.FC<{ from: number; until: number }> = ({ from, until }) => {
  const { t, pop, ramp } = useT();
  const inn = pop(from, 16);
  const out = ramp(until - 0.2, until);
  const query = "roofer near me";
  const typed = query.slice(0, Math.floor(interpolate(t, [from + 0.3, from + 1.2], [0, query.length], clamp)));
  const r1 = pop(from + 1.55), r2 = pop(from + 1.8);
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - out, transform: `scale(${1 - out * 0.08})` }}>
      <Chip color={INK} style={{ marginTop: 170, transform: `scale(${pop(from + 0.1)})` }}>
        <span style={{ color: "#4DA3FF" }}>●</span> 10:04 PM · water in the bedroom
      </Chip>
      <div style={{ marginTop: 40, transform: `translateY(${(1 - inn) * 400}px) rotate(${(1 - inn) * 6}deg)` }}>
        <Phone w={560}>
          <StatusBar />
          <div style={{ padding: "60px 34px 0" }}>
            <div style={{ fontWeight: 900, fontSize: 52, color: INK, letterSpacing: -1 }}>Search</div>
            <div style={{ marginTop: 26, height: 84, borderRadius: 42, background: "#F1EEFB", display: "flex", alignItems: "center", padding: "0 30px", fontSize: 32, fontWeight: 600, color: INK }}>
              <span style={{ opacity: 0.4, marginRight: 14 }}>⌕</span>{typed}<span style={{ width: 3, height: 36, background: VIOLET, marginLeft: 4, opacity: Math.floor(t * 3) % 2 }} />
            </div>
            {[
              { k: r1, name: "Roofer A", line: "Facebook page · 3 reviews", c: GRAY },
              { k: r2, name: "Roofer B", line: "ridgeroofing.com · Free quote in 30s", c: VIOLET },
            ].map((r) => (
              <div key={r.name} style={{ marginTop: 28, padding: 28, borderRadius: 30, background: "#fff", boxShadow: "0 10px 30px rgba(40,24,110,0.12)", border: `3px solid ${r.c}22`, transform: `translateY(${(1 - r.k) * 60}px)`, opacity: r.k, display: "flex", gap: 20, alignItems: "center" }}>
                <HardHat color={r.c} size={70} />
                <div><div style={{ fontWeight: 900, fontSize: 34, color: INK }}>{r.name}</div><div style={{ fontSize: 23, fontWeight: 600, color: r.c, marginTop: 6 }}>{r.line}</div></div>
              </div>
            ))}
          </div>
        </Phone>
      </div>
    </AbsoluteFill>
  );
};

/* Left: social page → call → voicemail. Right: website → quote form → booking. */
const LeftPhone: React.FC<{ b: Record<string, number>; stampAt: number; vmAt: number }> = ({ b, stampAt, vmAt }) => {
  const { t, pop, ramp } = useT();
  const calling = t >= b.call;
  const stamp = pop(stampAt, 10);
  const vm = pop(vmAt, 11);
  const ringPulse = (t * 1.6) % 1;
  return (
    <Phone w={466}>
      {!calling ? (
        <div>
          <div style={{ height: 210, background: "linear-gradient(135deg, #D9D6E3, #BEB9CF)" }} />
          <div style={{ padding: "0 26px", marginTop: -60 }}>
            <div style={{ width: 120, height: 120, borderRadius: 60, background: "#fff", padding: 8 }}><HardHat color={GRAY} size={104} /></div>
            <div style={{ fontWeight: 900, fontSize: 32, color: INK, marginTop: 10 }}>Roofer A Roofing</div>
            <div style={{ fontSize: 20, fontWeight: 600, color: GRAY, marginTop: 4 }}>Facebook page · 41 followers</div>
            <div style={{ marginTop: 26, padding: 22, borderRadius: 22, background: "#F4F3F7", position: "relative" }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: INK }}>Storm season special!!</div>
              <div style={{ height: 150, marginTop: 14, borderRadius: 14, background: "#DCD9E5" }} />
              <div style={{ fontSize: 18, color: GRAY, marginTop: 12, fontWeight: 600 }}>Mar 14, 2022 · 2 likes</div>
              <div style={{ position: "absolute", right: -6, top: 70, transform: `rotate(-12deg) scale(${stamp * 1.0})`, opacity: Math.min(1, stamp), border: `5px solid ${RED}`, color: RED, borderRadius: 14, padding: "8px 16px", fontWeight: 900, fontSize: 30, background: "rgba(255,255,255,0.92)" }}>LAST POST: 2022</div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ height: "100%", background: "linear-gradient(180deg, #2B2540, #17142A)", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 150, color: "#fff" }}>
          <div style={{ position: "relative", width: 170, height: 170 }}>
            {t < vmAt && <div style={{ position: "absolute", inset: 0, borderRadius: 99, border: "4px solid rgba(255,255,255,0.5)", transform: `scale(${1 + ringPulse * 0.6})`, opacity: 1 - ringPulse }} />}
            <div style={{ width: 170, height: 170, borderRadius: 99, background: "#3A3352", display: "grid", placeItems: "center" }}><HardHat color="#B9B3CF" size={130} /></div>
          </div>
          <div style={{ fontWeight: 900, fontSize: 34, marginTop: 30 }}>Roofer A</div>
          <div style={{ fontSize: 24, opacity: 0.7, marginTop: 8, fontWeight: 600 }}>{t < vmAt ? "Calling…" : "Call ended"}</div>
          <div style={{ marginTop: 70, transform: `scale(${vm})`, background: RED, borderRadius: 26, padding: "22px 30px", textAlign: "center", boxShadow: "0 16px 40px rgba(255,77,94,0.45)" }}>
            <div style={{ fontWeight: 900, fontSize: 32 }}>Voicemail</div>
            <div style={{ fontSize: 22, fontWeight: 700, opacity: 0.9, marginTop: 4 }}>Mailbox is full</div>
          </div>
          <div style={{ marginTop: "auto", marginBottom: 70, width: 96, height: 96, borderRadius: 99, background: RED, opacity: 1 - ramp(vmAt, vmAt + 0.3) * 0.5 }} />
        </div>
      )}
    </Phone>
  );
};

const RightPhone: React.FC<{ b: Record<string, number>; formAt: number; sentAt: number; bookAt: number }> = ({ b, formAt, sentAt, bookAt }) => {
  const { t, pop, ramp } = useT();
  const form = pop(formAt, 16);
  const fill = ramp(formAt + 0.25, sentAt);
  const sent = pop(sentAt, 11);
  const book = pop(bookAt, 12);
  const secs = Math.max(0, Math.round(30 - fill * 30));
  const typed = (s: string, a: number, z: number) => s.slice(0, Math.floor(interpolate(fill, [a, z], [0, s.length], clamp)));
  return (
    <Phone w={466}>
      <div style={{ height: "100%", background: "#fff", position: "relative" }}>
        <div style={{ height: 500, background: "linear-gradient(170deg, #2A1E66 0%, #5B47C9 100%)", padding: "52px 26px 0", color: "#fff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800 }}><span style={{ letterSpacing: 2 }}>RIDGE</span><span style={{ opacity: 0.7 }}>☰</span></div>
          <div style={{ fontWeight: 900, fontSize: 44, lineHeight: 1.02, marginTop: 34, letterSpacing: -1 }}>Storm damage?<br />Free quote in 30s.</div>
          <div style={{ marginTop: 22, display: "inline-block", background: "#fff", color: VIOLET, fontWeight: 900, fontSize: 22, padding: "14px 22px", borderRadius: 99 }}>Get my quote →</div>
          <div style={{ position: "absolute", right: 10, top: 330 }}><House size={190} lit={1} /></div>
        </div>
        <div style={{ padding: "26px 26px 0", display: "flex", gap: 10 }}>
          {["★ 4.9 · 212 reviews", "Licensed"].map((x) => <div key={x} style={{ fontSize: 18, fontWeight: 800, color: INK, background: "#F1EEFB", padding: "10px 14px", borderRadius: 99 }}>{x}</div>)}
        </div>
        {/* Quote sheet */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 640, background: "#fff", borderRadius: "34px 34px 0 0", boxShadow: "0 -20px 50px rgba(40,24,110,0.25)", padding: "30px 26px", transform: `translateY(${(1 - form) * 680}px)` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: 900, fontSize: 30, color: INK }}>Free quote</div>
            <div style={{ fontWeight: 900, fontSize: 28, color: VIOLET, fontVariantNumeric: "tabular-nums" }}>0:{String(secs).padStart(2, "0")}</div>
          </div>
          {[["Address", typed("214 Oak Ridge Dr", 0, 0.4)], ["Problem", typed("Leak in the bedroom", 0.35, 0.8)]].map(([k, v]) => (
            <div key={k} style={{ marginTop: 20 }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: GRAY }}>{k}</div>
              <div style={{ marginTop: 8, height: 64, borderRadius: 16, border: "2.5px solid #E4DEFA", padding: "0 18px", display: "flex", alignItems: "center", fontSize: 24, fontWeight: 700, color: INK }}>{v}</div>
            </div>
          ))}
          <div style={{ marginTop: 22, height: 12, borderRadius: 99, background: "#EEEAFB" }}><div style={{ height: "100%", width: `${fill * 100}%`, borderRadius: 99, background: VIOLET }} /></div>
          <div style={{ marginTop: 24, padding: "20px 22px", borderRadius: 22, background: "#EAFBF3", display: "flex", gap: 16, alignItems: "center", transform: `scale(${sent})`, opacity: Math.min(1, sent) }}>
            <Check size={50} />
            <div><div style={{ fontWeight: 900, fontSize: 26, color: INK }}>Quote ready: $8,400</div><div style={{ fontSize: 19, fontWeight: 700, color: GREEN, marginTop: 2 }}>Pick a time for inspection</div></div>
          </div>
        </div>
        {/* Booking confirmation */}
        {t >= bookAt - 0.1 && (
          <div style={{ position: "absolute", inset: 0, background: `rgba(23,20,42,${0.45 * Math.min(1, book)})`, display: "grid", placeItems: "center" }}>
            <div style={{ width: 360, borderRadius: 34, background: "#fff", padding: "34px 26px", textAlign: "center", transform: `scale(${book}) translateY(${(1 - book) * 80}px)` }}>
              <div style={{ display: "flex", justifyContent: "center" }}><Check size={96} /></div>
              <div style={{ fontWeight: 900, fontSize: 32, color: INK, marginTop: 18 }}>Inspection booked</div>
              <div style={{ marginTop: 16, display: "flex", justifyContent: "center", gap: 12 }}>
                <div style={{ background: "#F1EEFB", borderRadius: 18, padding: "12px 18px", fontWeight: 900, fontSize: 26, color: VIOLET }}>TUE</div>
                <div style={{ background: "#F1EEFB", borderRadius: 18, padding: "12px 18px", fontWeight: 900, fontSize: 26, color: VIOLET }}>9:00 AM</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Phone>
  );
};

const Split: React.FC<{ b: Record<string, number>; w: (s: string, after?: number) => number }> = ({ b, w }) => {
  const { t, pop, ramp } = useT();
  const inn = pop(b.a - 0.2, 16);
  const out = ramp(b.diff - 0.05, b.diff + 0.35);
  // Which side is "on": left during a/call, right during b/book, both from pay.
  const focusRight = ramp(b.b - 0.2, b.b + 0.2) * (1 - ramp(b.pay - 0.2, b.pay + 0.15));
  const focusLeft = (1 - ramp(b.b - 0.2, b.b + 0.2)) + ramp(b.pay - 0.2, b.pay + 0.15);
  const leftOn = Math.min(1, focusLeft), rightOn = Math.min(1, focusRight + ramp(b.pay - 0.2, b.pay + 0.15));
  const pay = ramp(b.pay - 0.1, b.pay + 0.4);
  const money = interpolate(t, [w("eight"), w("job.") + 0.2], [0, 8400], { ...clamp, easing: outCubic });
  const sameSkills = pop(w("skills.") - 0.15);
  const leftResult = pop(w("eight") - 0.05), rightResult = pop(w("eight") + 0.05);
  const col = (side: "L" | "R", on: number, k: number) => ({
    opacity: (0.35 + 0.65 * on) * k,
    transform: `translateY(${(1 - k) * 300}px) scale(${(0.94 + 0.06 * on) * (1 - pay * 0.22)})`,
    filter: `saturate(${0.3 + 0.7 * on})`,
    transformOrigin: "50% 0%",
  });
  const kL = pop(b.a - 0.2, 16), kR = pop(b.a - 0.1, 16);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      {/* divider */}
      <div style={{ position: "absolute", left: 538, top: 180, width: 4, height: 1300 * inn, borderRadius: 4, background: "rgba(124,92,255,0.18)" }} />
      {([
        ["L", 34, GRAY, "ROOFER A", "no website", leftOn, kL],
        ["R", 556, VIOLET, "ROOFER B", "website", rightOn, kR],
      ] as const).map(([side, x, c, name, sub, on, k]) => (
        <div key={side} style={{ position: "absolute", left: x, top: 150, width: 490, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, opacity: k, transform: `scale(${0.9 + 0.1 * on})` }}>
            <HardHat color={c} size={58} />
            <div><div style={{ fontWeight: 900, fontSize: 34, color: INK, lineHeight: 1 }}>{name}</div><div style={{ fontWeight: 800, fontSize: 22, color: c, marginTop: 4 }}>{sub}</div></div>
          </div>
          <div style={{ marginTop: 30, ...col(side, on, k) }}>
            {side === "L" ? <LeftPhone b={b} stampAt={w("2022.") - 0.05} vmAt={w("Voicemail.") - 0.05} /> : <RightPhone b={b} formAt={w("Free") - 0.1} sentAt={w("seconds.") + 0.45} bookAt={w("books") - 0.05} />}
          </div>
        </div>
      ))}
      {/* Payoff */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1010, display: "flex", justifyContent: "center", opacity: sameSkills, transform: `scale(${sameSkills})` }}>
        <Chip color={INK} style={{ fontSize: 32, padding: "16px 30px" }}><Check size={40} color={VIOLET} /> Same skills. Same prices.</Chip>
      </div>
      {[["L", 34, RED, "$0", leftResult, <Cross size={64} key="x" />], ["R", 556, GREEN, `$${Math.round(money).toLocaleString("en-US")}`, rightResult, <Check size={64} key="c" />]].map(([side, x, c, v, k, icon]) => (
        <div key={side as string} style={{ position: "absolute", left: x as number, top: 1130, width: 490, display: "flex", justifyContent: "center" }}>
          <div style={{ transform: `scale(${k as number})`, opacity: Math.min(1, k as number), display: "flex", alignItems: "center", gap: 18, background: "#fff", borderRadius: 34, padding: "22px 34px", boxShadow: `0 20px 50px ${c as string}40` }}>
            {icon as React.ReactNode}
            <span style={{ fontWeight: 900, fontSize: 80, color: c as string, letterSpacing: -2, fontVariantNumeric: "tabular-nums" }}>{v as string}</span>
          </div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

const Difference: React.FC<{ from: number; webAt: number }> = ({ from, webAt }) => {
  const { pop } = useT();
  const q = pop(from, 14);
  const web = pop(webAt, 9);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", marginTop: -180 }}>
      <div style={{ fontWeight: 900, fontSize: 92, color: INK, letterSpacing: -3, opacity: q, transform: `translateY(${(1 - q) * 60}px)` }}>The difference?</div>
      <div style={{ marginTop: 34, transform: `scale(${web}) rotate(${(1 - Math.min(1, web)) * -8}deg)`, background: VIOLET, color: "#fff", fontWeight: 900, fontSize: 150, letterSpacing: -5, padding: "10px 54px 22px", borderRadius: 48, boxShadow: "0 40px 90px rgba(124,92,255,0.45)" }}>
        a website.
      </div>
    </AbsoluteFill>
  );
};

/* Word-by-word captions in short chunks. */
const Captions: React.FC<{ words: Caption[]; highlight: string[]; until: number }> = ({ words, highlight, until }) => {
  const { t, fps, frame } = useT();
  if (t >= until) return null;
  const chunks: Caption[][] = [];
  let cur: Caption[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const end = /[.?!,]$/.test(w.text.trim());
    const gap = i < words.length - 1 ? words[i + 1].startMs - w.endMs : 999;
    if (cur.length >= 3 || end || gap > 250) { chunks.push(cur); cur = []; }
  });
  if (cur.length) chunks.push(cur);
  const ms = t * 1000;
  const chunk = chunks.find((c, i) => ms >= c[0].startMs - 60 && ms < (chunks[i + 1]?.[0].startMs ?? c[c.length - 1].endMs + 400) - 60);
  if (!chunk) return null;
  const startF = (chunk[0].startMs / 1000) * fps;
  const k = spring({ frame: frame - startF + 2, fps, config: { damping: 14, stiffness: 220 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 300 }}>
      <div style={{ display: "flex", gap: 18, transform: `scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 1.5) }}>
        {chunk.map((w, i) => {
          const on = ms >= w.startMs - 40;
          const hl = highlight.includes(w.text.trim());
          return (
            <span key={i} style={{ fontWeight: 900, fontSize: 76, letterSpacing: -2, color: hl && on ? "#fff" : INK, opacity: on ? 1 : 0.28, background: hl && on ? VIOLET : "transparent", borderRadius: 18, padding: "0 14px 6px" }}>
              {w.text.trim()}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Scenario: React.FC<ScenarioProps> = ({ total, endAt, beats: b, words, highlight, voice, music, sfx, endCard, palette }) => {
  loadFonts();
  const { t, fps, frame } = useT();
  const w = (text: string, after = 0) => (words.find((x) => x.text.trim() === text && x.startMs / 1000 >= after)?.startMs ?? 0) / 1000 + voice.at;
  const vol = (f: number) => (music?.volume ?? 0) * interpolate(f / fps, [0, 0.3, endAt, endAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], clamp);
  const bg = `radial-gradient(45% 28% at ${18 + Math.sin(frame / 40) * 4}% 12%, ${palette.blobs[0]} 0%, ${palette.blobs[0]}00 100%), radial-gradient(45% 30% at ${84 - Math.sin(frame / 46) * 4}% 88%, ${palette.blobs[1]} 0%, ${palette.blobs[1]}00 100%), radial-gradient(40% 25% at 88% 30%, ${palette.blobs[2]} 0%, ${palette.blobs[2]}00 100%), ${palette.base}`;
  // Small camera punch-ins on the key moments.
  const punch = 1 + [w("storm."), w("Voicemail."), w("website."), w("books"), w("job.")].reduce((s, at) => s + (t >= at ? 0.035 * Math.exp(-(t - at) * 5) : 0), 0);
  const shifted = words.map((x) => ({ ...x, startMs: x.startMs + voice.at * 1000, endMs: x.endMs + voice.at * 1000 }));
  return (
    <AbsoluteFill style={{ background: bg, fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      <Audio src={staticFile(voice.src)} trimBefore={0} />
      {music && <Audio src={staticFile(music.src)} trimBefore={Math.round(music.startFrom * fps)} volume={vol} />}
      {sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} layout="none">
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ transform: `scale(${punch})` }}>
      {t < b.search + 0.1 && <Storm until={b.search} split={w("Two")} />}
      {t >= b.search - 0.05 && t < b.a + 0.1 && <Search from={b.search} until={b.a} />}
      {t >= b.a - 0.25 && t < b.diff + 0.5 && <Split b={b} w={w} />}
      {t >= b.diff && t < endAt && <Difference from={b.diff} webAt={w("website.", 18) - 0.05} />}
      </AbsoluteFill>
      <Captions words={shifted} highlight={highlight} until={b.diff} />
      {t >= endAt && (
        <Sequence from={Math.round(endAt * fps)}>
          <EndCard {...endCard} palette={palette} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
