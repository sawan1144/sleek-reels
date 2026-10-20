import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { useMemo } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

type Props = {
  captions: Caption[];
  top: number;
  accent: string;
  /** Hide captions after this many seconds (e.g. when the end card starts). */
  untilSeconds?: number;
};

/** Word-by-word "TikTok style" captions: 2-4 words per page, active word highlighted. */
export const Captions: React.FC<Props> = ({ captions, top, accent, untilSeconds }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const nowMs = (frame / fps) * 1000;

  const pages = useMemo(
    () => createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 700 }).pages,
    [captions],
  );

  if (untilSeconds !== undefined && nowMs >= untilSeconds * 1000) return null;
  const page = pages.find((pg, i) => {
    const next = pages[i + 1];
    const end = next ? next.startMs : pg.startMs + pg.durationMs + 400;
    return nowMs >= pg.startMs && nowMs < end;
  });
  if (!page) return null;

  const pageFrame = Math.round(((nowMs - page.startMs) / 1000) * fps);
  const pop = spring({ frame: pageFrame, fps, config: { damping: 14, stiffness: 220 } });

  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "6px 18px",
        transform: `scale(${0.85 + pop * 0.15})`,
        fontFamily: "Inter, sans-serif",
        fontWeight: 900,
        fontSize: 82,
        lineHeight: 1.1,
        textTransform: "uppercase",
        letterSpacing: -1,
      }}
    >
      {page.tokens.map((t) => {
        const active = nowMs >= t.fromMs && nowMs < t.toMs;
        return (
          <span
            key={t.fromMs}
            style={{
              color: "#fff",
              background: active ? accent : "transparent",
              padding: "2px 14px",
              borderRadius: 16,
              WebkitTextStroke: active ? "0px" : "10px #000",
              paintOrder: "stroke fill",
              textShadow: "0 6px 24px rgba(0,0,0,0.55)",
              transform: active ? "scale(1.08)" : "scale(1)",
            }}
          >
            {t.text.trim()}
          </span>
        );
      })}
    </div>
  );
};
