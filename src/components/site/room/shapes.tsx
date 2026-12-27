import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type Position = [number, number, number];

interface BoxProps {
  size: Position;
  at?: Position;
  turn?: Position;
  material: THREE.Material;
  /** Corner radius for upholstery. Joinery leaves it out and gets a plain, cheap box. */
  soft?: number;
}

export function Box({ size, at, turn, material, soft = 0 }: BoxProps) {
  const [width, height, depth] = size;
  const geometry = useMemo(
    () =>
      soft
        ? new RoundedBoxGeometry(width, height, depth, soft > 0.02 ? 3 : 1, soft)
        : new THREE.BoxGeometry(width, height, depth),
    [width, height, depth, soft],
  );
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
  children: ReactNode;
}

/** One draw call for repeated parts: legs, shelves, books, leaves. */
export function Instances({ items, material, children }: InstancesProps) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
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
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} material={material} castShadow receiveShadow>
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
