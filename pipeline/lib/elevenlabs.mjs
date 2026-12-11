import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { log, p, readJson, sha1, writeJson } from "./util.mjs";

const API = "https://api.elevenlabs.io/v1";

// A key saved under .secrets/ (gitignored) wins over the ELEVENLABS_API_KEY env var,
// so the account can be switched without restarting anything.
// Accepts .secrets/elevenlabs.key (bare key) or .secrets/elevenlabs.env (bare key or ELEVENLABS_API_KEY=...).
const KEY_FILES = [p(".secrets", "elevenlabs.key"), p(".secrets", "elevenlabs.env")];
function keyFromFile() {
  for (const f of KEY_FILES) {
    if (!existsSync(f)) continue;
    const txt = readFileSync(f, "utf8");
    const sk = txt.match(/sk_[A-Za-z0-9]+/); // an ElevenLabs key, whatever label is in front of it
    const kv = txt.match(/=\s*["']?([^"'\s]+)/);
    const key = (sk ? sk[0] : kv ? kv[1] : txt).trim();
    if (key) return key;
  }
  return "";
}
function apiKey() {
  const fromFile = keyFromFile();
  const key = fromFile || process.env.ELEVENLABS_API_KEY;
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
  buzz: { prompt: "Short negative error buzz, phone call failed tone, two low beeps", seconds: 0.8 },
  cash: { prompt: "Cash register cha-ching, bright and satisfying, short", seconds: 1 },
  rain: { prompt: "Heavy rain storm with a distant thunder rumble, cinematic", seconds: 3 },
  ring: { prompt: "Modern smartphone outgoing call ringing tone, two rings", seconds: 2 },
  thunder: { prompt: "Single loud thunder crack with rolling rumble, cinematic", seconds: 2.5 },
  steps: { prompt: "Cartoon quick footsteps walking on wooden floor, light and playful, four steps", seconds: 1.2 },
  birds: { prompt: "Morning birds chirping, bright sunrise ambience, short", seconds: 2.5 },
  drip: { prompt: "Single water drop dripping into a metal bucket, cartoon plink", seconds: 0.8 },
  swoosh: { prompt: "Fast cartoon camera whip pan swoosh, airy and clean", seconds: 0.8 },
  magnet: { prompt: "Cartoon magnet pull, rising metallic zing with a playful snap at the end", seconds: 1.2 },
  riser: { prompt: "Short tense cinematic riser swell building suspense, then cut", seconds: 1.5 },
  vibrate: { prompt: "Smartphone vibrating buzz on a wooden desk, two short buzzes", seconds: 1.2 },
  snore: { prompt: "Cartoon man snoring once, comedic and soft", seconds: 1.8 },
  tap: { prompt: "Single crisp smartphone screen tap, tiny UI click", seconds: 0.5 },
  stamp: { prompt: "Rubber stamp thump on paper, punchy and short", seconds: 0.6 },
  crowd: { prompt: "Several people footsteps walking on a sidewalk with light happy chatter, cartoon", seconds: 2.5 },
  foam: { prompt: "Soapy foam wash mitt scrubbing a car, wet squishy bubbles, short", seconds: 1.5 },
  sparkle: { prompt: "Magical sparkle shine twinkle, bright and clean, cartoon", seconds: 1.2 },
  robot: { prompt: "Cute small robot happy beep boop chirp, friendly and playful", seconds: 1.2 },
  tick: { prompt: "Fast digital counter ticking, rolling numbers, short and subtle", seconds: 1.2 },
  crickets: { prompt: "Awkward silence crickets chirping, comedic, quiet empty room", seconds: 2 },
  fire: { prompt: "Wood-fired pizza oven flames whoosh and crackle, warm burst", seconds: 1.2 },
  freeze: { prompt: "Icy freezer door opening with frosty cold wind hiss, cartoon", seconds: 1 },
  sadhorn: { prompt: "Sad cartoon trombone wah wah wah, comedic failure, short", seconds: 1.8 },
  growl: { prompt: "Cartoon hungry stomach growl rumble, comedic, short", seconds: 1 },
  poof: { prompt: "Cartoon magic poof disappearance, soft puff of smoke, short", seconds: 0.8 },
  thumbtack: { prompt: "Pushpin pressed into a cork board, crisp tap, short", seconds: 0.5 },
  coins: { prompt: "Pile of gold coins spilling and clinking onto a floor, cartoon, short", seconds: 1.5 },
  clank: { prompt: "Metal wrench clanking on a pipe twice, workshop, short", seconds: 0.8 },
  spray: { prompt: "Burst water pipe spraying and hissing, cartoon, short", seconds: 1.5 },
  slap: { prompt: "Sticky bandage slapped onto metal, quick tape slap, short", seconds: 0.5 },
  rustle: { prompt: "Tall dry grass rustling as someone pushes through it, close, short", seconds: 1.2 },
  wind: { prompt: "Soft wind blowing over a field of tall grass, gentle and airy", seconds: 3 },
  wings: { prompt: "Large bird wings flapping a few times, soft whooshes", seconds: 1.2 },
  fold: { prompt: "Paper pop-up book page unfolding, crisp paper fold, short", seconds: 0.6 },
  snip: { prompt: "Scissors cutting through paper, three quick crisp snips", seconds: 1 },
  gong: { prompt: "Soft warm gong hit with a gentle shimmer tail", seconds: 2 },
  grasssteps: { prompt: "Footsteps walking through grass, four soft steps", seconds: 1.4 },
  freezeup: { prompt: "Ice freezing over and cracking, crystalline frost spreading, cartoon, short", seconds: 1.2 },
  thaw: { prompt: "Ice melting and dripping, warm whoosh of heat, short", seconds: 1.5 },
  dial: { prompt: "Thermostat dial clicking as it is turned up, then a furnace igniting with a whoomp", seconds: 1.5 },
  furnaceoff: { prompt: "Furnace shutting off with a clunk and a dying whir, short", seconds: 1.2 },
  lightswitch: { prompt: "A single wall light switch flipped, loud crisp plastic click, close-mic", seconds: 0.5 },
  powerdown: { prompt: "Electric lights powering down, a falling hum and a soft thunk into silence", seconds: 1.2 },
  powerup: { prompt: "Electric power coming on, rising hum and fluorescent lights buzzing on, bright", seconds: 1.5 },
  garagedoor: { prompt: "Metal roller garage door rolling up quickly, rattling, ends with a clunk", seconds: 1.5 },
  engine: { prompt: "Car pulling in, engine revving then idling, cartoon friendly", seconds: 2 },
  ratchet: { prompt: "Socket wrench ratchet clicking fast, close, workshop", seconds: 1 },
  impact: { prompt: "Pneumatic impact wrench quick burst brrrt, garage", seconds: 0.8 },
  confetti: { prompt: "Party popper confetti burst with a small cheer", seconds: 1.5 },
  horn: { prompt: "Two short friendly car horn beeps, cartoon", seconds: 0.8 },
  hammer: { prompt: "Hammer driving roofing nails, three quick solid hits on a wooden roof, close", seconds: 1 },
  hail: { prompt: "Hailstorm, ice pellets clattering on roofs and cars, heavy rain and wind", seconds: 3 },
  ladder: { prompt: "Aluminum ladder clank, then boots climbing metal rungs quickly", seconds: 1.2 },
  bark: { prompt: "Friendly medium dog, two happy barks, close, clean", seconds: 1 },
  wetshake: { prompt: "Wet dog shaking its fur vigorously, ears flapping, water droplets spraying", seconds: 1.4 },
  splat: { prompt: "Wet mud splat hitting glass, gooey, cartoon", seconds: 0.6 },
  dryer: { prompt: "Pet blow dryer burst ending in a soft fluffy poof", seconds: 1 },
  dogpack: { prompt: "Several excited dogs of different sizes barking together, playful", seconds: 2 },
  camera: { prompt: "Paparazzi camera shutters and flashes, rapid burst", seconds: 1 },
  bell: { prompt: "Shop door bell jingle as a door opens, bright brass bell, short", seconds: 1 },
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
