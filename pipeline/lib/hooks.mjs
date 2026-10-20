import { existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileHash, log, p, probe, pythonBin, readJson, run } from "./util.mjs";

const VIDEO_EXT = new Set([".mp4", ".mov", ".m4v", ".webm", ".mkv"]);
export const HOOKS_DIR = p("library", "hooks");

/** Hook clips in library/hooks, plus optional per-clip overrides from library/hooks.json. */
export function listHooks() {
  if (!existsSync(HOOKS_DIR)) return [];
  const overrides = readJson(p("library", "hooks.json"), {});
  return readdirSync(HOOKS_DIR)
    .filter((f) => VIDEO_EXT.has(path.extname(f).toLowerCase()))
    .sort()
    .map((name) => ({ name, file: path.join(HOOKS_DIR, name), ...(overrides[name] ?? {}) }));
}

/** Pick the hook used least recently (never-used first). */
export function pickHook(hooks, history) {
  if (!hooks.length) throw new Error(`No hook clips found in ${HOOKS_DIR}`);
  const lastUsed = new Map();
  history.forEach((h, i) => lastUsed.set(h.hook, i));
  return [...hooks].sort((a, b) => (lastUsed.get(a.name) ?? -1) - (lastUsed.get(b.name) ?? -1))[0];
}

/** WhisperX transcript, cached by file content. */
export async function transcribe(file, whisper) {
  const out = p("cache", "transcripts", `${fileHash(file)}.json`);
  if (existsSync(out)) return readJson(out);
  mkdirSync(path.dirname(out), { recursive: true });
  log(`whisperx: transcribing ${path.basename(file)} (model ${whisper.model})`);
  const args = [p("python", "transcribe.py"), file, out, "--model", whisper.model];
  if (whisper.language) args.push("--language", whisper.language);
  await run(pythonBin(), args);
  return readJson(out);
}

// Words that usually start the reveal. Cutting right as one begins is the cliffhanger.
const CLIFF_WORDS = new Set([
  "but", "then", "until", "suddenly", "when", "so", "and", "what", "that's", "instead",
  "turns", "actually", "because", "now", "except",
]);

/**
 * Decide where the hook starts and stops.
 * Prefers cutting just as a new sentence (ideally "but…", "then…") begins, near
 * targetRatio of the clip, so the viewer hears the first syllable of the reveal.
 */
export function findCut(transcript, duration, hookSettings, override = {}) {
  const { maxSeconds, minSeconds, targetRatio } = hookSettings;
  if (override.cutAt) {
    const end = Math.min(override.cutAt, duration);
    const start = override.startAt ?? Math.max(0, end - maxSeconds);
    return { start, end, reason: "manual cutAt" };
  }

  const words = transcript.words ?? [];
  const target = Math.min(duration * targetRatio, duration - 0.5);
  let best = null;

  for (let i = 1; i < words.length; i++) {
    const prev = words[i - 1];
    const word = words[i];
    const gap = word.start - prev.end;
    const sentenceEnd = /[.!?…]$/.test(prev.text.trim());
    const cliff = CLIFF_WORDS.has(word.text.toLowerCase().replace(/[^a-z']/g, ""));
    if (!sentenceEnd && !cliff && gap < 0.35) continue;

    // Cut a beat into the next word so the reveal is audibly interrupted.
    const cut = Math.min(word.start + 0.18, word.end);
    if (cut < minSeconds) continue;
    let score = Math.abs(cut - target);
    if (sentenceEnd) score -= 1.0;
    if (cliff) score -= 1.5;
    if (sentenceEnd && cliff) score -= 1.0;
    if (!best || score < best.score) best = { cut, score, word: word.text };
  }

  const end = best ? best.cut : Math.max(minSeconds, target);
  let start = 0;
  if (end > maxSeconds) {
    // Keep the last maxSeconds, starting on a sentence boundary when possible.
    const earliest = end - maxSeconds;
    const seg = (transcript.segments ?? []).find((s) => s.start >= earliest && s.start < end - minSeconds);
    start = seg ? seg.start : earliest;
  }
  return {
    start,
    end,
    reason: best ? `cut as "${best.word.trim()}" begins` : "no speech, used target ratio",
  };
}

/** Hook-clip words inside [start, end], shifted to clip-local time, in Remotion Caption format. */
export function hookCaptions(transcript, start, end) {
  return (transcript.words ?? [])
    .filter((w) => w.start >= start && w.end <= end + 0.05)
    .map((w) => {
      const startMs = Math.round((w.start - start) * 1000);
      const endMs = Math.round((Math.min(w.end, end) - start) * 1000);
      return { text: ` ${w.text.trim()}`, startMs, endMs, timestampMs: Math.round((startMs + endMs) / 2), confidence: null };
    });
}

/**
 * Trim and normalize the hook to a vertical 1080x1920 clip. Landscape or square
 * sources get a blurred fill behind them instead of being cropped.
 */
export async function prepareHook(file, { start, end }, outDir, video) {
  const { width: W, height: H, fps } = video;
  const info = await probe(file);
  const out = path.join(outDir, "hook.mp4");
  const filter =
    `[0:v]split=2[bgsrc][fgsrc];` +
    `[bgsrc]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=30:2,eq=brightness=-0.08[bg];` +
    `[fgsrc]scale=${W}:${H}:force_original_aspect_ratio=decrease[fg];` +
    `[bg][fg]overlay=(W-w)/2:(H-h)/2,fps=${fps},format=yuv420p[v]`;
  const args = ["-y", "-ss", String(start), "-to", String(end), "-i", file];
  if (!info.hasAudio) args.push("-f", "lavfi", "-t", String(end - start), "-i", "anullsrc=r=48000:cl=stereo");
  args.push(
    "-filter_complex", filter,
    "-map", "[v]", "-map", info.hasAudio ? "0:a:0" : "1:a:0",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
    "-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "192k",
    "-shortest", out,
  );
  await run("ffmpeg", args, { quiet: true });

  const freeze = path.join(outDir, "freeze.png");
  await run("ffmpeg", ["-y", "-sseof", "-0.12", "-i", out, "-frames:v", "1", "-update", "1", freeze], { quiet: true });
  const { duration } = await probe(out);
  return { file: out, freeze, duration };
}
