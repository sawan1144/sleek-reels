// Editor-style voiceover tightening: finds the real silences in the audio (never trusting the TTS word timestamps,
// which are rough enough to cut live speech and sound like a stutter), shortens each one, then applies a gentle
// pitch-preserving speed-up to reach a target words-per-second. Returns the new file and remapped word timings.
import { run } from "../../pipeline/lib/util.mjs";
import { spawnSync } from "node:child_process";

/** Measured silences [{start, end, kind}]; kind: "mid" (inside a sentence), "comma" or "stop" (sentence end). */
export function silences(file, words, { noise = -36, min = 0.1 } = {}) {
  const { stderr } = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-af", `silencedetect=noise=${noise}dB:d=${min}`, "-f", "null", "-"], { encoding: "utf8" });
  const starts = [...stderr.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, +m[1]));
  const ends = [...stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  return starts.map((start, i) => {
    const end = ends[i] ?? Infinity;
    // The timestamps drift by ~0.1s, so look for punctuation on any word around the start of the silence.
    const near = words.filter((w) => w.startMs / 1000 < start + 0.05 && w.endMs / 1000 > start - 0.2);
    const kind = near.some((w) => /[.?!]["']?$/.test(w.text)) ? "stop" : near.some((w) => /[,;:]["']?$/.test(w.text)) ? "comma" : "mid";
    return { start, end, kind };
  }).filter((s) => s.start > words[0].startMs / 1000 && s.end < words.at(-1).endMs / 1000);
}

const KEEP = { mid: 0.09, comma: 0.16, stop: 0.24 };

export async function tighten(input, output, words, { targetRate = 0, maxTempo = 1.2, lead = 0.11 } = {}) {
  // Keep [start, end] segments; only the middle of a measured silence is ever removed.
  const segs = [];
  let segStart = Math.max(0, words[0].startMs / 1000 - lead);
  for (const s of silences(input, words)) {
    const keep = KEEP[s.kind];
    if (s.end - s.start <= keep + 0.03) continue;
    segs.push([segStart, s.start + keep * 0.45]);
    segStart = s.end - keep * 0.55;
  }
  segs.push([segStart, words.at(-1).endMs / 1000 + 0.25]);
  // Map an original time to the tightened timeline.
  const offsets = [];
  let acc = 0;
  for (const [a, b] of segs) { offsets.push([a, b, acc]); acc += b - a; }
  const map = (t) => {
    for (const [a, b, o] of offsets) if (t <= b) return o + Math.max(0, t - a);
    return acc;
  };
  const spoken = map(words.at(-1).endMs / 1000) - map(words[0].startMs / 1000);
  const rate = words.length / spoken;
  const tempo = targetRate ? Math.min(maxTempo, Math.max(1, targetRate / rate)) : 1;
  const parts = segs.map(([a, b], i) => `[0:a]atrim=${a.toFixed(3)}:${b.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st=${(b - a - 0.012).toFixed(3)}:d=0.012[s${i}]`);
  const graph = `${parts.join(";")};${segs.map((_, i) => `[s${i}]`).join("")}concat=n=${segs.length}:v=0:a=1,atempo=${tempo.toFixed(3)}[out]`;
  await run("ffmpeg", ["-y", "-i", input, "-filter_complex", graph, "-map", "[out]", "-b:a", "192k", output], { quiet: true });
  const remapped = words.map((w) => ({ ...w, startMs: (map(w.startMs / 1000) / tempo) * 1000, endMs: (map(w.endMs / 1000) / tempo) * 1000 }));
  return { words: remapped, tempo, rateBefore: rate, rateAfter: rate * tempo, seconds: acc / tempo };
}
