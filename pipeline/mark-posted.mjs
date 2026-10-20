#!/usr/bin/env node
// Usage: node pipeline/mark-posted.mjs <run id> <permalink>
import { p, readJson, writeJson } from "./lib/util.mjs";

const [runId, permalink] = process.argv.slice(2);
const file = p("state", "history.json");
const history = readJson(file, []);
const entry = history.find((h) => h.runId === runId);
if (!entry) {
  console.error(`run ${runId} not in history`);
  process.exit(0);
}
Object.assign(entry, { status: "posted", permalink, postedAt: new Date().toISOString() });
writeJson(file, history);
