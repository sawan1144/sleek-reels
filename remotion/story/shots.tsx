import { CameraMotionBlur } from "@remotion/motion-blur";
import { createContext, useContext } from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Laptop, Phone } from "./devices";
import type { Palette, Shot, Site } from "./types";

const ease = Easing.bezier(0.16, 1, 0.3, 1); // expo-ish out
const inOut = Easing.bezier(0.65, 0, 0.35, 1);

// Shot length in frames. Nested sequences change useVideoConfig().durationInFrames, so pass it explicitly.
const ShotLength = createContext(30);
const useShotProgress = () => {
  const frame = useCurrentFrame();
  const dur = useContext(ShotLength);
  return { frame, p: Math.min(1, frame / dur) };
};

// Seconds per music beat. Shots start on a beat, so scrolling can step in time with it.
const ShotBeat = createContext(0.5);
/** Slow scroll that glides during the first part of each beat, then holds: it moves with the music. */
const useBeatScroll = (pxPerBeat: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = useContext(ShotBeat);
  const t = frame / fps;
  const n = Math.floor(t / beat);
  const f = (t - n * beat) / beat;
  const glide = f < 0.55 ? inOut(f / 0.55) : 1;
  return (n + glide) * pxPerBeat;
};

// Blob layouts for the mesh backdrop; each shot uses a different one so cuts feel fresh.
const LAYOUTS = [
  [[18, 20], [85, 70], [70, 15]],
  [[80, 22], [15, 78], [45, 50]],
  [[50, 10], [10, 55], [90, 85]],
  [[25, 85], [75, 30], [10, 15]],
];

/** Soft, drifting mesh gradient in the brand palette. */
export const Backdrop: React.FC<{ palette: Palette; index: number }> = ({ palette, index }) => {
  const { p } = useShotProgress();
  const layout = LAYOUTS[index % LAYOUTS.length];
  const blobs = layout.map(([x, y], i) => {
    const color = palette.blobs[(index + i) % palette.blobs.length];
    const dx = Math.sin(p * Math.PI + i * 2) * 6;
    const dy = Math.cos(p * Math.PI + i * 1.3) * 5;
    return `radial-gradient(42% 32% at ${x + dx}% ${y + dy}%, ${color} 0%, ${color}00 100%)`;
  });
  return (
    <AbsoluteFill style={{ background: [...blobs, palette.base].join(", ") }}>
      <AbsoluteFill style={{ background: "radial-gradient(70% 45% at 50% 42%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 70%)" }} />
    </AbsoluteFill>
  );
};

/** Shared entrance: a fast push from depth (or a rise from below). */
const Enter: React.FC<{ children: React.ReactNode; from?: "below" | "depth" }> = ({ children, from = "depth" }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, 9], [0, 1], { extrapolateRight: "clamp", easing: ease });
  const scale = from === "depth" ? interpolate(t, [0, 1], [1.18, 1]) : 1;
  const y = from === "below" ? interpolate(t, [0, 1], [420, 0]) : 0;
  return <AbsoluteFill style={{ transform: `translateY(${y}px) scale(${scale})` }}>{children}</AbsoluteFill>;
};

/** Real motion blur on the entrance frames only (it renders each frame many times). */
const WithBlur: React.FC<{ children: React.ReactNode; frames?: number }> = ({ children, frames = 8 }) => {
  const durationInFrames = useContext(ShotLength);
  return (
    <>
      <Sequence durationInFrames={frames} layout="none">
        <CameraMotionBlur samples={10} shutterAngle={180}>
          {children}
        </CameraMotionBlur>
      </Sequence>
      <Sequence from={frames} durationInFrames={Math.max(1, durationInFrames - frames)} layout="none">
        {/* The outer sequence re-bases time; offset it back so motion stays continuous. */}
        <Sequence from={-frames} layout="none">
          {children}
        </Sequence>
      </Sequence>
    </>
  );
};

const LaptopShot: React.FC<{ site: Site }> = ({ site }) => {
  const { p } = useShotProgress();
  const tilt = interpolate(p, [0, 1], [16, 6]);
  const turn = interpolate(p, [0, 1], [-12, -4]);
  const push = interpolate(p, [0, 1], [0.96, 1.04]);
  const motion = interpolate(p, [0.1, 1], [0, 1], { extrapolateLeft: "clamp", easing: inOut });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 2200 }}>
      <div style={{ transform: `translateY(-60px) scale(${push}) rotateX(${tilt}deg) rotateY(${turn}deg)` }}>
        <Laptop src={site.desktop!} aspect={site.desktopAspect} bg={site.desktopBg} width={920} motion={motion * 0.45} scrollPx={useBeatScroll(70)} />
      </div>
    </AbsoluteFill>
  );
};

/** A floating browser panel. Wide hero captures swing in 3D; tall captures scroll. */
const PanelShot: React.FC<{ site: Site }> = ({ site }) => {
  const { p } = useShotProgress();
  const w = 1000;
  const tall = site.desktopAspect > 1;
  const h = tall ? 1300 : Math.round(w * site.desktopAspect);
  const scrollPx = useBeatScroll(80);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1800 }}>
      <div
        style={{
          width: w,
          height: h + 44,
          marginTop: tall ? -160 : -200,
          borderRadius: 30,
          overflow: "hidden",
          background: "#fff",
          boxShadow: "0 60px 110px rgba(20,22,30,0.30), 0 0 0 1.5px rgba(255,255,255,0.8)",
          transform: tall
            ? `scale(${interpolate(p, [0, 1], [1, 1.05])})`
            : `rotateY(${interpolate(p, [0, 1], [20, -8])}deg) rotateX(${interpolate(p, [0, 1], [10, 4])}deg) scale(${interpolate(p, [0, 1], [0.98, 1.06])})`,
        }}
      >
        <div style={{ height: 44, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", background: "#F3F2EF" }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <span key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c }} />
          ))}
        </div>
        <div style={{ height: h, overflow: "hidden" }}>
          <Img
            src={staticFile(site.desktop!)}
            style={{ width: w, transform: tall ? `translateY(${-Math.min(scrollPx, w * site.desktopAspect - h)}px)` : undefined }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PhoneShot: React.FC<{ site: Site }> = ({ site }) => {
  const { p } = useShotProgress();
  const motion = interpolate(p, [0.1, 1], [0, 0.55], { extrapolateLeft: "clamp", easing: inOut });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1800 }}>
      <div
        style={{
          position: "absolute",
          top: 230,
          left: -60,
          right: -60,
          textAlign: "center",
          fontFamily: "Inter, sans-serif",
          fontWeight: 900,
          fontSize: 190,
          letterSpacing: -9,
          lineHeight: 0.9,
          color: "#0B0B0F",
          opacity: 0.06,
          transform: `translateX(${interpolate(p, [0, 1], [60, -60])}px)`,
          whiteSpace: "nowrap",
        }}
      >
        {site.name}
      </div>
      <div style={{ transform: `translateY(-90px) rotateY(${interpolate(p, [0, 1], [16, 4])}deg) rotateZ(${interpolate(p, [0, 1], [-3, 0])}deg)` }}>
        <Phone src={site.mobile!} aspect={site.mobileAspect} width={480} motion={motion} scrollPx={useBeatScroll(60)} />
      </div>
    </AbsoluteFill>
  );
};

/** Tilt-shift skim over the hero: a sharp band in the middle, soft focus above and below. */
const MacroShot: React.FC<{ site: Site }> = ({ site }) => {
  const { p } = useShotProgress();
  const plane = (blur: number, mask?: string) => (
    <AbsoluteFill style={{ perspective: 1300, maskImage: mask, WebkitMaskImage: mask }}>
      <Img
        src={staticFile(site.desktop!)}
        style={{
          position: "absolute",
          width: 2300,
          left: interpolate(p, [0, 1], [-160, -420]),
          top: interpolate(p, [0, 1], [380, 300]),
          transform: `rotateX(34deg) rotateZ(-9deg) scale(${interpolate(p, [0, 1], [1.05, 1.12])})`,
          transformOrigin: "40% 20%",
          filter: blur ? `blur(${blur}px)` : undefined,
          borderRadius: 30,
          boxShadow: "0 60px 120px rgba(20,22,30,0.25)",
        }}
      />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {plane(9)}
      {plane(0, "linear-gradient(180deg, transparent 18%, #000 36%, #000 56%, transparent 74%)")}
    </AbsoluteFill>
  );
};

/** Laptop (desktop site) with a phone (mobile site) in front. */
const DuoShot: React.FC<{ sites: Site[] }> = ({ sites }) => {
  const { p } = useShotProgress();
  const desk = sites.find((s) => s.desktop)!;
  const mob = sites.find((s) => s.mobile)!;
  return (
    <AbsoluteFill style={{ perspective: 2000 }}>
      <div style={{ position: "absolute", left: -70, top: 380, transform: `translateX(${interpolate(p, [0, 1], [30, -30])}px) rotateY(18deg) scale(0.88)` }}>
        <Laptop src={desk.desktop!} aspect={desk.desktopAspect} bg={desk.desktopBg} width={860} motion={p * 0.3} scrollPx={useBeatScroll(40)} />
      </div>
      <div style={{ position: "absolute", right: 80, top: 470, transform: `translateX(${interpolate(p, [0, 1], [-20, 40])}px) translateY(${interpolate(p, [0, 1], [40, -20])}px) rotateY(-10deg)` }}>
        <Phone src={mob.mobile!} aspect={mob.mobileAspect} width={330} motion={p * 0.3} scrollPx={useBeatScroll(35)} />
      </div>
    </AbsoluteFill>
  );
};

/** Three phones fanned out (needs three mobile captures). */
const TrioShot: React.FC<{ sites: Site[] }> = ({ sites }) => {
  const { frame, p } = useShotProgress();
  const trioScroll = useBeatScroll(40);
  const list = sites.filter((s) => s.mobile).slice(0, 3);
  const pose = [
    { x: -330, rot: 16, z: 0.84, delay: 2 },
    { x: 0, rot: 0, z: 1, delay: 0 },
    { x: 330, rot: -16, z: 0.84, delay: 4 },
  ];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1800 }}>
      {[0, 2, 1].map((i) => {
        const pz = pose[i];
        const s = list[i] ?? list[0];
        const rise = interpolate(frame - pz.delay, [0, 12], [600, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 330,
              transform: `translateX(${pz.x}px) translateY(${rise}px) rotateY(${pz.rot}deg) scale(${pz.z * interpolate(p, [0, 1], [1, 1.05])})`,
            }}
          >
            <Phone src={s.mobile!} aspect={s.mobileAspect} width={400} motion={p * (0.25 + i * 0.05)} scrollPx={trioScroll * (0.85 + i * 0.15)} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** The mesh backdrop for a scene that isn't a shot (drifts across `durationInFrames`). */
export const SceneBackdrop: React.FC<{ palette: Palette; index: number; durationInFrames: number }> = ({
  palette,
  index,
  durationInFrames,
}) => (
  <ShotLength.Provider value={durationInFrames}>
    <Backdrop palette={palette} index={index} />
  </ShotLength.Provider>
);

/** Beat-stepped scroll for content outside the shot list (e.g. a phone in another scene). */
export const BeatScroll: React.FC<{ beat: number; pxPerBeat: number; children: (px: number) => React.ReactNode }> = ({
  beat,
  pxPerBeat,
  children,
}) => (
  <ShotBeat.Provider value={beat}>
    <BeatScrollInner pxPerBeat={pxPerBeat}>{children}</BeatScrollInner>
  </ShotBeat.Provider>
);
const BeatScrollInner: React.FC<{ pxPerBeat: number; children: (px: number) => React.ReactNode }> = ({ pxPerBeat, children }) => (
  <>{children(useBeatScroll(pxPerBeat))}</>
);

export const ShotView: React.FC<{
  shot: Shot;
  durationInFrames: number;
  index: number;
  palette: Palette;
  /** Move/scale the devices (not the backdrop), e.g. to make room for a headline. */
  stage?: { y: number; scale: number };
}> = ({ shot, durationInFrames, index, palette, stage }) => (
  <ShotLength.Provider value={durationInFrames}>
    <ShotBeat.Provider value={shot.beat}>
      <ShotBody shot={shot} index={index} palette={palette} stage={stage} />
    </ShotBeat.Provider>
  </ShotLength.Provider>
);

const ShotBody: React.FC<{ shot: Shot; index: number; palette: Palette; stage?: { y: number; scale: number } }> = ({ shot, index, palette, stage }) => {
  const site = shot.sites[0];
  const body = (() => {
    switch (shot.type) {
      case "laptop":
        return <LaptopShot site={site} />;
      case "panel":
        return <PanelShot site={site} />;
      case "phone":
        return <PhoneShot site={site} />;
      case "macro":
        return <MacroShot site={site} />;
      case "duo":
        return <DuoShot sites={shot.sites} />;
      case "trio":
        return <TrioShot sites={shot.sites} />;
    }
  })();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Backdrop palette={palette} index={index} />
      <AbsoluteFill style={stage ? { transform: `translateY(${stage.y}px) scale(${stage.scale})` } : undefined}>
        <WithBlur>
          <Enter from={shot.type === "panel" ? "below" : "depth"}>{body}</Enter>
        </WithBlur>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
