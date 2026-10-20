/**
 * Shared "web examples" showcase: prepares portfolio screenshots for a render and
 * schedules beat-cut device shots. Used by every reel format.
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { p, probe, readJson, run } from "./util.mjs";

// Find a site's screenshot for a view: explicit file, else the captured <id>-<view>.png.
function shotFile(site, view) {
  if (site[view]) return site[view];
  if (site.views && !site.views.includes(view)) return null;
  return existsSync(p("portfolio", "shots", `${site.id}-${view}.png`)) ? `${site.id}-${view}.png` : null;
}

// Page background: the average color of a patch beside the nav, top-left of the capture.
function pageColor(file) {
  if (!file) return "#ffffff";
  const { stdout } = spawnSync("ffmpeg", [
    "-v", "error", "-i", p("portfolio", "shots", file),
    "-vf", "crop=24:24:6:64,scale=1:1:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-",
  ]);
  const [r = 255, g = 255, b = 255] = stdout ?? [];
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Downsized JPEG copies of every portfolio screenshot in <workDir>/shots (full captures
 * are huge and would eat memory in Chrome). Returns the site props the shots need.
 */
export async function prepareSites(workDir) {
  const { sites } = readJson(p("config", "portfolio.json"));
  const shotsDir = path.join(workDir, "shots");
  mkdirSync(shotsDir, { recursive: true });
  const copy = async (file, view) => {
    if (!file) return { path: null, aspect: 0 };
    const out = `${path.parse(file).name}.jpg`;
    const vf = view === "desktop" ? "scale=1440:-2,crop=1440:min(ih\\,5400):0:0" : "scale=780:-2,crop=780:min(ih\\,7000):0:0";
    await run("ffmpeg", ["-v", "error", "-y", "-i", p("portfolio", "shots", file), "-vf", vf, "-q:v", "2", path.join(shotsDir, out)], { quiet: true });
    const { width: w, height: h } = await probe(path.join(shotsDir, out));
    return { path: `shots/${out}`, aspect: h / w };
  };
  const out = [];
  for (const s of sites) {
    const deskFile = shotFile(s, "desktop");
    const desk = await copy(deskFile, "desktop");
    const mob = await copy(shotFile(s, "mobile"), "mobile");
    out.push({
      id: s.id,
      name: s.name,
      accent: s.accent,
      desktop: desk.path,
      desktopAspect: desk.aspect,
      desktopBg: s.background ?? pageColor(deskFile),
      mobile: mob.path,
      mobileAspect: mob.aspect,
    });
  }
  if (!out.some((s) => s.desktop)) throw new Error("config/portfolio.json needs at least one site with a desktop screenshot");
  return out;
}

/**
 * Device shots cut on the beat inside a window. `beats` are seconds relative to the
 * window start; shots get `from`/`seconds` in the same frame. `pattern` is beats per shot.
 */
export function scheduleShots({ beats, windowEnd, beat, sites, pattern = [3, 2, 2, 1, 1, 2, 2, 1, 1, 2, 2, 2], longTypes, shortTypes = ["macro", "panel"] }) {
  const desktops = sites.filter((s) => s.desktop);
  const mobiles = sites.filter((s) => s.mobile);
  const longs = (longTypes ?? ["laptop", "panel", "phone", "laptop", "duo", "panel", "trio"]).filter(
    (t) => !((t === "phone" || t === "duo") && !mobiles.length) && !(t === "trio" && mobiles.length < 3),
  );
  const usable = beats.filter((b) => b >= -0.01 && b < windowEnd - 0.3);
  const shots = [];
  let bi = 0;
  let desk = 0;
  let mob = 0;
  for (let i = 0; bi < usable.length; i++) {
    const len = pattern[i % pattern.length];
    // The first shot fills the window from its start, even if the first beat comes a bit later.
    const from = i === 0 ? 0 : Math.max(0, usable[bi]);
    const to = usable[bi + len] ?? windowEnd;
    const short = len === 1;
    const type = short
      ? shortTypes[shots.filter((s) => s.short).length % shortTypes.length]
      : longs[shots.filter((s) => !s.short).length % longs.length];
    const needsMobile = type === "phone" || type === "trio";
    const lead = needsMobile ? mobiles[mob++ % mobiles.length] : desktops[desk++ % desktops.length];
    shots.push({ type, from, seconds: to - from, beat, sites: [lead, ...sites.filter((s) => s.id !== lead.id)], short });
    bi += len;
  }
  if (shots.length) shots[shots.length - 1].seconds = windowEnd - shots[shots.length - 1].from;
  return shots;
}

/** Put the agency's own site on whichever shot is playing at time `t` (window-relative). */
export function featureOwnSite(shots, sites, t, ownId = "sleek-studio") {
  const own = sites.find((s) => s.id === ownId && s.desktop);
  const shot = own && shots.find((s) => t >= s.from && t < s.from + s.seconds);
  if (!shot) return;
  shot.sites = [own, ...sites.filter((s) => s.id !== own.id)];
  if (shot.type === "phone" || shot.type === "trio") shot.type = "laptop";
}

/** Cut sounds for a shot list starting at `offset` seconds in the reel. */
export function shotSfx(shots, offset, volume = 1) {
  return shots.slice(1).map((s, i) =>
    s.short
      ? { at: offset + s.from, src: "sfx/ui-select.wav", volume: 0.35 * volume }
      : { at: offset + s.from - 0.05, src: i % 2 ? "sfx/granular-1.wav" : "sfx/granular-2.wav", volume: 0.32 * volume },
  );
}

/** Strip the scheduling-only fields before handing shots to Remotion. */
export const shotProps = (shots) => shots.map(({ short, ...s }) => s);
