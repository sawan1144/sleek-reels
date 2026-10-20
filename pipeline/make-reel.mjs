#!/usr/bin/env node
/**
 * Build one hook-interrupt reel.
 *
 *   node pipeline/make-reel.mjs [--hook <file name>] [--promo <promo id>] [--no-history]
 *
 * Writes output/<run id>/reel.mp4, caption.txt and meta.json, and prints meta.json to stdout.
 */
import { copyFileSync, cpSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { ensureSfx, speak } from "./lib/elevenlabs.mjs";
import { findCut, hookCaptions, listHooks, pickHook, prepareHook, transcribe } from "./lib/hooks.mjs";
import { pickPromo, renderPromo } from "./lib/promo.mjs";
import { loadConfig, log, p, probe, readJson, run, writeJson } from "./lib/util.mjs";

const { values: args } = parseArgs({
  options: {
    hook: { type: "string" },
    promo: { type: "string" },
    "no-history": { type: "boolean", default: false },
    quality: { type: "string", default: "looks" },
  },
});

const { brand, settings, promos } = loadConfig();
const historyFile = p("state", "history.json");
const history = readJson(historyFile, []);
const runId = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const work = p("work", runId);
const outDir = p("output", runId);
mkdirSync(work, { recursive: true });
mkdirSync(outDir, { recursive: true });
const { fps } = settings.video;

// 1. Hook: pick, transcribe, find the cliffhanger, trim.
const hooks = listHooks();
const hook = args.hook ? hooks.find((h) => h.name === args.hook) : pickHook(hooks, history);
if (!hook) throw new Error(`Hook "${args.hook}" not found in library/hooks`);
log(`hook: ${hook.name}`);
const source = await probe(hook.file);
const transcript = await transcribe(hook.file, settings.whisper);
const cut = findCut(transcript, source.duration, settings.hook, hook);
log(`hook cut: ${cut.start.toFixed(2)}s → ${cut.end.toFixed(2)}s (${cut.reason})`);
const prepared = await prepareHook(hook.file, cut, work, settings.video);
const showHookCaptions = hook.captions ?? settings.hook.captions;

// 2. Promo: voiceover with word timings, then the HyperFrames scene sized to fit it.
const promo = pickPromo(promos.promos, history, args.promo);
log(`promo: ${promo.id}`);
const vo = await speak(promo.script, settings.voice);
copyFileSync(vo.audioFile, path.join(work, "vo.mp3"));
const { voiceStartSeconds, endCardSeconds } = settings.promo;
const voiceEnd = voiceStartSeconds + vo.durationSec;
const promoSeconds = voiceEnd + endCardSeconds;
await renderPromo({ promo, brand, seconds: promoSeconds, endCardSeconds, workDir: work, quality: args.quality });

// 3. Shared assets for Remotion.
await ensureSfx();
cpSync(p("assets", "sfx"), path.join(work, "sfx"), { recursive: true });
cpSync(p("assets", "fonts"), path.join(work, "fonts"), { recursive: true });

// 4. Assemble hook → interrupt → promo.
const props = {
  ...settings.video,
  colors: brand.colors,
  hook: {
    src: "hook.mp4",
    seconds: Math.floor(prepared.duration * fps) / fps,
    captions: showHookCaptions ? hookCaptions(transcript, cut.start, cut.end) : null,
  },
  interrupt: { freeze: "freeze.png", seconds: settings.interrupt.seconds, text: settings.interrupt.text },
  promo: {
    src: "promo.mp4",
    seconds: promoSeconds,
    voiceover: "vo.mp3",
    voiceStartSeconds,
    captionsEndSeconds: voiceEnd + 0.3,
    captions: vo.words,
  },
  sfx: { scratch: "sfx/scratch.mp3", boom: "sfx/boom.mp3", glitch: "sfx/glitch.mp3", whoosh: "sfx/whoosh.mp3" },
};
const propsFile = path.join(work, "props.json");
writeJson(propsFile, props);

const raw = path.join(work, "reel-raw.mp4");
const reel = path.join(outDir, "reel.mp4");
log("remotion: rendering final reel");
await run(
  "npx",
  [
    "remotion", "render", "remotion/index.ts", "Reel", raw,
    `--props=${propsFile}`,
    `--public-dir=${work}`,
    `--concurrency=${process.env.RENDER_CONCURRENCY ?? 2}`,
    "--codec=h264", "--crf=20", "--audio-codec=aac",
    "--log=error",
  ],
  { quiet: true },
);
// Instagram plays audio best around -14 LUFS.
await run(
  "ffmpeg",
  ["-y", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", reel],
  { quiet: true },
);

// 5. Caption, metadata, history.
const caption = `${promo.caption}\n.\n${promos.hashtags}`;
writeFileSync(path.join(outDir, "caption.txt"), caption);
const final = await probe(reel);
const meta = {
  runId,
  reel: path.relative(p(), reel).replaceAll("\\", "/"),
  captionFile: path.relative(p(), path.join(outDir, "caption.txt")).replaceAll("\\", "/"),
  hook: hook.name,
  cut,
  promo: promo.id,
  seconds: Number(final.duration.toFixed(2)),
  createdAt: new Date().toISOString(),
};
writeJson(path.join(outDir, "meta.json"), meta);
if (!args["no-history"]) {
  history.push({ runId, hook: hook.name, promo: promo.id, status: "rendered", createdAt: meta.createdAt });
  writeJson(historyFile, history);
}
log(`done: ${meta.reel} (${meta.seconds}s)`);
console.log(JSON.stringify(meta));
