#!/usr/bin/env node
/**
 * Format 3: a random clip, then a hard cut into absurd music and fast, beat-cut
 * motion of the portfolio sites. No voiceover.
 *
 *   node pipeline/make-montage.mjs --clip <name in library/random> [--music <name>] [--no-history]
 *
 * Optional library/random/<name>.json: { cutAt } to end the clip earlier.
 */
import { copyFileSync, cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { prepareHook } from "./lib/hooks.mjs";
import { ABSURD_STYLES, gainTo, listMusic, lufs } from "./lib/music.mjs";
import { prepareSites, scheduleShots, shotProps } from "./lib/showcase.mjs";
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
const { fps, width, height } = settings.video;
// Random clips can be .mp4 or .mov.
const clipFile = [".mp4", ".mov", ".m4v", ".webm"].map((ext) => p("library", "random", `${args.clip}${ext}`)).find(existsSync);
if (!clipFile) throw new Error(`Need library/random/${args.clip} (.mp4 or .mov)`);
const spec = readJson(p("library", "random", `${args.clip}.json`), {});

const runId = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const work = p("work", runId);
const outDir = p("output", runId);
mkdirSync(work, { recursive: true });
mkdirSync(outDir, { recursive: true });
const historyFile = p("state", "history.json");
const history = readJson(historyFile, []);

// 1. The clip, up to 5s, with its own sound.
const { duration } = await probe(clipFile);
// A director-set cutAt wins; otherwise keep at most 5s.
const clip = await prepareHook(clipFile, { start: spec.startAt ?? 0, end: Math.min(spec.cutAt ?? 5, duration) }, work, settings.video);
const cutAt = Math.floor(clip.duration * fps) / fps;

// 2. Absurd music that starts right on the drop, rotating between tracks.
const beds = listMusic(ABSURD_STYLES);
if (!beds.length) throw new Error("No absurd music in assets/music (run pipeline/make-music.mjs <name> 0 15000 opera-phonk)");
const lastBed = [...history].reverse().find((h) => h.format === "montage")?.music;
const bed = args.music
  ? beds.find((m) => m.name === args.music)
  : beds[(beds.findIndex((m) => m.name === lastBed) + 1) % beds.length];
const startFrom = Math.max(0, bed.dropAt - 0.02);
const { duration: musicLen } = await probe(bed.file);
const montageLen = Math.min(8.5, musicLen - startFrom - 3.2);
const endAt = cutAt + montageLen;
const total = endAt + 2.6;
const volume = gainTo(await lufs(bed.file, startFrom + 0.5, 6), -16);
log(`clip: ${args.clip} (${cutAt.toFixed(2)}s) · music: ${bed.name} (${bed.bpm} BPM) · montage ${montageLen.toFixed(1)}s`);

// 3. Fast cuts: on every beat, or every half beat for slower tracks.
const beatLen = 60 / bed.bpm;
const grid = bed.beats.flatMap((b) => (beatLen > 0.5 ? [b, b + beatLen / 2] : [b])).map((b) => b - startFrom);
const sites = await prepareSites(work);
const shots = scheduleShots({
  beats: grid,
  windowEnd: montageLen,
  beat: beatLen > 0.5 ? beatLen / 2 : beatLen,
  sites,
  pattern: [2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2],
  longTypes: ["laptop", "trio", "panel", "duo", "phone"],
  shortTypes: ["macro", "laptop", "panel", "phone", "macro", "duo"],
});
log(`shots: ${shots.length} cuts, ${shots.map((s) => s.type).join(" ")}`);

// 4. Minimal sound design: the music carries it.
const sfx = [
  { at: cutAt - 0.02, src: "sfx/transform-1.wav", volume: 0.6 },
  { at: endAt, src: "sfx/whoosh-botanical.wav", volume: 0.35 },
  { at: endAt + 0.47, src: "sfx/ui-popup.wav", volume: 0.5 },
];

// 5. Render.
copyFileSync(bed.file, path.join(work, "music.mp3"));
cpSync(p("assets", "sfx", "premium"), path.join(work, "sfx"), { recursive: true });
cpSync(p("assets", "fonts"), path.join(work, "fonts"), { recursive: true });
cpSync(p("assets", "brand"), path.join(work, "brand"), { recursive: true });
const props = {
  fps,
  width,
  height,
  total,
  clip: { src: "hook.mp4", seconds: cutAt },
  shots: shotProps(shots),
  endAt,
  endCard: { logo: "brand/logo-ink.png", tagline: "Websites & AI automations for local businesses", cta: "Comment SLEEK", handle: brand.handle },
  music: { src: "music.mp3", startFrom, volume },
  sfx,
  palette: brand.palette,
};
const propsFile = path.join(work, "props.json");
writeJson(propsFile, props);

const raw = path.join(work, "reel-raw.mp4");
const reel = path.join(outDir, "reel.mp4");
log("remotion: rendering montage");
await run(
  "npx",
  [
    "remotion", "render", "remotion/index.ts", "Montage", raw,
    `--props=${propsFile}`, `--public-dir=${work}`,
    `--concurrency=${process.env.RENDER_CONCURRENCY ?? 2}`,
    "--codec=h264", "--crf=18", "--audio-codec=aac", "--log=error",
  ],
  { quiet: true },
);
await run(
  "ffmpeg",
  ["-y", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", reel],
  { quiet: true },
);

const caption = "Wait for it 😮‍💨 We build websites that hit like this. Comment SLEEK for a free website audit.";
writeFileSync(path.join(outDir, "caption.txt"), `${caption}\n.\n${readJson(p("config", "promos.json")).hashtags}`);
const final = await probe(reel);
const meta = {
  runId,
  format: "montage",
  reel: path.relative(p(), reel).replaceAll("\\", "/"),
  captionFile: path.relative(p(), path.join(outDir, "caption.txt")).replaceAll("\\", "/"),
  hook: args.clip,
  music: bed.name,
  seconds: Number(final.duration.toFixed(2)),
  createdAt: new Date().toISOString(),
};
writeJson(path.join(outDir, "meta.json"), meta);
if (!args["no-history"]) {
  history.push({ runId, format: "montage", hook: args.clip, music: bed.name, status: "rendered", createdAt: meta.createdAt });
  writeJson(historyFile, history);
}
log(`done: ${meta.reel} (${meta.seconds}s)`);
console.log(JSON.stringify(meta));
