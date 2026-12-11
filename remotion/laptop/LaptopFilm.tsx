import { Audio, Video } from "@remotion/media";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { loadFonts } from "../fonts";

export type LaptopFilmProps = {
  fps: number;
  width: number;
  height: number;
  total: number;
  screen: string;
  caption: string;
  handle: string;
  endAt: number;
  music: { src: string; startFrom: number; volume: number } | null;
};

// Laptop geometry (px, before perspective).
const LID_W = 1240;
const LID_H = 800;
const BEZEL = 20;
const DECK_D = 900;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const InstaGlyph: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="#fff" strokeWidth={4}>
    <rect x="4" y="4" width="40" height="40" rx="12" />
    <circle cx="24" cy="24" r="9.5" />
    <circle cx="35.5" cy="12.5" r="2.4" fill="#fff" stroke="none" />
  </svg>
);

const Keyboard: React.FC = () => {
  const rows = [14, 14, 14, 13, 12, 9];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 9, width: 1000, margin: "0 auto" }}>
      {rows.map((n, r) => (
        <div key={r} style={{ display: "flex", gap: 9, height: r === 0 ? 34 : 62 }}>
          {Array.from({ length: n }, (_, i) => {
            const wide = (r === 1 && i === 13) || (r === 2 && i === 0) || (r === 3 && (i === 0 || i === 12)) || (r === 4 && (i === 0 || i === 11));
            const space = r === 5 && i === 4;
            return (
              <div
                key={i}
                style={{
                  flex: space ? 5.4 : wide ? 1.7 : 1,
                  borderRadius: 9,
                  background: "linear-gradient(180deg, #121215 0%, #0A0A0C 100%)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05), 0 2px 0 rgba(0,0,0,0.6)",
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const LaptopFilm: React.FC<LaptopFilmProps> = ({ total, screen, caption, handle, endAt, music }) => {
  loadFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Handheld phone: slow drift, small tremor, slight auto-exposure breathing.
  const sx = 9 * Math.sin(t * 0.9 + 1) + 4 * Math.sin(t * 2.3) + 1.6 * Math.sin(t * 5.7 + 2);
  const sy = 7 * Math.sin(t * 0.7 + 3) + 3 * Math.sin(t * 2.9 + 1) + 1.4 * Math.sin(t * 6.3);
  const rz = 0.5 * Math.sin(t * 0.6) + 0.18 * Math.sin(t * 2.1 + 1);
  const push = interpolate(t, [0, total], [1, 1.06]);
  const exposure = 1 + 0.025 * Math.sin(t * 0.8 + 0.5);

  const end = interpolate(t, [endAt, endAt + 0.45], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const vol = (f: number) =>
    (music?.volume ?? 0) * interpolate(f / fps, [0, 0.25, total - 1.2, total], [0, 1, 1, 0], clamp);

  const screenStyle: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", display: "block" };

  return (
    <AbsoluteFill style={{ background: "#050506", overflow: "hidden" }}>
      {music && <Audio src={staticFile(music.src)} trimBefore={Math.round(music.startFrom * fps)} volume={vol} />}

      <AbsoluteFill
        style={{
          transform: `translate(${sx}px, ${sy}px) rotate(${rz}deg) scale(${push})`,
          filter: `brightness(${exposure}) blur(0.5px)`,
        }}
      >
        {/* Light the screen throws into the dark room. */}
        <div style={{ position: "absolute", left: -200, top: 380, width: 1480, height: 1100, opacity: 0.32, filter: "blur(90px) saturate(1.4)" }}>
          <Video src={staticFile(screen)} muted style={screenStyle} />
        </div>

        <div style={{ position: "absolute", inset: 0, perspective: 2100, perspectiveOrigin: "50% 25%" }}>
          <div
            style={{
              position: "absolute",
              left: 540 + 10,
              top: 1290,
              transformStyle: "preserve-3d",
              transform: "scale(0.8) rotateX(16deg) rotateY(-13deg) rotateZ(-3.5deg)",
            }}
          >
            {/* Lid */}
            <div
              style={{
                position: "absolute",
                left: -LID_W / 2,
                top: -LID_H,
                width: LID_W,
                height: LID_H,
                transformOrigin: "50% 100%",
                transform: "rotateX(-8deg)",
                borderRadius: "30px 30px 6px 6px",
                background: "#08080A",
                boxShadow: "inset 0 0 0 2px #1C1C20",
                padding: BEZEL,
                paddingBottom: BEZEL + 14,
              }}
            >
              <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 10, overflow: "hidden", background: "#000" }}>
                <Video src={staticFile(screen)} muted style={{ ...screenStyle, filter: "contrast(0.94) saturate(1.08) brightness(1.04)" }} />
                {/* Glass glare and a faint camera bloom. */}
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0.03) 70%, rgba(255,255,255,0) 100%)" }} />
                <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 60px rgba(0,0,0,0.35)" }} />
              </div>
            </div>

            {/* Deck */}
            <div
              style={{
                position: "absolute",
                left: -LID_W / 2,
                top: 0,
                width: LID_W,
                height: DECK_D,
                transformOrigin: "50% 0%",
                transform: "rotateX(80deg)",
                borderRadius: "6px 6px 34px 34px",
                background: "linear-gradient(180deg, #2B2C31 0%, #232428 45%, #1A1B1E 100%)",
                boxShadow: "inset 0 0 0 2px #34353A",
                overflow: "hidden",
              }}
            >
              {/* Screen light reflected on the deck */}
              <div style={{ position: "absolute", left: 0, top: -120, width: LID_W, height: 520, opacity: 0.28, transform: "scaleY(-1)", filter: "blur(28px)", maskImage: "linear-gradient(0deg, #000 40%, transparent 100%)", WebkitMaskImage: "linear-gradient(0deg, #000 40%, transparent 100%)" }}>
                <Video src={staticFile(screen)} muted style={screenStyle} />
              </div>
              <div style={{ position: "relative", paddingTop: 70 }}>
                <Keyboard />
                <div style={{ width: 560, height: 330, margin: "44px auto 0", borderRadius: 26, background: "linear-gradient(180deg, #2E2F34 0%, #26272B 100%)", boxShadow: "inset 0 0 0 2px #3A3B40" }} />
              </div>
            </div>
          </div>
        </div>

        {/* Caption sits in the shot, above the screen. */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 440, textAlign: "center" }}>
          <div style={{ fontFamily: "Inter", fontWeight: 800, fontSize: 70, letterSpacing: -1.5, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.6)" }}>
            {caption}
          </div>
          <div style={{ marginTop: 14, display: "flex", justifyContent: "center", alignItems: "center", gap: 12, color: "#fff", fontFamily: "Inter", fontWeight: 600, fontSize: 30, opacity: 0.92 }}>
            <InstaGlyph size={38} />
            {handle}
          </div>
        </div>
      </AbsoluteFill>

      {/* Phone camera: vignette and grain. */}
      <AbsoluteFill style={{ background: "radial-gradient(120% 85% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.09, mixBlendMode: "overlay" }}>
        <svg width="100%" height="100%">
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 12} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#grain)" />
        </svg>
      </AbsoluteFill>

      {/* End card: the shot darkens and the Instagram handle fades up. */}
      {end > 0 && (
        <AbsoluteFill style={{ background: `rgba(0,0,0,${0.66 * end})`, alignItems: "center", justifyContent: "center" }}>
          <div style={{ opacity: end, transform: `scale(${0.88 + 0.12 * end})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
            <InstaGlyph size={170} />
            <div style={{ fontFamily: "Inter", fontWeight: 600, fontSize: 46, color: "#fff", letterSpacing: 1 }}>{handle}</div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
