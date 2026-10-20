import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const isWin = process.platform === "win32";

export const p = (...parts) => path.join(ROOT, ...parts);

// winget puts ffmpeg here; shells opened before the install don't have it on PATH yet.
if (isWin && process.env.LOCALAPPDATA) {
  process.env.PATH += `;${path.join(process.env.LOCALAPPDATA, "Microsoft", "WinGet", "Links")}`;
}

export function readJson(file, fallback) {
  if (!existsSync(file)) return fallback;
  // Strip a UTF-8 BOM: Windows editors often add one, and JSON.parse rejects it.
  return JSON.parse(readFileSync(file, "utf8").replace(/^﻿/, ""));
}

export function writeJson(file, data) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
}

export const sha1 = (data) => createHash("sha1").update(data).digest("hex");

export function fileHash(file) {
  return sha1(readFileSync(file));
}

export function log(...args) {
  console.error(`[${new Date().toISOString().slice(11, 19)}]`, ...args);
}

/** Run a command, streaming output to stderr. Resolves with stdout (or stderr with `stderr: true`). */
export function run(cmd, args, { cwd = ROOT, quiet = false, env, stderr = false } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, {
      cwd,
      env: { ...process.env, ...env },
      // npx / npm are .cmd shims on Windows and need a shell.
      shell: isWin && !cmd.endsWith(".exe"),
    });
    let out = "";
    let err = "";
    child.stdout.on("data", (d) => {
      out += d;
      if (!quiet) process.stderr.write(d);
    });
    child.stderr.on("data", (d) => {
      err += d;
      if (!quiet) process.stderr.write(d);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(stderr ? err : out);
      else reject(new Error(`${cmd} ${args.join(" ")} exited ${code}\n${err.slice(-2000)}`));
    });
  });
}

export async function probe(file) {
  const out = await run(
    "ffprobe",
    ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", file],
    { quiet: true },
  );
  const info = JSON.parse(out);
  const video = info.streams.find((s) => s.codec_type === "video");
  const audio = info.streams.find((s) => s.codec_type === "audio");
  return {
    duration: Number(info.format.duration),
    width: video?.width,
    height: video?.height,
    hasAudio: Boolean(audio),
  };
}

export function pythonBin() {
  if (process.env.PYTHON) return process.env.PYTHON;
  const venv = isWin ? p(".venv", "Scripts", "python.exe") : p(".venv", "bin", "python");
  return existsSync(venv) ? venv : isWin ? "python" : "python3";
}

export function loadConfig() {
  return {
    brand: readJson(p("config", "brand.json")),
    settings: readJson(p("config", "settings.json")),
    promos: readJson(p("config", "promos.json")),
  };
}
