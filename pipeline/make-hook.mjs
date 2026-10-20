#!/usr/bin/env node
/**
 * Format 1: a satisfying / brainrot hook that hands over to a motion-graphics promo
 * narrated by the "product voice" ("You just watched a pencil for eight seconds…").
 *
 *   node pipeline/make-hook.mjs --clip <name in library/satisfying> [--script <id>] [--music <name>] [--no-history]
 *
 * Each clip needs library/satisfying/<name>.json with { thing, cutAt? }.
 */
import { copyFileSync, cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { speak } from "./lib/elevenlabs.mjs";
import { prepareHook } from "./lib/hooks.mjs";
import { PREMIUM_STYLES, gainTo, listMusic, lufs } from "./lib/music.mjs";
import { applyCaptionReplacements } from "./lib/plan.mjs";
import { featureOwnSite, prepareSites, scheduleShots, shotProps, shotSfx } from "./lib/showcase.mjs";
import { loadConfig, log, p, probe, readJson, run, writeJson } from "./lib/util.mjs";

const { values: args } = parseArgs({
  options: {
    clip: { type: "string" },
    script: { type: "string" },
    music: { type: "string" },
    "no-history": { type: "boolean", default: false },
  },
});
if (!args.clip) throw new Error("Usage: --clip <name>");

const { brand, settings } = loadConfig();
const promos = readJson(p("config", "hook-promos.json"));
const { fps, width, height } = settings.video;
const clipFile = p("library", "satisfying", `${args.clip}.mp4`);
const spec = readJson(p("library", "satisfying", `${args.clip}.json`));
if (!existsSync(clipFile) || !spec?.thing) throw new Error(`Need library/satisfying/${args.clip}.mp4 and .json with "thing"`);

const runId = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const work = p("work", runId);
const outDir = p("output", runId);
mkdirSync(work, { recursive: true });
mkdirSync(outDir, { recursive: true });
const historyFile = p("state", "history.json");
const history = readJson(historyFile, []);

// 1. Hook: up to 10s of the clip, normalized to 1080x1920, plus its last frame.
const { duration: clipDur } = await probe(clipFile);
const hookStart = spec.startAt ?? 0;
const hookEnd = Math.min(spec.cutAt ?? clipDur, hookStart + 10);
const hook = await prepareHook(clipFile, { start: hookStart, end: hookEnd }, work, settings.video);
const switchAt = Math.floor(hook.duration * fps) / fps;
log(`hook: ${args.clip} (${switchAt.toFixed(2)}s, "${spec.thing}")`);

// 2. Script: rotate through the variants unless one is asked for.
const lastScript = [...history].reverse().find((h) => h.format === "hook")?.script;
const scripts = promos.scripts;
const chosen = args.script
  ? scripts.find((s) => s.id === args.script)
  : scripts[(scripts.findIndex((s) => s.id === lastScript) + 1) % scripts.length];
if (!chosen) throw new Error(`Unknown script "${args.script}"`);
const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const filled = chosen.script
  .replaceAll("{thing}", spec.thing)
  .replaceAll("{seconds}", NUMBERS[Math.round(switchAt)] ?? String(Math.round(switchAt)))
  .replace(/(^|[.!?|]\s*)([a-z])/g, (m, pre, c) => pre + c.toUpperCase());
const parts = filled.split("|").map((s) => s.trim());
if (parts.length !== 4) throw new Error(`Script "${chosen.id}" needs 4 parts split by |`);
log(`script: ${chosen.id}`);

// 3. Narration in the product voice; scene starts come from where each part begins.
const vo = await speak(parts.join(" "), promos.voice);
copyFileSync(vo.audioFile, path.join(work, "narration.mp3"));
const words = vo.words;
const count = (s) => s.split(/\s+/).filter(Boolean).length;
const voiceAt = switchAt + 0.4;
const partStart = (n) => {
  const idx = parts.slice(0, n).reduce((a, s) => a + count(s), 0);
  return voiceAt + words[idx].startMs / 1000 - 0.1;
};
const imagineAt = partStart(1);
const buildAt = partStart(2);
const endAt = partStart(3);
const total = voiceAt + words[words.length - 1].endMs / 1000 + 1.4;
log(`scenes: switch ${switchAt.toFixed(2)} · imagine ${imagineAt.toFixed(2)} · showcase ${buildAt.toFixed(2)} · end ${endAt.toFixed(2)} · total ${total.toFixed(2)}`);

// 4. Music: the drop hits on the switch.
const beds = listMusic(PREMIUM_STYLES);
const bed = args.music ? beds.find((m) => m.name === args.music) : beds[0];
if (!bed) throw new Error("No music in assets/music (run pipeline/make-music.mjs)");
const startFrom = bed.dropAt - 0.04;
const volume = gainTo(await lufs(bed.file, bed.dropAt + 0.5, 6), settings.story.musicLufs.drop);
const beat = 60 / bed.bpm;

// 5. Showcase between "we build…" and the CTA, cut on the beat.
const sites = await prepareSites(work);
const toReel = (b) => switchAt + (b - startFrom);
const shots = scheduleShots({
  beats: bed.beats.map((b) => toReel(b) - buildAt),
  windowEnd: endAt - buildAt,
  beat,
  sites,
  pattern: [2, 2, 1, 1, 2, 2, 1, 1, 2],
});
const nameWord = words.findIndex((w) => /^sleek/i.test(w.text.trim()));
if (nameWord >= 0) featureOwnSite(shots, sites, voiceAt + words[nameWord].startMs / 1000 - buildAt);
const clients = sites.filter((s) => s.mobile && s.id !== "sleek-studio");
const imagineSite = clients[history.filter((h) => h.format === "hook").length % clients.length] ?? sites.find((s) => s.mobile);
log(`shots: ${shots.map((s) => `${s.type}(${s.seconds.toFixed(2)})`).join(" ")}`);

// 6. Sound design.
const sfx = [
  { at: switchAt - 0.35, src: "sfx/whoosh-deep-1.wav", volume: 0.6 },
  { at: switchAt, src: "sfx/transform-2.wav", volume: 0.55 },
  { at: switchAt + 0.15, src: "sfx/ui-popup.wav", volume: 0.4 },
  { at: imagineAt - 0.1, src: "sfx/whoosh-botanical.wav", volume: 0.45 },
  { at: imagineAt + 0.25, src: "sfx/ui-select.wav", volume: 0.35 },
  { at: buildAt - 0.05, src: "sfx/granular-2.wav", volume: 0.35 },
  ...shotSfx(shots, buildAt),
  { at: endAt, src: "sfx/whoosh-botanical.wav", volume: 0.4 },
  { at: endAt + 0.47, src: "sfx/ui-popup.wav", volume: 0.55 },
];

// 7. Assets, props, render, master.
copyFileSync(bed.file, path.join(work, "music.mp3"));
cpSync(p("assets", "sfx", "premium"), path.join(work, "sfx"), { recursive: true });
cpSync(p("assets", "fonts"), path.join(work, "fonts"), { recursive: true });
cpSync(p("assets", "brand"), path.join(work, "brand"), { recursive: true });

const props = {
  fps,
  width,
  height,
  total,
  hook: { src: "hook.mp4", seconds: switchAt, freeze: "freeze.png" },
  imagineAt,
  buildAt,
  endAt,
  narration: { src: "narration.mp3", at: voiceAt, captions: applyCaptionReplacements(words, settings.captions?.replace) },
  imagineSite,
  beat,
  shots: shotProps(shots),
  endCard: { logo: "brand/logo-ink.png", tagline: "Websites & AI automations for local businesses", cta: "Comment SLEEK", handle: brand.handle },
  music: { src: "music.mp3", startFrom, volume },
  sfx,
  highlight: chosen.highlight ?? [],
  palette: brand.palette,
};
const propsFile = path.join(work, "props.json");
writeJson(propsFile, props);

const raw = path.join(work, "reel-raw.mp4");
const reel = path.join(outDir, "reel.mp4");
log("remotion: rendering hook promo");
await run(
  "npx",
  [
    "remotion", "render", "remotion/index.ts", "HookPromo", raw,
    `--props=${propsFile}`, `--public-dir=${work}`,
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

const caption = `You just watched ${spec.thing}… and you're still here 👀 Comment SLEEK for a free website audit. We build websites + AI automations for local businesses.`;
writeFileSync(path.join(outDir, "caption.txt"), `${caption}\n.\n${readJson(p("config", "promos.json")).hashtags}`);
const final = await probe(reel);
const meta = {
  runId,
  format: "hook",
  reel: path.relative(p(), reel).replaceAll("\\", "/"),
  captionFile: path.relative(p(), path.join(outDir, "caption.txt")).replaceAll("\\", "/"),
  hook: args.clip,
  script: chosen.id,
  seconds: Number(final.duration.toFixed(2)),
  createdAt: new Date().toISOString(),
};
writeJson(path.join(outDir, "meta.json"), meta);
if (!args["no-history"]) {
  history.push({ runId, format: "hook", hook: args.clip, script: chosen.id, status: "rendered", createdAt: meta.createdAt });
  writeJson(historyFile, history);
}
log(`done: ${meta.reel} (${meta.seconds}s)`);
console.log(JSON.stringify(meta));
