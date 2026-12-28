"use client";
import { useState, type KeyboardEvent } from "react";
import {
  GRID,
  PIECES,
  PIECE_IDS,
  ROOM,
  SOFA_FABRICS,
  START_SPOTS,
  WALL_COLOURS,
  placePiece,
  type PieceId,
  type SofaId,
  type Spots,
  type WallId,
} from "./layout";

interface SwatchesProps<Id extends string> {
  legend: string;
  name: string;
  options: readonly { id: Id; label: string; hex: string }[];
  value: Id;
  onChange: (id: Id) => void;
}

function Swatches<Id extends string>({ legend, name, options, value, onChange }: SwatchesProps<Id>) {
  return (
    <fieldset className="swatches">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.id} title={option.label}>
          <input type="radio" name={name} checked={value === option.id} onChange={() => onChange(option.id)} />
          <span className="swatch" style={{ background: option.hex }} />
          <span className="visually-hidden">{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

interface RoomControlsProps {
  ready: boolean;
  unavailable: boolean;
  wall: WallId;
  onWall: (id: WallId) => void;
  sofa: SofaId;
  onSofa: (id: SofaId) => void;
  spots: Spots;
  onSpots: (spots: Spots) => void;
  selected: PieceId;
  onSelect: (id: PieceId) => void;
  arranging: boolean;
  onArranging: (arranging: boolean) => void;
  onTurn: (yaw: number) => void;
}

const STEPS = {
  ArrowLeft: { dx: -GRID, dz: 0, label: "left", turn: 180 },
  ArrowUp: { dx: 0, dz: -GRID, label: "back", turn: 270 },
  ArrowDown: { dx: 0, dz: GRID, label: "forward", turn: 90 },
  ArrowRight: { dx: GRID, dz: 0, label: "right", turn: 0 },
} as const;
type StepKey = keyof typeof STEPS;
const isStepKey = (key: string): key is StepKey => key in STEPS;

const Arrow = ({ turn }: { turn: number }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" style={{ rotate: `${turn}deg` }}>
    <path d="M3 8h9M8.5 4L12.5 8l-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);

export function RoomControls(props: RoomControlsProps) {
  const { ready, unavailable, spots, onSpots, selected, onSelect, arranging, onArranging, onTurn } = props;
  const [message, setMessage] = useState("");

  if (unavailable) return <div className="room-controls" data-ready="" />;

  const step = (key: StepKey) => {
    const { dx, dz } = STEPS[key];
    const [x, z] = spots[selected];
    const next = placePiece(spots, selected, x + dx, z + dz);
    const { label } = PIECES[selected];
    if (next === spots) {
      setMessage(`${label} can’t go any further that way.`);
      return;
    }
    onSpots(next);
    const [nx, nz] = next[selected];
    setMessage(
      `${label}: ${(nx + ROOM.width / 2).toFixed(2)} m from the window wall, ${(nz + ROOM.depth / 2).toFixed(2)} m from the TV wall.`,
    );
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.target instanceof HTMLInputElement || !isStepKey(event.key)) return;
    event.preventDefault();
    step(event.key);
  };

  return (
    <div className="room-controls" data-ready={ready || undefined} role="group" aria-label="Change the room">
      <div className="room-row">
        <Swatches legend="Walls" name="wall" options={WALL_COLOURS} value={props.wall} onChange={props.onWall} />
        <Swatches legend="Sofa" name="sofa" options={SOFA_FABRICS} value={props.sofa} onChange={props.onSofa} />
        <div className="room-turn">
          <button type="button" className="icon-button" aria-label="Turn the room left" onClick={() => onTurn(-0.2)}>
            <Arrow turn={180} />
          </button>
          <button type="button" className="icon-button" aria-label="Turn the room right" onClick={() => onTurn(0.2)}>
            <Arrow turn={0} />
          </button>
        </div>
        <button type="button" className="text-button" aria-expanded={arranging} onClick={() => onArranging(!arranging)}>
          {arranging ? "Done" : "Rearrange"}
        </button>
      </div>
      {arranging && (
        <div className="room-row arrange" role="group" aria-label="Move furniture" onKeyDown={onKeyDown}>
          <fieldset className="pieces">
            <legend className="visually-hidden">Piece to move</legend>
            {PIECE_IDS.map((id) => (
              <label key={id}>
                <input type="radio" name="piece" checked={selected === id} onChange={() => onSelect(id)} />
                <span>{PIECES[id].label}</span>
              </label>
            ))}
          </fieldset>
          <div className="room-turn">
            {(Object.keys(STEPS) as StepKey[]).map((key) => (
              <button
                key={key}
                type="button"
                className="icon-button"
                aria-label={`Move ${PIECES[selected].label.toLowerCase()} ${STEPS[key].label}`}
                onClick={() => step(key)}
              >
                <Arrow turn={STEPS[key].turn} />
              </button>
            ))}
          </div>
          <button
            type="button"
            className="text-button"
            onClick={() => {
              onSpots(START_SPOTS);
              setMessage("Everything is back where it started.");
            }}
          >
            Put back
          </button>
          <p className="room-hint">Drag a piece, or use the arrows. Tall pieces stay clear of the TV.</p>
        </div>
      )}
      <p className="visually-hidden" role="status">
        {message}
      </p>
    </div>
  );
}
