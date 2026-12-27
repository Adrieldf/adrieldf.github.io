import type { ReactNode } from "react";
import type { DrawingId } from "@/content/site";

/** Line drawings of the hard part of each project. They draw themselves once, in view. */
const line = { pathLength: 1, className: "draw" } as const;

function Highway() {
  const lane = (t: number) => ({ top: 150 + t * 20, bottom: 40 + t * 240 });
  const note = (laneIndex: number, depth: number) => {
    const from = lane((laneIndex + 0.5) / 5);
    const x = from.top + (from.bottom - from.top) * depth;
    return <ellipse key={laneIndex} cx={x} cy={24 + depth * 146} rx={3 + depth * 17} ry={1.5 + depth * 6} className="solid" />;
  };
  return (
    <>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const { top, bottom } = lane(i / 5);
        return <path key={i} {...line} d={`M${top} 24L${bottom} 178`} />;
      })}
      <path {...line} d="M53 170H267" />
      {[note(0, 0.35), note(1, 0.95), note(2, 0.6), note(4, 0.78)]}
      <path {...line} className="draw faint" d="M20 196H300M20 192v8M90 192v8M160 192v8M230 192v8M300 192v8" />
      <path {...line} className="draw strong" d="M160 170V204" />
    </>
  );
}

function Sprites() {
  const sprite = (x: number, y: number, s: number) => (
    <g key={x}>
      <path className="fill-soft" d={`M${x} ${y}h${22 * s}l${34 * s} ${16 * s}h${-22 * s}z`} />
      <path {...line} d={`M${x} ${y}v${-46 * s}h${22 * s}v${46 * s}z`} />
      <path className="solid" d={`M${x + 7 * s} ${y - 30 * s}h${8 * s}v${8 * s}h${-8 * s}zM${x + 9 * s} ${y - 22 * s}h${4 * s}v${22 * s}h${-4 * s}z`} />
    </g>
  );
  return (
    <>
      <path {...line} className="draw faint" d="M20 130L160 76L300 130L160 190zM66 112L206 170M112 94L252 150M114 170L254 112M68 150L206 94" />
      {[sprite(96, 124, 1), sprite(152, 112, 0.85), sprite(170, 160, 1.2)]}
      <circle {...line} cx="48" cy="34" r="12" />
      <path {...line} className="draw faint" d="M58 42L94 74M62 34L146 68" />
      <path {...line} className="draw strong" d="M250 48a70 24 0 0 1 32 34M282 82l2-10M282 82l-9-5" />
    </>
  );
}

function Arrows() {
  const arrow = (x: number, y: number, turn: number, solid: boolean) => (
    <path
      key={`${x}-${y}`}
      {...(solid ? { className: "solid" } : line)}
      transform={`translate(${x} ${y}) rotate(${turn})`}
      d="M0-13L13 0H6V13H-6V0H-13z"
    />
  );
  const columns = [100, 140, 180, 220];
  const turns = [-90, 180, 0, 90];
  return (
    <>
      <path {...line} className="draw faint" d="M70 72H250M70 112H250M70 152H250M70 192H250" />
      {columns.map((x, i) => arrow(x, 30, turns[i], false))}
      {arrow(180, 72, 0, true)}
      {arrow(100, 112, -90, true)}
      {arrow(220, 132, 90, true)}
      {arrow(140, 176, 180, true)}
      <path {...line} className="draw strong" d="M280 190V52M280 52l-6 10M280 52l6 10" />
    </>
  );
}

function Packs() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <circle key={i} {...line} cx={40} cy={50 + i * 55} r={13} />
      ))}
      <path {...line} className="draw faint" d="M53 50C90 50 86 105 118 105M53 105H118M53 160C90 160 86 105 118 105" />
      <path {...line} d="M120 62h56v86h-56zM120 74h56" />
      <path {...line} className="draw strong" d="M184 105H206M206 105l-8-5M206 105l-8 5" />
      <path {...line} transform="rotate(-10 236 150)" d="M216 66h42v66h-42z" />
      <path {...line} transform="rotate(3 236 150)" d="M222 66h42v66h-42z" />
      <path className="solid" transform="rotate(16 236 150)" d="M228 66h42v66h-42z" />
    </>
  );
}

const drawings: Record<DrawingId, { title: string; art: () => ReactNode }> = {
  highway: { title: "Drawing: notes on a five-lane highway meet the hit line in step with the song’s timeline.", art: Highway },
  sprites: { title: "Drawing: flat sprites stand on a 3D ground plane and cast shadows while the camera turns.", art: Sprites },
  arrows: { title: "Drawing: arrows scroll up the beat grid toward their four targets.", art: Arrows },
  packs: { title: "Drawing: data from several sources becomes a pack, then a fan of cards.", art: Packs },
};

export function Drawing({ id }: { id: DrawingId }) {
  const { title, art: Art } = drawings[id];
  return (
    <svg className="drawing" viewBox="0 0 320 210" role="img" aria-label={title}>
      <Art />
    </svg>
  );
}
