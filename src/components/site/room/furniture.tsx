import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { CarvedGlobe, MushroomLamp, PampasVase, RubiksCube } from "./ornaments";
import { ROOM, TV, WINDOW } from "./layout";
import type { RoomMaterials } from "./materials";
import { createRandom } from "./random";
import { Box, Instances, OCCLUDER, Pad, UNOCCLUDED, type Placement, type Position, type Welt } from "./shapes";

interface PartProps {
  m: RoomMaterials;
}

const { width, depth, height, wall: thickness } = ROOM;

export function Floor({ m }: PartProps) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.floor} receiveShadow>
        <planeGeometry args={[width, depth]} />
      </mesh>
      <mesh position={[-thickness / 2, -0.081, -thickness / 2]} material={m.slab}>
        <boxGeometry args={[width + thickness, 0.16, depth + thickness]} />
      </mesh>
    </group>
  );
}

const SLAT_COUNT = 43;
const SLATS = { from: -0.72, to: -0.72 + SLAT_COUNT * 0.056 - 0.022, width: 0.034, pitch: 0.056 };
const slats: Placement[] = Array.from({ length: SLAT_COUNT }, (_, i) => ({
  at: [SLATS.from + i * SLATS.pitch + SLATS.width / 2, height / 2, -depth / 2 + 0.016],
}));

/** Walnut slats behind the TV. */
function SlatPanel({ m }: PartProps) {
  return (
    <>
      <Box size={[SLATS.to - SLATS.from, height, 0.008]} at={[(SLATS.from + SLATS.to) / 2, height / 2, -depth / 2 + 0.004]} material={m.cut} />
      <Instances items={slats} material={m.slats}>
        <boxGeometry args={[SLATS.width, height, 0.026]} />
      </Instances>
    </>
  );
}

function curtainGeometry(span: number, drop: number) {
  const geometry = new THREE.PlaneGeometry(span, drop, 64, 6);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const across = position.getX(i) / span;
    const down = 0.5 - position.getY(i) / drop;
    // Folds are tight at the rod and open out toward the floor.
    position.setZ(i, Math.sin(across * 44 + Math.sin(across * 9) * 0.8) * (0.018 + down * 0.012));
    position.setX(i, position.getX(i) * (0.86 + down * 0.18));
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function Curtains({ m }: PartProps) {
  const drop = 2.12;
  const geometry = useMemo(() => curtainGeometry(0.46, drop), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  // Far enough out for the deepest fold to clear the window sill.
  const x = -width / 2 + 0.062;
  const middle = (WINDOW.z0 + WINDOW.z1) / 2;
  return (
    <group>
      {[WINDOW.z0 - 0.1, WINDOW.z1 + 0.1].map((z) => (
        <group key={z} position={[x, 0.07 + drop / 2, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={geometry} material={m.linen} userData={UNOCCLUDED} castShadow receiveShadow />
          <mesh material={m.linen} userData={OCCLUDER} visible={false}>
            <boxGeometry args={[0.45, drop, 0.05]} />
          </mesh>
        </group>
      ))}
      <mesh position={[x, 0.09 + drop, middle]} rotation={[Math.PI / 2, 0, 0]} material={m.brass} castShadow>
        <cylinderGeometry args={[0.011, 0.011, 2.5, 12]} />
      </mesh>
    </group>
  );
}

export function Walls({ m }: PartProps) {
  const x = -width / 2 - thickness / 2;
  const back = -depth / 2;
  const front = depth / 2;
  const { z0, z1, y0, y1 } = WINDOW;
  const middle = (z0 + z1) / 2;
  const span = z1 - z0;
  return (
    <group>
      {/* Back wall */}
      <mesh position={[-thickness / 2, height / 2, back - thickness / 2]} material={m.wall} castShadow receiveShadow>
        <boxGeometry args={[width + thickness, height, thickness]} />
      </mesh>
      {/* Window wall, built around the opening */}
      <mesh position={[x, height / 2, (back + z0) / 2]} material={m.wall} castShadow receiveShadow>
        <boxGeometry args={[thickness, height, z0 - back]} />
      </mesh>
      <mesh position={[x, height / 2, (z1 + front) / 2]} material={m.wall} castShadow receiveShadow>
        <boxGeometry args={[thickness, height, front - z1]} />
      </mesh>
      <mesh position={[x, y0 / 2, middle]} material={m.wall} castShadow receiveShadow>
        <boxGeometry args={[thickness, y0, span]} />
      </mesh>
      <mesh position={[x, (y1 + height) / 2, middle]} material={m.wall} castShadow receiveShadow>
        <boxGeometry args={[thickness, height - y1, span]} />
      </mesh>
      {/* The section cut along the top of the walls, inked like a drawing */}
      <mesh position={[-thickness / 2, height + 0.004, back - thickness / 2]} material={m.cut}>
        <boxGeometry args={[width + thickness, 0.008, thickness]} />
      </mesh>
      <mesh position={[x, height + 0.004, 0]} material={m.cut}>
        <boxGeometry args={[thickness, 0.008, depth]} />
      </mesh>
      <SlatPanel m={m} />
      {/* Skirting */}
      <Box size={[SLATS.from + width / 2, 0.09, 0.016]} at={[(SLATS.from - width / 2) / 2, 0.045, back + 0.008]} material={m.trim} />
      <Box size={[width / 2 - SLATS.to, 0.09, 0.016]} at={[(SLATS.to + width / 2) / 2, 0.045, back + 0.008]} material={m.trim} />
      <Box size={[0.016, 0.09, depth]} at={[-width / 2 + 0.008, 0.045, 0]} material={m.trim} />
      {/* Window frame */}
      <Box size={[thickness + 0.02, 0.05, span]} at={[x, y0 + 0.025, middle]} material={m.trim} />
      <Box size={[thickness + 0.02, 0.05, span]} at={[x, y1 - 0.025, middle]} material={m.trim} />
      <Box size={[thickness + 0.02, y1 - y0, 0.05]} at={[x, (y0 + y1) / 2, z0 + 0.025]} material={m.trim} />
      <Box size={[thickness + 0.02, y1 - y0, 0.05]} at={[x, (y0 + y1) / 2, z1 - 0.025]} material={m.trim} />
      <Box size={[0.05, y1 - y0, 0.04]} at={[x, (y0 + y1) / 2, middle]} material={m.trim} />
      <Box size={[0.085, 0.03, span + 0.14]} at={[-width / 2 - 0.0175, y0 - 0.01, middle]} material={m.trim} />
    </group>
  );
}

/** Soft contact shadow, sized a little larger than the piece above it. */
function Contact({ m, size: [w, d] }: PartProps & { size: [number, number] }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0205, 0]} material={m.contact} userData={UNOCCLUDED} renderOrder={1}>
      <planeGeometry args={[w * 1.75, d * 1.75]} />
    </mesh>
  );
}

export function Rug({ m }: PartProps) {
  return (
    <mesh position={[-0.42, 0.009, 0.02]} material={m.rug} receiveShadow>
      <boxGeometry args={[2.5, 0.018, 1.95]} />
    </mesh>
  );
}

const sofaLegs: Placement[] = [-1, 1].flatMap((a) =>
  [-1, 1].map((b): Placement => ({ at: [a * 0.38, 0.06, b * 1.0] })),
);

/** Piping: around both faces of a seat, the front of a back cushion or an arm, and the seam of a pillow. */
const SEAT: Welt[] = [[1, 0.8], [1, -0.8]];
const BACK: Welt[] = [[0, 0.72]];
const ARM: Welt[] = [[0, 0.95]];
const PILLOW: Welt[] = [[0, 0]];
const LUMBAR: Welt[] = [[2, 0]];

export function Sofa({ m }: PartProps) {
  return (
    <group>
      <Contact m={m} size={[0.95, 2.25]} />
      <Instances items={sofaLegs} material={m.walnut}>
        <cylinderGeometry args={[0.024, 0.017, 0.12, 12]} />
      </Instances>
      <Pad size={[0.92, 0.2, 2.2]} at={[0, 0.22, 0]} material={m.sofa} />
      <Pad size={[0.22, 0.6, 2.2]} at={[-0.35, 0.48, 0]} material={m.sofa} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <Pad size={[0.92, 0.42, 0.18]} at={[0, 0.39, side * 1.01]} material={m.sofa} welts={ARM} />
          <Pad size={[0.74, 0.21, 0.92]} at={[0.09, 0.4, side * 0.457]} material={m.sofa} firm={5} welts={SEAT} />
          <Pad size={[0.25, 0.46, 0.91]} at={[-0.17, 0.66, side * 0.455]} turn={[0, 0, 0.16]} material={m.sofa} firm={4.2} welts={BACK} />
        </group>
      ))}
      <Pad firm={3.2} size={[0.19, 0.42, 0.42]} at={[0.04, 0.67, 0.66]} turn={[0.05, 0.25, 0.32]} material={m.cushion} welts={PILLOW} />
      <Pad firm={3.2} size={[0.17, 0.37, 0.37]} at={[0.06, 0.65, -0.68]} turn={[-0.04, -0.3, 0.34]} material={m.pillow} welts={PILLOW} />
    </group>
  );
}

const chairLegs: Placement[] = [-1, 1].flatMap((a) =>
  [-1, 1].map((b): Placement => ({ at: [a * 0.28, 0.1, b * 0.26], turn: [-b * 0.12, 0, a * 0.12] })),
);

export function Armchair({ m }: PartProps) {
  return (
    <group rotation={[0, -2.3, 0]}>
      <Contact m={m} size={[0.72, 0.7]} />
      <Instances items={chairLegs} material={m.walnut}>
        <cylinderGeometry args={[0.022, 0.014, 0.21, 12]} />
      </Instances>
      <Pad size={[0.76, 0.14, 0.72]} at={[0, 0.27, 0]} material={m.chair} />
      <Pad size={[0.58, 0.19, 0.64]} at={[0, 0.39, 0.05]} material={m.chair} firm={5} />
      <Pad size={[0.76, 0.6, 0.15]} at={[0, 0.58, -0.31]} turn={[-0.14, 0, 0]} material={m.chair} />
      <Pad size={[0.12, 0.32, 0.7]} at={[-0.33, 0.45, 0]} material={m.chair} />
      <Pad size={[0.12, 0.32, 0.7]} at={[0.33, 0.45, 0]} material={m.chair} />
      <Pad firm={3.2} size={[0.46, 0.33, 0.17]} at={[0, 0.58, -0.16]} turn={[-0.3, 0, 0.06]} material={m.sofa} welts={LUMBAR} />
    </group>
  );
}

/** Four legs splayed outward from under the top, each ending in a brass foot. */
const LEG = { lean: 0.2, height: 0.345, middle: 0.262 };
const onLegs = (y: number): Placement[] =>
  [0, 1, 2, 3].map((i) => {
    const heading = ((i + 0.5) * Math.PI) / 2;
    const out = LEG.middle + (LEG.height / 2 - y) * Math.tan(LEG.lean);
    return { at: [Math.sin(heading) * out, y, Math.cos(heading) * out], turn: [-LEG.lean, heading, 0] };
  });
const tableLegs = onLegs(LEG.height / 2);
const tableFeet = onLegs(0.034);

export function CoffeeTable({ m }: PartProps) {
  return (
    <group>
      <Contact m={m} size={[0.62, 0.62]} />
      <Instances items={tableLegs} material={m.oakUpright}>
        <cylinderGeometry args={[0.025, 0.013, LEG.height / Math.cos(LEG.lean), 16]} />
      </Instances>
      <Instances items={tableFeet} material={m.brass}>
        <cylinderGeometry args={[0.0165, 0.0145, 0.07, 16]} />
      </Instances>
      <mesh position={[0, 0.328, 0]} material={m.oak} castShadow receiveShadow>
        <cylinderGeometry args={[0.29, 0.27, 0.03, 48]} />
      </mesh>
      <mesh position={[0, 0.36, 0]} material={m.oak} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.405, 0.035, 56]} />
      </mesh>
      <Box size={[0.26, 0.026, 0.19]} at={[-0.1, 0.392, 0.08]} turn={[0, 0.4, 0]} material={m.cover} />
      <Box size={[0.22, 0.022, 0.16]} at={[-0.1, 0.416, 0.08]} turn={[0, 0.15, 0]} material={m.trim} />
      <mesh position={[0.16, 0.415, -0.1]} material={m.ceramic} castShadow>
        <cylinderGeometry args={[0.043, 0.034, 0.075, 24]} />
      </mesh>
    </group>
  );
}

export function MediaUnit({ m }: PartProps) {
  return (
    <group>
      <Contact m={m} size={[2.1, 0.5]} />
      <Box size={[2.1, 0.36, 0.42]} at={[0, 0.3, 0]} material={m.oak} />
      <Box size={[1.9, 0.12, 0.34]} at={[0, 0.06, -0.02]} material={m.metal} />
      {[-1, 0, 1].map((i) => (
        <group key={i}>
          <Box size={[0.675, 0.315, 0.018]} at={[i * 0.69, 0.3, 0.219]} material={m.oak} />
          <Box size={[0.16, 0.012, 0.016]} at={[i * 0.69, 0.425, 0.236]} material={m.brass} />
        </group>
      ))}
      <Box size={[0.8, 0.055, 0.09]} at={[0, 0.508, 0.06]} material={m.metal} />
      <PampasVase m={m} at={[-0.93, 0.48, 0]} />
      {[0, 1, 2].map((i) => (
        <Box key={i} size={[0.24 - i * 0.02, 0.03, 0.17]} at={[0.8, 0.496 + i * 0.031, 0.02]} turn={[0, i * 0.14, 0]} material={i === 1 ? m.cover : m.straw} />
      ))}
    </group>
  );
}

export function Television({ m, screen }: PartProps & { screen: THREE.Material }) {
  const [x, y, z] = TV.center;
  return (
    <group position={[x, y, z]}>
      <Box size={[TV.width + 0.035, TV.height + 0.035, 0.045]} at={[0, 0, -0.026]} material={m.metal} />
      <mesh material={screen}>
        <planeGeometry args={[TV.width, TV.height]} />
      </mesh>
    </group>
  );
}

const SHELF_HEIGHT = 1.95;
const SHELF_COUNT = 5;
const shelfBoards: Placement[] = Array.from({ length: SHELF_COUNT + 1 }, (_, i) => ({
  at: [0, 0.03 + (i * (SHELF_HEIGHT - 0.04)) / SHELF_COUNT, 0],
}));
/** Where things stand on a given shelf, counted from the floor. */
const shelfTop = (shelf: number) => 0.043 + (shelf * (SHELF_HEIGHT - 0.04)) / SHELF_COUNT;
const SHELF_LAMP: Position = [0.2, shelfTop(3), 0.02];
/** The bulb of the shelf lamp, from the middle of the bookshelf’s base. */
export const SHELF_BULB: Position = [SHELF_LAMP[0], SHELF_LAMP[1] + 0.15, SHELF_LAMP[2] + 0.09];
const bookColours = ["#2746c4", "#d8cfbd", "#c98f5f", "#39424a", "#a9b6a0", "#efece4", "#7a5236", "#8f9db3"];

const books: Placement[] = (() => {
  const random = createRandom(21);
  const result: Placement[] = [];
  for (let shelf = 0; shelf < SHELF_COUNT; shelf++) {
    const base = 0.045 + (shelf * (SHELF_HEIGHT - 0.04)) / SHELF_COUNT;
    const count = shelf === 2 ? 5 : 8 + Math.floor(random() * 4);
    let x = -0.35;
    for (let i = 0; i < count; i++) {
      const thick = 0.026 + random() * 0.03;
      const tall = 0.2 + random() * 0.1;
      if (x + thick > 0.34) break;
      result.push({
        at: [x + thick / 2, base + tall / 2, 0.015 + random() * 0.02],
        scale: [thick * 0.94, tall, 0.2],
        colour: bookColours[Math.floor(random() * bookColours.length)],
      });
      x += thick;
    }
  }
  return result;
})();

export function Bookshelf({ m }: PartProps) {
  return (
    <group>
      <Contact m={m} size={[0.8, 0.42]} />
      <Box size={[0.03, SHELF_HEIGHT, 0.32]} at={[-0.385, SHELF_HEIGHT / 2, 0]} material={m.oakUpright} />
      <Box size={[0.03, SHELF_HEIGHT, 0.32]} at={[0.385, SHELF_HEIGHT / 2, 0]} material={m.oakUpright} />
      <Box size={[0.76, SHELF_HEIGHT, 0.012]} at={[0, SHELF_HEIGHT / 2, -0.15]} material={m.oakUpright} />
      <Instances items={shelfBoards} material={m.oak}>
        <boxGeometry args={[0.75, 0.026, 0.31]} />
      </Instances>
      <Instances items={books} material={m.book}>
        <boxGeometry args={[1, 1, 1]} />
      </Instances>
      <RubiksCube m={m} at={[0.045, shelfTop(2), 0.05]} />
      <CarvedGlobe m={m} at={[0.24, shelfTop(2), 0.02]} />
      <MushroomLamp m={m} at={SHELF_LAMP} />
    </group>
  );
}

export const LAMP_HEAD_HEIGHT = 1.52;

export function FloorLamp({ m }: PartProps) {
  return (
    <group>
      <mesh position={[0, 0.015, 0]} material={m.metal} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.03, 36]} />
      </mesh>
      <mesh position={[0, 0.76, 0]} material={m.brass} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 1.5, 12]} />
      </mesh>
      <mesh position={[0, LAMP_HEAD_HEIGHT, 0]} material={m.shade}>
        <cylinderGeometry args={[0.15, 0.225, 0.3, 40, 1, true]} />
      </mesh>
      <sprite position={[0, LAMP_HEAD_HEIGHT, 0]} scale={2.1} material={m.halo} userData={UNOCCLUDED} />
    </group>
  );
}

const LEAF_COUNT = 24;
const leaves: Placement[] = [];
const stems: Placement[] = [];
{
  const random = createRandom(5);
  for (let i = 0; i < LEAF_COUNT; i++) {
    const heading = i * 2.399;
    const outer = i / LEAF_COUNT;
    const lean = 0.08 + outer * 0.62 + random() * 0.1;
    const length = 0.72 - outer * 0.42 + random() * 0.12;
    const along = (distance: number): [number, number, number] => [
      Math.sin(lean) * Math.sin(heading) * distance,
      0.3 + Math.cos(lean) * distance,
      Math.sin(lean) * Math.cos(heading) * distance,
    ];
    const size = 0.85 + random() * 0.35;
    stems.push({ at: along(length / 2), scale: [1, length, 1], turn: [lean, heading, 0] });
    leaves.push({
      at: along(length),
      scale: [size, size, size],
      turn: [lean + 0.25, heading, (random() - 0.5) * 0.5],
      colour: ["#ffffff", "#d3e6c4", "#b4cfae"][i % 3],
    });
  }
}

/** One blade: pointed at both ends, creased along the middle, arching over under its own weight. */
function leafGeometry() {
  const geometry = new THREE.PlaneGeometry(1, 1, 4, 9);
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const side = position.getX(i) * 2;
    const along = position.getY(i) + 0.5;
    const half = 0.082 * Math.pow(Math.sin(Math.PI * Math.min(1, along * 0.97 + 0.02)), 0.75);
    const arch = along * along * 0.17;
    position.setXYZ(i, side * half, along * 0.36 - arch * 0.35, arch + Math.abs(side) * half * 0.38);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function Plant({ m }: PartProps) {
  const leaf = useMemo(() => leafGeometry(), []);
  useEffect(() => () => leaf.dispose(), [leaf]);
  return (
    <group>
      <Contact m={m} size={[0.38, 0.38]} />
      <mesh position={[0, 0.16, 0]} material={m.ceramic} castShadow receiveShadow>
        <cylinderGeometry args={[0.19, 0.145, 0.32, 40]} />
      </mesh>
      <mesh position={[0, 0.321, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.soil}>
        <circleGeometry args={[0.17, 32]} />
      </mesh>
      <Instances items={stems} material={m.leaf}>
        <cylinderGeometry args={[0.005, 0.008, 1, 7]} />
      </Instances>
      <Instances items={leaves} material={m.leaf} geometry={leaf} />
    </group>
  );
}

export function WallArt({ m }: PartProps) {
  return (
    <group position={[-1.32, 1.5, -depth / 2 + 0.018]}>
      <Box size={[0.64, 0.86, 0.034]} material={m.walnut} />
      <mesh position={[0, 0, 0.019]} material={m.art} receiveShadow>
        <planeGeometry args={[0.57, 0.79]} />
      </mesh>
    </group>
  );
}
