#!/usr/bin/env node
/**
 * Make today's reel: rotate story → hook → montage, and pick the least recently used
 * clip that has a director spec. Prints the chosen pipeline's meta JSON.
 *
 *   node pipeline/daily.mjs [--format story|hook|montage]
 */
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { log, p, readJson, run } from "./lib/util.mjs";

const FORMATS = {
  story: { dir: "stories", script: "make-story.mjs", ready: (spec) => Boolean(spec?.script) },
  hook: { dir: "satisfying", script: "make-hook.mjs", ready: (spec) => Boolean(spec?.thing) },
  montage: { dir: "random", script: "make-montage.mjs", ready: () => true },
};
const ORDER = ["story", "hook", "montage"];

const { values: args } = parseArgs({ options: { format: { type: "string" } } });
const history = readJson(p("state", "history.json"), []);

// Clips already posted are never used again.
const posted = new Set(history.filter((h) => h.status === "posted").map((h) => `${h.format}:${h.hook}`));

function clipsFor(format) {
  const dir = p("library", FORMATS[format].dir);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => /\.(mp4|mov|m4v|webm)$/i.test(f) && !f.startsWith("test-"))
    .map((f) => path.parse(f).name)
    .filter((name) => !posted.has(`${format}:${name}`))
    .filter((name) => FORMATS[format].ready(readJson(path.join(dir, `${name}.json`), null)));
}

// Next format after the last one posted, skipping formats with no ready clips.
const last = [...history].reverse().find((h) => ORDER.includes(h.format))?.format;
const start = args.format ? ORDER.indexOf(args.format) : (ORDER.indexOf(last) + 1) % ORDER.length;
let format = null;
let clips = [];
for (let i = 0; i < ORDER.length; i++) {
  const f = ORDER[(start + i) % ORDER.length];
  clips = clipsFor(f);
  if (clips.length) {
    format = f;
    break;
  }
  if (args.format) break;
}
if (!format) {
  // Every clip has been posted: report it and let the workflow switch itself off.
  log("daily: no unposted clips left");
  process.stdout.write(JSON.stringify({ done: true }) + "\n");
  process.exit(0);
}

const clip = [...clips].sort()[0];
log(`daily: ${format} with ${clip}`);

const out = await run("node", [p("pipeline", FORMATS[format].script), "--clip", clip]);
process.stdout.write(out.trim().split("\n").pop() + "\n");
