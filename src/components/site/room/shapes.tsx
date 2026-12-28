import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type Position = [number, number, number];

interface BoxProps {
  size: Position;
  at?: Position;
  turn?: Position;
  material: THREE.Material;
}

/** Objects with this in userData are seen but do not shade their surroundings. */
export const UNOCCLUDED = { unoccluded: true };
/** Invisible stand-ins that only the occlusion pass sees, for shapes too fine for it. */
export const OCCLUDER = { occluder: true };

/** Joinery: a plain box. */

export function Box({ size, at, turn, material }: BoxProps) {
  const [width, height, depth] = size;
  return (
    <mesh material={material} position={at} rotation={turn} castShadow receiveShadow>
      <boxGeometry args={[width, height, depth]} />
    </mesh>
  );
}

const PAD_STEPS = 9;

/**
 * Upholstery: a superellipsoid, so faces swell the way stuffing does instead of staying flat.
 * `firm` sets how boxy it is: about 3.5 for a loose cushion, 9 or more for a tight frame.
 */
function padGeometry([width, height, depth]: Position, firm: number) {
  const geometry = new THREE.BoxGeometry(2, 2, 2, PAD_STEPS, PAD_STEPS, PAD_STEPS);
  const { position, normal } = geometry.attributes;
  const p = new THREE.Vector3();
  // Spread the grid toward the edges, where the shape curves most.
  const spread = (t: number) => Math.sin((t * Math.PI) / 2);
  const slope = (t: number, half: number) => (Math.sign(t) * Math.pow(Math.abs(t), firm - 1)) / half;
  for (let i = 0; i < position.count; i++) {
    p.set(spread(position.getX(i)), spread(position.getY(i)), spread(position.getZ(i)));
    const reach = Math.pow(Math.abs(p.x) ** firm + Math.abs(p.y) ** firm + Math.abs(p.z) ** firm, 1 / firm);
    p.divideScalar(reach);
    position.setXYZ(i, (p.x * width) / 2, (p.y * height) / 2, (p.z * depth) / 2);
    p.set(slope(p.x, width), slope(p.y, height), slope(p.z, depth)).normalize();
    normal.setXYZ(i, p.x, p.y, p.z);
  }
  return geometry;
}

/** Piping sewn around a pad: across which axis, and how far along it from the middle (-1 to 1). */
export type Welt = [axis: 0 | 1 | 2, level: number];

function weltGeometry(size: Position, firm: number, [axis, level]: Welt) {
  const ring = Math.pow(1 - Math.abs(level) ** firm, 1 / firm);
  const [a, b] = [(axis + 1) % 3, (axis + 2) % 3];
  const points = Array.from({ length: 56 }, (_, i) => {
    const angle = (i / 56) * Math.PI * 2;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    const reach = ring / Math.pow(Math.abs(c) ** firm + Math.abs(s) ** firm, 1 / firm);
    const point: Position = [0, 0, 0];
    point[axis] = (level * size[axis]) / 2;
    point[a] = (c * reach * size[a]) / 2;
    point[b] = (s * reach * size[b]) / 2;
    return new THREE.Vector3(...point);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, true), 72, 0.0105, 6, true);
}

/** One geometry for the pad and its piping, so the stitching adds no draw calls. */
function sewnGeometry(size: Position, firm: number, welts: Welt[]) {
  const parts = [padGeometry(size, firm), ...welts.map((welt) => weltGeometry(size, firm, welt))];
  const sewn = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return sewn;
}

const PLAIN: Welt[] = [];

/** `welts` must be a constant: a new array on every render would rebuild the geometry. */
export function Pad({ size, at, turn, material, firm = 9, welts = PLAIN }: BoxProps & { firm?: number; welts?: Welt[] }) {
  const [width, height, depth] = size;
  const geometry = useMemo(() => sewnGeometry([width, height, depth], firm, welts), [width, height, depth, firm, welts]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={material} position={at} rotation={turn} castShadow receiveShadow />;
}

export interface Placement {
  at: Position;
  scale?: Position;
  turn?: Position;
  colour?: string;
}

interface InstancesProps {
  items: Placement[];
  material: THREE.Material;
  /** Either a ready geometry or a geometry element as the child. */
  geometry?: THREE.BufferGeometry;
  children?: ReactNode;
}

/** One draw call for repeated parts: legs, shelves, books, leaves. */
export function Instances({ items, material, geometry, children }: InstancesProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    dummy.rotation.order = "YXZ"; // turn = lean, then heading
    const colour = new THREE.Color();
    items.forEach((item, index) => {
      dummy.position.set(...item.at);
      dummy.scale.set(...(item.scale ?? [1, 1, 1]));
      dummy.rotation.set(...(item.turn ?? [0, 0, 0]));
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      if (item.colour) mesh.setColorAt(index, colour.set(item.colour));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, items.length]} material={material} castShadow receiveShadow>
      {children}
    </instancedMesh>
  );
}

/** Seconds since the intro began. Shared by everything that moves in it. */
export type IntroClock = { current: number };

const landing = (t: number) => 1 - Math.pow(1 - t, 3) * (1 + 1.9 * t);

/** Lowers its contents into the room at `delay` seconds, settling slightly past the floor line. */
export function Drop({ clock, delay, children }: { clock: IntroClock; delay: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const t = THREE.MathUtils.clamp((clock.current - delay) / 0.6, 0, 1);
    group.visible = t > 0;
    group.position.y = (1 - landing(t)) * 1.5;
    group.scale.setScalar(0.86 + 0.14 * Math.min(1, t * 2));
  });
  return <group ref={ref}>{children}</group>;
}
