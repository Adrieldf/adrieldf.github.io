import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { RoomMaterials } from "./materials";
import { createRandom } from "./random";
import { Instances, type Placement, UNOCCLUDED } from "./shapes";

type Spot = [x: number, y: number, z: number];
type PartProps = { m: RoomMaterials; at: Spot };

interface Pot {
  /** Outline from the base up, as [radius, height]. */
  outline: [number, number][];
  /** Vertical ribs around the body, how deep they are, and how far they twist per metre of height. */
  ribs: number;
  depth: number;
  twist: number;
  /** Heights between which the ribs exist; they fade out toward both. */
  ribbed: [number, number];
  /** Below this height the clay is left bare. */
  glazeFrom: number;
}

const GLAZE = new THREE.Color("#e4d9c3");
const GROOVE = new THREE.Color("#a98f6d");
const CLAY = new THREE.Color("#8f5f42");

/** Thrown and carved pottery: a turned outline with ribs, and glaze that pools darker in the grooves. */
function potGeometry({ outline, ribs, depth, twist, ribbed, glazeFrom }: Pot) {
  const turns = ribs * 6;
  const curve = new THREE.SplineCurve(outline.map(([r, y]) => new THREE.Vector2(r, y)));
  const geometry = new THREE.LatheGeometry(curve.getPoints(36), turns);
  const { position, normal } = geometry.attributes;
  const colours = new Float32Array(position.count * 3);
  const colour = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    const along = THREE.MathUtils.clamp((y - ribbed[0]) / (ribbed[1] - ribbed[0]), 0, 1);
    const fade = Math.min(1, Math.sin(along * Math.PI) * 2.2);
    const groove = (1 - Math.abs(Math.sin((Math.atan2(z, x) + y * twist) * ribs * 0.5))) ** 2 * fade;
    const scale = 1 - groove * depth;
    position.setXYZ(i, x * scale, y, z * scale);
    if (y < glazeFrom) colour.copy(CLAY);
    else colour.copy(GLAZE).lerp(GROOVE, groove);
    colour.toArray(colours, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  geometry.computeVertexNormals();
  // The first and last columns meet, so share their normals to hide the seam.
  const column = position.count / (turns + 1);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (let i = 0; i < column; i++) {
    const last = turns * column + i;
    a.fromBufferAttribute(normal, i).add(b.fromBufferAttribute(normal, last)).normalize();
    normal.setXYZ(i, a.x, a.y, a.z);
    normal.setXYZ(last, a.x, a.y, a.z);
  }
  return geometry;
}

/** One pampas plume: fine blades around a stem, longest in the middle. */
function plumeGeometry() {
  const random = createRandom(9);
  const points: number[] = [];
  const normals: number[] = [];
  const blades = 110;
  const length = 0.2;
  for (let i = 0; i < blades; i++) {
    const t = i / blades;
    const angle = i * 2.399;
    const reach = (0.012 + Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.12)) * 0.022) * (0.75 + random() * 0.5);
    const rise = 0.03 + random() * 0.02;
    const y = (t - 0.5) * length;
    const [out, side] = [Math.cos(angle), Math.sin(angle)];
    const half = 0.0045;
    points.push(-side * half, y, out * half, side * half, y, -out * half, out * reach, y + rise, side * reach);
    for (let corner = 0; corner < 3; corner++) normals.push(out * 0.9, 0.44, side * 0.9);
  }
  return new THREE.BufferGeometry()
    .setAttribute("position", new THREE.Float32BufferAttribute(points, 3))
    .setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3))
    .setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(blades * 6), 2));
}

function usePart(create: () => THREE.BufferGeometry) {
  const geometry = useMemo(() => create(), [create]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

const createVase = () =>
  potGeometry({
    outline: [[0.001, 0], [0.052, 0.001], [0.066, 0.02], [0.094, 0.07], [0.098, 0.105], [0.078, 0.148], [0.043, 0.178], [0.033, 0.198], [0.036, 0.22], [0.045, 0.232], [0.041, 0.234], [0.03, 0.215], [0.026, 0.18]],
    ribs: 18,
    depth: 0.075,
    twist: 0,
    ribbed: [0.03, 0.18],
    glazeFrom: 0.024,
  });

const createGlobe = () =>
  potGeometry({
    outline: [[0.001, 0], [0.03, 0.004], [0.062, 0.027], [0.082, 0.062], [0.085, 0.085], [0.081, 0.11], [0.06, 0.145], [0.032, 0.161], [0.022, 0.164], [0.018, 0.158], [0.014, 0.13]],
    ribs: 14,
    depth: 0.13,
    twist: 9,
    ribbed: [0.004, 0.16],
    glazeFrom: 0,
  });

const stems: Placement[] = [];
const plumes: Placement[] = [];
for (let i = 0; i < 7; i++) {
  const heading = i * 2.399 + 0.3;
  const lean = 0.08 + (i % 3) * 0.1;
  const height = 0.44 + ((i * 5) % 7) * 0.018;
  const along = (distance: number): Spot => [
    Math.sin(lean) * Math.sin(heading) * distance,
    0.17 + Math.cos(lean) * distance,
    Math.sin(lean) * Math.cos(heading) * distance,
  ];
  stems.push({ at: along(height / 2), scale: [1, height, 1], turn: [lean, heading, 0] });
  plumes.push({ at: along(height), turn: [lean, heading, 0], colour: ["#ffffff", "#e6d2b4", "#f6e6cf"][i % 3] });
}

/** A fluted stoneware vase, bare clay at the foot, holding dried pampas grass. */
export function PampasVase({ m, at }: PartProps) {
  const vase = usePart(createVase);
  const plume = usePart(plumeGeometry);
  return (
    <group position={at}>
      <mesh geometry={vase} material={m.stoneware} castShadow receiveShadow />
      <Instances items={stems} material={m.straw}>
        <cylinderGeometry args={[0.0022, 0.0028, 1, 6]} />
      </Instances>
      <Instances items={plumes} material={m.straw} geometry={plume} />
    </group>
  );
}

/** Height of the bulb inside the mushroom lamp. */
const BULB = 0.17;

function createDome() {
  // From the rim up over the crown, with the lip turned slightly inward.
  const profile = [[0.074, 0], [0.081, 0.008], [0.08, 0.026], [0.07, 0.048], [0.05, 0.066], [0.025, 0.075], [0, 0.077]];
  return new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 36);
}

/** A little mushroom lamp: opal glass on a turned brass stem. */
export function MushroomLamp({ m, at }: PartProps) {
  const dome = usePart(createDome);
  return (
    <group position={at}>
      <mesh position={[0, 0.007, 0]} material={m.brass} castShadow receiveShadow>
        <cylinderGeometry args={[0.044, 0.05, 0.014, 32]} />
      </mesh>
      <mesh position={[0, 0.08, 0]} material={m.brass} castShadow>
        <cylinderGeometry args={[0.009, 0.014, 0.14, 16]} />
      </mesh>
      <mesh geometry={dome} position={[0, BULB - 0.03, 0]} material={m.shade} />
      <sprite position={[0, BULB, 0]} scale={0.62} material={m.halo} userData={UNOCCLUDED} />
    </group>
  );
}

/** A small carved globe on a brass ring. */
export function CarvedGlobe({ m, at }: PartProps) {
  const globe = usePart(createGlobe);
  return (
    <group position={at}>
      <mesh position={[0, 0.009, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.brass} castShadow>
        <torusGeometry args={[0.044, 0.008, 10, 32]} />
      </mesh>
      <mesh geometry={globe} position={[0, 0.009, 0]} material={m.stoneware} castShadow receiveShadow />
    </group>
  );
}

const CUBE = 0.09;
const CELL = CUBE / 3;
/** Standard colours, one per side, because this one is solved. */
const CUBE_SIDES: { colour: string; place: (a: number, b: number) => Spot; size: Spot }[] = (() => {
  const face = CUBE / 2;
  const wide = CELL * 0.86;
  const thin = 0.003;
  return [
    { colour: "#f4f4f0", place: (a, b) => [a, face, b], size: [wide, thin, wide] },
    { colour: "#f2c417", place: (a, b) => [a, -face, b], size: [wide, thin, wide] },
    { colour: "#0f9b4c", place: (a, b) => [a, b, face], size: [wide, wide, thin] },
    { colour: "#1450c8", place: (a, b) => [a, b, -face], size: [wide, wide, thin] },
    { colour: "#c41e2c", place: (a, b) => [face, a, b], size: [thin, wide, wide] },
    { colour: "#f06a12", place: (a, b) => [-face, a, b], size: [thin, wide, wide] },
  ];
})();
const stickers: Placement[] = CUBE_SIDES.flatMap(({ colour, place, size }) =>
  Array.from({ length: 9 }, (_, i): Placement => ({
    at: place(((i % 3) - 1) * CELL, (Math.floor(i / 3) - 1) * CELL),
    scale: size,
    colour,
  })),
);

export function RubiksCube({ m, at: [x, y, z] }: PartProps) {
  return (
    <group position={[x, y + CUBE / 2 + 0.001, z]} rotation={[0, 0.12, 0]}>
      <mesh material={m.cut} castShadow receiveShadow>
        <boxGeometry args={[CUBE, CUBE, CUBE]} />
      </mesh>
      <Instances items={stickers} material={m.book}>
        <boxGeometry args={[1, 1, 1]} />
      </Instances>
    </group>
  );
}
