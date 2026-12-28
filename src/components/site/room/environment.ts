import * as THREE from "three";
import { PIECES, ROOM, TV } from "./layout";
import type { Theme } from "../hooks";

type Vector = [number, number, number];

/** A surface that emits `strength` times white. Above 1 is what makes the capture high dynamic range. */
const emitter = (colour: string, strength: number, side: THREE.Side = THREE.DoubleSide) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(strength), side });

/**
 * The room's own light, as a stand-in for a photographed HDRI: the window, sky, lamp and TV sit
 * where they do in the scene, so reflections and bounced light agree with the visible sources.
 */
function lightStage(theme: Theme) {
  const scene = new THREE.Scene();
  const day = theme === "day";
  const [lampX, lampZ] = PIECES.lamp.start;
  // Faces in order: right, left, ceiling, floor, front, back.
  const faces = day
    ? [emitter("#eef2ff", 0.9), emitter("#d9d6cf", 0.5), emitter("#e6eeff", 1.5), emitter("#b98455", 0.45), emitter("#f3f1ec", 0.8), emitter("#efe6d8", 0.75)]
    : [emitter("#32406b", 0.12), emitter("#6b4c33", 0.16), emitter("#2a3252", 0.1), emitter("#7a4c2a", 0.22), emitter("#3d4a78", 0.14), emitter("#7a5638", 0.2)];
  faces.forEach((face) => (face.side = THREE.BackSide));
  scene.add(new THREE.Mesh(new THREE.BoxGeometry(ROOM.width + 1, 4, ROOM.depth + 2), faces).translateY(1.6));

  const panel = (width: number, height: number, at: Vector, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    mesh.position.set(...at);
    mesh.lookAt(0, 1, 0);
    scene.add(mesh);
  };
  if (day) {
    panel(1.6, 1.3, [-ROOM.width / 2, 1.5, 0], emitter("#fff3df", 14));
    panel(1, 1, [-2.4, 3.3, 0.9], emitter("#ffe6c2", 26));
  } else {
    panel(1.6, 1.3, [-ROOM.width / 2, 1.5, 0], emitter("#7f9bff", 0.7));
    panel(0.5, 0.5, [lampX, 1.6, lampZ], emitter("#ffad62", 26));
    panel(1.8, 1.8, [lampX - 0.2, 1.6, lampZ - 0.3], emitter("#c9803f", 1.1));
    panel(TV.width, TV.height, TV.center as Vector, emitter("#6f8bff", 2.4));
    panel(3, 1.6, [2.4, 2.6, 2.6], emitter("#7d92d6", 0.35));
  }
  return scene;
}

/** Filters the light stage for every roughness, ready to use as `scene.environment`. */
export function captureEnvironment(gl: THREE.WebGLRenderer, theme: Theme) {
  const generator = new THREE.PMREMGenerator(gl);
  const stage = lightStage(theme);
  const target = generator.fromScene(stage, 0.02, 0.05, 20, { position: new THREE.Vector3(0, 1, 0) });
  generator.dispose();
  stage.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    [object.material].flat().forEach((material: THREE.Material) => material.dispose());
  });
  return target;
}
