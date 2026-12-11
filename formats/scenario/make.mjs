#!/usr/bin/env node
/**
 * Scenario reel: a 2D "two businesses, same moment" story with voiceover, captions, sound design and an end card.
 *
 *   node formats/scenario/make.mjs [script name, default roofer]
 */
import { copyFileSync, cpSync, mkdirSync } from "node:fs";
import path from "node:path";
import { ensureSfx, speak } from "../../pipeline/lib/elevenlabs.mjs";
import { gainTo, lufs } from "../../pipeline/lib/music.mjs";
import { loadConfig, log, p, readJson, run, writeJson } from "../../pipeline/lib/util.mjs";

const name = process.argv[2] ?? "roofer";
const script = readJson(p("formats", "scenario", `${name}.json`));
const { brand, settings } = loadConfig();
const work = p("work", `scenario-${name}`);
const pub = path.join(work, "public");
mkdirSync(pub, { recursive: true });

// 1. Voiceover, a touch faster than the default read.
const vo = await speak(script.beats.map((b) => b.say).join(" "), { ...settings.voice, speed: 1.15, stability: 0.35 });
const at = 0.25;
const words = vo.words;
let i = 0;
const beats = {};
for (const beat of script.beats) {
  beats[beat.id] = words[i].startMs / 1000 + at;
  i += beat.say.trim().split(/\s+/).length;
}
const w = (text, after = 0) => words.find((x) => x.text.trim() === text && x.startMs / 1000 >= after).startMs / 1000 + at;
const endAt = words.at(-1).endMs / 1000 + at + 0.7;
const total = endAt + 2.6;

// 2. Sound design, keyed to the words.
await ensureSfx();
const s = (src, t, volume = 0.6) => ({ at: Math.max(0, t), src, volume });
const sfx = [
  s("sfx/rain.mp3", 0, 0.45),
  s("sfx/whoosh.mp3", w("Two") - 0.12, 0.5),
  s("sfx/pop.mp3", beats.search, 0.5),
  s("sfx/typing.mp3", beats.search + 0.3, 0.45),
  s("sfx/pop.mp3", beats.search + 1.55, 0.45),
  s("sfx/pop.mp3", beats.search + 1.8, 0.45),
  s("sfx/whoosh.mp3", beats.a - 0.12, 0.5),
  s("sfx/hit.mp3", w("2022.") - 0.05, 0.6),
  s("sfx/ring.mp3", beats.call, 0.45),
  s("sfx/buzz.mp3", w("Voicemail.") - 0.05, 0.6),
  s("sfx/whoosh.mp3", beats.b - 0.12, 0.5),
  s("sfx/click.mp3", w("Free") - 0.1, 0.6),
  s("sfx/typing.mp3", w("Free") + 0.2, 0.4),
  s("sfx/ding.mp3", w("seconds.") + 0.45, 0.6),
  s("sfx/chime.mp3", w("books") - 0.05, 0.6),
  s("sfx/tick.mp3", w("eight"), 0.4),
  s("sfx/cash.mp3", w("job.") + 0.2, 0.6),
  s("sfx/whoosh.mp3", beats.diff - 0.1, 0.45),
  s("sfx/hit.mp3", w("website.", 18) - 0.05, 0.8),
  s("sfx/premium/ui-popup.wav", endAt + 0.45, 0.5),
];

// 3. Music bed and assets.
const musicFile = p("assets", "music", `${script.music}.mp3`);
const musicMeta = readJson(p("assets", "music", `${script.music}.json`), { dropAt: 0 });
const startFrom = Math.max(0, musicMeta.dropAt - 0.02);
const volume = gainTo(await lufs(musicFile, startFrom + 1, 8), -27);
copyFileSync(musicFile, path.join(pub, "music.mp3"));
copyFileSync(vo.audioFile, path.join(pub, "voice.mp3"));
cpSync(p("assets", "sfx"), path.join(pub, "sfx"), { recursive: true });
cpSync(p("assets", "fonts"), path.join(pub, "fonts"), { recursive: true });
cpSync(p("assets", "brand"), path.join(pub, "brand"), { recursive: true });

const props = {
  fps: 30, width: 1080, height: 1920, total, endAt, beats, words,
  highlight: script.highlight,
  voice: { src: "voice.mp3", at },
  music: { src: "music.mp3", startFrom, volume },
  sfx,
  endCard: { logo: "brand/logo-ink.png", tagline: script.tagline, cta: script.cta, handle: brand.handle },
  palette: brand.palette,
};
const propsFile = path.join(work, "props.json");
writeJson(propsFile, props);

// 4. Render.
const outDir = p("output", `scenario-${name}`);
mkdirSync(outDir, { recursive: true });
const raw = path.join(work, "raw.mp4");
const reel = path.join(outDir, "reel.mp4");
log(`rendering ${total.toFixed(1)}s scenario "${script.id}"`);
if (process.env.PROPS_ONLY) process.exit(0);
await run("npx", ["remotion", "render", "remotion/index.ts", "Scenario", raw, `--props=${propsFile}`, `--public-dir=${pub}`,
  `--concurrency=${process.env.RENDER_CONCURRENCY ?? 2}`, "--codec=h264", "--crf=18", "--audio-codec=aac", "--log=error"], { quiet: true });
await run("ffmpeg", ["-y", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", reel], { quiet: true });
log(`done: ${reel}`);
