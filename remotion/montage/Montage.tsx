import { Audio, Video } from "@remotion/media";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFonts } from "../fonts";
import { EndCard } from "../story/EndCard";
import { ShotView } from "../story/shots";
import type { Palette, Shot } from "../story/types";

loadFonts();

/** Format 3: a random clip, then a hard cut into absurd music and fast beat-cut site shots. */
export type MontageProps = {
  fps: number;
  width: number;
  height: number;
  total: number;
  clip: { src: string; seconds: number };
  /** Shots are timed from the cut. */
  shots: Shot[];
  endAt: number;
  endCard: { logo: string; tagline: string; cta: string; handle: string };
  music: { src: string; startFrom: number; volume: number };
  sfx: { at: number; src: string; volume: number }[];
  palette: Palette;
};

export const Montage: React.FC<MontageProps> = ({ fps, total, clip, shots, endAt, endCard, music, sfx, palette }) => {
  const frame = useCurrentFrame();
  const f = (s: number) => Math.round(s * fps);
  const cutF = f(clip.seconds);
  const endF = f(endAt);
  // A single-frame white pop on the cut, then a tiny camera shake for impact.
  const flash = interpolate(frame, [cutF - 1, cutF, cutF + 3], [0, 0.7, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = frame >= cutF && frame < cutF + 8 ? Math.sin(frame * 3.1) * (8 - (frame - cutF)) * 2 : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: palette.base }}>
      <Sequence name="Clip" durationInFrames={cutF}>
        <Video src={staticFile(clip.src)} objectFit="cover" style={{ width: "100%", height: "100%" }} />
      </Sequence>

      <Sequence name="Montage" from={cutF} durationInFrames={endF - cutF}>
        <AbsoluteFill style={{ transform: `translate(${shake}px, ${-shake * 0.6}px)` }}>
          {shots.map((shot, i) => {
            const from = f(shot.from);
            const dur = Math.max(1, f(shot.from + shot.seconds) - from);
            return (
              <Sequence key={i} name={`Shot ${i + 1}: ${shot.type}`} from={from} durationInFrames={dur}>
                <ShotView shot={shot} durationInFrames={dur} index={i} palette={palette} />
              </Sequence>
            );
          })}
        </AbsoluteFill>
        {/* Brand mark in the corner, like a product launch film. */}
        <Img src={staticFile(endCard.logo)} style={{ position: "absolute", top: 110, left: 70, width: 300, opacity: 0.9 }} />
      </Sequence>

      <Sequence name="End card" from={endF}>
        <EndCard {...endCard} palette={palette} />
      </Sequence>

      <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: flash, pointerEvents: "none" }} />

      <Sequence from={cutF} layout="none">
        <Audio
          src={staticFile(music.src)}
          trimBefore={Math.max(0, f(music.startFrom))}
          volume={(fr) => music.volume * interpolate(fr + cutF, [f(total) - 18, f(total)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      </Sequence>
      {sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, f(s.at))} layout="none">
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
