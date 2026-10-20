import { Audio, Video } from "@remotion/media";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { AbsoluteFill, Freeze, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../fonts";
import { EndCard } from "./EndCard";
import { ShotView } from "./shots";
import { StoryCaptions } from "./StoryCaptions";
import type { StoryProps } from "./types";

loadFonts();

const ZOOM_FRAMES = 8;

/** The story clip, sped up or slowed to fill the narration, ending in a blurred punch-in. */
const StoryClip: React.FC<{ story: StoryProps["story"]; switchFrames: number }> = ({ story, switchFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const video = (
    <Video
      src={staticFile(story.src)}
      trimBefore={Math.round(story.trimBefore * fps)}
      playbackRate={story.rate}
      muted
      objectFit="cover"
      style={{ width: "100%", height: "100%" }}
    />
  );
  // Frames of output the clip can fill before it runs out.
  const runout = story.freezeAt === null ? switchFrames : Math.floor(((story.freezeAt - story.trimBefore) / story.rate) * fps);
  const zoom = interpolate(frame, [switchFrames - ZOOM_FRAMES, switchFrames], [1, 1.45], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: (t) => t * t * t,
  });
  const body = (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <Sequence durationInFrames={runout} layout="none">
        {video}
      </Sequence>
      {runout < switchFrames ? (
        <Sequence from={runout} layout="none">
          <Freeze frame={runout - 1}>{video}</Freeze>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence durationInFrames={switchFrames - ZOOM_FRAMES} layout="none">
        {body}
      </Sequence>
      <Sequence from={switchFrames - ZOOM_FRAMES} layout="none">
        <Sequence from={-(switchFrames - ZOOM_FRAMES)} layout="none">
          <CameraMotionBlur samples={8} shutterAngle={270}>
            {body}
          </CameraMotionBlur>
        </Sequence>
      </Sequence>
    </AbsoluteFill>
  );
};

export const StoryReel: React.FC<StoryProps> = (props) => {
  const { fps, switchAt, total, story, narration, music, shots, endCard, sfx, highlight, accent, palette } = props;
  const frame = useCurrentFrame();
  const switchFrames = Math.round(switchAt * fps);
  const totalFrames = Math.ceil(total * fps);
  const endFrom = Math.round(endCard.from * fps);
  const flash = interpolate(frame, [switchFrames - 2, switchFrames, switchFrames + 5], [0, 0.9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const businessCaptions = narration.captions
    .filter((c) => c.startMs >= switchAt * 1000 - 50)
    .map((c) => ({ ...c, startMs: c.startMs - switchAt * 1000, endMs: c.endMs - switchAt * 1000, timestampMs: (c.timestampMs ?? c.startMs) - switchAt * 1000 }));

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence name="Story" durationInFrames={switchFrames}>
        <StoryClip story={story} switchFrames={switchFrames} />
        {story.band ? (
          // Soft blur over the clip's own burned-in captions, so only ours read.
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: story.band[0],
              height: story.band[1] - story.band[0],
              backdropFilter: "blur(26px) saturate(1.1)",
              background: "rgba(10,10,14,0.18)",
              maskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)",
              WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)",
            }}
          />
        ) : null}
        {story.captions?.length ? (
          <StoryCaptions
            captions={story.captions}
            variant="story"
            top={story.band ? (story.band[0] + story.band[1]) / 2 - 48 : 1270}
            accent={accent}
          />
        ) : null}
      </Sequence>

      <Sequence name="Business" from={switchFrames} durationInFrames={endFrom - switchFrames}>
        {shots.map((shot, i) => {
          const from = Math.round(shot.from * fps);
          const dur = Math.max(1, Math.round((shot.from + shot.seconds) * fps) - from);
          return (
            <Sequence key={i} name={`Shot ${i + 1}: ${shot.type}`} from={from} durationInFrames={dur}>
              <ShotView shot={shot} durationInFrames={dur} index={i} palette={palette} />
            </Sequence>
          );
        })}
        <StoryCaptions captions={businessCaptions} variant="glass" top={1430} accent={accent} highlight={highlight} />
      </Sequence>

      <Sequence name="End card" from={endFrom}>
        <EndCard {...endCard} palette={palette} />
      </Sequence>

      <AbsoluteFill style={{ backgroundColor: palette.base, opacity: flash, pointerEvents: "none" }} />

      <Audio src={staticFile(narration.src)} />
      <Sequence from={Math.max(0, Math.round(-music.startFrom * fps))} layout="none">
        <Audio
          src={staticFile(music.src)}
          trimBefore={Math.max(0, Math.round(music.startFrom * fps))}
          volume={(f) => {
            const abs = f + Math.max(0, Math.round(-music.startFrom * fps));
            const base = abs < switchFrames ? music.introVolume : music.dropVolume;
            return base * interpolate(abs, [totalFrames - 24, totalFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          }}
        />
      </Sequence>
      {sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} layout="none">
          <Audio src={staticFile(s.src)} volume={s.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
