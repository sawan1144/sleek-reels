import { Audio } from "@remotion/media";
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { ReelProps } from "./types";

type Props = {
  interrupt: ReelProps["interrupt"];
  sfx: ReelProps["sfx"];
  alert: string;
};

/** Freeze-frame "record scratch" moment: zoom punch, RGB split, glitch slices, WAIT stamp. */
export const Interrupt: React.FC<Props> = ({ interrupt, sfx, alert }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const src = staticFile(interrupt.freeze);

  const punch = spring({ frame, fps, config: { damping: 9, stiffness: 260 } });
  const scale = 1 + punch * 0.14;
  // Deterministic shake that settles down.
  const shake = Math.max(0, 1 - frame / 12);
  const sx = Math.sin(frame * 2.7) * 18 * shake;
  const sy = Math.cos(frame * 3.1) * 14 * shake;
  const split = interpolate(frame, [0, 4, 14], [0, 26, 8], { extrapolateRight: "clamp" });
  const desat = interpolate(frame, [2, 8], [0, 0.75], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stamp = spring({ frame: frame - 3, fps, config: { damping: 10, stiffness: 300 } });
  const flash = interpolate(frame, [0, 2, 5], [0.9, 0.5, 0], { extrapolateRight: "clamp" });
  const outFlash = interpolate(frame, [durationInFrames - 4, durationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const layer = (filter: string, dx: number, blend: React.CSSProperties["mixBlendMode"], opacity = 1) => (
    <Img
      src={src}
      style={{
        position: "absolute",
        width,
        height,
        objectFit: "cover",
        transform: `translate(${sx + dx}px, ${sy}px) scale(${scale})`,
        filter,
        mixBlendMode: blend,
        opacity,
      }}
    />
  );

  // Glitch slices on a few frames.
  const sliceFrames = [1, 2, 5, 9, 10, 16];
  const slices = sliceFrames.includes(frame)
    ? [0.18, 0.42, 0.67].map((y, i) => ({ y: y * height, h: 60 + i * 35, dx: (i % 2 ? -1 : 1) * (40 + frame * 3) }))
    : [];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {layer(`grayscale(${desat}) contrast(1.15) brightness(0.8)`, 0, "normal")}
      {layer("grayscale(1) sepia(1) saturate(8) hue-rotate(-50deg)", split, "screen", 0.45)}
      {layer("grayscale(1) sepia(1) saturate(8) hue-rotate(150deg)", -split, "screen", 0.45)}

      {slices.map((s) => (
        <div
          key={s.y}
          style={{
            position: "absolute",
            left: 0,
            top: s.y,
            width,
            height: s.h,
            overflow: "hidden",
          }}
        >
          <Img
            src={src}
            style={{
              position: "absolute",
              top: -s.y,
              width,
              height,
              objectFit: "cover",
              transform: `translateX(${s.dx}px) scale(${scale})`,
              filter: "saturate(2) hue-rotate(90deg)",
            }}
          />
        </div>
      ))}

      <AbsoluteFill
        style={{
          background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0px, rgba(0,0,0,0.25) 2px, transparent 2px, transparent 6px)",
        }}
      />

      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            transform: `rotate(-8deg) scale(${stamp * 1.0})`,
            opacity: stamp > 0.01 ? 1 : 0,
            padding: "26px 64px",
            borderRadius: 28,
            border: "12px solid #fff",
            background: alert,
            color: "#fff",
            fontFamily: "Inter, sans-serif",
            fontWeight: 900,
            fontSize: 190,
            letterSpacing: -6,
            lineHeight: 1,
            boxShadow: "0 30px 90px rgba(0,0,0,0.6)",
          }}
        >
          {interrupt.text}
        </div>
      </AbsoluteFill>

      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: Math.max(flash, outFlash) }} />

      <Audio src={staticFile(sfx.scratch)} volume={1} />
      <Audio src={staticFile(sfx.glitch)} volume={0.55} />
      <Sequence from={3} layout="none">
        <Audio src={staticFile(sfx.boom)} volume={0.9} />
      </Sequence>
    </AbsoluteFill>
  );
};
