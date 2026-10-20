import type { Caption } from "@remotion/captions";

/** Everything the pipeline hands to the Reel composition. Paths are relative to the public dir. */
export type ReelProps = {
  fps: number;
  width: number;
  height: number;
  colors: { accent: string; accent2: string; alert: string; text: string };
  hook: { src: string; seconds: number; captions: Caption[] | null };
  interrupt: { freeze: string; seconds: number; text: string };
  promo: {
    src: string;
    seconds: number;
    voiceover: string;
    voiceStartSeconds: number;
    captionsEndSeconds: number;
    captions: Caption[];
  };
  sfx: { scratch: string; boom: string; glitch: string; whoosh: string };
};
