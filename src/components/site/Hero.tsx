"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import type { Clip } from "@/content/site";
import { ClipPlayer } from "./ClipPlayer";
import { useMediaQuery, useReducedMotion, useTheme } from "./hooks";
import { RoomControls } from "./room/RoomControls";
import { START_SPOTS, type PieceId, type SofaId, type Spots, type WallId } from "./room/layout";
import type { Frame, RoomLink } from "./room/RoomScene";

const RoomScene = dynamic(() => import("./room/RoomScene"), { ssr: false });

type Phase = "waiting" | "loading" | "building" | "settled" | "unavailable";

const YAW = { min: -0.55, max: 0.42 };
const PITCH = { min: -0.14, max: 0.16 };
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function hasWebGL(): boolean {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

interface HeroProps {
  copy: ReactNode;
  plan: ReactNode;
  clip: Clip;
  clipTitle: string;
}

/**
 * The hero and the first case study's video share one scroll track. While it scrolls, the
 * camera flies to the TV until its screen covers the video exactly, and the video takes over.
 */
export function Hero({ copy, plan, clip, clipTitle }: HeroProps) {
  const [theme] = useTheme();
  const reducedMotion = useReducedMotion();
  const wide = useMediaQuery("(min-width: 960px) and (min-height: 560px)");
  const coarse = useMediaQuery("(pointer: coarse)");
  const travels = wide && !reducedMotion;

  const [phase, setPhase] = useState<Phase>("waiting");
  const [inView, setInView] = useState(true);
  const [docked, setDocked] = useState(false);
  const [away, setAway] = useState(false);
  const [wall, setWall] = useState<WallId>("plaster");
  const [sofa, setSofa] = useState<SofaId>("blue");
  const [spots, setSpots] = useState<Spots>(START_SPOTS);
  const [selected, setSelected] = useState<PieceId>("armchair");
  const [arranging, setArranging] = useState(false);

  const track = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const link = useRef<RoomLink>({
    stage: { x: 0, y: 0, width: 0, height: 0 },
    dock: null,
    travel: 0,
    yaw: 0,
    pitch: 0,
    held: null,
  });

  // Load the scene once the page itself has finished loading and the browser is idle.
  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const begin = () => {
      if (!cancelled) setPhase(hasWebGL() ? "loading" : "unavailable");
    };
    const queue = () => {
      if ("requestIdleCallback" in window) window.requestIdleCallback(begin, { timeout: 1200 });
      else timer = setTimeout(begin, 300) as unknown as number;
    };
    if (document.readyState === "complete") queue();
    else window.addEventListener("load", queue, { once: true });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("load", queue);
    };
  }, []);

  // Without WebGL there is no camera to travel, so drop the extra scroll length without a jump.
  useEffect(() => {
    if (phase !== "unavailable") return;
    const root = document.documentElement;
    const element = track.current;
    if (!element || root.dataset.webgl === "off") return;
    const before = element.offsetHeight;
    root.dataset.webgl = "off";
    if (window.scrollY > before / 2) window.scrollBy({ top: element.offsetHeight - before, behavior: "instant" });
  }, [phase]);

  useEffect(() => {
    const trackElement = track.current;
    const viewElement = view.current;
    if (!trackElement || !viewElement) return;
    const relative = (element: HTMLElement, origin: HTMLElement): Frame => {
      const a = element.getBoundingClientRect();
      const b = origin.getBoundingClientRect();
      return { x: a.left - b.left, y: a.top - b.top, width: a.width, height: a.height };
    };
    const update = () => {
      const distance = trackElement.offsetHeight - viewElement.offsetHeight;
      const top = trackElement.getBoundingClientRect().top;
      const travel = travels && distance > 0 ? clamp(-top / distance, 0, 1) : 0;
      link.current.travel = travel;
      viewElement.style.setProperty("--travel", travel.toFixed(4));
      setDocked(travel > 0.998);
      setAway(travel > 0.3);
    };
    const measure = () => {
      if (stage.current) link.current.stage = relative(stage.current, viewElement);
      const media = dock.current?.querySelector<HTMLElement>(".clip");
      link.current.dock = travels && dock.current && media ? relative(media, dock.current) : null;
      update();
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(viewElement);
    if (stage.current) resize.observe(stage.current);
    if (dock.current) resize.observe(dock.current);
    const visible = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    visible.observe(viewElement);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      resize.disconnect();
      visible.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [travels, phase]);

  const turn = useCallback((yaw: number, pitch = 0) => {
    link.current.yaw = clamp(link.current.yaw + yaw, YAW.min, YAW.max);
    link.current.pitch = clamp(link.current.pitch + pitch, PITCH.min, PITCH.max);
  }, []);

  const startOrbit = (event: PointerEvent<HTMLDivElement>) => {
    if (link.current.held || phase !== "settled" || event.button !== 0) return;
    const { pointerId, pointerType } = event;
    let { clientX: x, clientY: y } = event;
    const move = (next: globalThis.PointerEvent) => {
      if (next.pointerId !== pointerId) return;
      // On touch, vertical movement belongs to the page.
      turn((x - next.clientX) * 0.0035, pointerType === "touch" ? 0 : (y - next.clientY) * 0.002);
      x = next.clientX;
      y = next.clientY;
    };
    const stop = (next: globalThis.PointerEvent) => {
      if (next.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  };

  const running = phase === "loading" || phase === "building" || phase === "settled";
  const onReady = useCallback(() => setPhase("building"), []);
  const onSettled = useCallback(() => setPhase("settled"), []);

  return (
    <div ref={track} className="hero-track" data-phase={phase} data-docked={docked || undefined}>
      <div ref={view} className="hero-view" data-away={away || undefined}>
        <div className="hero-canvas" onPointerDown={startOrbit}>
          {running && (
            <RoomScene
              link={link}
              video={video}
              still={clip.still}
              theme={theme}
              wall={wall}
              sofa={sofa}
              spots={spots}
              onSpots={setSpots}
              selected={selected}
              onSelect={setSelected}
              arranging={arranging}
              active={inView}
              reducedMotion={reducedMotion}
              lite={coarse || !wide}
              onReady={onReady}
              onSettled={onSettled}
            />
          )}
        </div>
        <div className="hero-layout">
          <div className="hero-copy">{copy}</div>
          <div ref={stage} className="hero-stage">
            {plan}
            {phase === "unavailable" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="hero-still" src={`/room/${theme}.webp`} alt="" width={1320} height={1000} />
            )}
          </div>
          <RoomControls
            ready={phase === "settled"}
            unavailable={phase === "unavailable"}
            wall={wall}
            onWall={setWall}
            sofa={sofa}
            onSofa={setSofa}
            spots={spots}
            onSpots={setSpots}
            selected={selected}
            onSelect={setSelected}
            arranging={arranging}
            onArranging={setArranging}
            onTurn={turn}
          />
        </div>
      </div>
      <div ref={dock} id="work" className="hero-dock">
        <ClipPlayer clip={clip} title={clipTitle} videoRef={video} keepPlaying={travels && phase === "settled" && inView} />
      </div>
    </div>
  );
}
