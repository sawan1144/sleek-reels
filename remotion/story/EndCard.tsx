import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Palette } from "./types";

type Props = { logo: string; tagline: string; cta: string; handle: string; palette: Palette };

export const EndCard: React.FC<Props> = ({ logo, tagline, cta, handle, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = (delay: number, len = 10) =>
    interpolate(frame - delay, [0, len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const reveal = interpolate(frame, [0, 16], [0, 1], { extrapolateRight: "clamp", easing: (t) => 1 - (1 - t) ** 3 });
  const tag = fade(10);
  const pill = spring({ frame: frame - 14, fps, config: { damping: 13, stiffness: 170 } });
  const float = Math.sin(frame / 14) * 5;

  return (
    <AbsoluteFill
      style={{
        background: [
          `radial-gradient(45% 30% at ${20 + Math.sin(frame / 30) * 5}% 22%, ${palette.blobs[0]} 0%, ${palette.blobs[0]}00 100%)`,
          `radial-gradient(45% 30% at ${82 - Math.sin(frame / 34) * 5}% 75%, ${palette.blobs[1]} 0%, ${palette.blobs[1]}00 100%)`,
          `radial-gradient(40% 28% at 80% 18%, ${palette.blobs[2]} 0%, ${palette.blobs[2]}00 100%)`,
          palette.base,
        ].join(", "),
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: -260 }}>
        {/* Logo wipes in left to right with a soft blur. */}
        <div
          style={{
            width: 780,
            clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`,
            filter: `blur(${(1 - reveal) * 8}px)`,
            transform: `scale(${1.06 - reveal * 0.06})`,
          }}
        >
          <Img src={staticFile(logo)} style={{ width: 780 }} />
        </div>
        <div
          style={{
            marginTop: 40,
            fontWeight: 600,
            fontSize: 38,
            color: "#5E5873",
            letterSpacing: -0.4,
            opacity: tag,
            transform: `translateY(${(1 - tag) * 16}px)`,
          }}
        >
          {tagline}
        </div>
        <div
          style={{
            marginTop: 90,
            display: "flex",
            alignItems: "center",
            gap: 22,
            padding: "30px 58px",
            borderRadius: 999,
            background: palette.cta,
            color: "#FFFFFF",
            fontWeight: 800,
            fontSize: 62,
            letterSpacing: -1.5,
            transform: `translateY(${float}px) scale(${pill})`,
            boxShadow: `0 30px 70px ${palette.cta}55`,
          }}
        >
          <span style={{ width: 20, height: 20, borderRadius: 99, background: "#FFFFFF", boxShadow: "0 0 18px rgba(255,255,255,0.9)" }} />
          {cta}
        </div>
        <div style={{ marginTop: 40, fontWeight: 600, fontSize: 32, color: "#8A84A3", opacity: fade(20) }}>{handle}</div>
      </div>
    </AbsoluteFill>
  );
};
