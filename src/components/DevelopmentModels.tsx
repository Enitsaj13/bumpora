import { useMemo } from "react";
import * as THREE from "three";
import type { DevelopmentStage } from "../lib/development-stage";

const sphere = new THREE.SphereGeometry(1, 32, 24);

function Shape({
  position,
  scale,
  rotation,
  color = "#e2a98e",
}: {
  position: [number, number, number];
  scale: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
}) {
  return (
    <mesh
      position={position}
      scale={scale}
      rotation={rotation}
      geometry={sphere}
    >
      <meshPhysicalMaterial
        color={color}
        roughness={0.56}
        metalness={0}
        clearcoat={0.2}
      />
    </mesh>
  );
}
function Limb({
  points,
  radius = 0.12,
}: {
  points: [number, number, number][];
  radius?: number;
}) {
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
    [points],
  );
  return (
    <mesh>
      <tubeGeometry args={[curve, 32, radius, 12, false]} />
      <meshPhysicalMaterial color="#dda185" roughness={0.58} />
    </mesh>
  );
}
type Point = [number, number, number];

function CellMembrane({ radius = 1 }: { radius?: number }) {
  return (
    <mesh geometry={sphere} scale={radius} renderOrder={1}>
      <meshPhysicalMaterial
        color="#efab96"
        transparent
        opacity={0.19}
        depthWrite={false}
        roughness={0.31}
      />
    </mesh>
  );
}

function CellDivision() {
  return (
    <group rotation={[0.12, -0.25, 0.2]}>
      <CellMembrane radius={1.13} />
      <Shape
        position={[-0.46, 0, 0]}
        scale={[0.56, 0.72, 0.69]}
        color="#eeae95"
      />
      <Shape
        position={[0.46, 0, 0]}
        scale={[0.56, 0.72, 0.69]}
        color="#edbd9c"
      />
      <Shape
        position={[-0.49, 0.08, 0.59]}
        scale={[0.15, 0.17, 0.09]}
        color="#aa6a87"
      />
      <Shape
        position={[0.49, -0.08, 0.59]}
        scale={[0.15, 0.17, 0.09]}
        color="#aa6a87"
      />
    </group>
  );
}

const blastocystSurface = Array.from({ length: 32 }, (_, index): Point => {
  const y = 1 - (2 * (index + 0.5)) / 32;
  const distance = Math.sqrt(1 - y * y);
  const angle = index * Math.PI * (3 - Math.sqrt(5));
  return [distance * Math.cos(angle), y, distance * Math.sin(angle)];
});
const innerCellCluster: Point[] = [
  [-0.43, -0.41, 0.3],
  [-0.18, -0.42, 0.36],
  [-0.5, -0.18, 0.29],
  [-0.24, -0.17, 0.41],
  [-0.39, 0.02, 0.25],
  [-0.53, -0.28, 0.06],
];

function ImplantationStage() {
  return (
    <group>
      <CellMembrane radius={1.17} />
      {blastocystSurface.map((position, index) => (
        <Shape
          key={index}
          position={position}
          scale={[0.18, 0.18, 0.18]}
          color="#e7a48f"
        />
      ))}
      {innerCellCluster.map((position, index) => (
        <Shape
          key={index}
          position={position}
          scale={[0.22, 0.22, 0.23]}
          color="#ca8090"
        />
      ))}
    </group>
  );
}

function EarlyLayers() {
  return (
    <group rotation={[0.28, -0.16, -0.14]}>
      <Shape
        position={[0, -0.36, 0]}
        scale={[1.22, 0.27, 0.78]}
        color="#d99181"
      />
      <Shape
        position={[0, -0.02, 0]}
        scale={[1.15, 0.25, 0.73]}
        color="#f0b683"
      />
      <Shape
        position={[0, 0.32, 0]}
        scale={[1.07, 0.22, 0.66]}
        color="#ca7b91"
      />
    </group>
  );
}

function Embryo({ developed }: { developed: boolean }) {
  return (
    <group rotation={[0, -0.26, -0.31]}>
      <Limb
        points={[
          [-0.43, 0.63, 0],
          [-0.58, 0.14, 0],
          [-0.46, -0.43, 0.05],
          [-0.05, -0.76, 0.06],
          [0.39, -0.69, 0.06],
        ]}
        radius={developed ? 0.27 : 0.23}
      />
      <Shape
        position={[-0.28, 0.53, 0]}
        scale={developed ? [0.58, 0.62, 0.5] : [0.45, 0.54, 0.44]}
        rotation={[0, 0, 0.2]}
      />
      <Shape
        position={[0.33, -0.65, 0.06]}
        scale={[0.3, 0.17, 0.21]}
        rotation={[0, 0, 0.31]}
      />
      <Shape position={[-0.36, 0.04, 0.15]} scale={[0.29, 0.38, 0.31]} />
      {developed ? (
        <>
          <Shape position={[0.11, 0.39, 0.14]} scale={[0.25, 0.26, 0.25]} />
          <Shape
            position={[0.05, 0.55, 0.4]}
            scale={[0.065, 0.077, 0.03]}
            color="#9d6574"
          />
          <Limb
            points={[
              [-0.35, 0.03, 0.34],
              [-0.02, -0.12, 0.48],
              [0.13, 0.07, 0.42],
            ]}
            radius={0.082}
          />
          <Shape
            position={[0.15, 0.09, 0.41]}
            scale={[0.13, 0.082, 0.065]}
            rotation={[0, 0, 0.37]}
          />
          <Limb
            points={[
              [-0.09, -0.62, 0.21],
              [0.26, -0.48, 0.3],
              [0.28, -0.31, 0.26],
            ]}
            radius={0.1}
          />
          <Shape position={[0.23, -0.29, 0.26]} scale={[0.14, 0.075, 0.084]} />
        </>
      ) : (
        <>
          <Limb
            points={[
              [-0.66, 0.71, 0.19],
              [-0.72, 0.16, 0.22],
              [-0.58, -0.45, 0.22],
              [-0.12, -0.84, 0.14],
            ]}
            radius={0.056}
          />
          <Shape
            position={[-0.18, -0.03, 0.26]}
            scale={[0.2, 0.12, 0.13]}
            color="#d79989"
          />
        </>
      )}
    </group>
  );
}

type FetalPose = {
  head: Point;
  headScale: Point;
  chest: Point;
  chestScale: Point;
  pelvis: Point;
  pelvisScale: Point;
  arm: Point[];
  leg: Point[];
  armWidth: number;
  legWidth: number;
  tilt: number;
};

const fetalPoses: Record<
  "early-fetus" | "mid-fetus" | "late-fetus" | "near-term",
  FetalPose
> = {
  "early-fetus": {
    head: [-0.34, 0.76, 0],
    headScale: [0.49, 0.55, 0.47],
    chest: [-0.28, 0, 0],
    chestScale: [0.38, 0.62, 0.37],
    pelvis: [-0.04, -0.5, 0],
    pelvisScale: [0.35, 0.32, 0.32],
    arm: [
      [-0.37, 0.24, 0.29],
      [0.06, -0.16, 0.44],
      [0.29, 0.16, 0.39],
    ],
    leg: [
      [-0.08, -0.49, 0.24],
      [0.47, -0.46, 0.4],
      [0.54, -0.92, 0.45],
      [0.2, -1.01, 0.49],
    ],
    armWidth: 0.09,
    legWidth: 0.14,
    tilt: -0.13,
  },
  "mid-fetus": {
    head: [-0.39, 0.68, 0],
    headScale: [0.45, 0.48, 0.44],
    chest: [-0.29, -0.06, 0],
    chestScale: [0.43, 0.6, 0.4],
    pelvis: [-0.04, -0.53, 0],
    pelvisScale: [0.44, 0.37, 0.37],
    arm: [
      [-0.4, 0.21, 0.31],
      [0.24, -0.03, 0.48],
      [0.3, 0.24, 0.51],
      [0.06, 0.42, 0.43],
    ],
    leg: [
      [0.05, -0.58, 0.24],
      [0.61, -0.48, 0.39],
      [0.55, -0.86, 0.49],
      [0.17, -0.94, 0.51],
    ],
    armWidth: 0.108,
    legWidth: 0.172,
    tilt: -0.31,
  },
  "late-fetus": {
    head: [-0.43, 0.66, 0],
    headScale: [0.47, 0.48, 0.47],
    chest: [-0.28, -0.1, 0],
    chestScale: [0.47, 0.61, 0.45],
    pelvis: [0.02, -0.55, 0.02],
    pelvisScale: [0.49, 0.39, 0.43],
    arm: [
      [-0.42, 0.17, 0.37],
      [0.19, -0.12, 0.52],
      [0.27, 0.18, 0.55],
      [0.11, 0.34, 0.5],
    ],
    leg: [
      [0.09, -0.59, 0.29],
      [0.64, -0.42, 0.47],
      [0.43, -0.81, 0.6],
      [0.09, -0.82, 0.57],
    ],
    armWidth: 0.133,
    legWidth: 0.205,
    tilt: -0.44,
  },
  "near-term": {
    head: [-0.43, 0.66, 0],
    headScale: [0.46, 0.47, 0.48],
    chest: [-0.27, -0.11, 0],
    chestScale: [0.52, 0.61, 0.48],
    pelvis: [0.08, -0.57, 0.02],
    pelvisScale: [0.52, 0.4, 0.47],
    arm: [
      [-0.43, 0.18, 0.37],
      [0.25, -0.04, 0.56],
      [0.22, 0.28, 0.62],
      [0.0, 0.4, 0.55],
    ],
    leg: [
      [0.13, -0.59, 0.32],
      [0.69, -0.31, 0.51],
      [0.39, -0.67, 0.61],
      [0.08, -0.7, 0.59],
    ],
    armWidth: 0.145,
    legWidth: 0.22,
    tilt: 2.8,
  },
};

function FetalModel({ pose }: { pose: FetalPose }) {
  const {
    head,
    headScale,
    chest,
    chestScale,
    pelvis,
    pelvisScale,
    arm,
    leg,
    armWidth,
    legWidth,
    tilt,
  } = pose;
  const [hx, hy] = head;
  const face = hx + headScale[0];
  const mirror = (points: Point[]): Point[] =>
    points.map(([x, y, z]) => [x - 0.08, y + 0.06, -z * 0.83]);
  const palm = arm[arm.length - 1];
  const foot = leg[leg.length - 1];
  return (
    <group rotation={[0, -0.26, tilt]}>
      <Limb points={mirror(leg)} radius={legWidth * 0.82} />
      <Shape
        position={mirror([foot])[0]}
        scale={[legWidth, legWidth * 0.55, legWidth * 0.68]}
      />
      <Limb points={mirror(arm)} radius={armWidth * 0.85} />
      <Shape
        position={mirror([palm])[0]}
        scale={[armWidth, armWidth, armWidth * 0.78]}
      />
      <Shape position={pelvis} scale={pelvisScale} />
      <Shape position={chest} scale={chestScale} rotation={[0, 0, -0.28]} />
      <Shape position={[hx + 0.1, hy - 0.39, 0]} scale={[0.27, 0.28, 0.3]} />
      <Shape position={head} scale={headScale} />
      <Shape
        position={[face - 0.11, hy - 0.18, 0.05]}
        scale={[0.21, 0.24, 0.32]}
      />
      <Shape
        position={[face + 0.075, hy - 0.07, 0.16]}
        scale={[0.093, 0.09, 0.105]}
      />
      <Shape
        position={[hx - 0.17, hy - 0.15, headScale[2] - 0.015]}
        scale={[0.115, 0.16, 0.055]}
        color="#d99c80"
      />
      <Shape
        position={[hx - 0.17, hy - 0.14, headScale[2] + 0.03]}
        scale={[0.055, 0.087, 0.023]}
        color="#b87964"
      />
      <mesh
        position={[face - 0.05, hy + 0.03, 0.32]}
        rotation={[0.04, 0.77, -0.23]}
      >
        <torusGeometry args={[0.092, 0.009, 8, 20, Math.PI * 0.88]} />
        <meshStandardMaterial color="#a16b59" />
      </mesh>
      <Limb points={leg} radius={legWidth} />
      <Shape
        position={foot}
        scale={[legWidth * 1.24, legWidth * 0.59, legWidth * 0.67]}
        rotation={[0, 0, -0.18]}
      />
      <Limb points={arm} radius={armWidth} />
      <Shape
        position={palm}
        scale={[armWidth * 1.16, armWidth * 1.08, armWidth * 0.79]}
      />
    </group>
  );
}

export function DevelopmentModel({
  stage,
}: {
  stage: Exclude<DevelopmentStage, "carnegie-23">;
}) {
  switch (stage) {
    case "cells":
      return <CellDivision />;
    case "implantation":
      return <ImplantationStage />;
    case "layers":
      return <EarlyLayers />;
    case "early-embryo":
      return <Embryo developed={false} />;
    case "late-embryo":
      return <Embryo developed />;
    default:
      return <FetalModel pose={fetalPoses[stage]} />;
  }
}
