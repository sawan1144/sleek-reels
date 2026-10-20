import { Audio, Video } from "@remotion/media";
import { CameraMotionBlur } from "@remotion/motion-blur";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../fonts";
import { EndCard } from "../story/EndCard";
import { Phone } from "../story/devices";
import { BeatScroll, SceneBackdrop, ShotView } from "../story/shots";
import { StoryCaptions } from "../story/StoryCaptions";
import type { HookPromoProps } from "./types";

loadFonts();

const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** "● watching 9.1s": live count of how long the viewer has been watching the reel. */
const WatchPill: React.FC<{ from: number }> = ({ from }) => {
  const frame = useCurrentFrame(); // relative to the pill's sequence
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 200 } });
  const seconds = (frame + from) / fps;
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(frame / 9));
  return (
    <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "14px 30px",
          borderRadius: 999,
          background: "rgba(255,255,255,0.7)",
          backdropFilter: "blur(18px)",
          border: "1.5px solid rgba(255,255,255,0.9)",
          boxShadow: "0 12px 30px rgba(40,30,80,0.12)",
          fontFamily: "Inter, sans-serif",
          fontWeight: 600,
          fontSize: 32,
          color: "#17142B",
          transform: `scale(${pop})`,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        <span style={{ width: 16, height: 16, borderRadius: 99, background: "#FF3B5C", opacity: pulse }} />
        watching {seconds.toFixed(1)}s
      </div>
    </div>
  );
};

/** The hook's last frame shrinks from full screen into a floating card. */
const CardScene: React.FC<{ freeze: string; durationInFrames: number; palette: HookPromoProps["palette"] }> = ({
  freeze,
  durationInFrames,
  palette,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp", easing: ease });
  const w = interpolate(t, [0, 1], [1080, 560]);
  const h = interpolate(t, [0, 1], [1920, 995]);
  const top = interpolate(t, [0, 1], [0, 640]);
  const float = Math.sin(frame / 18) * 8;
  const card = (
    <AbsoluteFill>
      <SceneBackdrop palette={palette} index={0} durationInFrames={durationInFrames} />
      <div
        style={{
          position: "absolute",
          left: (1080 - w) / 2,
          top: top + float * t,
          width: w,
          height: h,
          borderRadius: interpolate(t, [0, 1], [0, 54]),
          overflow: "hidden",
          boxShadow: `0 ${50 * t}px ${110 * t}px rgba(40,30,80,${0.32 * t})`,
          transform: `rotate(${interpolate(t, [0, 1], [0, -2.5])}deg)`,
        }}
      >
        <Img src={staticFile(freeze)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    </AbsoluteFill>
  );
  return (
    <>
      <Sequence durationInFrames={10} layout="none">
        <CameraMotionBlur samples={10} shutterAngle={200}>
          {card}
        </CameraMotionBlur>
      </Sequence>
      <Sequence from={10} layout="none">
        <Sequence from={-10} layout="none">
          {card}
        </Sequence>
      </Sequence>
    </>
  );
};

/** The card becomes a phone: the hook frame cross-fades into the business's site. */
const ImagineScene: React.FC<{ props: HookPromoProps; durationInFrames: number }> = ({ props, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { imagineSite: site, hook, palette, beat } = props;
  const grow = spring({ frame, fps, config: { damping: 15, stiffness: 140 } });
  const swap = interpolate(frame, [6, 16], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const push = interpolate(frame, [0, durationInFrames], [1, 1.06]);
  const phoneW = 600;
  return (
    <AbsoluteFill>
      <SceneBackdrop palette={palette} index={1} durationInFrames={durationInFrames} />
      <AbsoluteFill style={{ alignItems: "center", perspective: 1800 }}>
        <div
          style={{
            position: "absolute",
            top: 600,
            transform: `scale(${(0.93 + 0.07 * grow) * push}) rotateY(${interpolate(frame, [0, durationInFrames], [-6, 6])}deg)`,
          }}
        >
          <BeatScroll beat={beat} pxPerBeat={70}>
            {(px) => <Phone src={site.mobile!} aspect={site.mobileAspect} width={phoneW} scrollPx={px} />}
          </BeatScroll>
          {/* The hook frame on top of the screen, fading out as the site appears. */}
          <div
            style={{
              position: "absolute",
              left: phoneW * 0.04,
              top: phoneW * 0.04,
              width: phoneW * 0.92,
              height: phoneW * 0.92 * 2.165,
              borderRadius: phoneW * 0.125,
              overflow: "hidden",
              opacity: swap,
            }}
          >
            <Img src={staticFile(hook.freeze)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const HookPromo: React.FC<HookPromoProps> = (props) => {
  const { fps, hook, imagineAt, buildAt, endAt, total, narration, shots, endCard, music, sfx, highlight, palette } = props;
  const frame = useCurrentFrame();
  const f = (s: number) => Math.round(s * fps);
  const switchF = f(hook.seconds);
  const flash = interpolate(frame, [switchF - 1, switchF, switchF + 4], [0, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const voiceF = f(narration.at);
  const captions = narration.captions.map((c) => ({ ...c, startMs: c.startMs + narration.at * 1000, endMs: c.endMs + narration.at * 1000 }));

  return (
    <AbsoluteFill style={{ backgroundColor: palette.base }}>
      <Sequence name="Hook" durationInFrames={switchF}>
        <Video
          src={staticFile(hook.src)}
          objectFit="cover"
          style={{ width: "100%", height: "100%" }}
          volume={(fr) => interpolate(fr, [switchF - 4, switchF], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      </Sequence>

      <Sequence name="Card" from={switchF} durationInFrames={f(imagineAt) - switchF}>
        <CardScene freeze={hook.freeze} durationInFrames={f(imagineAt) - switchF} palette={palette} />
      </Sequence>

      <Sequence name="Imagine" from={f(imagineAt)} durationInFrames={f(buildAt) - f(imagineAt)}>
        <ImagineScene props={props} durationInFrames={f(buildAt) - f(imagineAt)} />
      </Sequence>

      <Sequence name="Showcase" from={f(buildAt)} durationInFrames={f(endAt) - f(buildAt)}>
        {shots.map((shot, i) => {
          const from = f(shot.from);
          const dur = Math.max(1, f(shot.from + shot.seconds) - from);
          return (
            <Sequence key={i} name={`Shot ${i + 1}: ${shot.type}`} from={from} durationInFrames={dur}>
              {/* Devices sit lower and smaller so the headline text has the top third. */}
              <ShotView shot={shot} durationInFrames={dur} index={i + 2} palette={palette} stage={{ y: 190, scale: 0.86 }} />
            </Sequence>
          );
        })}
      </Sequence>

      <Sequence name="End card" from={f(endAt)}>
        <EndCard {...endCard} palette={palette} />
      </Sequence>

      {/* The voiceover is the headline, from the switch until the end card. */}
      <Sequence name="Kinetic text" from={0} durationInFrames={f(endAt)}>
        <StoryCaptions captions={captions} variant="kinetic" top={250} accent={palette.highlight} highlight={highlight} />
      </Sequence>
      <Sequence name="Watch pill" from={switchF} durationInFrames={f(endAt) - switchF}>
        <WatchPill from={switchF} />
      </Sequence>

      <AbsoluteFill style={{ backgroundColor: "#FFFFFF", opacity: flash, pointerEvents: "none" }} />

      <Sequence from={voiceF} layout="none">
        <Audio src={staticFile(narration.src)} />
      </Sequence>
      <Sequence from={switchF} layout="none">
        <Audio
          src={staticFile(music.src)}
          trimBefore={Math.max(0, f(music.startFrom))}
          volume={(fr) => music.volume * interpolate(fr + switchF, [f(total) - 24, f(total)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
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
