#!/usr/bin/env node
// Quick preview: renders stills at the given seconds into work/buildup-<name>/stills/.
//   node formats/buildup/stills.mjs <name> 1 2.5 7 ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { p, readJson } from "../../pipeline/lib/util.mjs";

const [name, ...secs] = process.argv.slice(2);
const work = p("work", `buildup-${name}`);
const inputProps = readJson(path.join(work, "props.json"));
const out = path.join(work, "stills");
mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: p("remotion", "index.ts"), publicDir: path.join(work, "public") });
const chromiumOptions = inputProps.gl ? { gl: inputProps.gl } : {};
const composition = await selectComposition({ serveUrl, id: inputProps.composition ?? "BuildUp", inputProps, chromiumOptions });
for (const s of secs) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * 30));
  await renderStill({ serveUrl, composition, inputProps, frame, output: path.join(out, `t${s}.jpg`), imageFormat: "jpeg", jpegQuality: 80, scale: 0.4, chromiumOptions });
  console.log("still", s);
}
