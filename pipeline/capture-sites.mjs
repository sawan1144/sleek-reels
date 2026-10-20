#!/usr/bin/env node
/**
 * Full-page screenshots of every site in config/portfolio.json that has a `url`.
 * Scrolls each page first so lazy images load and scroll animations play, then
 * captures desktop (1440 wide) and mobile (390 wide, iPhone) views.
 * Writes portfolio/shots/<id>-desktop.png and <id>-mobile.png.
 *
 *   node pipeline/capture-sites.mjs [site id...]
 */
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
import { isWin, log, p, readJson } from "./lib/util.mjs";

const VIEWS = {
  desktop: { width: 1440, height: 900, deviceScaleFactor: 1.5, maxHeight: 7200 },
  mobile: {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    maxHeight: 6000,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  },
};

function chromeBinary() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const base = p("node_modules", ".remotion", "chrome-headless-shell");
  if (existsSync(base)) {
    for (const dir of readdirSync(base)) {
      const exe = path.join(base, dir, `chrome-headless-shell-${dir}`, isWin ? "chrome-headless-shell.exe" : "chrome-headless-shell");
      if (existsSync(exe)) return exe;
    }
  }
  throw new Error("No Chrome found. Run `npx remotion browser ensure` or set CHROME_PATH.");
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 140));
    }
    window.scrollTo(0, 0);
  });
  await new Promise((r) => setTimeout(r, 900));
}

const only = process.argv.slice(2);
const { sites } = readJson(p("config", "portfolio.json"));
const outDir = p("portfolio", "shots");
mkdirSync(outDir, { recursive: true });

const browser = await puppeteer.launch({ executablePath: chromeBinary(), headless: "shell", args: ["--hide-scrollbars"] });
try {
  for (const site of sites) {
    if (!site.url || (only.length && !only.includes(site.id))) continue;
    for (const view of site.views ?? Object.keys(VIEWS)) {
      const { maxHeight, userAgent, ...viewport } = VIEWS[view];
      const page = await browser.newPage();
      if (userAgent) await page.setUserAgent(userAgent);
      await page.setViewport(viewport);
      log(`capture: ${site.id} ${view}`);
      await page.goto(site.url, { waitUntil: "networkidle2", timeout: 60_000 });
      await scrollThrough(page);
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.screenshot({
        path: path.join(outDir, `${site.id}-${view}.png`),
        clip: { x: 0, y: 0, width: viewport.width, height: Math.min(height, maxHeight) },
        captureBeyondViewport: true,
      });
      await page.close();
    }
  }
} finally {
  await browser.close();
}
log(`screenshots in ${outDir}`);
