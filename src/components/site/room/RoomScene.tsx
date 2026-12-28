"use client";
/* eslint-disable react-hooks/immutability --
   Scenes, materials, cameras and uniforms are Three.js objects changed inside the render loop, not React state. */
import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Theme } from "../hooks";
import {
  Armchair,
  Bookshelf,
  CoffeeTable,
  Curtains,
  Floor,
  FloorLamp,
  LAMP_HEAD_HEIGHT,
  MediaUnit,
  Plant,
  Rug,
  SHELF_BULB,
  Sofa,
  Television,
  WallArt,
  Walls,
} from "./furniture";
import {
  GRID,
  HOME_VIEW,
  PIECES,
  ROOM,
  SOFA_FABRICS,
  TV,
  WALL_COLOURS,
  placePiece,
  type PieceId,
  type SofaId,
  type Spots,
  type WallId,
} from "./layout";
import { captureEnvironment } from "./environment";
import { FINISHES } from "./fabrics";
import { createMaterials, type RoomMaterials } from "./materials";
import { Drop, UNOCCLUDED, type IntroClock } from "./shapes";

/** Loaded on its own, because phones never use it. */
const Occlusion = lazy(() => import("./Occlusion"));

export interface Frame {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Live values the page writes and the render loop reads, without re-rendering React. */
export interface RoomLink {
  /** Where the room sits inside the canvas, in pixels. */
  stage: Frame;
  /** Where the TV must land so the page's own video can take over from it. */
  dock: Frame | null;
  /** Scroll travel, 0 to 1. */
  travel: number;
  /** Visitor's camera angle, in radians. */
  yaw: number;
  pitch: number;
  /** The piece being dragged, if any. */
  held: PieceId | null;
}

export interface RoomSceneProps {
  link: RefObject<RoomLink>;
  video: RefObject<HTMLVideoElement | null>;
  still: string;
  theme: Theme;
  wall: WallId;
  sofa: SofaId;
  spots: Spots;
  onSpots: (update: (spots: Spots) => Spots) => void;
  selected: PieceId | null;
  onSelect: (id: PieceId) => void;
  arranging: boolean;
  active: boolean;
  reducedMotion: boolean;
  /** Phones: smaller shadow map, lower resolution, and a still on the TV. */
  lite: boolean;
  onReady: () => void;
  onSettled: () => void;
}

const INTRO_LENGTH = 2.5;
/** The room is built in this many short tasks, so the page stays responsive meanwhile. */
const BUILD_STAGES = 5;
const ACCENT = { day: "#1f3fd6", night: "#9db0ff" } as const;
const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = THREE.MathUtils.lerp;
const damp = THREE.MathUtils.damp;

const home = new THREE.Vector3(...HOME_VIEW.position);
const homeTarget = new THREE.Vector3(...HOME_VIEW.target);
const homeOrbit = new THREE.Spherical().setFromVector3(home.clone().sub(homeTarget));
const tvCenter = new THREE.Vector3(...TV.center);
const TV_DISTANCE = 1.5;
const tvView = tvCenter.clone().add(new THREE.Vector3(0, 0, TV_DISTANCE));

/** Frames the room in the stage, orbits it, and flies to the TV as the page scrolls. */
function CameraRig({ link, reducedMotion }: Pick<RoomSceneProps, "link" | "reducedMotion">) {
  const orbit = useRef({ yaw: 0, pitch: 0 });
  const work = useRef({ position: new THREE.Vector3(), target: new THREE.Vector3(), orbit: new THREE.Spherical() });

  useFrame((state, delta) => {
    const { stage, dock, travel, yaw, pitch } = link.current;
    if (!stage.width || !stage.height) return;
    const camera = state.camera as THREE.PerspectiveCamera;
    const step = Math.min(delta, 0.05);
    const e = dock ? ease(travel) : 0;
    const { position, target, orbit: spherical } = work.current;

    const speed = reducedMotion ? 1000 : 7;
    orbit.current.yaw = damp(orbit.current.yaw, yaw, speed, step);
    orbit.current.pitch = damp(orbit.current.pitch, pitch, speed, step);
    spherical.set(homeOrbit.radius, homeOrbit.phi + orbit.current.pitch, homeOrbit.theta + orbit.current.yaw);
    position.setFromSpherical(spherical).add(homeTarget).lerp(tvView, e);
    target.copy(homeTarget).lerp(tvCenter, e);
    camera.position.copy(position);
    camera.lookAt(target);

    const stageAspect = stage.width / stage.height;
    const homeTan = Math.tan((HOME_VIEW.fov * Math.PI) / 360) * Math.max(1, HOME_VIEW.aspect / stageAspect);
    const end = dock ?? stage;
    const width = mix(stage.width, end.width, e);
    const height = mix(stage.height, end.height, e);
    const tan = mix(homeTan, TV.height / 2 / TV_DISTANCE, e);
    camera.fov = (Math.atan(tan) * 360) / Math.PI;
    camera.aspect = width / height;
    // Render a canvas larger than the framed area: the room bleeds past its stage.
    camera.setViewOffset(
      width,
      height,
      -mix(stage.x, end.x, e),
      -mix(stage.y, end.y, e),
      state.size.width,
      state.size.height,
    );
  }, -1);
  return null;
}

function useScreenMaterial({ video, still, lite, reducedMotion }: Pick<RoomSceneProps, "video" | "still" | "lite" | "reducedMotion">) {
  const invalidate = useThree((state) => state.invalidate);
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: "#000000", toneMapped: false }), []);

  useEffect(() => {
    let live = true;
    let videoTexture: THREE.VideoTexture | null = null;
    const show = (texture: THREE.Texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      material.map = texture;
      material.needsUpdate = true;
      invalidate();
    };
    const stillTexture = new THREE.TextureLoader().load(still, (texture) => {
      if (live && !videoTexture) show(texture);
    });
    const element = video.current;
    const showVideo = () => {
      if (!element || videoTexture) return;
      videoTexture = new THREE.VideoTexture(element);
      videoTexture.generateMipmaps = true;
      videoTexture.minFilter = THREE.LinearMipmapLinearFilter;
      videoTexture.anisotropy = 4;
      show(videoTexture);
    };
    const wantsVideo = !lite && !reducedMotion;
    if (wantsVideo) {
      if (element && !element.paused && element.readyState >= 3) showVideo();
      element?.addEventListener("playing", showVideo);
    }
    return () => {
      live = false;
      element?.removeEventListener("playing", showVideo);
      material.map = null;
      stillTexture.dispose();
      videoTexture?.dispose();
    };
  }, [material, video, still, lite, reducedMotion, invalidate]);

  useEffect(() => () => material.dispose(), [material]);
  return material;
}

/** Where each piece is on screen right now, partway through a glide. Lights follow these. */
type Places = Record<PieceId, THREE.Vector3>;
const startPlaces = (): Places => {
  const at = (id: PieceId) => new THREE.Vector3(PIECES[id].start[0], 0, PIECES[id].start[1]);
  return { sofa: at("sofa"), armchair: at("armchair"), table: at("table"), media: at("media"), shelf: at("shelf"), lamp: at("lamp"), plant: at("plant") };
};

interface PieceProps {
  id: PieceId;
  props: RoomSceneProps;
  clock: IntroClock;
  places: RefObject<Places>;
  children: React.ReactNode;
}

const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

/** A piece of furniture that can be picked up. It follows the grid, not the pointer. */
function Movable({ id, props, clock, places, children }: PieceProps) {
  const { link, spots, onSpots, onSelect, selected, arranging, reducedMotion, theme } = props;
  const group = useRef<THREE.Group>(null);
  const marker = useRef<THREE.LineSegments>(null);
  const hovered = useRef(false);
  const { camera, gl, invalidate, raycaster } = useThree();
  const { halfX, halfZ } = PIECES[id];
  const outline = useMemo(() => {
    const plane = new THREE.PlaneGeometry(halfX * 2, halfZ * 2);
    const edges = new THREE.EdgesGeometry(plane);
    plane.dispose();
    return edges;
  }, [halfX, halfZ]);
  useEffect(() => () => outline.dispose(), [outline]);

  useFrame((state, delta) => {
    if (!group.current || !marker.current) return;
    const [x, z] = spots[id];
    const step = Math.min(delta, 0.05);
    const held = link.current.held === id;
    const speed = reducedMotion ? 1000 : 16;
    const { position } = group.current;
    const before = position.x + position.y + position.z;
    position.x = damp(position.x, x, speed, step);
    position.z = damp(position.z, z, speed, step);
    position.y = damp(position.y, held && !reducedMotion ? 0.07 : 0, speed, step);
    places.current[id].copy(position);
    if (Math.abs(before - position.x - position.y - position.z) > 1e-5) state.gl.shadowMap.needsUpdate = true;
    marker.current.position.set(x, 0.024, z);
    marker.current.visible = clock.current > INTRO_LENGTH && (held || hovered.current || (arranging && selected === id));
  });

  const pickUp = (event: ThreeEvent<PointerEvent>) => {
    const touch = event.pointerType === "touch";
    if (clock.current < INTRO_LENGTH || link.current.travel > 0.05 || (touch && !arranging)) return;
    event.stopPropagation();
    link.current.held = id;
    onSelect(id);
    const canvas = gl.domElement;
    const pointer = new THREE.Vector2();
    const hit = new THREE.Vector3();
    const toFloor = (x: number, y: number) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.set(((x - bounds.left) / bounds.width) * 2 - 1, 1 - ((y - bounds.top) / bounds.height) * 2);
      raycaster.setFromCamera(pointer, camera);
      return raycaster.ray.intersectPlane(floorPlane, hit);
    };
    const grab = toFloor(event.clientX, event.clientY)?.clone();
    const [startX, startZ] = spots[id];
    const { pointerId } = event;
    canvas.style.cursor = "grabbing";

    const move = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== pointerId || !grab) return;
      const point = toFloor(moveEvent.clientX, moveEvent.clientY);
      if (!point) return;
      const x = startX + point.x - grab.x;
      const z = startZ + point.z - grab.z;
      onSpots((current) => placePiece(current, id, x, z));
    };
    const drop = (endEvent: PointerEvent) => {
      if (endEvent.pointerId !== pointerId) return;
      link.current.held = null;
      canvas.style.cursor = "";
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
      invalidate();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
  };

  return (
    <>
      <group
        ref={group}
        onPointerDown={pickUp}
        onPointerOver={(event) => {
          if (event.pointerType === "touch") return;
          event.stopPropagation();
          hovered.current = true;
          if (!link.current.held) gl.domElement.style.cursor = "grab";
          invalidate();
        }}
        onPointerOut={() => {
          hovered.current = false;
          if (!link.current.held) gl.domElement.style.cursor = "";
          invalidate();
        }}
      >
        {children}
      </group>
      <lineSegments ref={marker} geometry={outline} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <lineBasicMaterial color={ACCENT[theme]} toneMapped={false} />
      </lineSegments>
    </>
  );
}

function FloorGrid({ theme }: { theme: Theme }) {
  const geometry = useMemo(() => {
    const points: number[] = [];
    const w = ROOM.width / 2;
    const d = ROOM.depth / 2;
    for (let x = -Math.floor(w / GRID) * GRID; x <= w; x += GRID) points.push(x, 0, -d, x, 0, d);
    for (let z = -Math.floor(d / GRID) * GRID; z <= d; z += GRID) points.push(-w, 0, z, w, 0, z);
    return new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <lineSegments geometry={geometry} position={[0, 0.021, 0]}>
      <lineBasicMaterial color={ACCENT[theme]} transparent opacity={0.42} toneMapped={false} />
    </lineSegments>
  );
}

/** Daylight through the window, or a lamp and the glow of the TV. */
interface LightingProps extends Pick<RoomSceneProps, "theme" | "lite" | "reducedMotion"> {
  clock: IntroClock;
  places: RefObject<Places>;
}

/** The spot the lamp is aimed at: the middle of the seating. */
const POOL = new THREE.Vector3(0.35, 0, 0.55);

function Lighting({ theme, lite, reducedMotion, clock, places }: LightingProps) {
  const { gl, scene } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const sky = useRef<THREE.HemisphereLight>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const pool = useRef<THREE.SpotLight>(null);
  const shelf = useRef<THREE.PointLight>(null);
  const outside = useRef<THREE.Group>(null);
  const glow = useRef<THREE.PointLight>(null);
  const blend = useRef(theme === "night" ? 1 : 0);
  const environments = useRef<Record<Theme, THREE.WebGLRenderTarget> | null>(null);

  useEffect(() => {
    // Phones skip the capture: filtering it froze a simulated mid-range phone for seconds.
    if (lite) return;
    const captures = { day: captureEnvironment(gl, "day"), night: captureEnvironment(gl, "night") };
    environments.current = captures;
    scene.environment = captures[blend.current > 0.5 ? "night" : "day"].texture;
    return () => {
      scene.environment = null;
      environments.current = null;
      captures.day.dispose();
      captures.night.dispose();
    };
  }, [gl, scene, lite]);

  useFrame((state, delta) => {
    if (!sun.current || !fill.current || !sky.current || !lamp.current || !glow.current) return;
    if (!pool.current || !shelf.current || !outside.current) return;
    blend.current = damp(blend.current, theme === "night" ? 1 : 0, reducedMotion ? 1000 : 4, Math.min(delta, 0.05));
    const night = blend.current;
    const arrive = THREE.MathUtils.smoothstep(clock.current, 1.5, INTRO_LENGTH);
    // Day pours in over the cut walls. At night the unseen rest of the house lets the moon in by the window only.
    const roofed = night > 0.5;
    if (outside.current.visible !== roofed) {
      outside.current.visible = roofed;
      state.gl.shadowMap.needsUpdate = true;
    }
    sun.current.intensity = mix(4.6, 5, night) * mix(0.25, 1, arrive);
    sun.current.color.set("#ffe9cc").lerp(moon, night);
    fill.current.intensity = mix(0.75, 0.3, night);
    sky.current.intensity = mix(mix(lite ? 3 : 1.5, lite ? 2.7 : 0.45, arrive), lite ? 0.62 : 0.22, night);
    lamp.current.intensity = night * arrive * 4.2;
    pool.current.intensity = night * arrive * 21;
    glow.current.intensity = night * arrive * 4.6;
    shelf.current.intensity = night * arrive * 0.24;
    // Only one capture can light the scene, so swap them at the darkest point of the change.
    if (environments.current) state.scene.environment = environments.current[night > 0.5 ? "night" : "day"].texture;
    const { lamp: lampAt, shelf: shelfAt } = places.current;
    // Start the beam just clear of the pole, on the side it points to.
    const angle = Math.atan2(POOL.z - lampAt.z, POOL.x - lampAt.x);
    lamp.current.position.set(lampAt.x + Math.cos(angle) * 0.15, LAMP_HEAD_HEIGHT + lampAt.y, lampAt.z + Math.sin(angle) * 0.15);
    pool.current.position.set(lampAt.x + Math.cos(angle) * 0.07, LAMP_HEAD_HEIGHT + 0.35 + lampAt.y, lampAt.z + Math.sin(angle) * 0.07);
    shelf.current.position.set(shelfAt.x + SHELF_BULB[0], shelfAt.y + SHELF_BULB[1], shelfAt.z + SHELF_BULB[2]);
    state.scene.environmentIntensity = Math.abs(night * 2 - 1) * mix(0.6, 1.5, night);
  });

  const mapSize = lite ? 1024 : 2048;
  return (
    <>
      <hemisphereLight ref={sky} args={["#eef3ff", "#b59f84", 1]} />
      <directionalLight
        ref={sun}
        position={[-5.6, 5.4, 1.9]}
        castShadow
        shadow-mapSize={[mapSize, mapSize]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-radius={lite ? 3 : 5}
        shadow-blurSamples={14}
      >
        <orthographicCamera attach="shadow-camera" args={[-5.2, 5.2, 4.8, -4.8, 0.5, 16]} />
      </directionalLight>
      <directionalLight ref={fill} position={[5, 4, 7]} color="#f4f2ff" />
      <pointLight ref={lamp} color="#ffb870" decay={1.8} />
      {/* The same lamp again, aimed across the room so the furniture throws shadows. */}
      <spotLight
        ref={pool}
        target-position={POOL}
        color="#ffb87a"
        angle={1.02}
        penumbra={0.9}
        decay={1.7}
        castShadow={!lite}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.4}
        shadow-camera-far={8}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={6}
        shadow-blurSamples={12}
      />
      <pointLight ref={glow} position={[TV.center[0], TV.center[1], TV.center[2] + 0.3]} color="#6f8bff" decay={1.9} distance={4.5} />
      <pointLight ref={shelf} color="#ffbd80" decay={2} distance={2.4} />
      {/* A ceiling, and the window wall carried on past where the room is cut open. They only cast shadows. */}
      <group ref={outside}>
        <mesh userData={UNOCCLUDED} position={[0, ROOM.height + 0.05, 1.7]} castShadow>
          <boxGeometry args={[ROOM.width + 0.6, 0.05, ROOM.depth + 4]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
        <mesh userData={UNOCCLUDED} position={[-(ROOM.width + ROOM.wall) / 2, ROOM.height / 2, ROOM.depth / 2 + 1.85]} castShadow>
          <boxGeometry args={[ROOM.wall, ROOM.height + 0.1, 3.7]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}

const moon = new THREE.Color("#7f9bff");
const lit = new THREE.Color("#ffffff");
const off = new THREE.Color("#0b0d10");

/** What stands on the floor, when it drops in, and in which build stage it is created. */
const FURNITURE: { id: PieceId; Piece: ComponentType<{ m: RoomMaterials }>; delay: number; built: number }[] = [
  { id: "sofa", Piece: Sofa, delay: 0.6, built: 2 },
  { id: "media", Piece: MediaUnit, delay: 0.75, built: 3 },
  { id: "shelf", Piece: Bookshelf, delay: 0.85, built: 3 },
  { id: "lamp", Piece: FloorLamp, delay: 1.05, built: 4 },
  { id: "plant", Piece: Plant, delay: 1.15, built: 4 },
  { id: "armchair", Piece: Armchair, delay: 1.05, built: 5 },
  { id: "table", Piece: CoffeeTable, delay: 1.2, built: 5 },
];

function Room(props: RoomSceneProps & { onCompiled: () => void }) {
  const { onCompiled } = props;
  const { link, theme, wall, sofa, spots, arranging, selected, active, reducedMotion, lite, onReady, onSettled } = props;
  const materials = useMemo(() => createMaterials(), []);
  const screen = useScreenMaterial(props);
  const clock = useRef(reducedMotion ? 99 : 0);
  const places = useRef(startPlaces());
  const walls = useRef<THREE.Group>(null);
  const told = useRef({ ready: false, settled: false });
  const pace = useRef({ frames: 0, time: 0 });
  const introFrame = useRef(0);
  const [occlusion, setOcclusion] = useState(!lite);
  const invalidate = useThree((state) => state.invalidate);
  const colours = useMemo(() => {
    const find = <T extends { id: string }>(list: readonly T[], id: string) => list.find((item) => item.id === id) ?? list[0];
    const fabric = find(SOFA_FABRICS, sofa);
    return {
      wall: new THREE.Color(find(WALL_COLOURS, wall).hex),
      sofa: new THREE.Color(fabric.hex),
      sofaRoughness: FINISHES[fabric.id].roughness,
    };
  }, [wall, sofa]);

  useEffect(() => () => materials.dispose(), [materials]);
  // The first fabric is woven while the room is prepared, and later ones when they are picked.
  const covered = useRef(sofa);
  useEffect(() => {
    if (covered.current === sofa) return;
    covered.current = sofa;
    materials.coverSofa(sofa).then(() => invalidate());
  }, [materials, sofa, invalidate]);

  const [stage, setStage] = useState(0);
  const built = stage === BUILD_STAGES;
  useEffect(() => {
    if (built) return;
    const timer = setTimeout(() => setStage(stage + 1));
    return () => clearTimeout(timer);
  }, [stage, built]);

  // Compile shaders off the main thread before the first frame, so a first visit never freezes.
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    if (!built) return;
    let live = true;
    const prepare = async () => {
      await gl.compileAsync(scene, camera).catch(() => undefined);
      // One texture upload per task keeps the page responsive in between.
      const cloths = await materials.weaveFirst();
      for (const texture of [...materials.textures, ...cloths]) {
        await new Promise((resolve) => setTimeout(resolve));
        if (!live) return;
        gl.initTexture(texture);
      }
      if (live) onCompiled();
    };
    prepare();
    return () => {
      live = false;
    };
  }, [built, gl, scene, camera, materials, onCompiled]);

  // With reduced motion frames are drawn on demand, so ask for one when anything changes.
  useEffect(() => invalidate(), [invalidate, theme, wall, sofa, spots, arranging, selected, active]);

  useFrame((state, delta) => {
    const step = Math.min(delta, 0.05);
    const time = (clock.current += step);
    const moving = time < INTRO_LENGTH + 0.2;
    // Phones refresh the shadows on every third frame of the intro, then once it has finished.
    const landed = moving && time + step >= INTRO_LENGTH + 0.2;
    introFrame.current += 1;
    if (landed || !told.current.ready || reducedMotion || (moving && (!lite || introFrame.current % 3 === 0))) {
      state.gl.shadowMap.needsUpdate = true;
    }

    if (walls.current) walls.current.scale.y = Math.max(0.001, 1 - Math.pow(1 - Math.min(1, time / 0.8), 4));
    materials.reveal.value = THREE.MathUtils.smoothstep(time, 1.35, INTRO_LENGTH);
    const speed = reducedMotion ? 1000 : 6;
    const blend = 1 - Math.exp(-speed * step);
    materials.wall.color.lerp(colours.wall, blend);
    materials.sofa.color.lerp(colours.sofa, blend);
    materials.sofa.roughness = mix(materials.sofa.roughness, colours.sofaRoughness, blend);
    materials.shade.emissiveIntensity = damp(materials.shade.emissiveIntensity, theme === "night" ? 1.7 : 0, speed, step);
    materials.halo.opacity = damp(materials.halo.opacity, theme === "night" ? 0.42 : 0, speed, step) * THREE.MathUtils.smoothstep(time, 1.6, INTRO_LENGTH);
    screen.color.copy(off).lerp(lit, THREE.MathUtils.smoothstep(time, 2, INTRO_LENGTH));

    if (!told.current.ready) {
      told.current.ready = true;
      onReady();
    }
    if (!moving && !told.current.settled) {
      told.current.settled = true;
      onSettled();
    }

    // If this device can't hold a smooth rate, drop the occlusion first, then resolution.
    if (!moving && !reducedMotion && delta < 0.25) {
      pace.current.frames += 1;
      pace.current.time += delta;
      if (pace.current.frames === 90) {
        const ratio = state.viewport.dpr;
        if (pace.current.time / 90 > 1 / 48) {
          if (occlusion) setOcclusion(false);
          else if (ratio > 1) state.setDpr(Math.max(1, ratio - 0.25));
        }
        pace.current = { frames: 0, time: 0 };
      }
    }
  });

  return (
    <>
      <CameraRig link={link} reducedMotion={reducedMotion} />
      <Lighting theme={theme} lite={lite} reducedMotion={reducedMotion} clock={clock} places={places} />
      {stage >= 1 && (
        <>
          <Floor m={materials} />
          <group ref={walls}>
            <Walls m={materials} />
          </group>
        </>
      )}
      {stage >= 2 && (
        <>
          <Drop clock={clock} delay={0.5}>
            <Rug m={materials} />
          </Drop>
          <Drop clock={clock} delay={0.6}>
            <Curtains m={materials} />
          </Drop>
        </>
      )}
      {stage >= 3 && (
        <Drop clock={clock} delay={0.95}>
          <Television m={materials} screen={screen} />
          <WallArt m={materials} />
        </Drop>
      )}
      {FURNITURE.map(({ id, Piece, delay, built: after }) =>
        stage >= after ? (
          <Drop key={id} clock={clock} delay={delay}>
            <Movable id={id} props={props} clock={clock} places={places}>
              <Piece m={materials} />
            </Movable>
          </Drop>
        ) : null,
      )}
      {occlusion && (
        <Suspense fallback={null}>
          <Occlusion link={link} />
        </Suspense>
      )}
      {arranging && <FloorGrid theme={theme} />}
    </>
  );
}

export default function RoomScene(props: RoomSceneProps) {
  const { active, reducedMotion, lite, link } = props;
  const [compiled, setCompiled] = useState(false);
  const onCompiled = useCallback(() => setCompiled(true), []);
  return (
    <Canvas
      shadows={{ type: THREE.VSMShadowMap }}
      dpr={[1, lite ? 1.5 : 1.75]}
      camera={{ position: home, fov: HOME_VIEW.fov, near: 0.1, far: 40, manual: true }}
      frameloop={active && compiled ? (reducedMotion ? "demand" : "always") : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      resize={{ scroll: false }}
      aria-hidden="true"
      onCreated={({ gl }) => {
        // Checking for errors forces the driver to finish compiling right away.
        gl.debug.checkShaderErrors = process.env.NODE_ENV === "development";
        gl.shadowMap.autoUpdate = false;
        gl.shadowMap.needsUpdate = true;
        // Page scrolling stays native (touch-action: pan-y) except while a piece is in hand.
        gl.domElement.addEventListener(
          "touchstart",
          (event) => {
            if (link.current.held && event.cancelable) event.preventDefault();
          },
          { passive: false },
        );
      }}
    >
      <Room {...props} onCompiled={onCompiled} />
    </Canvas>
  );
}
