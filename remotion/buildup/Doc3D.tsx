import { useMemo } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { loadFonts } from "../fonts";
import { Soundtrack, wordAt, type ReelProps } from "./parts";

/**
 * Documentary reel in real 3D (three.js): lit, shadowed objects in a dark void, one continuous camera flight.
 * Story: ChatGPT recommends three plumbers; the best one in town isn't on the list because AI can't read about him.
 */
export type Doc3DProps = ReelProps & { gl?: string };

const BG = "#E6EEF7";
const INK = "#1C2133";
const CARD = "#FFFFFF";
const ACC = "#8B7CFF";
const GOLD = "#F5C451";
const RED = "#FF5A5F";
const GREEN = "#3DDC97";

type V3 = [number, number, number];
type Shot = { t: number; pos: V3; look: V3 };
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const shotAt = (shots: Shot[], t: number) => {
  let i = 0;
  while (i < shots.length - 2 && t > shots[i + 1].t) i++;
  const s0 = shots[i], s1 = shots[i + 1];
  const k = ease(Math.min(1, Math.max(0, (t - s0.t) / Math.max(0.001, s1.t - s0.t))));
  // arc the move upward a little so long flights read as a crane, not a slide
  const d = Math.hypot(s1.pos[0] - s0.pos[0], s1.pos[2] - s0.pos[2]);
  const lift = Math.sin(k * Math.PI) * Math.min(6, d * 0.12);
  const p = lerp3(s0.pos, s1.pos, k);
  return { pos: [p[0], p[1] + lift, p[2]] as V3, look: lerp3(s0.look, s1.look, k) };
};

/* ---------- canvas-texture panels (UI drawn in 2D, lit/placed in 3D) ---------- */
type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
const useTex = (w: number, h: number, draw: Draw, key: string) => {
  const canvas = useMemo(() => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }, [w, h]);
  const tex = useMemo(() => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }, [canvas]);
  useMemo(() => { const c = canvas.getContext("2d")!; c.clearRect(0, 0, w, h); draw(c, w, h); tex.needsUpdate = true; }, [key, canvas, tex]); // eslint-disable-line react-hooks/exhaustive-deps
  return tex;
};
const rr = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill?: string, stroke?: string, lw = 3) => {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
};
const txt = (c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, weight = 800, align: CanvasTextAlign = "left") => {
  c.font = `${weight} ${size}px Inter`; c.fillStyle = color; c.textAlign = align; c.textBaseline = "alphabetic"; c.fillText(s, x, y);
};

/* A flat panel with a drawn texture and a thin dark backing slab (gives it edge + shadow). */
const Panel: React.FC<{ pos: V3; rot?: V3; w: number; h: number; draw: Draw; k: string; scale?: number; glow?: string; backing?: boolean }> = ({ pos, rot = [0, 0, 0], w, h, draw, k, scale = 1, glow, backing = true }) => {
  const tex = useTex(Math.round(w * 200), Math.round(h * 200), draw, k);
  if (scale <= 0.001) return null;
  return (
    <group position={pos} rotation={rot} scale={scale}>
      {backing && <RoundedBox args={[w + 0.06, h + 0.06, 0.05]} radius={0.04} position={[0, 0, -0.03]} castShadow><meshStandardMaterial color="#FFFFFF" roughness={0.6} metalness={0} emissive={glow ?? "#000"} emissiveIntensity={glow ? 0.35 : 0} /></RoundedBox>}
      <mesh position={[0, 0, 0.001]}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>
    </group>
  );
};


/* spotlight with a real target object (r3f needs the target in the scene) */
const Spot: React.FC<{ position: V3; target: V3; intensity: number; angle?: number; penumbra?: number; castShadow?: boolean; color?: string }> = (p) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  tgt.position.set(...p.target);
  return <><primitive object={tgt} /><spotLight position={p.position} target={tgt} intensity={p.intensity} angle={p.angle ?? 0.5} penumbra={p.penumbra ?? 0.7} castShadow={p.castShadow} color={p.color ?? "#ffffff"} decay={1} distance={50} /></>;
};

/* ---------- props ---------- */
const Phone: React.FC<{ pos: V3; rot?: V3; draw: Draw; k: string; scale?: number }> = ({ pos, rot = [0, 0, 0], draw, k, scale = 1 }) => {
  const tex = useTex(500, 1040, draw, k);
  if (scale <= 0.001) return null;
  return (
    <group position={pos} rotation={rot} scale={scale}>
      <RoundedBox args={[1.04, 2.12, 0.1]} radius={0.12} smoothness={6} castShadow><meshStandardMaterial color="#2A2A31" metalness={0.85} roughness={0.25} /></RoundedBox>
      <mesh position={[0, 0, 0.052]}><planeGeometry args={[0.96, 2.0]} /><meshBasicMaterial map={tex} toneMapped={false} /></mesh>
      <mesh position={[0, 0.92, 0.054]}><planeGeometry args={[0.26, 0.07]} /><meshBasicMaterial color="#000" /></mesh>
    </group>
  );
};

const Van: React.FC<{ pos: V3; rot?: number; s?: number }> = ({ pos, rot = 0, s = 1 }) => s <= 0.001 ? null : (
  <group position={pos} rotation={[0, rot, 0]} scale={s}>
    <mesh position={[0, 0.55, 0]} castShadow receiveShadow><boxGeometry args={[2.2, 0.9, 0.95]} /><meshStandardMaterial color="#ECECF0" roughness={0.4} metalness={0.2} /></mesh>
    <mesh position={[1.35, 0.45, 0]} castShadow><boxGeometry args={[0.6, 0.7, 0.92]} /><meshStandardMaterial color="#E2E2E8" roughness={0.4} metalness={0.2} /></mesh>
    <mesh position={[1.56, 0.6, 0]}><boxGeometry args={[0.2, 0.32, 0.86]} /><meshStandardMaterial color="#1A1D24" roughness={0.1} metalness={0.6} /></mesh>
    <mesh position={[0, 0.6, 0.48]}><boxGeometry args={[1.6, 0.16, 0.01]} /><meshStandardMaterial color="#2F80ED" emissive="#2F80ED" emissiveIntensity={0.2} /></mesh>
    {[[-0.7, 0.42], [-0.7, -0.42], [1.25, 0.42], [1.25, -0.42]].map(([x, z], i) => <mesh key={i} position={[x, 0.18, z]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.18, 0.18, 0.12, 20]} /><meshStandardMaterial color="#111" roughness={0.8} /></mesh>)}
  </group>
);

/* procedural neighbourhood (instanced) */
const Town: React.FC<{ center: V3; lit: number }> = ({ center, lit }) => {
  const { houses, roofs, trees } = useMemo(() => {
    const H: { p: V3; s: V3; c: string }[] = [], R: { p: V3; s: number; r: number }[] = [], T: V3[] = [];
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let bx = -3; bx <= 3; bx++) for (let bz = -3; bz <= 3; bz++) {
      for (let lx = 0; lx < 2; lx++) for (let lz = 0; lz < 2; lz++) {
        if (rnd() < 0.12) { T.push([bx * 9 + lx * 3.4 - 1.7, 0, bz * 9 + lz * 3.4 - 1.7]); continue; }
        const w = 1.6 + rnd() * 0.6, d = 1.6 + rnd() * 0.5, h = 0.9 + rnd() * 0.5;
        const x = bx * 9 + lx * 3.4 - 1.7, z = bz * 9 + lz * 3.4 - 1.7;
        H.push({ p: [x, h / 2, z], s: [w, h, d], c: ["#F3E3C8", "#E8D2C9", "#D7E3E9", "#F4F1EA", "#E3E9D2"][Math.floor(rnd() * 5)] });
        R.push({ p: [x, h + 0.38, z], s: Math.max(w, d) * 0.78, r: rnd() < 0.5 ? 0 : Math.PI / 2 });
        if (rnd() < 0.6) T.push([x + 1.2 + rnd() * 0.4, 0, z - 1.1]);
      }
    }
    return { houses: H, roofs: R, trees: T };
  }, []);
  const houseMesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.85 }), houses.length);
    const o = new THREE.Object3D();
    houses.forEach((h, i) => { o.position.set(...h.p); o.scale.set(...h.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new THREE.Color(h.c)); });
    m.castShadow = true; m.receiveShadow = true; return m;
  }, [houses]);
  const roofMesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.ConeGeometry(0.75, 0.75, 4), new THREE.MeshStandardMaterial({ color: "#C8664E", roughness: 0.7 }), roofs.length);
    const o = new THREE.Object3D();
    roofs.forEach((r, i) => { o.position.set(...r.p); o.rotation.set(0, Math.PI / 4 + r.r, 0); o.scale.set(r.s * 1.35, 1, r.s * 1.35); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = true; return m;
  }, [roofs]);
  const treeMesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.55, 1), new THREE.MeshStandardMaterial({ color: "#5FA35F", roughness: 0.9, flatShading: true }), trees.length);
    const o = new THREE.Object3D();
    trees.forEach((p, i) => { o.position.set(p[0], 0.9, p[2]); o.scale.set(1, 1.3, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = true; return m;
  }, [trees]);
  // window glow points at night
  return (
    <group position={center}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[66, 66]} /><meshStandardMaterial color="#D9E4CF" roughness={0.95} /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={`rx${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, (i - 3) * 9 + 4.5]} receiveShadow><planeGeometry args={[66, 1.6]} /><meshStandardMaterial color="#C3C9D2" roughness={0.8} /></mesh>)}
      {Array.from({ length: 7 }, (_, i) => <mesh key={`rz${i}`} rotation={[-Math.PI / 2, 0, 0]} position={[(i - 3) * 9 + 4.5, 0.011, 0]} receiveShadow><planeGeometry args={[1.6, 66]} /><meshStandardMaterial color="#C3C9D2" roughness={0.8} /></mesh>)}
      <primitive object={houseMesh} />
      <primitive object={roofMesh} />
      <primitive object={treeMesh} />
    </group>
  );
};

/* a single stylised house used for the burst-pipe moment */
const House: React.FC<{ pos: V3; water: number; t: number }> = ({ pos, water, t }) => (
  <group position={pos}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.6, 0.004, 1]} receiveShadow><planeGeometry args={[9, 8]} /><meshStandardMaterial color="#CFE3BF" roughness={0.95} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 3.2]} receiveShadow><planeGeometry args={[1.1, 4]} /><meshStandardMaterial color="#E3DACB" roughness={0.9} /></mesh>
    {[-3.2, 4.4].map((x) => <mesh key={x} position={[x, 1.4, -0.4]} castShadow><icosahedronGeometry args={[1.0, 1]} /><meshStandardMaterial color="#5FA35F" roughness={0.9} flatShading /></mesh>)}
    <mesh position={[0, 1.1, 0]} castShadow receiveShadow><boxGeometry args={[3.4, 2.2, 2.8]} /><meshStandardMaterial color="#F3E3C8" roughness={0.85} /></mesh>
    <mesh position={[0, 2.75, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[2.7, 1.3, 4]} /><meshStandardMaterial color="#C8664E" roughness={0.7} /></mesh>
    {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 1.3, 1.41]}><planeGeometry args={[0.8, 0.7]} /><meshStandardMaterial color="#FFCF7A" emissive="#FFB347" emissiveIntensity={1.6} /></mesh>)}
    <pointLight position={[0, 1.4, 2.2]} intensity={6} distance={6} color="#FFB347" />
    <mesh position={[0.9, 0.55, 1.65]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.08, 0.08, 0.5, 12]} /><meshStandardMaterial color="#9AA4B5" metalness={0.8} roughness={0.3} /></mesh>
    {water > 0.01 && Array.from({ length: 40 }, (_, i) => {
      const q = (t * 1.3 + i / 40) % 1, a = (i * 2.4) % (Math.PI * 2);
      return <mesh key={i} position={[0.9 + Math.cos(a) * q * 0.7, 0.55 + Math.sin(q * Math.PI) * 1.3 - q * 0.45, 1.9 + q * 1.4]} scale={water * (0.06 - q * 0.03)}><sphereGeometry args={[1, 8, 8]} /><meshStandardMaterial color="#7CC4F0" emissive="#3A8CD8" emissiveIntensity={0.6} roughness={0.1} /></mesh>;
    })}
  </group>
);

/* podium: the AI's top three, plus an empty spot */
const Podium: React.FC<{ pos: V3; k: number; hk: number; you: string; rivalsH: number; youH: number; youPlace: number }> = ({ pos, k, hk, you, rivalsH, youH, youPlace }) => {
  const names = ["FlowRight", "PipeMasters", "QuickFix"];
  const xs = youPlace > 0.5 ? [2.1, 4.2, 6.3] : [0, 2.1, 4.2];
  return (
    <group position={pos}>
      {names.map((n, i) => {
        const h = (2.6 - i * 0.5) * k * (1 + rivalsH * (0.5 - i * 0.1));
        return (
          <group key={n} position={[xs[i] - 3.15, 0, 0]}>
            <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[1.8, Math.max(0.01, h), 1.8]} /><meshStandardMaterial color="#F7F7FB" roughness={0.45} metalness={0.05} emissive={ACC} emissiveIntensity={0.04} /></mesh>
            <Panel pos={[0, h + 0.55, 0.2]} w={1.9} h={0.7} k={`p${n}${youPlace > 0.5}`} scale={Math.min(1, k)} draw={(c, w, hh) => { rr(c, 0, 0, w, hh, 40, CARD); txt(c, `${i + (youPlace > 0.5 ? 2 : 1)}`, 40, 100, 70, ACC); txt(c, n, 110, 96, 54, INK); }} />
          </group>
        );
      })}
      {/* the empty / your slot */}
      <group position={[(youPlace > 0.5 ? 0 : 6.3) - 3.15, 0, 0]}>
        {youH < 0.02 ? (
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.8, 1.8]} /><meshBasicMaterial color={RED} transparent opacity={0.25 * hk} /></mesh>
        ) : (
          <mesh position={[0, (youH * 3.2) / 2, 0]} castShadow><boxGeometry args={[1.8, youH * 3.2, 1.8]} /><meshStandardMaterial color="#3DDC97" emissive={GREEN} emissiveIntensity={0.25} roughness={0.35} /></mesh>
        )}
        <Panel pos={[0, Math.max(0.6, youH * 3.2 + 0.55), 0.2]} w={2.2} h={0.7} k={`you${youH > 0.02}`} scale={hk} glow={youH > 0.02 ? GREEN : undefined}
          draw={(c, w, hh) => { rr(c, 0, 0, w, hh, 40, youH > 0.02 ? "#E8FBF2" : "#FFECEC", youH > 0.02 ? GREEN : RED, 8); txt(c, youH > 0.02 ? `1 ${you}` : `✗ ${you}`, w / 2, 92, 38, youH > 0.02 ? GREEN : RED, 800, "center"); }} />
      </group>
    </group>
  );
};

/* the AI core: a glowing orb that pulls pages in */
const Core: React.FC<{ pos: V3; t: number; k: number; pages: { label: string; at: number }[] }> = ({ pos, t, k, pages }) => (
  <group position={pos} scale={k}>
    <mesh><sphereGeometry args={[1.1, 48, 48]} /><meshStandardMaterial color="#B9AEFF" emissive={ACC} emissiveIntensity={0.7} roughness={0.15} metalness={0.2} /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} rotation={[t * (0.6 + i * 0.2) + i, t * 0.4 + i * 1.3, 0]}><torusGeometry args={[1.7 + i * 0.35, 0.025, 12, 96]} /><meshStandardMaterial color={ACC} emissive={ACC} emissiveIntensity={1.2} /></mesh>)}
    <pointLight intensity={30} distance={14} color={ACC} />
    {pages.map((p, i) => {
      const q = Math.min(1, Math.max(0, (t - p.at) / 1.1));
      const ang = (i / pages.length) * Math.PI * 2 + t * 0.3;
      const r = 5.2 * (1 - q * 0.85);
      return q < 0.98 && (
        <Panel key={p.label} pos={[Math.cos(ang) * r, Math.sin(i * 1.7) * 1.6 * (1 - q), Math.sin(ang) * r]} rot={[0, -ang + Math.PI / 2, 0]} w={1.7} h={2.1} k={`pg${i}`} scale={(t >= p.at - 0.6 ? 1 : 0.6) * (1 - q * 0.7)}
          draw={(c, w, h) => { rr(c, 0, 0, w, h, 26, "#F2F2F5"); txt(c, p.label, 30, 80, 44, "#1A1A22"); for (let l = 0; l < 9; l++) rr(c, 30, 120 + l * 32, (w - 60) * (0.5 + ((l * 37) % 50) / 100), 12, 6, "#C9C9D2"); }} />
      );
    })}
  </group>
);

/* cash pile: instanced bill bricks */
const Cash: React.FC<{ pos: V3; n: number }> = ({ pos, n }) => {
  const tex = useTex(256, 128, (c, w, h) => { c.fillStyle = "#8FB585"; c.fillRect(0, 0, w, h); c.strokeStyle = "#5E8455"; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = "#E9E2C8"; c.fillRect(w / 2 - 24, 0, 48, h); txt(c, "$", w / 2, h / 2 + 22, 60, "#3F6236", 900, "center"); }, "bill");
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.22, 0.45), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), 160);
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m;
  }, [tex]);
  useMemo(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < 160; i++) {
      if (i < n) {
        const layer = Math.floor(i / 16), j = i % 16;
        o.position.set((j % 4) * 0.95 - 1.4, 0.11 + layer * 0.23, Math.floor(j / 4) * 0.5 - 0.75);
        o.rotation.set(0, ((i * 13) % 7) * 0.02 - 0.06, 0); o.scale.set(1, 1, 1);
      } else { o.position.set(0, -10, 0); o.scale.set(0.001, 0.001, 0.001); }
      o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [n, mesh]);
  return <primitive object={mesh} position={pos} />;
};


/* ---------- 3D characters ---------- */
const Limb: React.FC<{ len: number; r: number; color: string }> = ({ len, r, color }) => (
  <mesh position={[0, -len / 2 - r, 0]} castShadow><capsuleGeometry args={[r, len, 6, 14]} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>
);
type Pose = "stand" | "work" | "wave" | "phone" | "shrug";
const Person3D: React.FC<{ pos: V3; rot?: number; s?: number; shirt: string; pants?: string; skin?: string; hair?: string; cap?: string; overalls?: string; pose?: Pose; t: number; phase?: number; tool?: "wrench" | "phone" | null; bun?: boolean }> = ({ pos, rot = 0, s = 1, shirt, pants = "#2B3D5C", skin = "#E3A982", hair = "#3B2A20", cap, overalls, pose = "stand", t, phase = 0, tool = null, bun }) => {
  if (s <= 0.001) return null;
  const w = Math.sin(t * 7 + phase), br = Math.sin(t * 2 + phase) * 0.012;
  let rs: V3 = [0, 0, -0.12], re: V3 = [-0.15, 0, 0], ls: V3 = [0, 0, 0.12], le: V3 = [-0.15, 0, 0];
  if (pose === "work") { rs = [-1.25 + w * 0.16, 0, -0.25]; re = [-0.8 + w * 0.3, 0, 0]; ls = [-1.05, 0, 0.3]; le = [-0.7, 0, 0]; }
  if (pose === "wave") { rs = [0, 0, -2.55 + w * 0.18]; re = [0, 0, -0.35 + w * 0.35]; }
  if (pose === "phone") { rs = [-0.55, 0, -0.35]; re = [-1.75, 0, 0]; ls = [-0.5, 0, 0.35]; le = [-1.7, 0, 0]; }
  if (pose === "shrug") { rs = [-0.3, 0, -0.75]; re = [-1.4, 0, 0]; ls = [-0.3, 0, 0.75]; le = [-1.4, 0, 0]; }
  const hand = (side: 1 | -1, sh: V3, el: V3, holds: boolean) => (
    <group position={[side * 0.27, 1.47, 0]} rotation={sh}>
      <Limb len={0.24} r={0.066} color={overalls && !cap ? shirt : shirt} />
      <group position={[0, -0.37, 0]} rotation={el}>
        <Limb len={0.22} r={0.056} color={skin} />
        <mesh position={[0, -0.34, 0]} castShadow><sphereGeometry args={[0.064, 14, 14]} /><meshStandardMaterial color={skin} roughness={0.6} /></mesh>
        {holds && tool === "wrench" && (
          <group position={[0, -0.38, 0.03]} rotation={[0.3, 0, 0]}>
            <mesh castShadow><boxGeometry args={[0.04, 0.34, 0.025]} /><meshStandardMaterial color="#9AA4B5" metalness={0.9} roughness={0.25} /></mesh>
            <mesh position={[0, 0.2, 0]} castShadow><torusGeometry args={[0.055, 0.02, 8, 16, Math.PI * 1.5]} /><meshStandardMaterial color="#9AA4B5" metalness={0.9} roughness={0.25} /></mesh>
          </group>
        )}
        {holds && tool === "phone" && <mesh position={[0, -0.4, 0.05]} rotation={[0.4, 0, 0]} castShadow><boxGeometry args={[0.1, 0.2, 0.015]} /><meshStandardMaterial color="#20232B" emissive="#7FB0FF" emissiveIntensity={0.25} /></mesh>}
      </group>
    </group>
  );
  return (
    <group position={pos} rotation={[0, rot, 0]} scale={s}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}><circleGeometry args={[0.35, 24]} /><meshBasicMaterial color="#000" transparent opacity={0.12} /></mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.11, 0.92, 0]}>
          <Limb len={0.62} r={0.088} color={overalls ?? pants} />
          <mesh position={[0, -0.86, 0.05]} castShadow><boxGeometry args={[0.15, 0.1, 0.28]} /><meshStandardMaterial color="#2A2420" roughness={0.6} /></mesh>
        </group>
      ))}
      <group position={[0, br, 0]}>
        <RoundedBox args={[0.46, 0.62, 0.27]} radius={0.1} position={[0, 1.22, 0]} castShadow><meshStandardMaterial color={shirt} roughness={0.7} /></RoundedBox>
        {overalls && <>
          <RoundedBox args={[0.47, 0.32, 0.28]} radius={0.08} position={[0, 1.04, 0]} castShadow><meshStandardMaterial color={overalls} roughness={0.75} /></RoundedBox>
          <mesh position={[0, 1.3, 0.141]}><boxGeometry args={[0.26, 0.24, 0.01]} /><meshStandardMaterial color={overalls} roughness={0.75} /></mesh>
          {[-0.1, 0.1].map((x) => <mesh key={x} position={[x, 1.42, 0.142]}><boxGeometry args={[0.05, 0.32, 0.01]} /><meshStandardMaterial color={overalls} /></mesh>)}
        </>}
        <mesh position={[0, 1.57, 0]}><cylinderGeometry args={[0.06, 0.07, 0.1, 12]} /><meshStandardMaterial color={skin} /></mesh>
        <group position={[0, 1.76, 0]}>
          <mesh castShadow><sphereGeometry args={[0.17, 24, 24]} /><meshStandardMaterial color={skin} roughness={0.55} /></mesh>
          {[-0.06, 0.06].map((x) => <mesh key={x} position={[x, 0.02, 0.152]}><sphereGeometry args={[0.022, 10, 10]} /><meshStandardMaterial color="#1A1D24" /></mesh>)}
          <mesh position={[0, -0.06, 0.155]} rotation={[0, 0, Math.PI]}><torusGeometry args={[0.04, 0.009, 6, 12, Math.PI]} /><meshStandardMaterial color="#7A3B2E" /></mesh>
          {cap ? <>
            <mesh position={[0, 0.05, 0]}><sphereGeometry args={[0.178, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={cap} roughness={0.6} /></mesh>
            <mesh position={[0, 0.06, 0.16]} rotation={[0.25, 0, 0]}><boxGeometry args={[0.24, 0.02, 0.16]} /><meshStandardMaterial color={cap} /></mesh>
          </> : <>
            <mesh position={[0, 0.04, -0.01]}><sphereGeometry args={[0.178, 24, 12, 0, Math.PI * 2, 0, Math.PI / 1.9]} /><meshStandardMaterial color={hair} roughness={0.8} /></mesh>
            {bun && <mesh position={[0, 0.17, -0.1]}><sphereGeometry args={[0.08, 14, 14]} /><meshStandardMaterial color={hair} /></mesh>}
          </>}
        </group>
        {hand(1, rs, re, true)}
        {hand(-1, ls, le, pose === "phone")}
      </group>
    </group>
  );
};

/* the plumber's job: a leaking water heater in a utility room */
const WorkSet: React.FC<{ pos: V3; t: number; leak: number }> = ({ pos, t, leak }) => (
  <group position={pos}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow><planeGeometry args={[7, 5]} /><meshStandardMaterial color="#F1ECE2" roughness={0.9} /></mesh>
    <mesh position={[0, 1.6, -1.4]} receiveShadow><boxGeometry args={[7, 3.2, 0.1]} /><meshStandardMaterial color="#DCE7EF" roughness={0.9} /></mesh>
    <mesh position={[-3.5, 1.6, 1]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[4.8, 3.2, 0.1]} /><meshStandardMaterial color="#E7EEF4" roughness={0.9} /></mesh>
    {/* water heater */}
    <mesh position={[1.1, 0.8, -0.6]} castShadow receiveShadow><cylinderGeometry args={[0.46, 0.46, 1.6, 40]} /><meshStandardMaterial color="#F6F6F4" roughness={0.35} metalness={0.15} /></mesh>
    <mesh position={[1.1, 1.62, -0.6]} castShadow><sphereGeometry args={[0.46, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#EDEDEA" roughness={0.35} /></mesh>
    <mesh position={[1.1, 0.9, -0.13]}><boxGeometry args={[0.28, 0.36, 0.02]} /><meshStandardMaterial color="#FFD27A" /></mesh>
    {[[0.95, "#3C82F6"], [1.25, "#E0533D"]].map(([x, c]) => (
      <group key={x as number}>
        <mesh position={[x as number, 2.15, -0.6]} castShadow><cylinderGeometry args={[0.045, 0.045, 1.0, 14]} /><meshStandardMaterial color="#C87533" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[x as number, 2.66, -0.95]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.045, 0.045, 0.75, 14]} /><meshStandardMaterial color="#C87533" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[x as number, 1.95, -0.6]}><torusGeometry args={[0.06, 0.018, 8, 16]} /><meshStandardMaterial color={c as string} /></mesh>
      </group>
    ))}
    <mesh position={[0.95, 1.75, -0.6]}><cylinderGeometry args={[0.07, 0.07, 0.12, 14]} /><meshStandardMaterial color="#B5BECC" metalness={0.9} roughness={0.2} /></mesh>
    {leak > 0.01 && Array.from({ length: 26 }, (_, i) => {
      const q = (t * 1.6 + i / 26) % 1, a = i * 2.3;
      return <mesh key={i} position={[0.95 + Math.cos(a) * q * 0.25, 1.75 - q * q * 1.7, -0.5 + Math.sin(a) * q * 0.2 + q * 0.25]} scale={leak * (0.035 - q * 0.015)}><sphereGeometry args={[1, 8, 8]} /><meshStandardMaterial color="#8FD0FF" emissive="#3A8CD8" emissiveIntensity={0.3} roughness={0.05} /></mesh>;
    })}
    {leak > 0.01 && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.0, 0.006, -0.1]}><circleGeometry args={[0.45 * leak, 32]} /><meshStandardMaterial color="#9FD6FF" roughness={0.05} metalness={0.2} transparent opacity={0.7} /></mesh>}
    {/* toolbox + shelf */}
    <group position={[-1.3, 0, 0.3]}>
      <mesh position={[0, 0.16, 0]} castShadow><boxGeometry args={[0.7, 0.32, 0.36]} /><meshStandardMaterial color="#D9443C" roughness={0.5} /></mesh>
      <mesh position={[0, 0.38, 0]}><torusGeometry args={[0.13, 0.025, 8, 16, Math.PI]} /><meshStandardMaterial color="#2A2A30" /></mesh>
    </group>
    <mesh position={[-1.8, 1.9, -1.25]} castShadow><boxGeometry args={[1.6, 0.06, 0.3]} /><meshStandardMaterial color="#C9A27A" /></mesh>
    {[-2.3, -1.9, -1.5].map((x, i) => <mesh key={x} position={[x, 2.05, -1.25]} castShadow><boxGeometry args={[0.25, 0.25 + i * 0.05, 0.22]} /><meshStandardMaterial color={["#3C82F6", "#F2B33D", "#3DBA8C"][i]} /></mesh>)}
  </group>
);

/* ---------- the scene (inside ThreeCanvas) ---------- */
const Scene: React.FC<{ a: Record<string, number>; b: Record<string, number>; total: number; you: string }> = ({ a, b, total, you }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pop = (at: number, damping = 13) => spring({ frame: frame - at * fps, fps, config: { damping, stiffness: 180, mass: 0.8 } });
  const ramp = (x: number, y: number) => interpolate(t, [x, y], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const { camera, scene, gl } = useThree();

  // sets
  const WORK: V3 = [0, 0, 60], PH: V3 = [-1.55, 1.62, 62.3], TOWN: V3 = [0, 0, 0], SHOP: V3 = [4.5, 0, 4.5], BURST: V3 = [-38, 0, 14], POD: V3 = [44, 0, 22], CORE: V3 = [52, 4, 8], OLD: V3 = [62, 0, 22], CASH: V3 = [46, 0, -18], RING: V3 = [58, 3.5, -12];
  const shots: Shot[] = [
    { t: 0, pos: [0.9, 1.45, 63.1], look: [0.6, 1.3, 59.6] },
    { t: a.ask + 0.2, pos: [1.6, 1.6, 63.9], look: [0.6, 1.25, 59.6] },
    { t: a.names - 0.45, pos: [0.4, 1.7, 64.6], look: [-0.6, 1.4, 61] },
    { t: a.names + 0.2, pos: [-0.9, 1.75, 66.4], look: [-1.5, 1.45, 62.3] },
    { t: b.picture - 0.25, pos: [-0.7, 1.8, 66.8], look: [-1.3, 1.4, 62.3] },
    { t: b.picture + 1.4, pos: [10, 22, 26], look: [2, 0, 4] },
    { t: a.four - 0.3, pos: [9, 6, 13], look: [4.5, 0.8, 4.5] },
    { t: a.facebook + 0.6, pos: [7.5, 3.2, 10.5], look: [4.5, 1.6, 4.5] },
    { t: b.burst - 0.1, pos: [7.5, 3.2, 10.5], look: [4.5, 1.6, 4.5] },
    { t: b.burst + 1.3, pos: [-34.4, 2.3, 22.6], look: [-37.4, 1.4, 16.4] },
    { t: a.asks + 0.6, pos: [-35.6, 1.8, 21.2], look: [-37.8, 1.3, 16.8] },
    { t: b.answer - 0.1, pos: [-35.6, 1.8, 21.2], look: [-37.8, 1.3, 16.8] },
    { t: b.answer + 1.4, pos: [54, 9, 39], look: [43.5, 2.2, 22] },
    { t: a.read + 0.5, pos: [54, 9, 39], look: [43.5, 2.2, 22] },
    { t: b.reads - 0.1, pos: [54, 9, 39], look: [43.5, 2.2, 22] },
    { t: b.reads + 1.3, pos: [52, 6, 19], look: [52, 4, 8] },
    { t: a.list + 0.4, pos: [55, 5.5, 17], look: [52, 4, 8] },
    { t: b.empty - 0.1, pos: [55, 5.5, 17], look: [52, 4, 8] },
    { t: b.empty + 1.2, pos: [62, 3.2, 27.5], look: [62, 0.6, 22] },
    { t: b.ads - 0.1, pos: [62, 3.4, 28], look: [62, 0.6, 22] },
    { t: b.ads + 1.4, pos: [12, 14, 20], look: [4, 0, 4] },
    { t: a.already + 0.3, pos: [10, 10, 15], look: [4, 0.5, 4.5] },
    { t: b.math - 0.1, pos: [10, 10, 15], look: [4, 0.5, 4.5] },
    { t: b.math + 1.4, pos: [46, 4.5, -9], look: [46, 1.6, -18] },
    { t: a.year + 0.6, pos: [48, 6.5, -8], look: [46, 1.8, -18] },
    { t: b.loop - 0.1, pos: [48, 6.5, -8], look: [46, 1.8, -18] },
    { t: b.loop + 1.3, pos: [58, 6, 1], look: [58, 3.5, -12] },
    { t: a.crack + 0.4, pos: [60, 7, 2], look: [58, 3.5, -12] },
    { t: b.pitch - 0.1, pos: [60, 7, 2], look: [58, 3.5, -12] },
    { t: b.pitch + 1.4, pos: [54, 9, 39], look: [43.5, 2.2, 22] },
    { t: a.nine2 + 0.4, pos: [54, 9, 39], look: [43.5, 2.2, 22] },
    { t: b.cta - 0.1, pos: [54, 9, 39], look: [43.5, 2.2, 22] },
    { t: b.cta + 1.6, pos: [-0.5, 1.85, 66.9], look: [-1.1, 1.4, 61.8] },
    { t: total, pos: [-0.7, 1.85, 67.2], look: [-1.2, 1.4, 61.8] },
  ];
  const { pos, look } = shotAt(shots, t);
  // set synchronously during render: the canvas draws this frame right after the tree commits
  // handheld drift + zoom kicks on key words
  const kick = [a.names, a.isnt, a.four, a.bursts, a.isnt2, a.barely, a.year, a.crack, a.list2, a.books].reduce((acc, at) => acc + (t >= at ? Math.exp(-(t - at) * 5) : 0), 0);
  camera.position.set(pos[0] + Math.sin(t * 0.9) * 0.05, pos[1] + Math.sin(t * 1.3) * 0.04, pos[2]);
  camera.lookAt(...look);
  (camera as THREE.PerspectiveCamera).fov = 42 - Math.min(1, kick) * 4;
  camera.updateProjectionMatrix();
  useMemo(() => {
    scene.fog = new THREE.Fog(BG, 35, 120);
    scene.background = new THREE.Color(BG);
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
  }, [scene, gl]);

  /* phone screen: AI chat, then share sheet */
  const q = "best plumber in my town?";
  const typed = q.slice(0, Math.floor(interpolate(t, [a.ask - 0.1, a.town + 0.3], [0, q.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const shareMode = t >= b.cta - 0.2;
  const sent = [a.plumbing, a.hvac, a.roofing].map((x) => t >= x);
  const phoneKey = shareMode ? `share${sent.join()}` : `ai${typed.length}-${t >= a.names - 0.3}-${t >= a.isnt - 0.1}`;
  const drawPhone: Draw = (c, w, h) => {
    c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, w, h);
    if (!shareMode) {
      txt(c, "✦ Ask AI", 34, 110, 34, ACC);
      rr(c, 90, 150, w - 124, 90, 30, "#EEF0F6"); txt(c, typed + (Math.floor(t * 3) % 2 ? "|" : ""), 120, 206, 30, INK, 600);
      if (t >= a.names - 0.3) {
        txt(c, "Top picks near you", 34, 310, 28, ACC);
        ["FlowRight Plumbing", "PipeMasters", "QuickFix Drains"].forEach((n, i) => { rr(c, 30, 340 + i * 130, w - 60, 110, 24, "#F6F5FF", "rgba(139,124,255,0.45)"); txt(c, `${i + 1}. ${n}`, 56, 396 + i * 130, 32, INK); txt(c, `★ 4.${7 - i}`, 56, 432 + i * 130, 24, GOLD, 700); });
      }
      if (t >= a.isnt - 0.1) { rr(c, 30, 760, w - 60, 100, 24, "#FFECEC", RED, 4); txt(c, `✗ ${you}`, w / 2, 822, 32, RED, 800, "center"); }
    } else {
      txt(c, "Send to", 34, 520, 38, INK);
      [["Mike", "Plumbing"], ["Dana", "HVAC"], ["Tom", "Roofing"]].forEach(([n, tr], i) => {
        const x = 90 + i * 160;
        c.beginPath(); c.arc(x, 640, 62, 0, Math.PI * 2); c.fillStyle = sent[i] ? ACC : "#E4E6EE"; c.fill();
        txt(c, sent[i] ? "✓" : n[0], x, 660, 54, sent[i] ? "#fff" : INK, 800, "center"); txt(c, n, x, 740, 28, INK, 800, "center"); txt(c, `${tr} owner`, x, 772, 20, "#8E8E99", 700, "center");
      });
      rr(c, 30, 840, w - 60, 90, 45, ACC); txt(c, "Send", w / 2, 898, 34, "#fff", 800, "center");
    }
  };

  const shopK = pop(b.picture + 0.6);
  const vanK = [0, 1, 2, 3].map((i) => pop(a.four - 0.05 + i * 0.12, 11));
  const years = Math.round(interpolate(t, [a.twenty - 0.1, a.twenty + 0.6], [0, 20], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const reviews = Math.round(interpolate(t, [a.three - 0.1, a.three + 0.8], [0, 300], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const podK = pop(b.answer + 0.6);
  const youRise = ramp(a.list2 - 0.2, a.list2 + 0.8); // pitch: you make the list
  const corePages = [{ label: "Service pages", at: a.service }, { label: "Prices", at: a.prices }, { label: "Reviews", at: a.reviews }, { label: "Opening hours", at: a.hours }, { label: "FAQs", at: a.read2 }, { label: "Service area", at: a.read2 + 0.2 }];
  const bills = Math.floor(interpolate(t, [a.fifteen, a.year + 0.4], [0, 156], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const money = Math.round(interpolate(t, [a.fifteen, a.year + 0.4], [0, 156000], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const adsK = ramp(a.buys - 0.2, a.buys + 1.2);

  return (
    <>
      <hemisphereLight args={["#FFFFFF", "#B7C2CE", 1.25]} />
      <directionalLight position={[20, 30, 18]} intensity={2.6} color="#FFF3E0" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-60} shadow-camera-right={90} shadow-camera-top={80} shadow-camera-bottom={-60} shadow-camera-far={160} />
      <directionalLight position={[-20, 12, -10]} intensity={0.7} color="#C9D6FF" />

      {/* void floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[30, -0.01, 10]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#EEF2F6" roughness={0.95} /></mesh>

      <WorkSet pos={WORK} t={t} leak={1 - ramp(a.names - 0.3, a.names + 0.4)} />
      <Person3D pos={[WORK[0] + 0.15, 0, WORK[2] - 0.15]} rot={Math.PI / 2 - 0.15} shirt="#F2F2F0" overalls="#2F5D9E" cap="#2F5D9E" skin="#D9A07A" pose={t < a.names + 0.2 ? "work" : t >= b.cta + 1.2 ? "wave" : "shrug"} tool="wrench" t={t} />
      <Phone pos={PH} rot={[0, 0.28, 0]} scale={t < a.ask - 0.4 ? 0 : spring({ frame: frame - (a.ask - 0.4) * fps, fps, config: { damping: 14, stiffness: 160 } })} draw={drawPhone} k={phoneKey} />

      <Town center={TOWN} lit={0} />
      {/* the shop */}
      <group position={SHOP} scale={[1, Math.max(0.01, shopK), 1]}>
        <mesh position={[0, 1.3, 0]} castShadow receiveShadow><boxGeometry args={[4.2, 2.6, 3]} /><meshStandardMaterial color="#D9D4CA" roughness={0.7} /></mesh>
        <mesh position={[0, 2.66, 0]} castShadow><boxGeometry args={[4.4, 0.14, 3.2]} /><meshStandardMaterial color="#2B2E36" /></mesh>
        <Panel pos={[0, 2.1, 1.52]} w={3.2} h={0.6} k="shopsign" draw={(c, w, h) => { rr(c, 0, 0, w, h, 20, "#1E3A5F"); txt(c, you, w / 2, h / 2 + 22, 64, "#fff", 900, "center"); }} />
        
      </group>
      {vanK.map((k, i) => <Van key={i} pos={[SHOP[0] - 3.3 + i * 2.2 * 0 + (i % 2) * 0, 0, SHOP[2] + 2.8 + i * 1.25]} rot={0} s={Math.min(1, k) * 0.62} />)}
      <Panel pos={[SHOP[0] - 0.6, 3.15, SHOP[2] + 2.4]} rot={[0, 0.35, 0]} w={2.6} h={1.3} k={`stats${years}-${reviews}-${t >= a.facebook - 0.1}`} scale={pop(a.twenty - 0.2)}
        draw={(c, w, h) => { rr(c, 0, 0, w, h, 30, CARD); txt(c, `${years}`, 40, 130, 110, INK); txt(c, "YEARS", 40, 175, 30, "#7B8196"); txt(c, "★★★★★", 270, 90, 40, "#E8A33D"); txt(c, `${reviews} reviews`, 270, 140, 40, INK); if (t >= a.facebook - 0.1) { rr(c, 266, 170, 230, 50, 14, "#E7EEFF"); txt(c, "social page only", 280, 205, 24, "#3B5998", 800); } }} />

      <Person3D pos={[SHOP[0] + 2.4, 0, SHOP[2] + 3.4]} rot={-0.5} s={0.62 * pop(b.picture + 0.9)} shirt="#F2F2F0" overalls="#2F5D9E" cap="#2F5D9E" skin="#D9A07A" pose="wave" t={t} />
      <House pos={BURST} water={ramp(a.bursts - 0.1, a.bursts + 0.3) * (1 - ramp(b.answer + 1, b.answer + 1.5))} t={t} />
      <Panel pos={[BURST[0] + 0.4, 2.75, BURST[2] + 1.8]} rot={[0, 0.35, 0]} w={1.6} h={0.68} k="clock" scale={pop(b.burst + 0.6)} draw={(c, w, h) => { rr(c, 0, 0, w, h, 30, CARD); txt(c, "9:02 PM", w / 2, 108, 84, INK, 800, "center"); }} />
      <Person3D pos={[BURST[0] - 0.3, 0, BURST[2] + 2.9]} rot={0.35} s={0.85 * pop(b.burst + 0.4)} shirt="#E85D9A" pants="#3B4660" skin="#F1C7A5" hair="#5A3A26" bun pose={t >= a.asks - 0.4 ? "phone" : "shrug"} tool="phone" t={t} phase={1.3} />

      <Podium pos={POD} k={podK} hk={pop(a.isnt2 - 0.2)} you={you} rivalsH={ramp(a.compounds, a.crack)} youH={youRise} youPlace={youRise} />
      {/* pages each rival had */}
      {t >= a.read - 0.2 && t < b.pitch && [0, 1, 2].map((i) => Array.from({ length: [9, 7, 6][i] }, (_, j) => <mesh key={`${i}-${j}`} position={[POD[0] - 3.15 + i * 2.1, (2.6 - i * 0.5) * (1 + ramp(a.compounds, a.crack) * (0.5 - i * 0.1)) + 1.1 + j * 0.07 * pop(a.read - 0.2 + j * 0.04), POD[2] - 0.2]} castShadow><boxGeometry args={[0.9, 0.05, 1.2]} /><meshStandardMaterial color="#EFEFF4" /></mesh>))}
      <Spot position={[POD[0], 9, POD[2] + 6]} angle={0.6} penumbra={0.7} intensity={70} target={POD} castShadow />

      <Core pos={CORE} t={t} k={pop(b.reads + 0.4)} pages={corePages} />

      {/* his 2014 website: two lonely pages */}
      <group position={OLD} scale={pop(b.empty + 0.5)}>
        {[0, 1].map((i) => <Panel key={i} pos={[i * 0.5 - 0.25, 0.03 + i * 0.03, -i * 0.3]} rot={[-Math.PI / 2, 0, 0.2 - i * 0.3]} w={1.7} h={2.2} k={`old${i}`} backing={false}
          draw={(c, w, h) => { rr(c, 0, 0, w, h, 10, "#E8E2D2"); c.font = "700 40px Georgia"; c.fillStyle = "#7A7464"; c.fillText(i ? "Contact" : `~ ${you} ~`, 26, 70); c.font = "28px Georgia"; c.fillText("© 2014", 26, h - 30); for (let l = 0; l < 4; l++) rr(c, 26, 120 + l * 40, 200 - l * 30, 12, 4, "#C9C2AE"); }} />)}
        <Spot position={[0, 6, 2]} angle={0.35} penumbra={0.8} intensity={30 * (1 - ramp(a.barely, a.barely + 0.8) * 0.85)} target={OLD} castShadow />
      </group>

      {/* ads raining over the town */}
      {adsK > 0.01 && t < b.math + 1 && Array.from({ length: 14 }, (_, i) => {
        const q = Math.min(1, Math.max(0, adsK * 1.4 - i * 0.06));
        return q > 0 && <Panel key={i} pos={[SHOP[0] - 6 + (i % 5) * 3, 9 - q * 6 + Math.sin(t * 2 + i) * 0.2, SHOP[2] - 5 + Math.floor(i / 5) * 3.5]} rot={[-0.5, 0.3 + i * 0.4, 0]} w={1.4} h={0.9} k="ad" scale={q}
          draw={(c, w, h) => { rr(c, 0, 0, w, h, 20, CARD); txt(c, "SPONSORED", 24, 46, 26, "#E0A21A"); txt(c, "Fast plumbing!", 24, 100, 34, INK); rr(c, 24, 124, w - 48, 34, 10, "#E9ECF2"); }} />;
      })}

      <Cash pos={CASH} n={bills} />
      <Panel pos={[CASH[0], 3.5, CASH[2] - 1.2]} w={4.2} h={1.5} k={`m${money}-${t >= a.two}-${t >= a.week}`} scale={pop(b.math + 0.5)}
        draw={(c, w, h) => { rr(c, 0, 0, w, h, 40, CARD); txt(c, `$1,500 × ${t >= a.two - 0.1 ? "2" : "?"} × ${t >= a.week - 0.1 ? "52" : "?"}`, w / 2, 90, 64, "#7B8196", 800, "center"); txt(c, `$${money.toLocaleString("en-US")}`, w / 2, 230, 130, "#15925F", 900, "center"); }} />
      <Spot position={[CASH[0] + 2, 9, CASH[2] + 6]} angle={0.5} penumbra={0.7} intensity={60} target={CASH} castShadow />

      {/* compounding ring */}
      <group position={RING} scale={pop(b.loop + 0.4)}>
        <mesh><torusGeometry args={[3, 0.07, 16, 120]} /><meshStandardMaterial color={ACC} emissive={ACC} emissiveIntensity={1} /></mesh>
        {["Job", "Review", "Trust", "Recommended"].map((label, i) => {
          const ang = (i / 4) * Math.PI * 2 + t * 0.6;
          return (
            <group key={label} position={[Math.cos(ang) * 3, Math.sin(ang) * 3, 0]}>
              <mesh><sphereGeometry args={[0.32, 24, 24]} /><meshStandardMaterial color="#fff" emissive={ACC} emissiveIntensity={0.6} /></mesh>
              <Panel pos={[0, 0.7, 0]} w={1.7} h={0.45} k={`r${label}`} draw={(c, w, h) => { rr(c, 0, 0, w, h, 30, CARD); txt(c, label, w / 2, 62, 46, INK, 800, "center"); }} />
            </group>
          );
        })}
        <pointLight intensity={20} distance={12} color={ACC} />
      </group>

      {/* pitch: your website pages fly into a tall stack under your pillar + the assistant booking */}
      {t >= b.pitch && Array.from({ length: 12 }, (_, j) => { const q = ramp(a.build + j * 0.08, a.build + 0.6 + j * 0.08); return q > 0 && <mesh key={j} position={[POD[0] + 5.2, 0.05 + j * 0.08 * q + (1 - q) * 4, POD[2] + 1.6]} rotation={[0, j * 0.1, 0]} castShadow><boxGeometry args={[1.1, 0.06, 1.4]} /><meshStandardMaterial color="#F2F2F5" emissive={GREEN} emissiveIntensity={0.15 * q} /></mesh>; })}
      <Phone pos={[POD[0] + 3.6, 2.4, POD[2] + 3.2]} rot={[-0.1, -0.35, 0]} scale={pop(a.assistant - 0.2) * 0.62} k={`asst${t >= a.books - 0.1}`}
        draw={(c, w) => { c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, w, 1040); txt(c, "AI assistant · 9:02 PM", 34, 120, 28, ACC); rr(c, 30, 160, w - 60, 100, 26, "#EEF0F6"); txt(c, "Pipe burst! Need help tonight", 56, 222, 26, INK, 600); if (t >= a.books - 0.1) { rr(c, 30, 300, w - 60, 120, 26, "#E8FBF2", GREEN, 4); txt(c, "✓ Booked · 9:40 PM", 60, 375, 34, "#15925F"); } }} />
    </>
  );
};


/* light-theme caption: words appear as spoken, dark on light, key words in a purple pill */
const LightCaption: React.FC<{ words: { text: string; startMs: number; endMs: number }[]; until: number; hot: string[] }> = ({ words, until, hot }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  if (ms / 1000 >= until) return null;
  const chunks: number[][] = [];
  let cur: number[] = [];
  words.forEach((w, i) => { cur.push(i); if (/[.?!]$/.test(w.text.trim()) || (/,$/.test(w.text.trim()) && cur.length >= 3) || cur.length >= 6) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  const ci = chunks.findIndex((c, k) => ms >= words[c[0]].startMs - 60 && ms < (chunks[k + 1] ? words[chunks[k + 1][0]].startMs - 60 : words[c[c.length - 1]].endMs + 500));
  if (ci < 0) return null;
  const shown = chunks[ci].filter((i) => ms >= words[i].startMs - 60);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 200, textAlign: "center", fontFamily: "Inter", fontSize: 54, lineHeight: 1.3, fontWeight: 800, color: INK }}>
      {shown.map((i) => {
        const raw = words[i].text.trim();
        const key = raw.toLowerCase().replace(/[^\w$']/g, "");
        const isHot = hot.includes(key);
        const k = spring({ frame: frame - (words[i].startMs / 1000) * fps, fps, config: { damping: 14, stiffness: 260 } });
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 8px", color: isHot ? "#fff" : INK, background: isHot ? ACC : "rgba(255,255,255,0.82)", borderRadius: 14, padding: "2px 12px",
            boxShadow: "0 8px 20px rgba(28,33,51,0.12)", transform: `scale(${0.8 + 0.2 * Math.min(1, k)}) translateY(${(1 - Math.min(1, k)) * 12}px)` }}>{raw}</span>
        );
      })}
    </div>
  );
};

export const Doc3D: React.FC<Doc3DProps> = ({ total, beats: b, words, voice, music, sfx, you, endCard, width, height }) => {
  loadFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const w = wordAt(words);
  const a: Record<string, number> = {
    ask: w("ask"), town: w("town", b.hook), names: w("names"), isnt: w("isn't"),
    twenty: w("twenty"), four: w("four", b.picture), three: w("three", b.picture), facebook: w("facebook"),
    bursts: w("bursts"), asks: w("asks"), isnt2: w("isn't", b.answer), read: w("read", b.answer),
    service: w("service"), prices: w("prices"), reviews: w("reviews", b.reads), hours: w("hours"), read2: w("read", b.reads), list: w("list", b.reads),
    barely: w("barely"), buys: w("buys"), already: w("already"),
    fifteen: w("fifteen"), two: w("two", b.math), week: w("week"), year: w("year", b.math),
    compounds: w("compounds"), crack: w("crack"),
    build: w("build", b.pitch), list2: w("list", b.pitch), assistant: w("assistant"), books: w("books"), nine2: w("nine", b.pitch),
    plumbing: w("plumbing", b.cta), hvac: w("hvac"), roofing: w("roofing"),
  };
  const cardAt = total - 3.2;
  const endK = spring({ frame: frame - cardAt * fps, fps, config: { damping: 14, stiffness: 180 } });
  const vol = () => music?.volume ?? 0;

  return (
    <AbsoluteFill style={{ background: BG }}>
      <Soundtrack voice={voice} music={music} sfx={sfx} vol={vol} />
      <ThreeCanvas width={width} height={height} camera={{ fov: 42, near: 0.1, far: 300, position: [0, 2, 34] }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Scene a={a} b={b} total={total} you={you} />
      </ThreeCanvas>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(28,33,51,0.22) 100%)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.06 }}>
        <filter id="g3"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 7} /></filter>
        <rect width={1080} height={1920} filter="url(#g3)" />
      </svg>
      <LightCaption words={words} until={cardAt} hot={["chatgpt", "three", "isn't", "twenty", "four", "facebook", "bursts", "ai", "read", "reads", "list", "barely", "ads", "already", "fifteen", "year", "compounds", "crack", "sleek", "assistant", "send"]} />
      {t >= cardAt && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1180, transform: `translateY(${(1 - endK) * 600}px)`, opacity: Math.min(1, endK * 1.4), background: "#fff", borderRadius: 44, padding: "48px 40px", display: "flex", flexDirection: "column", alignItems: "center", boxShadow: "0 40px 90px rgba(28,33,51,0.3)" }}>
          <Img src={staticFile(endCard.logo)} style={{ width: 560 }} />
          <div style={{ marginTop: 18, fontFamily: "Inter", fontWeight: 600, fontSize: 32, color: "#5E5873", textAlign: "center" }}>{endCard.tagline}</div>
          <div style={{ marginTop: 28, padding: "22px 50px", borderRadius: 999, background: ACC, color: "#fff", fontFamily: "Inter", fontWeight: 800, fontSize: 48 }}>{endCard.cta}</div>
          <div style={{ marginTop: 20, fontFamily: "Inter", fontWeight: 600, fontSize: 28, color: "#8A84A3" }}>{endCard.handle}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
