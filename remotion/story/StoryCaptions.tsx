import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { useMemo } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

type Props = {
  captions: Caption[];
  variant: "story" | "glass" | "kinetic";
  top: number;
  accent: string;
  highlight?: string[];
  /** Hide captions from this many seconds on. */
  untilSeconds?: number;
};

const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9.]/g, "").replace(/\.$/, "");

/** Pages that follow the sentence: break after . ! ? (or a comma once a few words are up), max 5 words. */
function phrasePages(captions: Caption[]) {
  const pages: { startMs: number; durationMs: number; text: string; tokens: { text: string; fromMs: number; toMs: number }[] }[] = [];
  let cur: (typeof pages)[number] | null = null;
  for (const c of captions) {
    if (!cur) {
      cur = { startMs: c.startMs, durationMs: 0, text: "", tokens: [] };
      pages.push(cur);
    }
    cur.tokens.push({ text: c.text, fromMs: c.startMs, toMs: c.endMs });
    cur.text += c.text;
    cur.durationMs = c.endMs - cur.startMs;
    const t = c.text.trim();
    if (/[.!?]$/.test(t) || (/,$/.test(t) && cur.tokens.length >= 3) || cur.tokens.length >= 5) cur = null;
  }
  return pages;
}

/**
 * Captions where each word appears as it's spoken (blur-in), a few words per page.
 * "story": white bold over the clip, Zach D style. "glass": dark text on a frosted pill.
 */
export const StoryCaptions: React.FC<Props> = ({ captions, variant, top, accent, highlight = [], untilSeconds }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = (frame / fps) * 1000;
  const hl = useMemo(() => new Set(highlight.map(norm)), [highlight]);

  const pages = useMemo(
    () =>
      variant === "kinetic"
        ? phrasePages(captions)
        : createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: variant === "story" ? 650 : 900 }).pages,
    [captions, variant],
  );

  if (untilSeconds !== undefined && nowMs >= untilSeconds * 1000) return null;
  const page = pages.find((pg, i) => {
    const next = pages[i + 1];
    const end = next ? next.startMs : pg.startMs + pg.durationMs + 500;
    return nowMs >= pg.startMs && nowMs < end;
  });
  if (!page) return null;

  const words = page.tokens.map((t) => {
    const age = ((nowMs - t.fromMs) / 1000) * fps;
    const t01 = interpolate(age, [-1, 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const isHl = hl.has(norm(t.text));
    // Story: words appear as spoken. Glass: the whole line shows dimmed and lights up word by word.
    const style: React.CSSProperties =
      variant === "story"
        ? { opacity: t01, filter: `blur(${(1 - t01) * 10}px)`, transform: `translateY(${(1 - t01) * 14}px)`, color: "#FFFFFF" }
        : variant === "kinetic"
          ? {
              opacity: t01,
              filter: `blur(${(1 - t01) * 14}px)`,
              transform: `translateY(${(1 - t01) * 24}px) scale(${0.92 + t01 * 0.08})`,
              color: isHl ? accent : "#17142B",
            }
          : { opacity: 0.26 + 0.74 * t01, color: isHl && t01 > 0.5 ? accent : "#0B0B0F", transform: `scale(${1 + (1 - Math.abs(t01 * 2 - 1)) * 0.04})` };
    return (
      <span key={t.fromMs} style={{ display: "inline-block", ...style }}>
        {t.text.trim()}
      </span>
    );
  });

  if (variant === "kinetic") {
    // The voiceover as the headline: big type in the top third, words landing as spoken.
    return (
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 22px",
          fontFamily: "Inter, sans-serif",
          fontWeight: 800,
          fontSize: 84,
          lineHeight: 1.06,
          letterSpacing: -2.5,
          textAlign: "center",
        }}
      >
        {words}
      </div>
    );
  }

  if (variant === "story") {
    return (
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 20px",
          fontFamily: "Inter, sans-serif",
          fontWeight: 900,
          fontSize: 78,
          lineHeight: 1.08,
          letterSpacing: -1.5,
          textShadow: "0 5px 0 rgba(0,0,0,0.35), 0 0 34px rgba(0,0,0,0.55)",
        }}
      >
        {words}
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          maxWidth: 900,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 16px",
          padding: "22px 40px 26px",
          borderRadius: 40,
          background: "rgba(255,255,255,0.72)",
          backdropFilter: "blur(22px) saturate(1.4)",
          border: "1.5px solid rgba(255,255,255,0.9)",
          boxShadow: "0 20px 50px rgba(15,17,25,0.18)",
          fontFamily: "Inter, sans-serif",
          fontWeight: 800,
          fontSize: 58,
          lineHeight: 1.12,
          letterSpacing: -1.5,
        }}
      >
        {words}
      </div>
    </div>
  );
};
