import * as THREE from "three";
import { createRandom } from "./random";
import type { SofaId } from "./layout";

/**
 * Upholstery, painted by code. Each cloth is one tileable texture with three layers:
 * red is the height of the threads, green the tone of the yarn, blue the soft folds.
 */
type Cloth = (u: number, v: number, noise: () => number) => [height: number, tone: number];

/** How a cloth sits on the sofa. */
interface Finish {
  /** Tiles per metre. */
  repeats: number;
  /** Height of the threads, in metres. */
  depth: number;
  /** How far the yarn drifts from the dye colour. */
  tone: number;
  /** Height of the folds, in metres. */
  folds: number;
  /** Light caught by fibres standing on edge: strong on velvet, none on leather. */
  sheen: number;
  roughness: number;
}

export const FINISHES: Record<SofaId, Finish> = {
  blue: { repeats: 2.4, depth: 0.0016, tone: 0.75, folds: 0.02, sheen: 0.35, roughness: 0.96 },
  oat: { repeats: 2.8, depth: 0.0013, tone: 0.42, folds: 0.026, sheen: 0.12, roughness: 0.92 },
  moss: { repeats: 1.6, depth: 0.0004, tone: 0.5, folds: 0.024, sheen: 1, roughness: 0.8 },
  tan: { repeats: 2.6, depth: 0.0012, tone: 0.5, folds: 0.03, sheen: 0, roughness: 0.46 },
};

const SIZE = 256;
const TAU = Math.PI * 2;

/** Smooth noise that repeats every tile, with `cells` bumps across it. */
function softNoise(cells: number, seed: number, rows = cells) {
  const random = createRandom(seed);
  const grid = Float32Array.from({ length: cells * rows }, random);
  const ease = (t: number) => t * t * (3 - 2 * t);
  return (u: number, v: number) => {
    const [x, y] = [u * cells, v * rows];
    const [x0, y0] = [Math.floor(x), Math.floor(y)];
    const [fx, fy] = [ease(x - x0), ease(y - y0)];
    const at = (i: number, j: number) => grid[(j % rows) * cells + (i % cells)];
    const top = at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx;
    const bottom = at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx;
    return top * (1 - fy) + bottom * fy;
  };
}

/** Brushed wool: a soft twill, with pale and dark fibres spun together. */
function wool(): Cloth {
  const flecks = softNoise(64, 3, 40);
  const clouds = softNoise(9, 8);
  return (u, v, noise) => {
    const twill = Math.sin((u * 30 + v * 30) * TAU) * 0.16;
    const fleck = flecks(u, v);
    return [0.5 + twill + (fleck - 0.5) * 0.5 + (noise() - 0.5) * 0.3, 0.5 + (fleck - 0.5) * 0.85 + (clouds(u, v) - 0.5) * 0.3 + (noise() - 0.5) * 0.35];
  };
}

/** Linen: a plain weave whose yarns swell and thin along their length. */
function linen(): Cloth {
  const across = softNoise(5, 4, 64);
  const along = softNoise(64, 6, 5);
  return (u, v, noise) => {
    const weft = across(u, v);
    const warp = along(u, v);
    const over = Math.sin(u * TAU * 32) * Math.sin(v * TAU * 32);
    return [0.45 + over * 0.2 + (Math.max(weft, warp) - 0.5) * 0.6 + noise() * 0.1, 0.5 + (weft - 0.5) * 0.6 + (warp - 0.5) * 0.6 + (noise() - 0.5) * 0.15];
  };
}

/** Velvet: almost no relief, but the pile lies in different directions where hands have brushed it. */
function velvet(): Cloth {
  const strokes = softNoise(5, 12, 9);
  const small = softNoise(17, 14, 23);
  return (u, v, noise) => [0.5 + (noise() - 0.5) * 0.7, 0.5 + (strokes(u, v) - 0.5) * 0.75 + (small(u, v) - 0.5) * 0.35];
}

/** Leather: rounded pebbles with fine creases between them. */
function leather(): Cloth {
  const cells = 30;
  const random = createRandom(17);
  const points = Float32Array.from({ length: cells * cells * 2 }, random);
  const patina = softNoise(4, 19);
  return (u, v) => {
    const [x, y] = [u * cells, v * cells];
    const [cx, cy] = [Math.floor(x), Math.floor(y)];
    let near = 9;
    let next = 9;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cell = (((cy + j + cells) % cells) * cells + ((cx + i + cells) % cells)) * 2;
        const distance = Math.hypot(cx + i + points[cell] - x, cy + j + points[cell + 1] - y);
        if (distance < near) [near, next] = [distance, near];
        else if (distance < next) next = distance;
      }
    }
    const pebble = Math.min(1, (next - near) * 3);
    return [0.2 + pebble * 0.6, 0.32 + pebble * 0.2 + (patina(u, v) - 0.5) * 0.7];
  };
}

const CLOTHS: Record<SofaId, () => Cloth> = { blue: wool, oat: linen, moss: velvet, tan: leather };

/** Rows painted before handing the thread back. */
const ROWS = 16;
const pause = () => new Promise<void>((resolve) => setTimeout(resolve));

/** Weaves a few rows at a time, so the page stays responsive while it works. */
export async function weaveCloth(id: SofaId) {
  const cloth = CLOTHS[id]();
  const wide = softNoise(4, 23);
  const tight = softNoise(9, 29, 7);
  const noise = createRandom(11);
  const data = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) {
    if (y % ROWS === 0) await pause();
    for (let x = 0; x < SIZE; x++) {
      const [u, v] = [x / SIZE, y / SIZE];
      const [height, tone] = cloth(u, v, noise);
      const at = (y * SIZE + x) * 4;
      data[at] = height * 255;
      data[at + 1] = tone * 255;
      data[at + 2] = (wide(u, v) * 0.7 + tight(u, v) * 0.3) * 255;
      data[at + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, SIZE, SIZE);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}
