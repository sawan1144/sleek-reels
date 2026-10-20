import { Img, staticFile } from "remotion";

/**
 * A screenshot inside a device viewport. Tall full-page captures scroll down by `scrollPx`;
 * short hero captures fill the viewport and slowly zoom by `motion` (0-1) instead.
 */
const Screen: React.FC<{
  src: string;
  aspect: number;
  bg?: string;
  width: number;
  height: number;
  motion: number;
  scrollPx: number;
}> = ({ src, aspect, bg = "#fff", width, height, motion, scrollPx }) => {
  const imageH = width * aspect;
  const scrolls = imageH > height * 1.15;
  return (
    <div style={{ width, height, overflow: "hidden", position: "relative", background: bg }}>
      {scrolls ? (
        <Img
          src={staticFile(src)}
          style={{ width, position: "absolute", left: 0, top: 0, transform: `translateY(${-Math.min(scrollPx, imageH - height)}px)` }}
        />
      ) : (
        // Short hero captures keep their full width, sit at the top, and slowly zoom;
        // the page's own background color fills the rest of the screen.
        <Img
          src={staticFile(src)}
          style={{
            width,
            position: "absolute",
            left: 0,
            top: 0,
            transform: `scale(${1 + motion * 0.1})`,
            transformOrigin: "40% 30%",
          }}
        />
      )}
    </div>
  );
};

export const Laptop: React.FC<{ src: string; aspect: number; bg?: string; width?: number; motion?: number; scrollPx?: number }> = ({
  src,
  aspect,
  bg,
  width = 940,
  motion = 0,
  scrollPx = 0,
}) => {
  const bezel = Math.round(width * 0.016);
  const screenH = Math.round(width * 0.625);
  return (
    <div style={{ position: "relative", width: width + bezel * 2 }}>
      <div
        style={{
          padding: bezel,
          paddingBottom: bezel * 1.4,
          borderRadius: bezel * 2.2,
          background: "linear-gradient(180deg, #2A2B30 0%, #0E0F12 100%)",
          boxShadow: "inset 0 0 0 2px #3A3B41, 0 40px 80px rgba(20,22,30,0.28), 0 12px 24px rgba(20,22,30,0.18)",
        }}
      >
        <div style={{ borderRadius: bezel * 0.8, overflow: "hidden" }}>
          <Screen src={src} aspect={aspect} bg={bg} width={width} height={screenH} motion={motion} scrollPx={scrollPx} />
        </div>
      </div>
      <div
        style={{
          width: (width + bezel * 2) * 1.12,
          marginLeft: -(width + bezel * 2) * 0.06,
          height: Math.round(width * 0.028),
          borderRadius: "0 0 26px 26px",
          background: "linear-gradient(180deg, #E6E7EB 0%, #B9BBC2 60%, #8E9097 100%)",
          boxShadow: "0 30px 50px rgba(20,22,30,0.25)",
        }}
      />
    </div>
  );
};

export const Phone: React.FC<{ src: string; aspect: number; width?: number; motion?: number; scrollPx?: number }> = ({
  src,
  aspect,
  width = 440,
  motion = 0,
  scrollPx = 0,
}) => {
  const frame = Math.round(width * 0.04);
  const screenW = width - frame * 2;
  const screenH = Math.round(screenW * 2.165);
  return (
    <div
      style={{
        position: "relative",
        width,
        padding: frame,
        borderRadius: width * 0.16,
        background: "linear-gradient(145deg, #3B3C42 0%, #16171A 45%, #2C2D32 100%)",
        boxShadow: "inset 0 0 0 2px #4A4B52, 0 50px 90px rgba(20,22,30,0.32), 0 14px 28px rgba(20,22,30,0.2)",
      }}
    >
      <div style={{ borderRadius: width * 0.125, overflow: "hidden", position: "relative" }}>
        <Screen src={src} aspect={aspect} width={screenW} height={screenH} motion={motion} scrollPx={scrollPx} />
        <div
          style={{
            position: "absolute",
            top: screenW * 0.03,
            left: "50%",
            width: screenW * 0.3,
            height: screenW * 0.085,
            marginLeft: -screenW * 0.15,
            borderRadius: 999,
            background: "#050506",
          }}
        />
      </div>
    </div>
  );
};
