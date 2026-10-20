import { continueRender, delayRender, staticFile } from "remotion";

const FONTS = [
  { family: "Inter", weight: "600", file: "fonts/inter-latin-600-normal.woff2" },
  { family: "Inter", weight: "800", file: "fonts/inter-latin-800-normal.woff2" },
  { family: "Inter", weight: "900", file: "fonts/inter-latin-900-normal.woff2" },
];

let loaded = false;

export function loadFonts() {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("Loading fonts");
  Promise.all(
    FONTS.map(async ({ family, weight, file }) => {
      const face = new FontFace(family, `url(${staticFile(file)}) format("woff2")`, { weight });
      (document.fonts as unknown as Set<FontFace>).add(await face.load());
    }),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error("Font load failed, continuing with fallback", err);
      continueRender(handle);
    });
}
