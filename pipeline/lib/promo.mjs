import { cpSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { log, p, run, writeJson } from "./util.mjs";

/** Pick the promo after the last one used, so consecutive reels never repeat. */
export function pickPromo(promos, history, forcedId) {
  if (forcedId) {
    const found = promos.find((x) => x.id === forcedId);
    if (!found) throw new Error(`Unknown promo id "${forcedId}"`);
    return found;
  }
  const last = [...history].reverse().find((h) => h.promo)?.promo;
  const idx = promos.findIndex((x) => x.id === last);
  return promos[(idx + 1) % promos.length];
}

/** Render the HyperFrames promo scene at exactly `seconds` long. */
export async function renderPromo({ promo, brand, seconds, endCardSeconds, workDir, quality = "looks" }) {
  const project = path.join(workDir, "promo-project");
  cpSync(p("hyperframes", "promo"), project, { recursive: true });

  const html = path.join(project, "index.html");
  const source = readFileSync(html, "utf8");
  const sized = source.replace(
    /(data-composition-id="promo"[^>]*data-duration=")[^"]*"/,
    `$1${seconds.toFixed(2)}"`,
  );
  if (sized === source) throw new Error("Could not set promo duration in hyperframes/promo/index.html");
  writeFileSync(html, sized);

  const [line1, line2, line3] = promo.lines;
  const variables = path.join(workDir, "promo-vars.json");
  writeJson(variables, {
    line1,
    line2: line2 ?? line1,
    line3: line3 ?? line2 ?? line1,
    cta: promo.cta,
    ctaSub: promo.ctaSub,
    brand: brand.name,
    handle: brand.handle,
    endCard: endCardSeconds,
    ...brand.colors,
  });

  const out = path.join(workDir, "promo.mp4");
  log(`hyperframes: rendering ${seconds.toFixed(1)}s promo`);
  await run(
    "npx",
    ["hyperframes", "render", project, "--variables-file", variables, "--output", out, "--quality", quality],
    { quiet: true },
  );
  return out;
}
