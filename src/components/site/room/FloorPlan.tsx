import { HOME_VIEW, PIECES, ROOM, WINDOW, footprint, type Vec3 } from "./layout";

const VIEW_HEIGHT = 1000;
const VIEW_WIDTH = VIEW_HEIGHT * HOME_VIEW.aspect;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: Vec3): Vec3 => {
  const length = Math.hypot(...a);
  return [a[0] / length, a[1] / length, a[2] / length];
};

const back = unit(sub(HOME_VIEW.position, HOME_VIEW.target));
const right = unit(cross([0, 1, 0], back));
const up = cross(back, right);
const focal = VIEW_HEIGHT / 2 / Math.tan((HOME_VIEW.fov * Math.PI) / 360);

/** Same perspective as the scene's opening camera, so the drawing sits exactly under the 3D room. */
function point(x: number, z: number): string {
  const p = sub([x, 0, z], HOME_VIEW.position);
  const scale = focal / -dot(p, back);
  return `${(VIEW_WIDTH / 2 + dot(p, right) * scale).toFixed(1)} ${(VIEW_HEIGHT / 2 - dot(p, up) * scale).toFixed(1)}`;
}

const rect = (x0: number, z0: number, x1: number, z1: number) =>
  `M${point(x0, z0)}L${point(x1, z0)}L${point(x1, z1)}L${point(x0, z1)}Z`;
const segment = (x0: number, z0: number, x1: number, z1: number) => `M${point(x0, z0)}L${point(x1, z1)}`;
const around = ({ x, z, halfX, halfZ }: { x: number; z: number; halfX: number; halfZ: number }) =>
  rect(x - halfX, z - halfZ, x + halfX, z + halfZ);
const circle = (x: number, z: number, radius: number) =>
  `${Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2;
    return `${i ? "L" : "M"}${point(x + Math.cos(angle) * radius, z + Math.sin(angle) * radius)}`;
  }).join("")}Z`;

/** The armchair stands turned toward the TV, so its footprint is a rotated square. */
function turnedSquare(x: number, z: number, half: number, angle: number): string {
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
    const dx = a * half;
    const dz = b * half;
    return point(x + dx * Math.cos(angle) + dz * Math.sin(angle), z - dx * Math.sin(angle) + dz * Math.cos(angle));
  });
  return `M${corners.join("L")}Z`;
}

export function FloorPlan() {
  const w = ROOM.width / 2;
  const d = ROOM.depth / 2;
  const t = ROOM.wall;
  const [sofa, lamp, plant] = [footprint("sofa"), footprint("lamp"), footprint("plant")];
  const [chairX, chairZ] = PIECES.armchair.start;
  const [tableX, tableZ] = PIECES.table.start;
  const gap = 0.32;

  const walls = [
    rect(-w, -d, w, d),
    `M${point(w, -d)}L${point(w, -d - t)}L${point(-w - t, -d - t)}L${point(-w - t, d)}L${point(-w, d)}`,
    segment(-w - t, WINDOW.z0, -w, WINDOW.z0),
    segment(-w - t, WINDOW.z1, -w, WINDOW.z1),
    segment(-w - t / 2, WINDOW.z0, -w - t / 2, WINDOW.z1),
  ];
  const furniture = [
    around(sofa),
    segment(sofa.x - sofa.halfX + 0.25, sofa.z - sofa.halfZ + 0.18, sofa.x - sofa.halfX + 0.25, sofa.z + sofa.halfZ - 0.18),
    segment(sofa.x - sofa.halfX, sofa.z - sofa.halfZ + 0.18, sofa.x + sofa.halfX, sofa.z - sofa.halfZ + 0.18),
    segment(sofa.x - sofa.halfX, sofa.z + sofa.halfZ - 0.18, sofa.x + sofa.halfX, sofa.z + sofa.halfZ - 0.18),
    around(footprint("media")),
    around(footprint("shelf")),
    circle(lamp.x, lamp.z, lamp.halfX),
    circle(plant.x, plant.z, plant.halfX),
    circle(tableX, tableZ, PIECES.table.halfX),
    turnedSquare(chairX, chairZ, 0.38, -2.3),
  ];
  const dimensions = [
    segment(-w, d + gap, w, d + gap),
    segment(-w, d + gap - 0.08, -w, d + gap + 0.08),
    segment(w, d + gap - 0.08, w, d + gap + 0.08),
    segment(w + gap, -d, w + gap, d),
    segment(w + gap - 0.08, -d, w + gap + 0.08, -d),
    segment(w + gap - 0.08, d, w + gap + 0.08, d),
  ];
  const [widthX, widthY] = point(0, d + gap + 0.3).split(" ");
  const [depthX, depthY] = point(w + gap + 0.3, 0).split(" ");

  return (
    <svg className="floor-plan" viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} aria-hidden="true">
      {walls.map((d) => (
        <path key={d} d={d} pathLength={1} className="plan-wall" />
      ))}
      {furniture.map((d) => (
        <path key={d} d={d} pathLength={1} className="plan-furniture" />
      ))}
      {dimensions.map((d) => (
        <path key={d} d={d} pathLength={1} className="plan-dimension" />
      ))}
      <text x={widthX} y={widthY}>
        {ROOM.width.toFixed(2)} m
      </text>
      <text x={depthX} y={depthY}>
        {ROOM.depth.toFixed(2)} m
      </text>
    </svg>
  );
}
