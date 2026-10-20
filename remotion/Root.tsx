import { Composition } from "remotion";
import { Reel } from "./Reel";
import type { ReelProps } from "./types";
import { StoryReel } from "./story/StoryReel";
import type { StoryProps } from "./story/types";
import { HookPromo } from "./hook/HookPromo";
import type { HookPromoProps } from "./hook/types";
import { Montage, type MontageProps } from "./montage/Montage";

// Studio preview defaults. Real renders get props from pipeline/make-reel.mjs.
const defaultProps: ReelProps = {
  fps: 30,
  width: 1080,
  height: 1920,
  colors: { accent: "#7C5CFF", accent2: "#22D3EE", alert: "#FF3B47", text: "#F5F5F7" },
  hook: { src: "hook.mp4", seconds: 8, captions: null },
  interrupt: { freeze: "freeze.png", seconds: 1.3, text: "WAIT!" },
  promo: {
    src: "promo.mp4",
    seconds: 20,
    voiceover: "vo.mp3",
    voiceStartSeconds: 0.35,
    captionsEndSeconds: 17.4,
    captions: [],
  },
  sfx: { scratch: "sfx/scratch.mp3", boom: "sfx/boom.mp3", glitch: "sfx/glitch.mp3", whoosh: "sfx/whoosh.mp3" },
};

const storyDefaults: StoryProps = {
  fps: 30,
  width: 1080,
  height: 1920,
  switchAt: 12,
  total: 24,
  story: { src: "story.mp4", trimBefore: 0, rate: 1, freezeAt: null, captions: null },
  narration: { src: "narration.mp3", captions: [] },
  music: { src: "music.mp3", startFrom: 8, introVolume: 0.3, dropVolume: 0.5 },
  shots: [],
  endCard: { from: 21, logo: "brand/logo-ink.png", tagline: "Websites & AI automations", cta: "Comment SLEEK", handle: "@sleek.studio" },
  sfx: [],
  highlight: [],
  accent: "#7C5CFF",
  palette: { base: "#F6F3FF", blobs: ["#CDBBFF", "#FFD3C2", "#BFD7FF", "#F4C6F0"], highlight: "#7C5CFF", cta: "#7C5CFF" },
};

const hookDefaults: HookPromoProps = {
  fps: 30,
  width: 1080,
  height: 1920,
  total: 22,
  hook: { src: "hook.mp4", seconds: 8, freeze: "freeze.png" },
  imagineAt: 12,
  buildAt: 14,
  endAt: 19,
  narration: { src: "narration.mp3", at: 8.4, captions: [] },
  imagineSite: storyDefaults.shots[0]?.sites[0] ?? {
    id: "site",
    name: "Site",
    accent: "#7C5CFF",
    desktop: null,
    desktopAspect: 0,
    desktopBg: "#fff",
    mobile: "shots/site-mobile.jpg",
    mobileAspect: 2.2,
  },
  beat: 0.5,
  shots: [],
  endCard: storyDefaults.endCard,
  music: { src: "music.mp3", startFrom: 20, volume: 0.5 },
  sfx: [],
  highlight: [],
  palette: storyDefaults.palette,
};

const montageDefaults: MontageProps = {
  fps: 30,
  width: 1080,
  height: 1920,
  total: 15,
  clip: { src: "clip.mp4", seconds: 4 },
  shots: [],
  endAt: 12.5,
  endCard: storyDefaults.endCard,
  music: { src: "music.mp3", startFrom: 0, volume: 0.8 },
  sfx: [],
  palette: storyDefaults.palette,
};

export const RemotionRoot = () => (
  <>
    <Composition
      id="Montage"
      component={Montage}
      defaultProps={montageDefaults}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={1}
      calculateMetadata={({ props }) => ({
        fps: props.fps,
        width: props.width,
        height: props.height,
        durationInFrames: Math.ceil(props.total * props.fps),
      })}
    />
    <Composition
      id="HookPromo"
      component={HookPromo}
      defaultProps={hookDefaults}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={1}
      calculateMetadata={({ props }) => ({
        fps: props.fps,
        width: props.width,
        height: props.height,
        durationInFrames: Math.ceil(props.total * props.fps),
      })}
    />
    <Composition
      id="Story"
      component={StoryReel}
      defaultProps={storyDefaults}
      fps={30}
      width={1080}
      height={1920}
      durationInFrames={1}
      calculateMetadata={({ props }) => ({
        fps: props.fps,
        width: props.width,
        height: props.height,
        durationInFrames: Math.ceil(props.total * props.fps),
      })}
    />
    <HookReel />
  </>
);

const HookReel = () => (
  <Composition
    id="Reel"
    component={Reel}
    defaultProps={defaultProps}
    fps={30}
    width={1080}
    height={1920}
    durationInFrames={1}
    calculateMetadata={({ props }) => ({
      fps: props.fps,
      width: props.width,
      height: props.height,
      durationInFrames: Math.ceil(
        (props.hook.seconds + props.interrupt.seconds + props.promo.seconds) * props.fps,
      ),
    })}
  />
);
