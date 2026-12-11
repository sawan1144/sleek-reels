import { Audio } from "@remotion/media";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile } from "remotion";
import type { Caption } from "@remotion/captions";
import { loadFonts } from "../fonts";
import { BotFace, Bubble, Bush, CHAR, Check, clamp, clean, Cloud, CYAN, GradDefs, GREEN, hg, INK, inOut, mix, OneWord, Palm, Person, PhoneGlyph, RED, RIVAL, Robot, Tree, useT, vg, YOU, type PersonProps } from "./kit";
import { House, Logo, Office, Scoreboard, Screen as StealScreen, Skyline, type Anchors } from "./Steal";

/**
 * "Steal customers from the roofer next door", v2: your shop wins with a website AND an AI assistant.
 * Same street world as Steal; new beats: the assistant greets Mike, answers his questions, and books him.
 */
export type StealBotProps = {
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

/* ---------------- phone screens unique to this reel ---------------- */

const Screen: React.FC<{ kind: string; since: number; a: Anchors; you: string; rival: string; domain: string }> = (p) => {
  const { kind, since, a, you, domain } = p;
  const { t, pop } = useT();
  if (kind === "apex") return <StealScreen {...p} />;

  if (kind === "chat") {
    const widget = pop(a.ai - 0.1, 15);
    type M = { at: number; who: "user" | "bot" | "typing" | "slots" | "booked"; text?: string; until?: number };
    const ms: M[] = [
      { at: a.hi - 0.2, who: "bot", text: "Hi Mike! 👋 I'm Ridge's AI assistant. Got a leak? I can help right now." },
      { at: a.do - 0.05, who: "user", text: "Do you handle insurance claims?" },
      { at: a.claims + 0.15, who: "typing", until: a.yep - 0.05 },
      { at: a.yep - 0.05, who: "bot", text: "Yep! We handle the whole claim with your insurer. 📄" },
      { at: a.how - 0.05, who: "user", text: "How soon can you come?" },
      { at: a.come + 0.1, who: "typing", until: a.tomorrow - 0.05 },
      { at: a.tomorrow - 0.05, who: "bot", text: "Tomorrow, 9 AM. Free inspection. Want it?" },
      { at: a.two - 0.1, who: "slots" },
      { at: a.booked - 0.05, who: "booked" },
    ];
    const shown = ms.filter((m) => t >= m.at && !(m.who === "typing" && t >= (m.until ?? 0)));
    const tap = (at: number) => { const q = interpolate(t, [at, at + 0.4], [0, 1], clamp); return q > 0 && q < 1 ? <div style={{ position: "absolute", inset: -12, borderRadius: 99, border: `4px solid ${YOU.accent}`, transform: `scale(${0.6 + q * 0.8})`, opacity: 1 - q }} /> : null; };
    return (
      <div style={{ height: "100%", background: "#fff", position: "relative", overflow: "hidden" }}>
        <div style={{ padding: "56px 24px 14px", background: YOU.main, color: "#fff", display: "flex", alignItems: "center", gap: 10, fontWeight: 900, fontSize: 21, letterSpacing: 1.5 }}><Logo c={YOU.accent} />{you}</div>
        <div style={{ background: `linear-gradient(165deg, ${YOU.main}, #2F5585)`, color: "#fff", padding: "18px 24px 30px" }}>
          <div style={{ fontWeight: 900, fontSize: 44, lineHeight: 1.03, letterSpacing: -1.2 }}>Roof leak tonight?<br /><span style={{ color: YOU.accent }}>We've got you.</span></div>
          <div style={{ marginTop: 16, fontSize: 18, fontWeight: 700, opacity: 0.85 }}>★ 4.9 · 212 reviews · Open 24/7</div>
        </div>
        {/* chat widget slides up over the site */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, top: 170, background: "#F3F5F9", borderRadius: "30px 30px 0 0", boxShadow: "0 -20px 50px rgba(15,25,50,0.3)", transform: `translateY(${(1 - widget) * 900}px)`, display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "16px 18px", background: CHAR, color: "#fff", borderRadius: "30px 30px 0 0", display: "flex", alignItems: "center", gap: 10 }}>
            <BotFace size={44} />
            <div><div style={{ fontWeight: 900, fontSize: 20 }}>Ridge Assistant</div><div style={{ fontSize: 14, fontWeight: 700, color: CYAN }}>● online · replies instantly</div></div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "0 14px 16px", overflow: "hidden" }}>
            {shown.map((m, i) => {
              const k = pop(m.at, 13);
              const style: React.CSSProperties = { marginTop: 10, maxWidth: "84%", padding: "14px 18px", borderRadius: 22, fontSize: 22, fontWeight: 600, lineHeight: 1.3, transform: `translateY(${(1 - k) * 30}px) scale(${0.92 + 0.08 * k})`, opacity: Math.min(1, k * 1.5) };
              if (m.who === "user") return <div key={i} style={{ ...style, alignSelf: "flex-end", background: YOU.accent, color: "#fff", borderBottomRightRadius: 6 }}>{m.text}</div>;
              if (m.who === "typing") return <div key={i} style={{ ...style, alignSelf: "flex-start", background: "#fff", display: "flex", gap: 6 }}>{[0, 1, 2].map((d) => <span key={d} style={{ width: 10, height: 10, borderRadius: 9, background: "#9AA2B4", opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 8 + d)) }} />)}</div>;
              if (m.who === "slots") return (
                <div key={i} style={{ ...style, alignSelf: "stretch", maxWidth: "100%", background: "transparent", padding: 0, display: "flex", gap: 10 }}>
                  {["Tomorrow 9:00 AM", "Book it"].map((x, j) => {
                    const on = t >= (j === 0 ? a.two : a.taps) - 0.05;
                    return <div key={x} style={{ position: "relative", flex: 1, textAlign: "center", padding: "16px 0", borderRadius: 18, background: on ? YOU.accent : "#fff", color: on ? "#fff" : INK, fontWeight: 900, fontSize: 20, border: `2px solid ${YOU.accent}` }}>{x}{tap(j === 0 ? a.two - 0.05 : a.taps - 0.05)}</div>;
                  })}
                </div>
              );
              if (m.who === "booked") return (
                <div key={i} style={{ ...style, alignSelf: "stretch", maxWidth: "100%", background: "#EAFBF3", border: `2px solid ${GREEN}`, display: "flex", alignItems: "center", gap: 12 }}>
                  <Check size={44} />
                  <div><div style={{ fontWeight: 900, fontSize: 22, color: INK }}>Inspection booked</div><div style={{ fontSize: 16, color: "#5B7A6B", fontWeight: 700 }}>Tomorrow 9:00 AM · insurance claim ✓</div></div>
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

  if (kind === "lead") {
    const n = pop(a.details - 0.15, 12);
    return (
      <div style={{ height: "100%", background: "linear-gradient(170deg, #22345C 0%, #3B4F86 50%, #7A5CC9 100%)", padding: "70px 18px 0", color: "#fff" }}>
        <div style={{ textAlign: "center", fontSize: 22, fontWeight: 700, opacity: 0.85 }}>Monday</div>
        <div style={{ textAlign: "center", fontSize: 96, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>11:08</div>
        <div style={{ marginTop: 30, padding: "18px 18px", borderRadius: 26, background: "rgba(255,255,255,0.94)", color: INK, transform: `translateY(${(1 - n) * -60}px) scale(${0.9 + 0.1 * n})`, opacity: Math.min(1, n * 1.4) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 800, color: "#7B8196" }}>
            <BotFace size={34} />Ridge Assistant · now
          </div>
          <div style={{ fontSize: 24, fontWeight: 900, marginTop: 10 }}>New booking: Mike R.</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#545A6E", marginTop: 6, lineHeight: 1.45 }}>Leak · living room ceiling<br />Insurance claim: yes<br />Inspection · <span style={{ color: YOU.accent }}>Tomorrow 9:00 AM</span><br />Phone + address saved</div>
        </div>
      </div>
    );
  }

  // features: website + AI assistant
  const rows: [string, string, number][] = [["Answers every question", "AI chat on your site, 24/7", a.answers], ["Quotes on the spot", "no call-backs", a.quotes], ["Books the inspection", "straight into your calendar", a.books], ["All night long", "while you sleep", a.night]];
  return (
    <div style={{ height: "100%", background: "#fff" }}>
      <div style={{ padding: "56px 24px 14px", background: YOU.main, color: "#fff", display: "flex", alignItems: "center", gap: 10, fontWeight: 900, fontSize: 21 }}><Logo c={YOU.accent} />{domain}</div>
      <div style={{ padding: "24px 22px 0", display: "flex", alignItems: "center", gap: 12 }}>
        <BotFace size={58} />
        <div style={{ fontWeight: 900, fontSize: 30, color: INK, letterSpacing: -0.6, lineHeight: 1.05 }}>Website + AI assistant</div>
      </div>
      <div style={{ padding: "8px 18px" }}>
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

/* ---------------- the reel ---------------- */

type Cam = [number, number, number];
const TWO: Cam = [760, 700, 0.66];
const APEX: Cam = [350, 790, 1.42];
const HOUSE: Cam = [2000, 790, 1.42];
const RIDGE_UP: Cam = [1170, 960, 1.3];
const HOUSE_UP: Cam = [2050, 960, 1.3];

export const StealBot: React.FC<StealBotProps> = ({ total, beats: b, words, voice, music, sfx, you, rival, domain, endCard }) => {
  loadFonts();
  const { t, fps, frame, pop, ramp } = useT();
  const w = (text: string, after = 0) => (words.find((x) => clean(x.text) === text.toLowerCase() && x.startMs / 1000 >= after)?.startMs ?? 0) / 1000;

  const a: Anchors = {
    steal: w("steal"), roofer: w("roofer"), next: w("next"), completely: w("completely"), legal: w("legal"),
    both: w("both"), great: w("great"), street: w("street"), prices: w("same", w("street")), five: w("same", w("prices")), stars: w("stars"),
    then: w("then"), storm: w("storm"), who: w("who"), job: w("job"), meet: w("meet"), mike: w("mike"), eleven: w("eleven"), ceiling: w("ceiling"),
    calls: w("calls"), voicemail: w("voicemail"), tries: w("tries"), contact: w("contact"), form: w("we'll") - 0.15, days: w("days"),
    steal2: w("steal", b.steal), him: w("him"), website: w("website", b.site), ai: w("ai", b.site), hi: w("hi"),
    do: w("do", b.chat), claims: w("claims"), yep: w("yep"), how: w("how", b.chat), come: w("come"), tomorrow: w("tomorrow"),
    two: w("two", b.book), taps: w("taps"), booked: w("booked"), and2: w("and", w("booked")), details: w("details"),
    still: w("still"), waiting: w("waiting"), answers: w("answers"), quotes: w("quotes"), books: w("books", b.reveal), night: w("night", b.reveal),
    street2: w("street", b.close), now: w("now", b.close), you2: w("you", b.close),
  };
  const cardAt = b.cta;

  // Camera: a new framing every 1–2 s through the hook.
  const keys: [number, Cam][] = [
    [0, [1170, 640, 1.15]], [a.roofer - 0.1, [1170, 640, 1.18]], [a.next, [400, 640, 1.18]], [a.completely - 0.2, [400, 640, 1.2]], [a.completely + 0.15, TWO],
    [a.street - 0.25, [760, 680, 0.68]], [a.street + 0.15, [760, 760, 0.62]], [a.prices - 0.1, [760, 640, 0.72]], [a.five - 0.1, [760, 600, 0.76]],
    [b.storm - 0.1, [760, 640, 0.7]], [a.job, [760, 690, 0.74]],
    [b.mike - 0.25, [760, 690, 0.74]], [b.mike + 0.2, HOUSE], [a.calls - 0.05, HOUSE], [a.calls + 0.3, [2000, 800, 1.5]],
    [a.voicemail - 0.55, [2000, 800, 1.5]], [a.voicemail - 0.2, APEX], [b.form - 0.3, APEX], [b.form + 0.15, HOUSE_UP],
    [b.steal - 0.05, HOUSE_UP], [b.steal + 0.25, [2070, 820, 1.75]], [a.him + 0.15, [2070, 830, 1.85]], [b.site - 0.05, HOUSE_UP],
    [a.and2 - 0.25, HOUSE_UP], [a.and2 + 0.15, RIDGE_UP], [b.rival - 0.25, RIDGE_UP], [b.rival + 0.15, [350, 820, 1.55]],
    [b.reveal - 0.25, [350, 820, 1.55]], [b.reveal + 0.2, RIDGE_UP], [b.close - 0.1, RIDGE_UP], [b.close + 1.0, [1250, 690, 0.56]], [total, [1250, 680, 0.6]],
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
  const shake = [a.storm, a.voicemail, a.steal2, a.completely].reduce((s, at) => s + (t >= at ? 8 * Math.exp(-(t - at) * 7) : 0), 0);
  const punch = 1 + [a.street, a.prices, a.five, a.booked, a.you2, a.job, a.ai].reduce((s, at) => s + (t >= at ? 0.03 * Math.exp(-(t - at) * 5) : 0), 0);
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
  const ownersHome = t >= b.mike - 0.3 && t < b.reveal - 0.3;
  const rivalAsleep = t >= b.rival - 0.3 && t < b.reveal - 0.3;
  const shocked = t >= a.storm && t < a.job + 0.4;
  const lookUp = t >= a.who - 0.1 && t < b.mike;
  const talk = (from: number, to: number) => (t >= from && t < to ? Math.abs(Math.sin(t * 14)) : 0);
  const mikeOnPhone = t >= a.calls - 0.05 && t < a.voicemail + 0.5;
  const mikeScrolling = t >= b.form - 0.3 && t < a.and2 + 0.3;
  const mikeHappy = t >= a.yep;
  const mikeMood = mikeHappy ? "happy" : t >= b.mike - 0.3 ? (t >= a.days - 0.1 ? "sad" : "shock") : "neutral";

  const peds = [
    { skin: "#F1C7A5", shirt: "#E86A5C", hair: "short" as const, hc: "#3B2A20" },
    { skin: "#8D5A3B", shirt: "#4FA3D9", hair: "curly" as const, hc: "#1F1612" },
    { skin: "#E9B48A", shirt: "#9B6BD6", hair: "bun" as const, hc: "#5A3A26" },
    { skin: "#C98E64", shirt: "#3DBA8C", hair: "short" as const, hc: "#2A1D18" },
    { skin: "#F6D2B8", shirt: "#F2B33D", hair: "bald" as const, hc: "#6B4A33" },
  ];
  // Hook: shoppers outside Apex get pulled toward Ridge by the magnet.
  const hookWalk = (i: number) => interpolate(t, [a.steal + i * 0.12, a.completely + 0.6], [140 + i * 90, 1060 + i * 70], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const closeWalk = (i: number) => interpolate(t, [a.street2 - 0.3 + i * 0.18, a.you2 + 0.6 + i * 0.18], [2500 + i * 110, 1060 + i * 64], { ...clamp, easing: Easing.out(Easing.quad) });

  // Phone card schedule
  const screen = t >= b.form - 0.25 && t < b.steal - 0.15 ? "apex" : t >= b.site - 0.15 && t < a.and2 - 0.1 ? "chat" : t >= a.and2 - 0.1 && t < b.rival - 0.2 ? "lead" : t >= b.reveal - 0.05 && t < b.close + 0.2 ? "features" : null;
  const since = { apex: b.form - 0.25, chat: b.site - 0.15, lead: a.and2 - 0.1, features: b.reveal - 0.05 }[screen ?? "apex"]!;
  const cardOut = screen === "apex" ? ramp(b.steal - 0.4, b.steal - 0.15) : screen === "features" ? ramp(b.close - 0.1, b.close + 0.2) : 0;

  const vol = (f: number) => {
    const s = f / fps;
    const duck = 1 - 0.65 * interpolate(s, [b.steal - 0.3, b.steal, a.him + 0.2, a.him + 0.5], [0, 1, 1, 0], clamp);
    return (music?.volume ?? 0) * duck * interpolate(s, [0, 0.3, cardAt, cardAt + 0.4, total - 0.8, total], [0, 1, 1, 1.4, 1.4, 0], clamp);
  };
  const build = (d: number) => pop(0.05 + d, 13);
  const endK = pop(cardAt, 14);

  const star = (at: number) => {
    const k = pop(at - 0.05, 10);
    return k > 0.01 && <g transform={`translate(0 -112) scale(${k})`}><rect x={-80} y={-26} width={160} height={50} rx={25} fill="#fff" /><text x={0} y={9} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill="#E8A33D">★ 4.9</text></g>;
  };
  const webBadge = (() => {
    const k = pop(a.ai - 0.05, 10);
    return k > 0.01 && <g transform={`translate(0 84) scale(${k})`}><rect x={-210} y={-4} width={420} height={50} rx={25} fill={CYAN} /><text x={0} y={30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={24} fill={CHAR}>{domain} · AI assistant</text></g>;
  })();

  // Robot: beside Mike while he chats, then back at your shop for the reveal.
  const robotMike = pop(a.ai - 0.1, 9) * (1 - ramp(a.and2 - 0.2, a.and2 + 0.1));
  const robotShop = pop(b.reveal + 0.1, 10);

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
          <radialGradient id="botGlow"><stop offset="0%" stopColor={CYAN} stopOpacity="0.6" /><stop offset="100%" stopColor={CYAN} stopOpacity="0" /></radialGradient>
          <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#0B1020" stopOpacity="0.38" /></radialGradient>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE7A8" stopOpacity="0.55" /><stop offset="1" stopColor="#FFE7A8" stopOpacity="0" /></linearGradient>
          <linearGradient id="ceilShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.16" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
          <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={skyBot} stopOpacity="0" /><stop offset="1" stopColor={skyBot} stopOpacity="0.85" /></linearGradient>
          <linearGradient id="road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#454B55" /><stop offset="1" stopColor="#33383F" /></linearGradient>
          <pattern id="tiles" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="15" height="15" fill="#2A2F3A" /><rect x="15" y="15" width="15" height="15" fill="#2A2F3A" /><rect x="15" width="15" height="15" fill="#F4F1EA" /><rect y="15" width="15" height="15" fill="#F4F1EA" /></pattern>
          <pattern id="diamonds" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M23 15 l6 8 l-6 8 l-6 -8 z" fill="#000" opacity="0.05" /></pattern>
          <pattern id="pavers" width="80" height="64" patternUnits="userSpaceOnUse"><rect width="80" height="64" fill="#E3E7EC" /><path d="M0 0 H80 M0 0 V64" stroke="#CDD3DA" strokeWidth="3" /></pattern>
        </defs>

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

            <Office ox={0} name={rival} b={RIVAL} t={t} build={build} night={night} sky={sky}
              hours={t < b.mike ? 14 + t * 0.03 : t < b.rival ? 23 : 7.9}
              lights={ownersHome && !rivalAsleep ? 0 : 1} ring={t >= a.calls + 0.1 && t < a.voicemail + 0.1} closed={pop(b.mike + 0.6, 11) * (1 - ramp(b.rival - 0.3, b.rival))}
              badge={star(a.great + 0.1)}
              people={(!ownersHome || rivalAsleep) && (
                <Person x={300} y={1000} s={1.6} t={t} phase={0.6} skin="#E5B08C" shirt={RIVAL.main} hair="bald" hairColor="#5A4030" mustache
                  mood={rivalAsleep ? "sleep" : shocked ? "shock" : t >= b.close ? "sad" : t >= a.steal && t < a.completely + 0.5 ? "shock" : "neutral"} tilt={rivalAsleep ? 16 : lookUp ? -6 : 0}
                  armL={shocked ? [150, 15] : [4, 0]} armR={shocked ? [150, 15] : t >= b.close ? [30, 60] : [4, 0]} />
              )} />
            {rivalAsleep && [0, 1, 2].map((i) => {
              const p = ((t * 0.7 + i / 3) % 1);
              return <text key={i} x={360 + p * 60} y={620 - p * 120} fontFamily="Inter" fontWeight={900} fontSize={30 + p * 26} fill="#fff" opacity={(1 - p) * 0.9}>z</text>;
            })}

            <Office ox={820} name={you} b={YOU} t={t} build={(d) => build(d + 0.1)} night={night} sky={sky}
              hours={t < b.mike ? 14 + t * 0.03 : t < b.reveal ? 23.1 : 8}
              lights={ownersHome ? 0 : 1} ring={false} closed={0}
              badge={<>{star(a.great)}{webBadge}</>}
              people={!ownersHome && (
                <Person x={250} y={1000} s={1.6} t={t} phase={1.7} skin="#E9B48A" shirt={YOU.accent} hair="short" hairColor="#3B2A20" hat="#FFC531" beard
                  mood={shocked ? "shock" : t >= b.reveal ? "happy" : "smug"} tilt={lookUp ? -6 : 0}
                  armL={t >= a.you2 ? [150, 25 + Math.sin(t * 12) * 18] : shocked ? [150, 15] : t < a.completely && t >= a.steal ? [150, 30 + Math.sin(t * 10) * 10] : [4, 0]}
                  armR={shocked ? [150, 15] : t >= b.reveal ? [8, -80] : [4, 0]} hold={t >= b.reveal ? "mug" : null} />
              )} />
            {t >= a.details - 0.1 && t < b.rival && <circle cx={1010} cy={810} r={130} fill="url(#screenGlow)" opacity={0.5 + 0.5 * Math.sin(t * 18)} />}

            <House t={t} night={night} leak={ramp(b.mike, b.mike + 0.4) * (1 - ramp(b.reveal - 0.3, b.reveal))} sky={sky}>
              <Person x={375} y={990} s={1.42} t={t} phase={2.4} skin="#F1C7A5" shirt="#7C5CFF" hair="curly" hairColor="#2A1D18"
                mood={mikeMood as PersonProps["mood"]} talk={talk(a.calls + 0.2, a.voicemail - 0.1)}
                hold={mikeOnPhone ? "handset" : mikeScrolling ? "phone" : null}
                armR={mikeOnPhone ? [60, 140] : mikeScrolling ? [5, -105] : [4, 0]}
                armL={mikeScrolling ? [5, -105] : [4, 0]} />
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

            {t < b.same + 0.6 && peds.slice(0, 3).map((p, i) => {
              const moving = t > a.steal + i * 0.12 && t < a.completely + 0.6;
              return <Person key={i} x={hookWalk(i)} y={1040} s={1.0} t={t} phase={i} skin={p.skin} shirt={p.shirt} hair={p.hair} hairColor={p.hc} walk={moving ? t * 10 + i : null} mood="happy" />;
            })}
            {t >= a.street2 - 0.4 && peds.map((p, i) => {
              const moving = t < a.you2 + 0.6 + i * 0.18;
              return <Person key={i} x={closeWalk(i)} y={1040} s={1.05} t={t} phase={i} skin={p.skin} shirt={p.shirt} hair={p.hair} hairColor={p.hc} walk={moving ? t * 10 + i : null} flip={moving} mood="happy" />;
            })}

            <rect x={-1800} y={-1600} width={5200} height={5400} fill="#0A1233" opacity={dark} />
            {night > 0.05 && (
              <g opacity={night}>
                <circle cx={1700 + 531} cy={770} r={210} fill="url(#glow)" />
                {[1620 + 60, -230 + 60].map((x) => <circle key={x} cx={x} cy={640} r={130} fill="url(#glow)" opacity={0.7} />)}
                {mikeScrolling && <circle cx={2075} cy={850} r={110} fill="url(#screenGlow)" />}
                {rivalAsleep && [205, 495].map((x) => <circle key={x} cx={x} cy={620} r={230} fill="url(#glow)" opacity={0.75} />)}
              </g>
            )}

            {/* ---- story beats ---- */}
            {(() => {
              const k = pop(a.steal - 0.12, 10) * (1 - ramp(b.same - 0.2, b.same + 0.1));
              return k > 0.01 && (
                <g transform={`translate(1420 520) rotate(-90) scale(${k * 1.2})`} filter="url(#soft)">
                  <path d="M-40 -40 v40 a40 40 0 0 0 80 0 v-40 h-24 v40 a16 16 0 0 1 -32 0 v-40 z" fill={RED} />
                  <rect x={-40} y={-56} width={24} height={18} fill="#E6E9EE" /><rect x={16} y={-56} width={24} height={18} fill="#E6E9EE" />
                  {[0, 1, 2].map((i) => <path key={i} d={`M${-70 - i * 22} ${30 + i * 4} q-16 -20 0 -40`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 12 + i)} />)}
                </g>
              );
            })()}
            {/* "the roofer next door" arrow over Apex */}
            {(() => {
              const k = pop(a.roofer - 0.1, 10) * (1 - ramp(a.completely, a.completely + 0.2));
              return k > 0.01 && (
                <g transform={`translate(${650 + Math.sin(t * 10) * 6} 620) scale(${k})`} filter="url(#soft)">
                  <path d="M-150 -9 L-178 -9 L-178 -24 L-212 0 L-178 24 L-178 9 L-150 9 Z" fill={RIVAL.main} />
                  <rect x={-150} y={-36} width={300} height={70} rx={35} fill={RIVAL.main} />
                  <text x={0} y={12} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill="#fff">NEXT DOOR</text>
                </g>
              );
            })()}
            {(() => {
              const k = pop(a.completely - 0.08, 9) * (1 - ramp(b.same - 0.1, b.same + 0.2));
              return k > 0.01 && (
                <g transform={`translate(760 520) rotate(-8) scale(${(2.2 - Math.min(1, k)) * 1.25})`} opacity={Math.min(1, k)}>
                  <rect x={-260} y={-70} width={520} height={130} rx={18} fill="rgba(255,255,255,0.92)" stroke={GREEN} strokeWidth={9} />
                  <text x={0} y={22} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill={GREEN} letterSpacing={2}>100% LEGAL</text>
                </g>
              );
            })()}
            {/* "same, same, same" — each label lands on the word "same" */}
            {(() => {
              const k = pop(a.street - 0.08, 11) * (1 - ramp(b.storm, b.storm + 0.3));
              return k > 0.01 && <g transform={`translate(760 940) scale(${k})`} filter="url(#soft)"><rect x={-170} y={-40} width={340} height={70} rx={35} fill={INK} /><text x={0} y={8} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">SAME STREET</text></g>;
            })()}
            {[[350, a.prices], [1170, a.prices + 0.08]].map(([x, at], i) => (
              <Bubble key={`p${i}`} x={x} y={200} w={200} h={60} k={pop(at - 0.08, 11) * (1 - ramp(b.storm, b.storm + 0.3))}>
                <text x={0} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill={INK}>$8,400</text>
              </Bubble>
            ))}
            {[[350, a.five], [1170, a.five + 0.08]].map(([x, at], i) => (
              <Bubble key={`s${i}`} x={x} y={120} w={240} h={60} k={pop(at - 0.08, 11) * (1 - ramp(b.storm, b.storm + 0.3))}>
                <text x={0} y={-17} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill="#E8A33D">★★★★★</text>
              </Bubble>
            ))}
            {[350, 1170].map((x, i) => (
              <Bubble key={`q${i}`} x={x} y={260} w={110} h={110} k={pop(a.who - 0.08 + i * 0.1, 10) * (1 - ramp(b.mike - 0.3, b.mike - 0.1))}>
                <text x={0} y={-30} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={76} fill={RED}>?</text>
              </Bubble>
            ))}
            <Bubble x={2075} y={600} w={170} h={58} k={pop(a.meet - 0.05, 11) * (1 - ramp(b.call - 0.2, b.call))} color={INK}>
              <circle cx={-52} cy={-29} r={14} fill="#7C5CFF" /><text x={12} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#fff">Mike</text>
            </Bubble>
            <Bubble x={1850} y={660} w={230} h={60} k={pop(a.eleven - 0.08, 11) * (1 - ramp(b.call - 0.2, b.call))}>
              <text x={0} y={-18} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={32} fill={INK}>11:04 PM</text>
            </Bubble>
            <Bubble x={2160} y={640} w={300} h={60} k={pop(a.calls - 0.1, 11) * (1 - ramp(a.voicemail - 0.6, a.voicemail - 0.4))}>
              <PhoneGlyph x={-112} y={-30} c={GREEN} s={1.3} />
              <text x={14} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>Calling {rival.split(" ")[0]}…</text>
            </Bubble>
            <Bubble x={350} y={720} w={340} h={84} k={pop(a.voicemail - 0.08, 9) * (1 - ramp(b.form - 0.35, b.form - 0.15))} color={RED}>
              <text x={0} y={-46} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">Voicemail</text>
              <text x={0} y={-16} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#fff" opacity={0.9}>Mailbox is full</text>
            </Bubble>
            {(() => {
              const k = pop(a.steal2 - 0.12, 10) * (1 - ramp(b.site - 0.15, b.site + 0.1));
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
            {/* the AI assistant pops up next to Mike */}
            {robotMike > 0.01 && (
              <g>
                <Robot x={2250} y={700} s={0.85 * Math.min(1.05, robotMike)} t={t} mood={t >= a.yep - 0.2 && t < a.booked ? "talk" : "happy"} wave={t < a.hi + 0.6 ? 1 : 0} glow={0.9} />
                {t >= a.ai - 0.1 && t < a.ai + 0.8 && Array.from({ length: 10 }, (_, i) => {
                  const q = (t - a.ai + 0.1) / 0.9, ang = (i / 10) * Math.PI * 2;
                  return <path key={i} d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z" fill={i % 2 ? CYAN : "#FFE27A"} transform={`translate(${2250 + Math.cos(ang) * q * 200} ${660 + Math.sin(ang) * q * 200}) scale(${1 - q})`} />;
                })}
              </g>
            )}
            <Bubble x={530} y={770} w={300} h={60} k={pop(a.still - 0.1, 11) * (1 - ramp(b.reveal - 0.35, b.reveal - 0.15))}>
              <text x={0} y={-19} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill={INK}>📩 1 unread form</text>
            </Bubble>
            {/* the assistant back at your shop for the reveal + close */}
            {robotShop > 0.01 && <Robot x={1310} y={640} s={0.8 * Math.min(1.05, robotShop)} t={t} mood={t >= a.answers - 0.2 && t < a.night + 0.4 ? "talk" : "happy"} wave={t >= a.you2 ? 1 : 0} glow={0.3} />}
          </g>
        </g>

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
      <OneWord words={words} until={cardAt} hot={["steal", "legal", "voicemail", "days", "ai", "assistant", "yep", "tomorrow", "booked", "waiting", "night", "you"]} />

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
