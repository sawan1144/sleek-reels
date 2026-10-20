import type { Caption } from "@remotion/captions";
import type { Palette, Shot, Site } from "../story/types";

/** Format 1: satisfying hook → watch-time callout → "imagine that was your business" → showcase → CTA. */
export type HookPromoProps = {
  fps: number;
  width: number;
  height: number;
  total: number;
  hook: { src: string; seconds: number; freeze: string };
  /** Scene starts, in seconds from the start of the reel. */
  imagineAt: number;
  buildAt: number;
  endAt: number;
  narration: { src: string; at: number; captions: Caption[] };
  imagineSite: Site;
  beat: number;
  shots: Shot[];
  endCard: { logo: string; tagline: string; cta: string; handle: string };
  music: { src: string; startFrom: number; volume: number };
  sfx: { at: number; src: string; volume: number }[];
  highlight: string[];
  palette: Palette;
};
