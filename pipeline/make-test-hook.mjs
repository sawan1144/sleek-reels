#!/usr/bin/env node
/**
 * Make a placeholder hook clip (narrated story over an animated gradient) so the
 * pipeline can be tested before real hook clips are added.
 */
import { copyFileSync, mkdirSync, unlinkSync } from "node:fs";
import path from "node:path";
import { speak } from "./lib/elevenlabs.mjs";
import { HOOKS_DIR } from "./lib/hooks.mjs";
import { loadConfig, log, probe, run } from "./lib/util.mjs";

const STORY =
  "This man found a door in his basement that wasn't there yesterday. " +
  "He grabbed a flashlight and slowly opened it. " +
  "Inside was a staircase going down further than he could see. " +
  "He took one step, and then another. After forty steps, he finally reached the bottom. " +
  "But what he saw down there changed his life forever.";

const { settings } = loadConfig();
// George: storyteller voice, so the test hook sounds different from the promo voice.
const vo = await speak(STORY, { ...settings.voice, promoVoiceId: "JBFqnCBsd6RMkjVDRZzb" });
mkdirSync(HOOKS_DIR, { recursive: true });
const audio = path.join(HOOKS_DIR, "_test-story.mp3");
copyFileSync(vo.audioFile, audio);
const { duration } = await probe(audio);

const out = path.join(HOOKS_DIR, "test-basement-door.mp4");
await run(
  "ffmpeg",
  [
    "-y",
    "-f", "lavfi", "-i", `gradients=s=1080x1920:r=30:speed=0.015:c0=0x1b1035:c1=0x0b3d4a:c2=0x3a0d1f:d=${duration + 0.5}`,
    "-i", audio,
    "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-shortest", out,
  ],
  { quiet: true },
);
unlinkSync(audio);
log(`test hook: ${out}`);
