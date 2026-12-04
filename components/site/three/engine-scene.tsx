"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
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

/** Machinery paint: the raised surface colour lifted towards the text grey. */
const PAINT = blend(PALETTE.steel, PALETTE.mist, 0.32);
/** Crankcase interior and shadowed castings. */
const CASTING = blend(PALETTE.steel, PALETTE.abyss, 0.35);
/** Machined steel: crankshaft, rods, pistons, bolts. */
const MACHINED = blend(PALETTE.mist, PALETTE.foam, 0.55);
/** Insulation lagging on the hot side, warmed slightly by the accent. */
const LAGGING = blend(PALETTE.mist, PALETTE.bronze, 0.22);
const MOTE = blend(PALETTE.bronze, PALETTE.foam, 0.35);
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
/*  Procedural marine diesel: inline six, crank along X                        */
/* -------------------------------------------------------------------------- */

const CYLINDERS = 6;
/** Cylinder spacing along the crankshaft. */
const BAY = 0.62;
const CYL_X = Array.from({ length: CYLINDERS }, (_, i) => (i - (CYLINDERS - 1) / 2) * BAY);
/** Inline-six crank throws (firing order 1-5-3-6-2-4): pairs 1/6, 2/5, 3/4. */
const THROW = [0, 240, 120, 120, 240, 0].map((deg) => (deg * Math.PI) / 180);
const CRANK_R = 0.17;
const ROD_L = 0.6;
const BORE = 0.205;

const HALF_L = 1.95;
const DECK_Y = 0.55;
const BLOCK_H = 0.6;
const HEAD_Y = DECK_Y + BLOCK_H + 0.03;
const CASE_BOTTOM = -0.4;

/** Piston-pin height above the crank axis for crank angle `a`. */
const pinHeight = (a: number) => {
  const s = CRANK_R * Math.sin(a);
  return CRANK_R * Math.cos(a) + Math.sqrt(ROD_L * ROD_L - s * s);
};

/** Smoothstep of `x` between `a` and `b`. */
const ss = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function roundedRect(shape: THREE.Shape | THREE.Path, x0: number, y0: number, x1: number, y1: number, r: number) {
  shape.moveTo(x0 + r, y0);
  shape.lineTo(x1 - r, y0);
  shape.quadraticCurveTo(x1, y0, x1, y0 + r);
  shape.lineTo(x1, y1 - r);
  shape.quadraticCurveTo(x1, y1, x1 - r, y1);
  shape.lineTo(x0 + r, y1);
  shape.quadraticCurveTo(x0, y1, x0, y1 - r);
  shape.lineTo(x0, y0 + r);
  shape.quadraticCurveTo(x0, y0, x0 + r, y0);
}

const BEVEL = { bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 28 };

/** Cylinder block with six open bores, so the pistons show once the heads lift. */
function buildBlock(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  roundedRect(shape, -HALF_L, -0.5, HALF_L, 0.5, 0.06);
  for (const x of CYL_X) {
    const hole = new THREE.Path();
    hole.absarc(x, 0, BORE, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: BLOCK_H, ...BEVEL });
  // Shape plane XY -> XZ, extrusion -> +Y.
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, DECK_Y, 0);
  return geo;
}

/** Crankcase front wall with an inspection opening per bay. */
function buildCaseFront(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  roundedRect(shape, -HALF_L, CASE_BOTTOM, HALF_L, DECK_Y, 0.04);
  for (const x of CYL_X) {
    const hole = new THREE.Path();
    roundedRect(hole, x - 0.22, -0.28, x + 0.22, 0.42, 0.06);
    shape.holes.push(hole);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, ...BEVEL, bevelSize: 0.015, bevelThickness: 0.015 });
  geo.translate(0, 0, 0.42);
  return geo;
}

/** Exhaust gas pipe from the manifold's end into the turbine housing. */
function buildTurbinePipe(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.8, 1.3, -0.72),
    new THREE.Vector3(2.08, 1.3, -0.72),
    new THREE.Vector3(2.26, 1.33, -0.6),
    new THREE.Vector3(2.3, 1.38, -0.46),
  ]);
  return new THREE.TubeGeometry(curve, 32, 0.1, 20, false);
}

/** Compressor wheel: a hub with swept blades. */
function buildImpeller(): THREE.BufferGeometry[] {
  const hub = new THREE.ConeGeometry(0.06, 0.12, 20);
  hub.rotateZ(-Math.PI / 2);
  const blade = new THREE.BoxGeometry(0.1, 0.012, 0.13);
  return [hub, blade];
}

type Drive = { theta: number; e: number };

function useEngineParts() {
  const geo = useMemo(
    () => ({
      block: buildBlock(),
      caseFront: buildCaseFront(),
      caseBack: new RoundedBoxGeometry(2 * HALF_L, DECK_Y - CASE_BOTTOM, 0.07, 3, 0.02),
      caseEnd: new RoundedBoxGeometry(0.08, DECK_Y - CASE_BOTTOM, 0.98, 3, 0.02),
      sump: new RoundedBoxGeometry(3.86, 0.32, 1.02, 4, 0.06),
      foot: new RoundedBoxGeometry(4.1, 0.06, 1.42, 2, 0.02),
      head: new RoundedBoxGeometry(0.57, 0.26, 0.92, 3, 0.04),
      cover: new RoundedBoxGeometry(0.47, 0.15, 0.7, 4, 0.06),
      bolt: new THREE.CylinderGeometry(0.028, 0.028, 0.07, 10),
      door: new RoundedBoxGeometry(0.48, 0.74, 0.05, 3, 0.02),
      boss: new THREE.CylinderGeometry(0.06, 0.06, 0.05, 20).rotateX(Math.PI / 2),
      branch: new THREE.CylinderGeometry(0.07, 0.07, 0.18, 18).rotateX(Math.PI / 2),
      manifold: new THREE.CylinderGeometry(0.14, 0.14, 3.7, 28).rotateZ(Math.PI / 2),
      bellows: new THREE.TorusGeometry(0.15, 0.025, 10, 32).rotateY(Math.PI / 2),
      turbinePipe: buildTurbinePipe(),
      volute: new THREE.TorusGeometry(0.2, 0.11, 18, 40).rotateY(Math.PI / 2),
      voluteCore: new THREE.CylinderGeometry(0.2, 0.2, 0.2, 32).rotateZ(Math.PI / 2),
      bearing: new THREE.CylinderGeometry(0.1, 0.1, 0.24, 24).rotateZ(Math.PI / 2),
      compressor: new THREE.TorusGeometry(0.24, 0.12, 18, 40).rotateY(Math.PI / 2),
      compressorCore: new THREE.CylinderGeometry(0.24, 0.24, 0.22, 32).rotateZ(Math.PI / 2),
      inlet: new THREE.CylinderGeometry(0.17, 0.15, 0.22, 32, 1, true).rotateZ(Math.PI / 2),
      outlet: new THREE.CylinderGeometry(0.09, 0.09, 0.34, 20),
      flange: new THREE.CylinderGeometry(0.13, 0.13, 0.04, 24),
      impeller: buildImpeller(),
      intake: new RoundedBoxGeometry(3.5, 0.2, 0.2, 3, 0.06),
      pump: new THREE.CylinderGeometry(0.055, 0.055, 0.26, 16),
      pumpCap: new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16),
      shaft: new THREE.CylinderGeometry(0.085, 0.085, 4.3, 24).rotateZ(Math.PI / 2),
      web: new RoundedBoxGeometry(0.07, 0.42, 0.28, 2, 0.02),
      counterweight: new RoundedBoxGeometry(0.07, 0.16, 0.42, 2, 0.03),
      crankpin: new THREE.CylinderGeometry(0.08, 0.08, 0.2, 20).rotateZ(Math.PI / 2),
      rod: new RoundedBoxGeometry(0.06, ROD_L, 0.09, 2, 0.02),
      bigEnd: new THREE.CylinderGeometry(0.11, 0.11, 0.1, 24).rotateZ(Math.PI / 2),
      smallEnd: new THREE.CylinderGeometry(0.06, 0.06, 0.1, 18).rotateZ(Math.PI / 2),
      piston: new THREE.CylinderGeometry(0.19, 0.19, 0.3, 32),
      ring: new THREE.TorusGeometry(0.191, 0.008, 6, 40).rotateX(Math.PI / 2),
      flywheel: new THREE.CylinderGeometry(0.7, 0.7, 0.16, 64).rotateZ(Math.PI / 2),
      ringGear: new THREE.TorusGeometry(0.7, 0.035, 12, 72).rotateY(Math.PI / 2),
      damper: new THREE.CylinderGeometry(0.32, 0.32, 0.14, 48).rotateZ(Math.PI / 2),
      mark: new THREE.BoxGeometry(0.04, 0.12, 0.05),
    }),
    [],
  );

  const mat = useMemo(
    () => ({
      paint: new THREE.MeshPhysicalMaterial({
        color: PAINT,
        metalness: 0.45,
        roughness: 0.42,
        clearcoat: 0.6,
        clearcoatRoughness: 0.25,
        envMapIntensity: 1.1,
      }),
      casting: new THREE.MeshPhysicalMaterial({
        color: CASTING,
        metalness: 0.5,
        roughness: 0.55,
        envMapIntensity: 0.9,
        side: THREE.DoubleSide,
      }),
      machined: new THREE.MeshPhysicalMaterial({
        color: MACHINED,
        metalness: 1,
        roughness: 0.22,
        clearcoat: 0.4,
        clearcoatRoughness: 0.15,
        envMapIntensity: 1.3,
      }),
      bronze: new THREE.MeshPhysicalMaterial({
        color: PALETTE.bronze,
        metalness: 1,
        roughness: 0.26,
        clearcoat: 0.7,
        clearcoatRoughness: 0.12,
        envMapIntensity: 1.35,
        side: THREE.DoubleSide,
      }),
      lagging: new THREE.MeshPhysicalMaterial({
        color: LAGGING,
        metalness: 0.15,
        roughness: 0.78,
        envMapIntensity: 0.8,
      }),
    }),
    [],
  );

  useEffect(
    () => () => {
      for (const g of Object.values(geo)) {
        if (Array.isArray(g)) g.forEach((x) => x.dispose());
        else g.dispose();
      }
      for (const m of Object.values(mat)) m.dispose();
    },
    [geo, mat],
  );

  return { geo, mat };
}

/**
 * The engine. Static castings stay put; heads, rocker covers, crankcase doors,
 * manifold, turbo and flywheel slide out along their own axes as `drive.e`
 * goes from 0 to 1, so the hero opens into an exploded view of the internals.
 */
function Engine({ drive }: { drive: MutableRefObject<Drive> }) {
  const { geo, mat } = useEngineParts();

  const crank = useRef<THREE.Group>(null);
  const flywheel = useRef<THREE.Group>(null);
  const damper = useRef<THREE.Group>(null);
  const impeller = useRef<THREE.Group>(null);
  const heads = useRef<THREE.Group>(null);
  const covers = useRef<(THREE.Group | null)[]>([]);
  const doors = useRef<(THREE.Group | null)[]>([]);
  const hotSide = useRef<THREE.Group>(null);
  const intake = useRef<THREE.Group>(null);
  const pumps = useRef<THREE.Group>(null);
  const sump = useRef<THREE.Group>(null);
  const pistons = useRef<(THREE.Group | null)[]>([]);
  const rods = useRef<(THREE.Group | null)[]>([]);
  const glowCase = useRef<THREE.PointLight>(null);
  const glowBores = useRef<THREE.PointLight>(null);

  useFrame(() => {
    const { theta, e } = drive.current;

    if (crank.current) crank.current.rotation.x = theta;
    if (flywheel.current) {
      flywheel.current.rotation.x = theta;
      flywheel.current.position.x = -0.5 * ss(0.3, 1, e);
    }
    if (damper.current) {
      damper.current.rotation.x = theta;
      damper.current.position.x = 0.35 * ss(0.3, 1, e);
    }
    if (impeller.current) impeller.current.rotation.x = theta * 5;

    // Running gear: crankpin on its throw, piston on the bore axis, rod between.
    for (let i = 0; i < CYLINDERS; i++) {
      const a = theta + THROW[i];
      const cy = CRANK_R * Math.cos(a);
      const cz = CRANK_R * Math.sin(a);
      const h = pinHeight(a);
      const p = pistons.current[i];
      if (p) p.position.y = h;
      const r = rods.current[i];
      if (r) {
        r.position.set(CYL_X[i], (cy + h) / 2, cz / 2);
        r.rotation.x = Math.atan2(-cz, h - cy);
      }
    }

    const head = ss(0, 0.7, e);
    if (heads.current) heads.current.position.y = 0.62 * head;
    covers.current.forEach((c) => {
      if (c) c.position.y = 0.3 * ss(0.15, 0.85, e);
    });
    doors.current.forEach((d, i) => {
      if (!d) return;
      const k = ss(0.08 + i * 0.05, 0.6 + i * 0.05, e);
      d.position.z = 0.62 * k;
      d.rotation.y = -0.35 * k;
    });
    if (hotSide.current) {
      const k = ss(0.2, 0.9, e);
      hotSide.current.position.set(0.12 * k, 0.62 * head + 0.15 * k, -0.45 * k);
    }
    if (intake.current) {
      const k = ss(0.2, 0.85, e);
      intake.current.position.set(0, 0.15 * k, 0.45 * k);
    }
    if (pumps.current) pumps.current.position.z = 0.3 * ss(0.25, 0.9, e);
    if (sump.current) sump.current.position.y = -0.35 * ss(0.3, 1, e);

    if (glowCase.current) glowCase.current.intensity = 8 * ss(0.05, 0.6, e);
    if (glowBores.current) glowBores.current.intensity = 6 * head;
  });

  const bolts: [number, number][] = [
    [-0.22, -0.4],
    [0.22, -0.4],
    [-0.22, 0.4],
    [0.22, 0.4],
  ];

  return (
    <group>
      {/* Castings that never move. */}
      <mesh geometry={geo.block} material={mat.paint} />
      <mesh geometry={geo.caseFront} material={mat.paint} />
      <mesh geometry={geo.caseBack} material={mat.casting} position={[0, (DECK_Y + CASE_BOTTOM) / 2, -0.46]} />
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geo.caseEnd} material={mat.paint} position={[s * (HALF_L - 0.04), (DECK_Y + CASE_BOTTOM) / 2, 0]} />
      ))}

      <group ref={sump}>
        <mesh geometry={geo.sump} material={mat.casting} position={[0, CASE_BOTTOM - 0.16, 0]} />
        <mesh geometry={geo.foot} material={mat.paint} position={[0, CASE_BOTTOM - 0.35, 0]} />
        {[-1, 1].flatMap((s) =>
          Array.from({ length: 8 }, (_, k) => (
            <mesh
              key={`${s}-${k}`}
              geometry={geo.bolt}
              material={mat.machined}
              position={[-1.82 + k * 0.52, CASE_BOTTOM - 0.29, s * 0.62]}
            />
          )),
        )}
      </group>

      {/* Crankshaft, with counterweights opposite each throw. */}
      <group ref={crank}>
        <mesh geometry={geo.shaft} material={mat.machined} />
        {CYL_X.map((x, i) => (
          <group key={i} position={[x, 0, 0]} rotation={[THROW[i], 0, 0]}>
            {[-0.135, 0.135].map((dx) => (
              <group key={dx} position={[dx, 0, 0]}>
                <mesh geometry={geo.web} material={mat.machined} position={[0, 0.06, 0]} />
                <mesh geometry={geo.counterweight} material={mat.casting} position={[0, -0.16, 0]} />
              </group>
            ))}
            <mesh geometry={geo.crankpin} material={mat.machined} position={[0, CRANK_R, 0]} />
          </group>
        ))}
      </group>

      {/* Connecting rods (pivot at mid-length) and pistons. */}
      {CYL_X.map((x, i) => (
        <group key={i}>
          <group ref={(el) => void (rods.current[i] = el)} position={[x, 0.5, 0]}>
            <mesh geometry={geo.rod} material={mat.machined} />
            <mesh geometry={geo.bigEnd} material={mat.machined} position={[0, -ROD_L / 2, 0]} />
            <mesh geometry={geo.smallEnd} material={mat.machined} position={[0, ROD_L / 2, 0]} />
          </group>
          <group ref={(el) => void (pistons.current[i] = el)} position={[x, 0.7, 0]}>
            <mesh geometry={geo.piston} material={mat.machined} position={[0, 0.08, 0]} />
            {[0.18, 0.13].map((y) => (
              <mesh key={y} geometry={geo.ring} material={mat.casting} position={[0, y, 0]} />
            ))}
          </group>
        </group>
      ))}

      {/* Crankcase doors. */}
      {CYL_X.map((x, i) => (
        <group key={i} ref={(el) => void (doors.current[i] = el)}>
          <group position={[x, 0.07, 0.51]}>
            <mesh geometry={geo.door} material={mat.paint} />
            <mesh geometry={geo.boss} material={mat.bronze} position={[0, 0, 0.04]} />
          </group>
        </group>
      ))}

      {/* Cylinder heads with bolts and bronze rocker covers. */}
      <group ref={heads}>
        {CYL_X.map((x, i) => (
          <group key={i} position={[x, HEAD_Y, 0]}>
            <mesh geometry={geo.head} material={mat.paint} position={[0, 0.13, 0]} />
            {bolts.map(([bx, bz]) => (
              <mesh key={`${bx}${bz}`} geometry={geo.bolt} material={mat.machined} position={[bx, 0.29, bz]} />
            ))}
            <group ref={(el) => void (covers.current[i] = el)}>
              <mesh geometry={geo.cover} material={mat.bronze} position={[0, 0.34, 0]} />
            </group>
          </group>
        ))}
      </group>

      {/* Hot side: exhaust branches, lagged manifold and the turbocharger. */}
      <group ref={hotSide}>
        {CYL_X.map((x) => (
          <mesh key={x} geometry={geo.branch} material={mat.lagging} position={[x, 1.3, -0.55]} />
        ))}
        <mesh geometry={geo.manifold} material={mat.lagging} position={[0, 1.3, -0.72]} />
        {CYL_X.slice(1).map((x) => (
          <mesh key={x} geometry={geo.bellows} material={mat.machined} position={[x - BAY / 2, 1.3, -0.72]} />
        ))}
        <mesh geometry={geo.turbinePipe} material={mat.lagging} />
        <group position={[2.32, 1.38, -0.4]}>
          <mesh geometry={geo.volute} material={mat.lagging} />
          <mesh geometry={geo.voluteCore} material={mat.casting} />
          <mesh geometry={geo.bearing} material={mat.machined} position={[0.2, 0, 0]} />
          <mesh geometry={geo.compressor} material={mat.paint} position={[0.42, 0, 0]} />
          <mesh geometry={geo.compressorCore} material={mat.paint} position={[0.42, 0, 0]} />
          <mesh geometry={geo.inlet} material={mat.bronze} position={[0.62, 0, 0]} />
          <group ref={impeller} position={[0.62, 0, 0]}>
            <mesh geometry={geo.impeller[0]} material={mat.machined} />
            {Array.from({ length: 7 }, (_, k) => (
              <group key={k} rotation={[(k / 7) * Math.PI * 2, 0, 0]}>
                <mesh geometry={geo.impeller[1]} material={mat.machined} position={[0, 0, 0.09]} rotation={[0, 0.5, 0]} />
              </group>
            ))}
          </group>
          <mesh geometry={geo.outlet} material={mat.paint} position={[0.42, 0.42, 0]} />
          <mesh geometry={geo.flange} material={mat.bronze} position={[0.42, 0.6, 0]} />
        </group>
      </group>

      {/* Cold side: charge-air manifold and fuel pumps. */}
      <group ref={intake}>
        <mesh geometry={geo.intake} material={mat.paint} position={[0, 1.02, 0.63]} />
      </group>
      <group ref={pumps}>
        {CYL_X.map((x) => (
          <group key={x} position={[x + 0.16, 0.72, 0.6]}>
            <mesh geometry={geo.pump} material={mat.machined} />
            <mesh geometry={geo.pumpCap} material={mat.bronze} position={[0, 0.15, 0]} />
          </group>
        ))}
      </group>

      {/* Flywheel aft, torsional damper forward: both turn with the crank. */}
      <group position={[-HALF_L - 0.2, 0, 0]}>
        <group ref={flywheel}>
          <mesh geometry={geo.flywheel} material={mat.casting} />
          <mesh geometry={geo.ringGear} material={mat.bronze} />
          {Array.from({ length: 8 }, (_, k) => {
            const a = (k / 8) * Math.PI * 2;
            return (
              <mesh
                key={k}
                geometry={geo.bolt}
                material={mat.machined}
                position={[-0.1, Math.cos(a) * 0.3, Math.sin(a) * 0.3]}
                rotation={[0, 0, Math.PI / 2]}
              />
            );
          })}
          <mesh geometry={geo.mark} material={mat.bronze} position={[-0.07, 0.6, 0]} />
        </group>
      </group>
      <group position={[HALF_L + 0.12, 0, 0]}>
        <group ref={damper}>
          <mesh geometry={geo.damper} material={mat.paint} />
          <mesh geometry={geo.mark} material={mat.bronze} position={[0.06, 0.25, 0]} />
        </group>
      </group>

      {/* Work lights that come up as the engine opens. */}
      <pointLight ref={glowCase} position={[0, 0.05, 0.2]} intensity={0} distance={3.2} color={KEY_WARM} />
      <pointLight ref={glowBores} position={[0, 2.2, 0.4]} intensity={0} distance={3.5} color={SEA_RIM} />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Engine-room deck: a grating of points with an inspection sweep             */
/* -------------------------------------------------------------------------- */

const deckVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  varying float vFade;
  varying float vSweep;

  void main() {
    vec3 p = position;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float d = -mv.z;
    gl_PointSize = uSize / d;
    vFade = smoothstep(22.0, 5.0, d) * smoothstep(17.0, 6.0, length(p.xz));
    float front = mod(uTime * 1.8, 34.0) - 17.0;
    vSweep = exp(-pow((p.x - front) * 0.9, 2.0));
  }
`;

const deckFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uDeep;
  varying float vFade;
  varying float vSweep;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    float alpha = smoothstep(0.5, 0.1, r) * vFade * (0.3 + 0.7 * vSweep);
    gl_FragColor = vec4(mix(uDeep, uColor, 0.35 + 0.65 * vSweep), alpha);
    #include <colorspace_fragment>
  }
`;

function Deck({ density, reduced }: { density: number; reduced: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(40, 40, density - 1, density - 1);
    g.rotateX(-Math.PI / 2);
    return g;
  }, [density]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 6 },
      uSize: { value: 26 },
      uColor: { value: new THREE.Color(PALETTE.sea) },
      uDeep: { value: new THREE.Color(PALETTE.hull) },
    }),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uSize.value = 26 * state.viewport.dpr;
    if (!reduced) m.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points geometry={geometry} position={[0, -1.25, -3]} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={deckVertex}
        fragmentShader={deckFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/* -------------------------------------------------------------------------- */
/*  Heat motes drifting up off the engine                                      */
/* -------------------------------------------------------------------------- */

const moteVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uHeight;
  attribute float aSeed;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float rise = mod(p.y + uTime * (0.08 + 0.16 * aSeed), uHeight);
    p.y = rise - 1.2;
    p.x += sin(uTime * 0.4 + aSeed * 31.0) * 0.2;
    p.z += cos(uTime * 0.3 + aSeed * 17.0) * 0.14;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.4 + aSeed) / -mv.z;
    float t = rise / uHeight;
    vAlpha = smoothstep(0.0, 0.2, t) * smoothstep(1.0, 0.55, t) * (0.25 + 0.75 * aSeed);
  }
`;

const moteFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;

  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, r) * vAlpha);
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

function Motes({ count, reduced }: { count: number; reduced: boolean }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const height = 4.5;
  const geometry = useMemo(() => {
    const rand = mulberry32(1500);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 5;
      pos[i * 3 + 1] = rand() * height;
      pos[i * 3 + 2] = (rand() - 0.5) * 3;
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
      uSize: { value: 22 },
      uHeight: { value: height },
      uColor: { value: MOTE.clone() },
    }),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uSize.value = 22 * state.viewport.dpr;
    if (!reduced) m.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={moteVertex}
        fragmentShader={moteFragment}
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

// Yaw: turbo end swung toward the viewer, easing to a flatter side-on view.
const YAW_START = -0.78;
const YAW_END = -0.28;
const lerp = THREE.MathUtils.lerp;
/** Crank angle for the static pose: pistons at mixed heights. */
const STILL_THETA = 0.6;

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
  const motes = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const smooth = useRef({ p: 0, px: 0, py: 0 });
  const drive = useRef<Drive>({ theta: STILL_THETA, e: 0 });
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
    if (!g) return;
    const dt = Math.min(rawDelta, 1 / 20);
    const t = state.clock.elapsedTime;
    const sm = smooth.current;

    const p = reduced ? 0 : THREE.MathUtils.clamp(progress?.get() ?? 0, 0, 1);
    sm.p = reduced ? 0 : THREE.MathUtils.damp(sm.p, p, 3.5, dt);
    sm.px = THREE.MathUtils.damp(sm.px, pointer.current.x, 2.2, dt);
    sm.py = THREE.MathUtils.damp(sm.py, pointer.current.y, 2.2, dt);
    const e = sm.p * sm.p * (3 - 2 * sm.p); // smoothstep

    // Layout: right of the copy on wide screens, above it on phones.
    const baseX = compact ? 0 : 2.45;
    const baseY = compact ? 1.0 : 0.05;
    const scale = compact ? 0.4 : 0.5;

    g.scale.setScalar(lerp(scale, scale * (compact ? 0.92 : 1.02), e));
    g.position.x = lerp(baseX, compact ? -0.1 : 0.95, e);
    g.position.y = lerp(baseY, compact ? 0.45 : -0.3, e) + (reduced ? 0 : Math.sin(t * 0.8) * 0.03);
    g.rotation.y = lerp(YAW_START, YAW_END, e) + (reduced ? 0 : Math.sin(t * 0.3) * 0.05);
    g.rotation.x = lerp(0.3, 0.42, e) + (reduced ? 0 : Math.sin(t * 0.5 + 1) * 0.015);

    // Idle at a slow tick-over, run up as the engine opens.
    const d = drive.current;
    d.e = e;
    d.theta = reduced ? STILL_THETA : d.theta + (1.1 + e * 5.5) * dt;

    if (motes.current) motes.current.position.x = g.position.x;

    // Camera: dolly in with scroll, lean toward the pointer.
    const camera = state.camera;
    camera.position.x = sm.px * 0.4;
    camera.position.y = lerp(0.55, 0.4, e) - sm.py * 0.22;
    camera.position.z = lerp(compact ? 9.4 : 7.2, compact ? 9.2 : 6.6, e);
    target.set(g.position.x * 0.35, compact ? 0.35 : 0, 0);
    camera.lookAt(target);
  });

  return (
    <>
      <group ref={pose}>
        {/* Centre the engine's bulk on the pose origin. */}
        <group position={[-0.4, -0.4, 0]}>
          <Engine drive={drive} />
        </group>
      </group>
      <group ref={motes}>
        <Motes count={compact ? 24 : 54} reduced={reduced} />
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

export interface EngineSceneProps {
  /** Scroll progress through the hero, 0 to 1. Read every frame, never re-renders. */
  progress?: MotionValue<number>;
  /** False while the hero is offscreen: rendering pauses entirely. */
  active?: boolean;
  /** Static pose: no running gear, bob, scroll or parallax. */
  reducedMotion?: boolean;
  /** Narrow layout: engine sits above the copy, fewer points. */
  compact?: boolean;
  /** Called once the WebGL context exists. */
  onReady?: () => void;
}

export function EngineScene({
  progress,
  active = true,
  reducedMotion = false,
  compact = false,
  onReady,
}: EngineSceneProps) {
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
      <ambientLight intensity={0.16} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} color={KEY_WARM} />
      <directionalLight position={[-4, 1.5, -5]} intensity={3.2} color={SEA_RIM} />
      <pointLight position={[0, -1.4, 2]} intensity={5} distance={6} color={SEA_RIM} />
      <Studio />
      <Rig progress={progress} reduced={reducedMotion} compact={compact} />
      <Deck density={compact ? 70 : 110} reduced={reducedMotion} />
      {reducedMotion && <StaticKick />}
    </Canvas>
  );
}

export default EngineScene;
