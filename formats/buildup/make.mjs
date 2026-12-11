#!/usr/bin/env node
/**
 * Build-up reel: an illustrated 2D world where a business grows, hits a problem, adds a fix,
 * and ends on "Congrats. You just built a website." Voiceover, one-word captions, SFX, end card.
 *
 *   node formats/buildup/make.mjs [script name, default roofer]
 */
import { copyFileSync, cpSync, mkdirSync } from "node:fs";
import path from "node:path";
import { ensureSfx, speak } from "../../pipeline/lib/elevenlabs.mjs";
import { gainTo, lufs } from "../../pipeline/lib/music.mjs";
import { VOICE, isTag, scriptText } from "./voice.mjs";
import { tighten } from "./tighten.mjs";
import { loadConfig, log, p, readJson, run, writeJson } from "../../pipeline/lib/util.mjs";

const name = process.argv[2] ?? "roofer";
const script = readJson(p("formats", "buildup", `${name}.json`));
const { brand } = loadConfig();
const work = p("work", `buildup-${name}`);
const pub = path.join(work, "public");
mkdirSync(pub, { recursive: true });

// 1. Voiceover.
// The take picked by voice-takes.mjs (script.voice.take) is reused from cache.
const vo = await speak(scriptText(script), { ...VOICE, ...script.voice });
const at = 0.3;
// Pacing: script.targetRate (words/s) tightens pauses editor-style and adds a gentle speed-up;
// otherwise script.tempo (e.g. 1.15) is a plain pitch-preserving speed-up.
const rawWords = vo.words.filter((x) => !isTag(x.text));
let voWords = rawWords, voiceFile = vo.audioFile, tempo = script.tempo ?? 1;
if (script.targetRate) {
  voiceFile = path.join(work, "voice-tight.mp3");
  const t = await tighten(vo.audioFile, voiceFile, rawWords, { targetRate: script.targetRate });
  voWords = t.words;
  tempo = 1;
  log(`voice: ${t.rateBefore.toFixed(2)} -> ${t.rateAfter.toFixed(2)} words/s (tempo ${t.tempo.toFixed(2)}, ${t.seconds.toFixed(1)}s)`);
}
const words = voWords.map((x) => ({ ...x, startMs: x.startMs / tempo + at * 1000, endMs: x.endMs / tempo + at * 1000 }));
let i = 0;
const beats = {};
for (const beat of script.beats) {
  beats[beat.id] = words[i].startMs / 1000;
  i += beat.say.trim().split(/\s+/).filter((x) => !isTag(x)).length;
}
const clean = (s) => s.trim().replace(/[^\w$']/g, "").toLowerCase();
const w = (text, after = 0) => {
  const x = words.find((x) => clean(x.text) === text.toLowerCase() && x.startMs / 1000 >= after);
  if (!x) throw new Error(`word not found: ${text}`);
  return x.startMs / 1000;
};
// The end card is up while the call to action is spoken (cta beat), so the reel stops right after the last word.
const lastWord = words.at(-1).endMs / 1000;
const hasCta = !!script.composition && "cta" in beats;
const endAt = lastWord + (hasCta ? 0.1 : 0.9);
const total = hasCta ? lastWord + (script.tail ?? 0.3) : endAt + 1.5;

// 2. Sound design, keyed to the words.
await ensureSfx();
const s = (src, t, volume = 0.6) => ({ at: Math.max(0, t), src, volume });
// Script-driven sound design: {src, word?, after? (beat id), beat?, dt, vol}. Files without an extension are .mp3.
const fromScript = (e) => {
  const t = e.word ? w(e.word, e.after ? beats[e.after] : 0) : beats[e.beat];
  return s(`sfx/${e.src.includes(".") ? e.src : `${e.src}.mp3`}`, t + (e.dt ?? 0), e.vol ?? 0.5);
};
const sfx = script.sfx ? [...script.sfx.map(fromScript), s("sfx/premium/ui-popup.wav", hasCta ? beats.cta + 0.3 : endAt + 0.3, 0.5)] : [
  s("sfx/pop.mp3", w("roofing") - 0.05, 0.55),
  s("sfx/ring.mp3", beats.first - 0.1, 0.4),
  s("sfx/click.mp3", w("called"), 0.5),
  s("sfx/cash.mp3", w("paid") - 0.05, 0.55),
  s("sfx/thunder.mp3", beats.storm - 0.1, 0.55),
  s("sfx/rain.mp3", beats.storm, 0.35),
  s("sfx/ring.mp3", w("everyone"), 0.45),
  s("sfx/buzz.mp3", w("once") - 0.05, 0.5),
  s("sfx/steps.mp3", beats.hire + 0.1, 0.5),
  s("sfx/ding.mp3", w("phone") - 0.05, 0.45),
  s("sfx/tick.mp3", beats.night, 0.35),
  s("sfx/steps.mp3", w("clock") + 0.1, 0.45),
  s("sfx/ring.mp3", w("five") + 0.3, 0.4),
  s("sfx/buzz.mp3", w("don't") - 0.05, 0.55),
  s("sfx/whoosh.mp3", beats.online - 0.15, 0.45),
  s("sfx/premium/ui-popup.wav", w("online") - 0.05, 0.55),
  s("sfx/swoosh.mp3", beats.google - 0.2, 0.55),
  s("sfx/drip.mp3", w("leak") , 0.5),
  s("sfx/typing.mp3", w("google") - 0.4, 0.35),
  s("sfx/pop.mp3", w("google") + 0.1, 0.5),
  s("sfx/click.mp3", w("photos"), 0.45),
  s("sfx/click.mp3", w("reviews"), 0.45),
  s("sfx/premium/ui-approve.wav", w("inspection") - 0.05, 0.6),
  s("sfx/swoosh.mp3", beats.wake - 0.2, 0.5),
  s("sfx/birds.mp3", beats.wake, 0.35),
  ...[0, 1, 2, 3, 4].map((k) => s("sfx/ding.mp3", w("five", beats.wake) + k * 0.2, 0.35)),
  s("sfx/whoosh.mp3", beats.end - 0.1, 0.4),
  s("sfx/hit.mp3", w("website") - 0.05, 0.7),
  s("sfx/premium/ui-popup.wav", endAt + 0.3, 0.5),
];

// 3. Music bed and assets.
// script.music: null renders without a music bed (the user adds music in the app).
let music = null;
if (script.music) {
  const musicFile = p("assets", "music", `${script.music}.mp3`);
  const musicMeta = readJson(p("assets", "music", `${script.music}.json`), { dropAt: 0 });
  const startFrom = Math.max(0, musicMeta.dropAt - 0.02);
  const volume = gainTo(await lufs(musicFile, startFrom + 1, 8), script.musicLufs ?? -30);
  copyFileSync(musicFile, path.join(pub, "music.mp3"));
  music = { src: "music.mp3", startFrom, volume };
}
// Voice finishing chain, kept lossless: rumble cut, low-mid mud cut, presence + air lift, gentle compression.
const voiceFx = [
  ...(tempo !== 1 ? [`atempo=${tempo}`] : []),
  "highpass=f=80", "equalizer=f=250:t=q:w=1:g=-3", "equalizer=f=3500:t=q:w=1.2:g=4", "equalizer=f=9000:t=h:w=0.7:g=2",
  "acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3", "alimiter=limit=0.95",
].join(",");
await run("ffmpeg", ["-y", "-i", voiceFile, "-af", voiceFx, "-ar", "48000", path.join(pub, "voice.wav")], { quiet: true });
cpSync(p("assets", "sfx"), path.join(pub, "sfx"), { recursive: true });
cpSync(p("assets", "fonts"), path.join(pub, "fonts"), { recursive: true });
cpSync(p("assets", "brand"), path.join(pub, "brand"), { recursive: true });

const props = {
  fps: 30, width: 1080, height: 1920, total, endAt, beats, words,
  voice: { src: "voice.wav", at },
  music,
  sfx,
  business: script.business,
  you: script.you, rival: script.rival, composition: script.composition,
  domain: script.domain,
  endCard: { logo: "brand/logo-ink.png", tagline: script.tagline, cta: script.cta, handle: brand.handle },
  gl: script.gl,
};
const propsFile = path.join(work, "props.json");
writeJson(propsFile, props);
log(`props: ${total.toFixed(1)}s, beats ${JSON.stringify(Object.fromEntries(Object.entries(beats).map(([k, v]) => [k, +v.toFixed(2)])))}`);
if (process.env.PROPS_ONLY) process.exit(0);

// 4. Render.
const outDir = p("output", `buildup-${name}`);
mkdirSync(outDir, { recursive: true });
const raw = path.join(work, "raw.mp4");
const reel = path.join(outDir, "reel.mp4");
log(`rendering ${total.toFixed(1)}s build-up "${script.id}"`);
await run("npx", ["remotion", "render", "remotion/index.ts", script.composition ?? "BuildUp", raw, `--props=${propsFile}`, `--public-dir=${pub}`,
  `--concurrency=${process.env.RENDER_CONCURRENCY ?? 2}`, "--codec=h264", "--crf=18", "--audio-codec=aac", "--log=error", ...(script.gl ? [`--gl=${script.gl}`] : [])], { quiet: true });
await run("ffmpeg", ["-y", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", reel], { quiet: true });
log(`done: ${reel}`);
