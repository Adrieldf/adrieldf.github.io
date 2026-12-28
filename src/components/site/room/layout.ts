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

export type PieceId = "sofa" | "armchair" | "table" | "media" | "shelf" | "lamp" | "plant";
export type Spot = readonly [x: number, z: number];
export type Spots = Record<PieceId, Spot>;

interface Footprint {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
}

interface Piece {
  label: string;
  halfX: number;
  halfZ: number;
  start: Spot;
  /** The part, relative to the piece's centre, that is tall enough to hide the TV. */
  tall?: Footprint;
}

const whole = (halfX: number, halfZ: number) => ({ halfX, halfZ, tall: { x: 0, z: 0, halfX, halfZ } });

/** Everything that stands on the floor. The TV and the print hang on the wall, so they stay. */
export const PIECES: Record<PieceId, Piece> = {
  sofa: { label: "Sofa", halfX: 0.47, halfZ: 1.12, start: [-2.05, -0.1] },
  armchair: { label: "Armchair", halfX: 0.44, halfZ: 0.44, start: [1.25, 0.75] },
  table: { label: "Coffee table", halfX: 0.42, halfZ: 0.42, start: [-0.5, 0] },
  // Only the vase of pampas grass reaches the height of the screen.
  media: { label: "Media unit", halfX: 1.05, halfZ: 0.22, start: [0.55, -1.95], tall: { x: -0.93, z: 0, halfX: 0.1, halfZ: 0.1 } },
  shelf: { label: "Bookshelf", ...whole(0.4, 0.17), start: [2.13, -2.01] },
  lamp: { label: "Lamp", ...whole(0.2, 0.2), start: [-2.15, -1.72] },
  plant: { label: "Plant", ...whole(0.24, 0.24), start: [-2.1, 1.65] },
};
export const PIECE_IDS: PieceId[] = ["sofa", "armchair", "table", "lamp", "plant", "shelf", "media"];
export const START_SPOTS: Spots = {
  sofa: PIECES.sofa.start,
  armchair: PIECES.armchair.start,
  table: PIECES.table.start,
  media: PIECES.media.start,
  shelf: PIECES.shelf.start,
  lamp: PIECES.lamp.start,
  plant: PIECES.plant.start,
};

/** The camera flies through here to reach the TV, so nothing tall may stand in it. */
const SIGHTLINE: Footprint = { x: 0.685, z: -0.65, halfX: 0.965, halfZ: 1.55 };

const overlaps = (a: Footprint, b: Footprint) =>
  Math.abs(a.x - b.x) < a.halfX + b.halfX - 0.001 && Math.abs(a.z - b.z) < a.halfZ + b.halfZ - 0.001;

export const footprint = (id: PieceId, [x, z]: Spot = PIECES[id].start): Footprint => ({
  x,
  z,
  halfX: PIECES[id].halfX,
  halfZ: PIECES[id].halfZ,
});

/** Snaps to a grid laid from where the piece started, so it can always go back exactly. */
const snap = (value: number, start: number) => start + Math.round((value - start) / GRID) * GRID;

function fits(id: PieceId, spot: Spot, spots: Spots): boolean {
  const piece = footprint(id, spot);
  const { tall } = PIECES[id];
  if (Math.abs(piece.x) + piece.halfX > ROOM.width / 2 || Math.abs(piece.z) + piece.halfZ > ROOM.depth / 2) return false;
  if (tall && overlaps({ ...tall, x: piece.x + tall.x, z: piece.z + tall.z }, SIGHTLINE)) return false;
  return PIECE_IDS.every((other) => other === id || !overlaps(piece, footprint(other, spots[other])));
}

/** Snaps to the grid and slides along obstacles. Returns the same object when nothing moves. */
export function placePiece(spots: Spots, id: PieceId, x: number, z: number): Spots {
  const [fromX, fromZ] = spots[id];
  const [startX, startZ] = PIECES[id].start;
  const [toX, toZ] = [snap(x, startX), snap(z, startZ)];
  const options: Spot[] = [
    [toX, toZ],
    [toX, fromZ],
    [fromX, toZ],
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
