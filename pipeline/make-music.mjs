#!/usr/bin/env node
/**
 * Generate a music bed with ElevenLabs Music: a short intro, then a hard drop.
 * The drop lands at exactly `introMs`, so reels can line it up with their switch moment.
 *
 *   node pipeline/make-music.mjs <name> [introMs] [dropMs] [style]
 *
 * Styles: trap (premium trap, default), opera-phonk, orchestra-trap, funk-brass.
 * Writes assets/music/<name>.mp3 and assets/music/<name>.json ({ dropAt, bpm, beats, style }).
 */
import { writeFileSync } from "node:fs";
import { analyzeMusic } from "./lib/music.mjs";
import { log, p, writeJson } from "./lib/util.mjs";

const STYLES = {
  trap: {
    global: ["modern trap instrumental", "cinematic", "premium", "heavy 808 bass", "confident"],
    intro: ["low ambient pad", "subtle suspense", "soft pulse", "filtered", "no drums"],
    drop: ["hard-hitting drop on the first beat", "punchy 808s", "crisp hi-hats", "energetic", "driving"],
  },
  "opera-phonk": {
    global: ["absurdly epic", "over-the-top dramatic", "operatic choir", "phonk", "instrumental, wordless choir only"],
    intro: ["solo soprano holding one dramatic note", "rising tension", "no drums"],
    drop: ["massive phonk drop on the first beat", "distorted cowbell melody", "booming 808s", "huge choir stabs", "fast and aggressive"],
  },
  "orchestra-trap": {
    global: ["comically dramatic", "epic orchestral trap", "movie trailer energy", "instrumental"],
    intro: ["tense string tremolo", "timpani roll building", "no beat"],
    drop: ["giant orchestra hit on the first beat", "brass stabs", "hard trap drums", "808 slides", "relentless energy"],
  },
  light: {
    global: ["playful modern minimal beat", "plucky synths and soft marimba", "upbeat and clean", "light snappy percussion", "explainer video background", "instrumental"],
    intro: ["plucky synth", "no drums"],
    drop: ["bouncy groove", "snappy claps", "light bass", "bright and confident"],
  },
  slowed: {
    global: ["slowed and reverb", "dreamy emotional melodic trap instrumental", "warm and nostalgic", "soft piano and airy synth pads"],
    intro: ["soft piano", "no drums"],
    drop: ["laid-back soft 808s", "gentle drums", "spacious reverb", "steady mood"],
  },
  "funk-brass": {
    global: ["absurd and fun", "funky", "big brass section", "instrumental", "hype"],
    intro: ["record scratch and a single bass note", "anticipation", "no drums"],
    drop: ["explosive funk drop on the first beat", "punchy horn stabs", "slap bass", "tight drums", "party energy"],
  },
};

const [name = "drop-trap-1", introMs = "20000", dropMs = "18000", style = "trap"] = process.argv.slice(2);
const preset = STYLES[style];
if (!preset) throw new Error(`Unknown style "${style}". Use one of: ${Object.keys(STYLES).join(", ")}`);
const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error("ELEVENLABS_API_KEY is not set");

const plan = {
  positive_global_styles: preset.global,
  negative_global_styles: ["vocals with lyrics", "singing words", "lo-fi", "cheesy", "fade in"],
  sections: [
    {
      section_name: "Intro",
      positive_local_styles: preset.intro,
      negative_local_styles: ["full drums", "loud"],
      duration_ms: Number(introMs),
      lines: [],
    },
    {
      section_name: "Drop",
      positive_local_styles: preset.drop,
      negative_local_styles: ["slow build", "fade in"],
      duration_ms: Number(dropMs),
      lines: [],
    },
  ],
};

// introMs 0 = a track that starts right on the drop (a plain prompt follows that more reliably).
const body =
  Number(introMs) === 0
    ? {
        prompt: `${[...preset.global, ...preset.drop].join(", ")}. Starts instantly at full energy on the very first beat, no intro, no fade in, keeps the same intensity to the end.`,
        music_length_ms: Number(dropMs),
        model_id: "music_v1",
        force_instrumental: true,
      }
    : { composition_plan: plan, model_id: "music_v1", respect_sections_durations: true };
log(`music: composing "${name}" (${style}, ${introMs}ms intro + ${dropMs}ms drop)`);
const res = await fetch("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192", {
  method: "POST",
  headers: { "xi-api-key": key, "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
if (!res.ok) throw new Error(`ElevenLabs music failed: ${res.status} ${await res.text()}`);
const file = p("assets", "music", `${name}.mp3`);
writeFileSync(file, Buffer.from(await res.arrayBuffer()));

const analysis = await analyzeMusic(file, Number(introMs) / 1000);
writeJson(p("assets", "music", `${name}.json`), { ...analysis, style });
log(`music: ${file} (drop at ${analysis.dropAt}s, ~${analysis.bpm} BPM, ${analysis.beats.length} beats)`);
