import { readdirSync } from "node:fs";
import path from "node:path";
import { p, pythonBin, readJson, run } from "./util.mjs";

/** Tempo, drop time and beat grid (from the drop onward) for a music file. */
export async function analyzeMusic(file, expectedDrop) {
  const out = await run(pythonBin(), [p("python", "beats.py"), file, String(expectedDrop)], { quiet: true });
  return JSON.parse(out.trim().split("\n").pop());
}

/** Integrated loudness (LUFS) of a slice of a file. */
export async function lufs(file, start, seconds) {
  const err = await run(
    "ffmpeg",
    ["-hide_banner", "-ss", String(start), "-t", String(seconds), "-i", file, "-af", "ebur128=framelog=quiet", "-f", "null", "-"],
    { quiet: true, stderr: true },
  );
  const m = [...err.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  return m ? Number(m[1]) : -20;
}

/** Linear gain that brings a measured loudness to a target (capped at +12 dB). */
export const gainTo = (measured, target) => Math.min(4, 10 ** ((target - measured) / 20));

/**
 * Music beds in assets/music that have an analysis file next to them, optionally only
 * those in the given styles (tracks without a recorded style count as "trap").
 */
export function listMusic(styles) {
  const dir = p("assets", "music");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".mp3"))
    .map((f) => ({ name: path.basename(f, ".mp3"), file: path.join(dir, f), ...readJson(path.join(dir, f.replace(/\.mp3$/, ".json")), null) }))
    .filter((m) => m.dropAt !== undefined && (!styles || styles.includes(m.style ?? "trap")));
}

export const PREMIUM_STYLES = ["trap"];
export const ABSURD_STYLES = ["opera-phonk", "orchestra-trap", "funk-brass"];
