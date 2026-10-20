import type { Caption } from "@remotion/captions";

export type Site = {
  id: string;
  name: string;
  accent: string;
  /** Screenshot paths relative to the public dir, and their height / width ratios. */
  desktop: string | null;
  desktopAspect: number;
  /** Page background color, used to fill the screen below short hero captures. */
  desktopBg: string;
  mobile: string | null;
  mobileAspect: number;
};

export type ShotType = "laptop" | "panel" | "phone" | "macro" | "duo" | "trio";

export type Shot = {
  type: ShotType;
  /** Seconds from the start of the business part. */
  from: number;
  seconds: number;
  /** Seconds per music beat (scrolling steps in time with it). */
  beat: number;
  sites: Site[];
};

export type StoryProps = {
  fps: number;
  width: number;
  height: number;
  /** Seconds where the story clip hands over to the business part (the music drop). */
  switchAt: number;
  total: number;
  story: {
    src: string;
    trimBefore: number;
    rate: number;
    /** Clip time to hold on once the clip runs out, or null. */
    freezeAt: number | null;
    captions: Caption[] | null;
    /** [top, bottom] px of the clip's burned-in captions, blurred out under ours. */
    band?: [number, number] | null;
  };
  narration: { src: string; captions: Caption[] };
  music: { src: string; startFrom: number; introVolume: number; dropVolume: number };
  shots: Shot[];
  endCard: { from: number; logo: string; tagline: string; cta: string; handle: string };
  sfx: { at: number; src: string; volume: number }[];
  highlight: string[];
  accent: string;
  palette: Palette;
};

export type Palette = { base: string; blobs: string[]; highlight: string; cta: string };
