#!/usr/bin/env node
/**
 * Format 2: a Zach D Films-style story clip, narrated by us, that twists into the
 * sleek.studio showcase (web examples on the beat of a music drop) and a CTA.
 *
 *   node pipeline/make-story.mjs --clip <name in library/stories> [--music <name>] [--no-history]
 *
 * Each clip needs library/stories/<name>.json with { clipStart?, clipEnd, script, highlight, storyCaptions? }.
 * In "script", a | marks the moment the video switches from the story to the showcase.
 */
import { copyFileSync, cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { speak } from "./lib/elevenlabs.mjs";
import { PREMIUM_STYLES, gainTo, listMusic, lufs } from "./lib/music.mjs";
import { featureOwnSite, prepareSites, scheduleShots, shotProps, shotSfx } from "./lib/showcase.mjs";
import { applyCaptionReplacements } from "./lib/plan.mjs";
import { loadConfig, log, p, probe, readJson, run, writeJson } from "./lib/util.mjs";

const { values: args } = parseArgs({
  options: {
    clip: { type: "string" },
    music: { type: "string" },
    "no-history": { type: "boolean", default: false },
  },
});
if (!args.clip) throw new Error("Usage: --clip <name>");

const { brand, settings } = loadConfig();
const cfg = settings.story;
const { fps, width, height } = settings.video;
let clipFile = p("library", "stories", `${args.clip}.mp4`);
const spec = readJson(p("library", "stories", `${args.clip}.json`));
if (!existsSync(clipFile) || !spec) throw new Error(`Need library/stories/${args.clip}.mp4 and .json`);

const runId = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const work = p("work", runId);
const outDir = p("output", runId);
mkdirSync(work, { recursive: true });
mkdirSync(outDir, { recursive: true });

// 1. Narration with word timings. The | splits story from business.
const [storyText, businessText] = spec.script.split("|").map((s) => s.trim());
if (!businessText) throw new Error("script needs a | where the story switches to the business part");
const fullText = `${storyText} ${businessText}`;
const vo = await speak(fullText, cfg.voice);
copyFileSync(vo.audioFile, path.join(work, "narration.mp3"));
const words = vo.words;
const count = (s) => s.split(/\s+/).filter(Boolean).length;

const switchIdx = count(storyText);
const switchAt = words[switchIdx].startMs / 1000 - 0.06;
// The CTA end card starts with the last sentence.
const sentences = businessText.match(/[^.!?]+[.!?]*/g).map((s) => s.trim()).filter(Boolean);
const ctaIdx = switchIdx + count(businessText) - count(sentences[sentences.length - 1]);
const endFrom = words[ctaIdx].startMs / 1000 - 0.12;
const total = words[words.length - 1].endMs / 1000 + cfg.endHoldSeconds;
log(`narration: ${vo.durationSec.toFixed(1)}s, switch at ${switchAt.toFixed(2)}s, end card at ${endFrom.toFixed(2)}s`);

// 2. Fit the story clip to the story narration. A director can pick `segments`
//    ([[start, end], …]) to tighten a long story; they're jump-cut together first.
let joins = [];
if (spec.segments?.length) {
  const cut = path.join(work, "story-src.mp4");
  const parts = spec.segments.map(([s, e], i) => `[0:v]trim=start=${s}:end=${e},setpts=PTS-STARTPTS[v${i}]`).join(";");
  const labels = spec.segments.map((_, i) => `[v${i}]`).join("");
  await run(
    "ffmpeg",
    ["-y", "-i", clipFile, "-filter_complex", `${parts};${labels}concat=n=${spec.segments.length}:v=1:a=0[v]`, "-map", "[v]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", cut],
    { quiet: true },
  );
  let acc = 0;
  joins = spec.segments.slice(0, -1).map(([s, e]) => (acc += e - s));
  clipFile = cut;
  spec.clipStart = 0;
  spec.clipEnd = undefined;
}
const clipInfo = await probe(clipFile);
const clipEnd = Math.min(spec.clipEnd ?? clipInfo.duration, clipInfo.duration);
const clipStart = spec.clipStart ?? 0;
let rate = (clipEnd - clipStart) / switchAt;
let trimBefore = clipStart;
let freezeAt = null;
if (rate > cfg.maxClipRate) {
  rate = cfg.maxClipRate;
  trimBefore = clipEnd - switchAt * rate; // keep the build-up right before the twist
} else if (rate < cfg.minClipRate) {
  rate = cfg.minClipRate;
  freezeAt = clipEnd; // hold the last frame if the narration runs long
}
log(`story clip: ${trimBefore.toFixed(2)}s â†’ ${clipEnd.toFixed(2)}s at ${rate.toFixed(2)}x`);

// Clip cuts become soft whooshes under the narration.
const cutsOut = await run(
  "ffmpeg",
  ["-hide_banner", "-i", clipFile, "-vf", "select='gt(scene,0.3)',showinfo", "-an", "-f", "null", "-"],
  { quiet: true, stderr: true },
);
const clipCuts = [...[...cutsOut.matchAll(/pts_time:([\d.]+)/g)].map((m) => Number(m[1])), ...joins]
  .map((t) => (t - trimBefore) / rate)
  .filter((t) => t > 0.3 && t < switchAt - 0.6);

// 3. Music: the drop lands on the switch.
const beds = listMusic(PREMIUM_STYLES);
const bed = args.music ? beds.find((m) => m.name === args.music) : beds[Math.floor(Math.random() * beds.length)];
if (!bed) throw new Error("No music in assets/music (run pipeline/make-music.mjs)");
const startFrom = bed.dropAt - switchAt;
const introLufs = await lufs(bed.file, Math.max(0, bed.dropAt - 6), 5);
const dropLufs = await lufs(bed.file, bed.dropAt + 0.5, 6);
log(`music: ${bed.name} (drop ${bed.dropAt}s, ~${bed.bpm} BPM)`);

// 4. Showcase shots, cut on the beat between the switch and the end card.
const siteProps = await prepareSites(work);
const endRel = endFrom - switchAt;
const shots = scheduleShots({
  beats: bed.beats.map((b) => b - startFrom - switchAt),
  windowEnd: endRel,
  beat: 60 / bed.bpm,
  sites: siteProps,
});
// When the narrator says the agency name, show the agency's own site.
const nameWord = words.findIndex((w, i) => i >= switchIdx && /^sleek/i.test(w.text.trim()));
if (nameWord >= 0) featureOwnSite(shots, siteProps, words[nameWord].startMs / 1000 - switchAt);
log(`shots: ${shots.map((s) => `${s.type}(${s.seconds.toFixed(2)})`).join(" ")}`);

// 5. Sound design.
const sfx = [
  { at: switchAt - 0.45, src: "sfx/whoosh-deep-1.wav", volume: 0.7 },
  { at: switchAt - 0.02, src: "sfx/transform-1.wav", volume: 0.55 },
  { at: endFrom, src: "sfx/whoosh-botanical.wav", volume: 0.4 },
  { at: endFrom + 0.47, src: "sfx/ui-popup.wav", volume: 0.55 },
  ...clipCuts.map((t) => ({ at: t - 0.15, src: "sfx/whoosh-deep-2.wav", volume: 0.3 })),
];
sfx.push(...shotSfx(shots, switchAt));

// 6. Assets into the render's public dir.
copyFileSync(clipFile, path.join(work, "story.mp4"));
copyFileSync(bed.file, path.join(work, "music.mp3"));
cpSync(p("assets", "sfx", "premium"), path.join(work, "sfx"), { recursive: true });
cpSync(p("assets", "fonts"), path.join(work, "fonts"), { recursive: true });
cpSync(p("assets", "brand"), path.join(work, "brand"), { recursive: true });

const captions = applyCaptionReplacements(words, settings.captions?.replace);
const props = {
  fps,
  width,
  height,
  switchAt,
  total,
  story: {
    src: "story.mp4",
    trimBefore,
    rate,
    freezeAt,
    captions: spec.storyCaptions === false ? null : captions.filter((c) => c.startMs < switchAt * 1000),
    band: spec.captionBand ?? null,
  },
  narration: { src: "narration.mp3", captions },
  music: {
    src: "music.mp3",
    startFrom,
    introVolume: gainTo(introLufs, cfg.musicLufs.intro),
    dropVolume: gainTo(dropLufs, cfg.musicLufs.drop),
  },
  shots: shotProps(shots),
  endCard: {
    from: endFrom,
    logo: "brand/logo-ink.png",
    tagline: "Websites & AI automations for local businesses",
    cta: spec.cta ?? "Comment SLEEK",
    handle: brand.handle,
  },
  sfx,
  highlight: spec.highlight ?? [],
  accent: brand.palette.highlight,
  palette: brand.palette,
};
const propsFile = path.join(work, "props.json");
writeJson(propsFile, props);

// 7. Render, then master to -14 LUFS.
const raw = path.join(work, "reel-raw.mp4");
const reel = path.join(outDir, "reel.mp4");
log("remotion: rendering story reel");
await run(
  "npx",
  [
    "remotion", "render", "remotion/index.ts", "Story", raw,
    `--props=${propsFile}`,
    `--public-dir=${work}`,
    `--concurrency=${process.env.RENDER_CONCURRENCY ?? 2}`,
    "--codec=h264", "--crf=18", "--audio-codec=aac", "--log=error",
  ],
  { quiet: true },
);
await run(
  "ffmpeg",
  ["-y", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=7", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", reel],
  { quiet: true },
);

const caption = spec.caption ?? "Wait for the twist ðŸ‘€ Comment SLEEK for a free website audit. We build websites + AI automations for local businesses.";
writeFileSync(path.join(outDir, "caption.txt"), `${caption}\n.\n${readJson(p("config", "promos.json")).hashtags}`);
const final = await probe(reel);
const meta = {
  runId,
  format: "story",
  reel: path.relative(p(), reel).replaceAll("\\", "/"),
  captionFile: path.relative(p(), path.join(outDir, "caption.txt")).replaceAll("\\", "/"),
  hook: args.clip,
  music: bed.name,
  seconds: Number(final.duration.toFixed(2)),
  createdAt: new Date().toISOString(),
};
writeJson(path.join(outDir, "meta.json"), meta);
if (!args["no-history"]) {
  const historyFile = p("state", "history.json");
  const history = readJson(historyFile, []);
  history.push({ runId, format: "story", hook: args.clip, status: "rendered", createdAt: meta.createdAt });
  writeJson(historyFile, history);
}
log(`done: ${meta.reel} (${meta.seconds}s)`);
console.log(JSON.stringify(meta));
