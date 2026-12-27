/**
 * The room's dimensions and framing, in metres. Plain data with no Three.js import,
 * so the server-rendered floor plan and the WebGL scene are drawn from the same numbers.
 */
export const ROOM = { width: 5.2, depth: 4.4, height: 2.5, wall: 0.12 } as const;
export const GRID = 0.25;

export type Vec3 = readonly [number, number, number];

/** Opening view. `aspect` is the narrowest frame that still fits the whole room. */
export const HOME_VIEW = {
  position: [6.9, 5.3, 8.6] as Vec3,
  target: [0.02, 0.72, 0] as Vec3,
  fov: 27,
  aspect: 1.32,
} as const;

/** The TV shares the clips' 960 x 516 shape, so its screen can hand over to the page's video. */
export const CLIP_ASPECT = 960 / 516;
export const TV = {
  center: [0.55, 1.36, -ROOM.depth / 2 + 0.075] as Vec3,
  width: 1.62,
  height: 1.62 / CLIP_ASPECT,
} as const;

export const WINDOW = { z0: -0.95, z1: 0.75, y0: 0.95, y1: 2.05 } as const;

export type PieceId = "armchair" | "table";
export type Spot = readonly [x: number, z: number];
export type Spots = Record<PieceId, Spot>;

interface Footprint {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
}

export const PIECES: Record<PieceId, { label: string; halfX: number; halfZ: number; start: Spot }> = {
  armchair: { label: "Armchair", halfX: 0.44, halfZ: 0.44, start: [1.25, 0.75] },
  table: { label: "Coffee table", halfX: 0.42, halfZ: 0.42, start: [-0.5, 0] },
};
export const PIECE_IDS: PieceId[] = ["armchair", "table"];
export const START_SPOTS: Spots = { armchair: PIECES.armchair.start, table: PIECES.table.start };

export const FIXED: Record<"sofa" | "media" | "shelf" | "lamp" | "plant", Footprint> = {
  sofa: { x: -2.05, z: -0.1, halfX: 0.47, halfZ: 1.12 },
  media: { x: 0.55, z: -1.95, halfX: 1.05, halfZ: 0.22 },
  shelf: { x: 2.13, z: -2.01, halfX: 0.4, halfZ: 0.17 },
  lamp: { x: -2.15, z: -1.72, halfX: 0.2, halfZ: 0.2 },
  plant: { x: -2.1, z: 1.65, halfX: 0.24, halfZ: 0.24 },
};

const overlaps = (a: Footprint, b: Footprint) =>
  Math.abs(a.x - b.x) < a.halfX + b.halfX - 0.001 && Math.abs(a.z - b.z) < a.halfZ + b.halfZ - 0.001;

export const snap = (value: number) => Math.round(value / GRID) * GRID;

function fits(id: PieceId, [x, z]: Spot, spots: Spots): boolean {
  const { halfX, halfZ } = PIECES[id];
  const piece = { x, z, halfX, halfZ };
  if (Math.abs(x) + halfX > ROOM.width / 2 || Math.abs(z) + halfZ > ROOM.depth / 2) return false;
  if (Object.values(FIXED).some((fixed) => overlaps(piece, fixed))) return false;
  return PIECE_IDS.every((other) => {
    if (other === id) return true;
    const [ox, oz] = spots[other];
    return !overlaps(piece, { x: ox, z: oz, halfX: PIECES[other].halfX, halfZ: PIECES[other].halfZ });
  });
}

/** Snaps to the grid and slides along obstacles. Returns the same object when nothing moves. */
export function placePiece(spots: Spots, id: PieceId, x: number, z: number): Spots {
  const [fromX, fromZ] = spots[id];
  const options: Spot[] = [
    [snap(x), snap(z)],
    [snap(x), fromZ],
    [fromX, snap(z)],
  ];
  const spot = options.find((option) => fits(id, option, spots));
  if (!spot || (spot[0] === fromX && spot[1] === fromZ)) return spots;
  return { ...spots, [id]: spot };
}

export const WALL_COLOURS = [
  { id: "plaster", label: "Plaster", hex: "#e4e1d8" },
  { id: "sage", label: "Sage", hex: "#a9b6a0" },
  { id: "clay", label: "Clay", hex: "#c99a80" },
  { id: "slate", label: "Slate", hex: "#66788a" },
] as const;

export const SOFA_FABRICS = [
  { id: "blue", label: "Blue wool", hex: "#2746c4", leather: false },
  { id: "oat", label: "Oat linen", hex: "#cfc5b2", leather: false },
  { id: "moss", label: "Moss velvet", hex: "#56683f", leather: false },
  { id: "tan", label: "Tan leather", hex: "#9c5f36", leather: true },
] as const;

export type WallId = (typeof WALL_COLOURS)[number]["id"];
export type SofaId = (typeof SOFA_FABRICS)[number]["id"];
