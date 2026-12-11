import { Composition } from "remotion";
import { Reel } from "./Reel";
import type { ReelProps } from "./types";
import { StoryReel } from "./story/StoryReel";
import type { StoryProps } from "./story/types";
import { HookPromo } from "./hook/HookPromo";
import type { HookPromoProps } from "./hook/types";
import { Montage, type MontageProps } from "./montage/Montage";
import { LaptopFilm, type LaptopFilmProps } from "./laptop/LaptopFilm";
import { Scenario, type ScenarioProps } from "./scenario/Scenario";
import { BuildUp, type BuildUpProps } from "./buildup/BuildUp";
import { Steal, type StealProps } from "./buildup/Steal";
import { Bot, type BotProps } from "./buildup/Bot";
import { StealBot, type StealBotProps } from "./buildup/StealBot";
import { Pizza, type PizzaProps } from "./buildup/Pizza";
import { Found, type FoundProps } from "./buildup/Found";
import { Leak, type LeakProps } from "./buildup/Leak";
import { Case, type CaseProps } from "./buildup/Case";
import { PaperPath, type PaperPathProps } from "./buildup/PaperPath";
import { Heat, type HeatProps } from "./buildup/Heat";
import { Doc, type DocProps } from "./buildup/Doc";
import { Doc3D, type Doc3DProps } from "./buildup/Doc3D";
import { Lights, type LightsProps } from "./buildup/Lights";
import { Garage, type GarageProps } from "./buildup/Garage";
import { Roof, type RoofProps } from "./buildup/Roof";
import { Dogs, type DogsProps } from "./buildup/Dogs";

const laptopDefaults: LaptopFilmProps = {
  fps: 30,
  width: 1080,
  height: 1920,
  total: 17,
  screen: "screen.mp4",
  caption: "This is what $999 gets you",
  handle: "@sleekstudio.dev",
  endAt: 15.2,
  music: null,
};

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
      id="Dogs"
      component={Dogs}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "GOOD BOYS", domain: "goodboysdogsalon.com", endCard: storyDefaults.endCard } as DogsProps}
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
      id="Roof"
      component={Roof}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "SUMMIT ROOFING", domain: "summitroofing.com", endCard: storyDefaults.endCard } as RoofProps}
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
      id="Garage"
      component={Garage}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "RED LINE AUTO", domain: "redlineauto.com", endCard: storyDefaults.endCard } as GarageProps}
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
      id="Lights"
      component={Lights}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "MIKE'S ELECTRIC", domain: "mikeselectric.com", endCard: storyDefaults.endCard } as LightsProps}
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
      id="Doc3D"
      component={Doc3D}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "HARBOR PLUMBING", domain: "sleekstudio.dev", endCard: storyDefaults.endCard } as Doc3DProps}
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
      id="Doc"
      component={Doc}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "HARBOR PLUMBING", domain: "sleekstudio.dev", endCard: storyDefaults.endCard } as DocProps}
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
      id="Heat"
      component={Heat}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "TONY'S HEATING", domain: "tonysheating.com", endCard: storyDefaults.endCard } as HeatProps}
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
      id="PaperPath"
      component={PaperPath}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "BRIGHT SMILE DENTAL", rival: "CITY DENTAL", domain: "brightsmile.com", endCard: storyDefaults.endCard } as PaperPathProps}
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
      id="Leak"
      component={Leak}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "DAVE'S PLUMBING", domain: "davesplumbing.com", endCard: storyDefaults.endCard } as LeakProps}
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
      id="Case"
      component={Case}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "ROSA'S SALON", domain: "rosassalon.com", endCard: storyDefaults.endCard } as CaseProps}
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
      id="Found"
      component={Found}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "MILLER'S GARAGE", rival: "TURBO AUTO", domain: "millersgarage.com", endCard: storyDefaults.endCard } as FoundProps}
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
      id="Pizza"
      component={Pizza}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "NONNA'S PIZZA", rival: "PIZZA PALACE", domain: "nonnaspizza.com", endCard: storyDefaults.endCard } as PizzaProps}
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
      id="StealBot"
      component={StealBot}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.wav", at: 0 }, music: null, sfx: [], you: "RIDGE ROOFING", rival: "APEX ROOFING", domain: "ridgeroofing.com", endCard: storyDefaults.endCard } as StealBotProps}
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
      id="Bot"
      component={Bot}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.mp3", at: 0 }, music: null, sfx: [], you: "JAY'S DETAILING", domain: "jaysdetailing.com", endCard: storyDefaults.endCard } as BotProps}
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
      id="Steal"
      component={Steal}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.mp3", at: 0 }, music: null, sfx: [], you: "RIDGE ROOFING", rival: "APEX ROOFING", domain: "ridgeroofing.com", endCard: storyDefaults.endCard } as StealProps}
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
      id="BuildUp"
      component={BuildUp}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], voice: { src: "voice.mp3", at: 0 }, music: null, sfx: [], business: "RIDGE ROOFING", domain: "ridgeroofing.com", endCard: storyDefaults.endCard } as BuildUpProps}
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
      id="Scenario"
      component={Scenario}
      defaultProps={{ fps: 30, width: 1080, height: 1920, total: 10, endAt: 8, beats: {}, words: [], highlight: [], voice: { src: "voice.mp3", at: 0 }, music: null, sfx: [], endCard: storyDefaults.endCard, palette: storyDefaults.palette } as ScenarioProps}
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
      id="LaptopFilm"
      component={LaptopFilm}
      defaultProps={laptopDefaults}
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
