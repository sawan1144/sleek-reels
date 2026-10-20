import { Audio, Video } from "@remotion/media";
import { AbsoluteFill, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Captions } from "./Captions";
import { Interrupt } from "./Interrupt";
import { loadFonts } from "./fonts";
import type { ReelProps } from "./types";

loadFonts();

const Hook: React.FC<{ hook: ReelProps["hook"]; accent: string }> = ({ hook, accent }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  // Slow push-in over the last 1.5s to build tension before the cut.
  const zoom = interpolate(frame, [durationInFrames - 1.5 * fps, durationInFrames], [1, 1.07], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Video src={staticFile(hook.src)} objectFit="cover" style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
      {hook.captions?.length ? <Captions captions={hook.captions} top={1180} accent={accent} /> : null}
    </AbsoluteFill>
  );
};

const Promo: React.FC<{ promo: ReelProps["promo"]; sfx: ReelProps["sfx"]; accent: string }> = ({
  promo,
  sfx,
  accent,
}) => {
  const { fps } = useVideoConfig();
  const voFrom = Math.round(promo.voiceStartSeconds * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Video src={staticFile(promo.src)} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
      <Audio src={staticFile(sfx.whoosh)} volume={0.7} />
      <Sequence from={voFrom} layout="none">
        <Audio src={staticFile(promo.voiceover)} volume={1} />
      </Sequence>
      <Sequence from={voFrom}>
        <Captions
          captions={promo.captions}
          top={1160}
          accent={accent}
          untilSeconds={promo.captionsEndSeconds - promo.voiceStartSeconds}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Reel: React.FC<ReelProps> = ({ fps, hook, interrupt, promo, sfx, colors }) => {
  const hookFrames = Math.round(hook.seconds * fps);
  const interruptFrames = Math.round(interrupt.seconds * fps);
  const promoFrames = Math.ceil(promo.seconds * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence name="Hook" durationInFrames={hookFrames}>
        <Hook hook={hook} accent={colors.accent} />
      </Sequence>
      <Sequence name="Interrupt" from={hookFrames} durationInFrames={interruptFrames}>
        <Interrupt interrupt={interrupt} sfx={sfx} alert={colors.alert} />
      </Sequence>
      <Sequence name="Promo" from={hookFrames + interruptFrames} durationInFrames={promoFrames}>
        <Promo promo={promo} sfx={sfx} accent={colors.accent} />
      </Sequence>
    </AbsoluteFill>
  );
};
