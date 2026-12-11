#!/usr/bin/env node
/**
 * Casting session for a build-up script: generates several voice takes, scores each with
 * python/voice_critic.py (clarity, stuck/stretched words, dead air, pace, pitch liveliness),
 * and saves the winner as script.voice.take so make.mjs renders with it.
 *
 *   node formats/buildup/voice-takes.mjs <script name> [takes=4]
 */
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { speak } from "../../pipeline/lib/elevenlabs.mjs";
import { log, p, readJson } from "../../pipeline/lib/util.mjs";
import { silences } from "./tighten.mjs";
import { VOICE, isTag, scriptText } from "./voice.mjs";

const name = process.argv[2] ?? "roofer";
const n = Number(process.argv[3] ?? 4);
const file = p("formats", "buildup", `${name}.json`);
const script = readJson(file);
const text = scriptText(script);
const dir = p("work", `buildup-${name}`, "takes");
mkdirSync(dir, { recursive: true });

const takes = [], stops = {};
for (let k = 0; k < n; k++) {
  const voice = { ...VOICE, ...script.voice, take: k };
  const vo = await speak(text, voice);
  const out = path.join(dir, `take-${k}.mp3`);
  copyFileSync(vo.audioFile, out);
  takes.push(out);
  // A voice that stops in the middle of a sentence sounds broken: count measured pauses with no punctuation.
  stops[out] = silences(out, vo.words.filter((x) => !isTag(x.text))).filter((x) => x.kind === "mid" && x.end - x.start > 0.16);
}

const py = process.env.WHISPERX_PYTHON ?? path.join(os.homedir(), ".cache", "watch", "whisperx-venv", "Scripts", "python.exe");
log(`scoring ${n} takes`);
const plain = text.replace(/\[[^\]]*\]/g, " ").replace(/\s+/g, " ").trim();
const scores = JSON.parse(execFileSync(py, [p("python", "voice_critic.py"), "--text", plain, ...takes], { encoding: "utf8", maxBuffer: 1 << 24 }).trim().split("\n").at(-1));
for (const s of scores) {
  s.midStops = (stops[s.file] ?? []).map((x) => `${x.start.toFixed(1)}s`);
  s.score = Math.round((s.score - 8 * s.midStops.length) * 10) / 10;
}
scores.sort((a, b) => b.score - a.score);
for (const s of scores) {
  log(`${path.basename(s.file)}  score ${s.score}  wer ${s.wer}  rate ${s.rate}/s  pitch ±${s.pitchVar}st  stretched [${s.stretched.join(", ")}]  dead air [${s.deadAir.join(", ")}]  mid-sentence stops [${s.midStops.join(", ")}]`);
}
const best = Number(path.basename(scores[0].file).match(/take-(\d+)/)[1]);
script.voice = { ...(script.voice ?? {}), take: best };
writeFileSync(file, JSON.stringify(script, null, 2) + "\n");
writeFileSync(path.join(dir, "scores.json"), JSON.stringify(scores, null, 2));
log(`winner: take-${best} (saved to ${name}.json)`);
