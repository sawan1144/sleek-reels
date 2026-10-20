import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { log, p, readJson, sha1, writeJson } from "./util.mjs";

const API = "https://api.elevenlabs.io/v1";

function apiKey() {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("ELEVENLABS_API_KEY is not set");
  return key;
}

async function post(endpoint, body) {
  const res = await fetch(`${API}${endpoint}`, {
    method: "POST",
    headers: { "xi-api-key": apiKey(), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${endpoint} failed: ${res.status} ${await res.text()}`);
  return res;
}

/** Turn ElevenLabs character alignment into Remotion-style word captions. */
function alignmentToWords(alignment) {
  const { characters, character_start_times_seconds: starts, character_end_times_seconds: ends } =
    alignment;
  const words = [];
  let current = null;
  for (let i = 0; i < characters.length; i++) {
    const ch = characters[i];
    if (/\s/.test(ch)) {
      current = null;
      continue;
    }
    if (!current) {
      current = { text: " ", startMs: Math.round(starts[i] * 1000), endMs: 0 };
      words.push(current);
    }
    current.text += ch;
    current.endMs = Math.round(ends[i] * 1000);
  }
  return words.map((w) => ({
    text: w.text,
    startMs: w.startMs,
    endMs: w.endMs,
    timestampMs: Math.round((w.startMs + w.endMs) / 2),
    confidence: null,
  }));
}

/**
 * Text-to-speech with word timings. Results are cached by text + voice settings,
 * so a promo script only costs credits the first time it's spoken.
 * Returns { audioFile, words, durationSec }.
 */
export async function speak(text, voice) {
  const key = sha1(JSON.stringify({ v: 2, text, voice }));
  const dir = p("cache", "voice");
  const audioFile = path.join(dir, `${key}.mp3`);
  const metaFile = path.join(dir, `${key}.json`);
  if (existsSync(audioFile) && existsSync(metaFile)) {
    log("voiceover: cache hit");
    return { audioFile, ...readJson(metaFile) };
  }

  log(`voiceover: generating ${text.length} chars with ElevenLabs`);
  const res = await post(`/text-to-speech/${voice.voiceId ?? voice.promoVoiceId}/with-timestamps`, {
    text,
    model_id: voice.model,
    voice_settings: {
      stability: voice.stability,
      similarity_boost: voice.similarityBoost,
      style: voice.style,
      ...(voice.speed ? { speed: voice.speed } : {}),
    },
  });
  const data = await res.json();
  // Use the alignment of the original text so word counts match the script exactly.
  const words = alignmentToWords(data.alignment ?? data.normalized_alignment);
  const durationSec = words.length ? words[words.length - 1].endMs / 1000 : 0;
  mkdirSync(dir, { recursive: true });
  writeFileSync(audioFile, Buffer.from(data.audio_base64, "base64"));
  writeJson(metaFile, { words, durationSec });
  return { audioFile, words, durationSec };
}

export const SFX = {
  scratch: { prompt: "Vinyl record scratch stop, sharp and comedic, DJ turntable halt", seconds: 1 },
  boom: { prompt: "Deep cinematic bass boom impact hit with short tail, meme style", seconds: 1.5 },
  glitch: { prompt: "Short digital glitch stutter, electronic interference burst", seconds: 0.8 },
  whoosh: { prompt: "Fast clean whoosh swipe transition, modern tech", seconds: 0.8 },
  pop: { prompt: "Soft UI pop click notification, crisp and satisfying", seconds: 0.5 },
  click: { prompt: "Crisp computer mouse click, single click, clean, close-mic, no reverb", seconds: 0.5 },
  hit: { prompt: "Deep soft cinematic sub thump impact, short, premium, tight with no long tail", seconds: 0.8 },
  typing: { prompt: "Quick burst of soft mechanical keyboard typing, five keystrokes, clean", seconds: 0.9 },
  ding: { prompt: "Modern smartphone notification ding, bright, short and clean", seconds: 0.6 },
  chime: { prompt: "Positive two-note success chime, sleek minimal UI sound", seconds: 0.9 },
  tick: { prompt: "Fast digital counter ticking, rolling numbers, short and subtle", seconds: 1.2 },
};

/** Make sure every sound effect exists in assets/sfx, generating missing ones once. */
export async function ensureSfx() {
  const dir = p("assets", "sfx");
  mkdirSync(dir, { recursive: true });
  for (const [name, { prompt, seconds }] of Object.entries(SFX)) {
    const file = path.join(dir, `${name}.mp3`);
    if (existsSync(file)) continue;
    log(`sfx: generating "${name}" with ElevenLabs`);
    const res = await post("/sound-generation", {
      text: prompt,
      duration_seconds: seconds,
      prompt_influence: 0.6,
    });
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  return dir;
}
