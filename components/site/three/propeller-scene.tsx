"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import { PALETTE } from "../palette-colors";

/* -------------------------------------------------------------------------- */
/*  Colours: everything derives from the active palette                        */
/* -------------------------------------------------------------------------- */

/** Pure white, for specular highlights: deliberately not a palette colour. */
const WHITE = "#ffffff";

/** `from` blended towards `to` (t = 0 is `from`, t = 1 is `to`). */
const blend = (from: string, to: string, t: number) => new THREE.Color(from).lerp(new THREE.Color(to), t);

const BRONZE_HUB = blend(PALETTE.bronze, PALETTE.bronzeDeep, 0.3);
const SEA_SPRAY = blend(PALETTE.sea, PALETTE.foam, 0.55);
/** Warm key lights: the accent colour pushed towards white. */
const KEY_SOFT = blend(PALETTE.bronze, WHITE, 0.65);
const KEY_WARM = blend(PALETTE.bronze, WHITE, 0.55);
/**
 * Cool rim lights. A metal's reflections are multiplied by its own colour, so
 * a saturated accent lit by a saturated data colour turns muddy (orange under
 * cyan reads green). Pushing the light towards white keeps it a cool tint.
 */
const SEA_RIM = blend(PALETTE.sea, WHITE, 0.6);
const SEA_DEEP_FILL = SEA_RIM.clone().lerp(new THREE.Color(PALETTE.abyss), 0.6);

/* -------------------------------------------------------------------------- */
/*  Procedural propeller                                                       */
/* -------------------------------------------------------------------------- */

const BLADES = 5;
const ROOT_R = 0.3;
const TIP_R = 1.55;
const PITCH = 2.7;

/**
 * One blade as a closed helical surface. Each radial station is an airfoil-ish
 * section (flat face, cambered back) laid along the pitch helix, so the blade
 * twists naturally from steep at the root to flat at the tip. The chord follows
 * an elliptical outline (rounded tip) and the whole blade is skewed back and
 * raked aft like a real fixed-pitch marine propeller.
 */
function buildBlade(): THREE.BufferGeometry {
  const NR = 44;
  const NA = 36;
  const skew = 0.6;
  const rake = -0.2;
  const chordMax = 0.92;

  const positions = new Float32Array((NR + 1) * (NA + 1) * 3);
  let k = 0;
  for (let i = 0; i <= NR; i++) {
    // Denser stations toward the tip so the rounded outline stays smooth.
    const x = Math.sin((i / NR) * (Math.PI / 2));
    const r = ROOT_R + (TIP_R - ROOT_R) * x;
    const chord = chordMax * Math.sqrt(Math.max(0, 1 - x)) * (0.42 + 1.55 * x);
    const tMax = 0.1 * (1 - x) + 0.008;
    const phi = Math.atan(PITCH / (2 * Math.PI * r));
    const cosPhi = Math.cos(phi);
    const sinPhi = Math.sin(phi);
    const theta0 = skew * (x * x - 0.35 * x);
    const z0 = rake * x;

    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * Math.PI * 2;
      const u = (chord / 2) * Math.cos(a);
      const s = Math.sin(a);
      // Back is cambered, face nearly flat.
      const h = s >= 0 ? tMax * Math.pow(s, 1.35) : -tMax * 0.14 * Math.pow(-s, 1.35);
      const theta = theta0 + (u * cosPhi) / r;
      const tx = -Math.sin(theta);
      const ty = Math.cos(theta);
      positions[k++] = r * Math.cos(theta) - h * sinPhi * tx;
      positions[k++] = r * Math.sin(theta) - h * sinPhi * ty;
      positions[k++] = z0 + u * sinPhi + h * cosPhi;
    }
  }

  const indices: number[] = [];
  for (let i = 0; i < NR; i++) {
    for (let j = 0; j < NA; j++) {
      const a = i * (NA + 1) + j;
      const b = a + NA + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Boss with a cone fairing aft and a short shaft forward (lathed along Y). */
function buildHub(): THREE.LatheGeometry {
  const profile: [number, number][] = [
    [0.0, -1.08],
    [0.06, -1.06],
    [0.14, -1.0],
    [0.23, -0.9],
    [0.31, -0.76],
    [0.37, -0.6],
    [0.41, -0.45],
    [0.43, -0.34],
    [0.44, -0.3],
    [0.44, 0.3],
    [0.43, 0.36],
    [0.4, 0.44],
    [0.33, 0.5],
    [0.24, 0.54],
    [0.2, 0.56],
    [0.16, 0.6],
    [0.16, 0.9],
    [0.19, 0.94],
    [0.19, 1.04],
    [0.16, 1.08],
    [0.15, 4.5],
  ];
  return new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    72,
  );
}

function Propeller() {
  const blade = useMemo(() => buildBlade(), []);
  const hub = useMemo(() => buildHub(), []);
  const bronze = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: PALETTE.bronze,
        metalness: 1,
        roughness: 0.24,
        clearcoat: 0.7,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.35,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const bronzeHub = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: BRONZE_HUB,
        metalness: 1,
        roughness: 0.3,
        clearcoat: 0.5,
        clearcoatRoughness: 0.2,
        envMapIntensity: 1.2,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(
    () => () => {
      blade.dispose();
      hub.dispose();
      bronze.dispose();
      bronzeHub.dispose();
    },
    [blade, hub, bronze, bronzeHub],
  );

  return (
    <group>
      {/* Lathe runs along Y; turn it onto the shaft axis (Z). */}
      <mesh geometry={hub} material={bronzeHub} rotation={[Math.PI / 2, 0, 0]} />
      {Array.from({ length: BLADES }, (_, i) => (
        <mesh
          key={i}
          geometry={blade}
          material={bronze}
          rotation={[0, 0, (i / BLADES) * Math.PI * 2]}
        />
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Sea of points                                                              */
/* -------------------------------------------------------------------------- */

const seaVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  varying float vFade;
  varying float vCrest;

  void main() {
    vec3 p = position;
    float w = sin(p.x * 0.32 + uTime * 0.55) * 0.34
            + sin(p.z * 0.48 + uTime * 0.75) * 0.22
            + sin((p.x + p.z) * 0.9 + uTime * 1.25) * 0.08
            + sin(length(p.xz) * 0.62 - uTime * 0.9) * 0.12;
    p.y += w;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float d = -mv.z;
    gl_PointSize = uSize / d;
    vFade = smoothstep(24.0, 5.0, d);
    vCrest = smoothstep(-0.35, 0.55, w);
  }
`;

const seaFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uDeep;
  varying float vFade;
  varying float vCrest;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float alpha = smoothstep(0.5, 0.08, r) * vFade * (0.28 + 0.72 * vCrest);
    gl_FragColor = vec4(mix(uDeep, uColor, vCrest * vFade), alpha);
    #include <colorspace_fragment>
  }
`;

function Sea({ density, reduced }: { density: number; reduced: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(44, 44, density - 1, density - 1);
    g.rotateX(-Math.PI / 2);
    return g;
  }, [density]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 2 },
      uSize: { value: 30 },
      uColor: { value: new THREE.Color(PALETTE.sea) },
      uDeep: { value: new THREE.Color(PALETTE.hull) },
    }),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uSize.value = 30 * state.viewport.dpr;
    if (!reduced) m.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points geometry={geometry} position={[0, -2.1, -4]} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={seaVertex}
        fragmentShader={seaFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* -------------------------------------------------------------------------- */
/*  Rising bubbles                                                             */
/* -------------------------------------------------------------------------- */

const bubbleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uHeight;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float rise = mod(p.y + uTime * (0.18 + 0.32 * aSeed), uHeight);
    p.y = rise - 2.0;
    p.x += sin(uTime * 0.7 + aSeed * 31.0) * 0.14;
    p.z += cos(uTime * 0.5 + aSeed * 17.0) * 0.1;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.5 + aSeed) / -mv.z;
    float t = rise / uHeight;
    vAlpha = smoothstep(0.0, 0.15, t) * smoothstep(1.0, 0.6, t) * (0.35 + 0.65 * aSeed);
  }
`;

const bubbleFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    // Bright rim, soft core: reads as a bubble rather than a dot.
    float ring = smoothstep(0.5, 0.36, r) * (0.45 + 0.55 * smoothstep(0.18, 0.42, r));
    gl_FragColor = vec4(uColor, ring * vAlpha);
    #include <colorspace_fragment>
  }
`;

/** Small deterministic PRNG so geometry is pure and stable between renders. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Bubbles({ count, reduced }: { count: number; reduced: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const height = 5.5;
  const geometry = useMemo(() => {
    const rand = mulberry32(1500);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 5;
      pos[i * 3 + 1] = rand() * height;
      pos[i * 3 + 2] = (rand() - 0.5) * 3.5;
      seed[i] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 3 },
      uSize: { value: 40 },
      uHeight: { value: height },
      uColor: { value: SEA_SPRAY.clone() },
    }),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uSize.value = 40 * state.viewport.dpr;
    if (!reduced) m.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={bubbleVertex}
        fragmentShader={bubbleFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* -------------------------------------------------------------------------- */
/*  Rig: scroll, pointer parallax, idle motion                                 */
/* -------------------------------------------------------------------------- */

// Shaft yaw: 3/4 aft view (cone toward the viewer) to side profile.
const YAW_START = Math.PI - 0.72;
const YAW_END = Math.PI / 2 + 0.06;
const lerp = THREE.MathUtils.lerp;

function Rig({
  progress,
  reduced,
  compact,
}: {
  progress?: MotionValue<number>;
  reduced: boolean;
  compact: boolean;
}) {
  const pose = useRef<THREE.Group>(null);
  const spinner = useRef<THREE.Group>(null);
  const bubbles = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const smooth = useRef({ p: 0, px: 0, py: 0 });
  const target = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced]);

  useFrame((state, rawDelta) => {
    const g = pose.current;
    const s = spinner.current;
    if (!g || !s) return;
    const dt = Math.min(rawDelta, 1 / 20);
    const t = state.clock.elapsedTime;
    const sm = smooth.current;

    const p = reduced ? 0 : THREE.MathUtils.clamp(progress?.get() ?? 0, 0, 1);
    sm.p = reduced ? 0 : THREE.MathUtils.damp(sm.p, p, 3.5, dt);
    sm.px = THREE.MathUtils.damp(sm.px, pointer.current.x, 2.2, dt);
    sm.py = THREE.MathUtils.damp(sm.py, pointer.current.y, 2.2, dt);
    const e = sm.p * sm.p * (3 - 2 * sm.p); // smoothstep

    // Layout: right of the copy on wide screens, above it on phones.
    const baseX = compact ? 0 : 1.7;
    const baseY = compact ? 1.05 : 0.2;
    const scale = compact ? 0.6 : 1;

    g.scale.setScalar(lerp(scale, scale * 1.08, e));
    g.position.x = lerp(baseX, compact ? 0 : 0.6, e);
    g.position.y = lerp(baseY, compact ? 0.55 : 0.1, e) + (reduced ? 0 : Math.sin(t * 0.8) * 0.07);
    g.rotation.y = lerp(YAW_START, YAW_END, e) + (reduced ? 0 : Math.sin(t * 0.35) * 0.04);
    g.rotation.x = lerp(0.2, 0.03, e) + (reduced ? 0 : Math.sin(t * 0.6 + 1) * 0.025);
    g.rotation.z = reduced ? 0.02 : Math.sin(t * 0.5) * 0.02;

    if (reduced) {
      s.rotation.z = 0.35;
    } else {
      s.rotation.z -= (0.22 + e * 3.4) * dt;
    }

    if (bubbles.current) {
      bubbles.current.position.x = g.position.x;
    }

    // Camera: dolly in with scroll, lean toward the pointer.
    const camera = state.camera;
    const camZ = lerp(compact ? 9.4 : 7.2, compact ? 7.6 : 5.6, e);
    camera.position.x = sm.px * 0.4;
    camera.position.y = lerp(0.55, 0.25, e) - sm.py * 0.22;
    camera.position.z = camZ;
    target.set(g.position.x * 0.35, compact ? 0.35 : 0, 0);
    camera.lookAt(target);
  });

  return (
    <>
      <group ref={pose}>
        <group ref={spinner}>
          <Propeller />
        </group>
      </group>
      <group ref={bubbles}>
        <Bubbles count={compact ? 26 : 60} reduced={reduced} />
      </group>
    </>
  );
}

/** Lighting studio rendered once into the env map: reads as polished metal. */
function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={2.6} color={KEY_SOFT} scale={[12, 3, 1]} position={[0, 6, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={2.4} color={SEA_RIM} scale={[3, 9, 1]} position={[-6, 0.5, -1]} rotation-y={Math.PI / 2} />
      <Lightformer form="ring" intensity={3} color={KEY_WARM} scale={2.5} position={[5, 2.5, 5]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={1.2} color={WHITE} scale={[10, 0.35, 1]} position={[0, 1.2, 6]} />
      <Lightformer form="rect" intensity={0.8} color={WHITE} scale={[10, 0.25, 1]} position={[0, -0.6, 6]} />
      <Lightformer form="rect" intensity={1.4} color={SEA_DEEP_FILL} scale={[14, 4, 1]} position={[0, -5, 0]} rotation-x={-Math.PI / 2} />
    </Environment>
  );
}

/** Requests a few frames on demand so the static pose settles (env map, resize). */
function StaticKick() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    const ids = [60, 250, 800].map((ms) => window.setTimeout(() => invalidate(), ms));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, [invalidate]);
  return null;
}

/* -------------------------------------------------------------------------- */
/*  Canvas                                                                     */
/* -------------------------------------------------------------------------- */

export interface PropellerSceneProps {
  /** Scroll progress through the hero, 0 to 1. Read every frame, never re-renders. */
  progress?: MotionValue<number>;
  /** False while the hero is offscreen: rendering pauses entirely. */
  active?: boolean;
  /** Static pose: no spin, bob, scroll or parallax. */
  reducedMotion?: boolean;
  /** Narrow layout: propeller sits above the copy, fewer points. */
  compact?: boolean;
  /** Called once the WebGL context exists. */
  onReady?: () => void;
}

export function PropellerScene({
  progress,
  active = true,
  reducedMotion = false,
  compact = false,
  onReady,
}: PropellerSceneProps) {
  const frameloop = !active ? "never" : reducedMotion ? "demand" : "always";

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={frameloop}
      camera={{ fov: 32, position: [0, 0.55, 7.2], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        onReady?.();
      }}
      style={{ background: "transparent" }}
    >
      <fog attach="fog" args={[PALETTE.abyss, 8, 24]} />
      <ambientLight intensity={0.12} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} color={KEY_WARM} />
      <directionalLight position={[-4, 1.5, -5]} intensity={3.2} color={SEA_RIM} />
      <pointLight position={[0, -1.6, 1.5]} intensity={6} distance={6} color={SEA_RIM} />
      <Studio />
      <Rig progress={progress} reduced={reducedMotion} compact={compact} />
      <Sea density={compact ? 80 : 120} reduced={reducedMotion} />
      {reducedMotion && <StaticKick />}
    </Canvas>
  );
}

export default PropellerScene;
