import * as THREE from "three";
import { FINISHES, weaveCloth } from "./fabrics";
import { SOFA_FABRICS, WALL_COLOURS, type SofaId } from "./layout";
import { createRandom } from "./random";

type Paint = (context: CanvasRenderingContext2D, width: number, height: number) => void;

function paintTexture(width: number, height: number, paint: Paint, colorSpace: THREE.ColorSpace = THREE.SRGBColorSpace) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) paint(context, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = colorSpace;
  texture.anisotropy = 8;
  return texture;
}

/**
 * Herringbone oak, drawn in centimetres over the 520 x 440 cm floor. The same planks are painted
 * twice: once as colour, once as surface data with height in red and roughness in green.
 */
const paintFloor = (layer: "colour" | "surface"): Paint => (c, w, h) => {
  const surface = layer === "surface";
  const random = createRandom(7);
  const long = 52;
  const wide = 10.4;
  c.scale(w / 520, h / 440);
  c.fillStyle = surface ? "rgb(70, 235, 0)" : "#4a3222";
  c.fillRect(0, 0, 520, 440);
  c.translate(260, 220);
  c.rotate(Math.PI / 4);
  const plank = (x: number, y: number, along: boolean) => {
    c.save();
    c.translate(x, y);
    if (!along) c.transform(0, 1, 1, 0, 0, 0);
    const [hue, tone, light] = [random(), random(), random()];
    c.fillStyle = surface
      ? `rgb(${185 + hue * 26}, ${88 + tone * 62}, 0)`
      : `hsl(${27 + hue * 6} ${31 + tone * 9}% ${49 + light * 13}%)`;
    c.fillRect(0.12, 0.12, long - 0.24, wide - 0.24);
    c.lineWidth = 0.22;
    for (let grain = 0; grain < 5; grain++) {
      const at = 0.8 + random() * (wide - 1.6);
      const depth = 0.08 + random() * 0.14;
      c.strokeStyle = surface ? `rgba(110, 215, 0, ${depth * 2})` : `rgba(70, 42, 20, ${depth})`;
      c.beginPath();
      c.moveTo(0.3, at);
      c.bezierCurveTo(long * 0.3, at + random() * 2.4 - 1.2, long * 0.7, at + random() * 2.4 - 1.2, long - 0.3, at);
      c.stroke();
    }
    c.restore();
  };
  const ratio = long / wide;
  for (let row = -48; row < 48; row++) {
    for (let set = -7; set < 7; set++) {
      const x = row * wide + set * long * 2;
      const y = row * wide;
      if (Math.abs(x + y) / Math.SQRT2 > 300 || Math.abs(x - y) / Math.SQRT2 > 380) continue;
      plank(x, y, true);
      plank(x + long, y - (ratio - 1) * wide, false);
    }
  }
};

const paintRug: Paint = (c, w, h) => {
  c.fillStyle = "#cfc8b8";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#bdb4a1";
  for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2);
  c.strokeStyle = "#33447e";
  c.lineWidth = w * 0.012;
  c.strokeRect(w * 0.045, w * 0.045, w * 0.91, h - w * 0.09);
  // Two arcs that echo the print on the wall.
  c.fillStyle = "#33447e";
  c.beginPath();
  c.arc(w * 0.7, h * 0.94, w * 0.17, Math.PI, 0);
  c.fill();
  c.fillStyle = "#b9835a";
  c.beginPath();
  c.arc(w * 0.3, h * 0.06, w * 0.12, 0, Math.PI);
  c.fill();
};

const paintArt: Paint = (c, w, h) => {
  c.fillStyle = "#f0ede4";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#2746c4";
  c.beginPath();
  c.arc(w * 0.5, h * 0.62, w * 0.29, Math.PI, 0);
  c.fill();
  c.fillStyle = "#c98f5f";
  c.beginPath();
  c.arc(w * 0.5, h * 0.36, w * 0.11, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#23282c";
  c.fillRect(w * 0.18, h * 0.64, w * 0.64, h * 0.014);
};

/** Light spilling into the air around the lamp. */
const paintGlow: Paint = (c, w, h) => {
  const glow = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  glow.addColorStop(0, "rgba(255,255,255,0.9)");
  glow.addColorStop(0.25, "rgba(255,255,255,0.32)");
  glow.addColorStop(0.6, "rgba(255,255,255,0.06)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = glow;
  c.fillRect(0, 0, w, h);
};

/** A soft dark patch that grounds furniture where it meets the floor. */
const paintContact: Paint = (c, w, h) => {
  c.shadowColor = "#000";
  c.shadowBlur = w * 0.2;
  c.shadowOffsetX = w * 2;
  c.fillStyle = "#000";
  c.fillRect(w * 0.24 - w * 2, h * 0.24, w * 0.52, h * 0.52);
};

/** Height maps, tileable. Each drives a material's colour variation, normals and roughness. Values run 0 to 1. */
type Height = (u: number, v: number, noise: () => number) => number;

function heightTexture(size: number, height: Height) {
  const noise = createRandom(11);
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = Math.max(0, Math.min(255, height(x / size, y / size, noise) * 255));
      data.fill(value, (y * size + x) * 4, (y * size + x) * 4 + 4);
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

const TAU = Math.PI * 2;
/** Yarns passing over and under each other. */
const weave: Height = (u, v, noise) => {
  const over = Math.sin(u * TAU * 16) * Math.sin(v * TAU * 16) > 0;
  const yarn = Math.abs(Math.sin((over ? v : u) * TAU * 16));
  return 0.3 + yarn * 0.5 + noise() * 0.2;
};
/** Long grain that wanders along u. */
const grain: Height = (u, v, noise) => {
  const drift = Math.sin(u * TAU) * 0.018 + Math.sin(u * TAU * 2 + 1.3) * 0.008;
  const rings = Math.sin((v + drift) * TAU * 9 + Math.sin(v * TAU * 3) * 2.2);
  const fine = Math.sin((v + drift * 0.6) * TAU * 41);
  return 0.6 + rings * 0.2 + fine * 0.1 + noise() * 0.1;
};
/** Trowelled plaster: broad, faint unevenness. */
const plaster: Height = (u, v, noise) =>
  0.55 +
  Math.sin(u * TAU * 3 + Math.sin(v * TAU * 2) * 2) * 0.12 +
  Math.sin(v * TAU * 5 + Math.sin(u * TAU * 3) * 1.7) * 0.1 +
  noise() * 0.14;

/** Iron flecks burnt through a pale glaze. */
const speckle: Height = (u, v, noise) => {
  const fleck = noise();
  return fleck > 0.975 ? 0.05 : 0.58 + fleck * 0.06;
};

interface Surface {
  /** Darkens walls and floor toward the edges where they meet, as bounced light would. */
  corner?: "wall" | "floor";
  relief?: { map: THREE.Texture; repeats: number; depth: number; tint: number; upright?: boolean };
  /** Upholstery from fabrics.ts, in place of relief. */
  cloth?: SofaId;
}

const CORNERS = {
  none: "1.0",
  wall: "mix(0.7, 1.0, smoothstep(0.0, 1.0, max(vWash.x + 2.6, vWash.z + 2.2))) * mix(0.8, 1.0, smoothstep(0.0, 0.6, vWash.y))",
  floor: "mix(0.6, 1.0, smoothstep(0.0, 0.9, vWash.x + 2.6)) * mix(0.6, 1.0, smoothstep(0.0, 0.9, vWash.z + 2.2))",
} as const;

/**
 * Every surface starts as white card and is washed with its real colour from the window
 * side across the room. Relief is projected from three sides at a fixed real-world scale,
 * so weave and grain stay the same size on a cushion and on a two-metre sofa.
 */
export function createMaterials() {
  const reveal = { value: 0 };
  const card = { value: new THREE.Color("#f1f2ef") };
  const textures = {
    floor: paintTexture(1024, 866, paintFloor("colour")),
    floorSurface: paintTexture(1024, 866, paintFloor("surface"), THREE.NoColorSpace),
    rug: paintTexture(512, 400, paintRug),
    art: paintTexture(320, 440, paintArt),
    contact: paintTexture(128, 128, paintContact),
    glow: paintTexture(128, 128, paintGlow),
    weave: heightTexture(128, weave),
    grain: heightTexture(256, grain),
    plaster: heightTexture(128, plaster),
    speckle: heightTexture(128, speckle),
  };
  const fabric = { map: textures.weave, repeats: 3.6, depth: 0.0026, tint: 0.6 };
  const wood = { map: textures.grain, repeats: 1.5, depth: 0.0005, tint: 0.42 };

  // Woven the first time each is chosen, so only the visible fabrics cost any time.
  const cloths = new Map<SofaId, Promise<THREE.Texture>>();
  const covering: (() => Promise<void>)[] = [];
  let disposed = false;
  const clothFor = (id: SofaId) => {
    const cloth = cloths.get(id) ?? weaveCloth(id);
    cloths.set(id, cloth);
    return cloth;
  };
  /** Swaps the cloth once it is woven, unless another was picked in the meantime. */
  const upholster = async (material: THREE.Material, id: SofaId) => {
    material.userData.cloth = id;
    const texture = await clothFor(id);
    if (disposed) return texture.dispose();
    if (material.userData.cloth !== id) return;
    const { repeats, depth, tone, folds, sheen } = FINISHES[id];
    material.userData.relief.value = texture;
    material.userData.size.value.set(repeats, depth, tone);
    material.userData.finish.value.set(folds, sheen);
  };

  const make = (options: THREE.MeshStandardMaterialParameters, { corner, relief, cloth }: Surface = {}) => {
    const material = new THREE.MeshStandardMaterial({ roughness: 0.85, ...options });
    const uniforms = {
      uReveal: reveal,
      uCard: card,
      uRelief: { value: (relief?.map ?? null) as THREE.Texture | null },
      uReliefSize: { value: new THREE.Vector3(relief?.repeats, relief?.depth, relief?.tint) },
      uFinish: { value: new THREE.Vector2() },
    };
    if (cloth) {
      material.defines = { ...material.defines, RELIEF: "", CLOTH: "" };
      material.userData = { relief: uniforms.uRelief, size: uniforms.uReliefSize, finish: uniforms.uFinish };
      covering.push(() => upholster(material, material.userData.cloth ?? cloth));
    }
    if (relief) material.defines = { ...material.defines, RELIEF: "", ...(relief.upright && { UPRIGHT: "" }) };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWash;\nvarying vec3 vSpot;\nvarying vec3 vFacing;")
        .replace(
          "#include <project_vertex>",
          `#include <project_vertex>
          vec4 washPosition = vec4(transformed, 1.0);
          vFacing = normal;
          #ifdef USE_INSTANCING
            washPosition = instanceMatrix * washPosition;
            vFacing = mat3(instanceMatrix) * normal;
          #endif
          vSpot = washPosition.xyz;
          vWash = (modelMatrix * washPosition).xyz;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          varying vec3 vWash;
          varying vec3 vSpot;
          varying vec3 vFacing;
          uniform float uReveal;
          uniform vec3 uCard;
          #ifdef RELIEF
            uniform sampler2D uRelief;
            uniform vec3 uReliefSize;
            uniform vec2 uFinish;
            vec3 reliefAt(float scale) {
              vec3 sides = pow(abs(normalize(vFacing)), vec3(6.0));
              sides /= sides.x + sides.y + sides.z;
              vec3 p = vSpot * uReliefSize.x * scale;
              #ifdef UPRIGHT
                return texture2D(uRelief, p.yz).rgb * sides.x + texture2D(uRelief, p.xz).rgb * sides.y + texture2D(uRelief, p.yx).rgb * sides.z;
              #else
                return texture2D(uRelief, p.zy).rgb * sides.x + texture2D(uRelief, p.xz).rgb * sides.y + texture2D(uRelief, p.xy).rgb * sides.z;
              #endif
            }
          #endif`,
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float washEdge = uReveal * 9.0 - (vWash.x + 2.7) - (2.6 - vWash.y) * 0.5;
          float washed = smoothstep(0.0, 1.6, washEdge);
          #ifdef RELIEF
            vec3 layers = reliefAt(1.0);
            float relief = layers.r;
            #ifdef CLOTH
              // The folds are read again at a larger scale, so they never line up with the weave.
              float folds = reliefAt(0.45).b;
              diffuseColor.rgb *= 1.0 + (layers.g - 0.5) * uReliefSize.z + (folds - 0.5) * 0.22;
            #else
              diffuseColor.rgb *= 1.0 + (relief - 0.6) * uReliefSize.z;
            #endif
          #endif
          diffuseColor.rgb = mix(uCard, diffuseColor.rgb, washed) * ${CORNERS[corner ?? "none"]};`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
          #ifdef RELIEF
            // Raised threads and grain are worn smoother than the pits between them.
            roughnessFactor = clamp(roughnessFactor * (1.0 + (0.6 - relief) * 0.7), 0.05, 1.0);
          #endif`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
          #ifdef RELIEF
            vec3 reliefX = dFdx(-vViewPosition);
            vec3 reliefY = dFdy(-vViewPosition);
            vec3 across = cross(reliefY, normal);
            vec3 down = cross(normal, reliefX);
            float facing = dot(reliefX, across) * faceDirection;
            float lift = relief * uReliefSize.y * washed;
            #ifdef CLOTH
              lift += folds * uFinish.x * washed;
            #endif
            normal = normalize(abs(facing) * normal - sign(facing) * (dFdx(lift) * across + dFdy(lift) * down));
          #endif
          #ifdef CLOTH
            float edge = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.0);
            diffuseColor.rgb *= 1.0 + uFinish.y * washed * (edge * 1.1 - 0.12);
          #endif`,
        );
    };
    material.customProgramCacheKey = () => `wash-${corner}`;
    return material;
  };

  const materials = {
    wall: make({ color: WALL_COLOURS[0].hex, roughness: 0.94 }, { corner: "wall", relief: { map: textures.plaster, repeats: 0.9, depth: 0.004, tint: 0.1 } }),
    trim: make({ color: "#efede6", roughness: 0.55 }),
    cut: make({ color: "#23282c", roughness: 0.9 }),
    floor: make({ map: textures.floor, bumpMap: textures.floorSurface, bumpScale: 0.7, roughnessMap: textures.floorSurface, roughness: 1 }, { corner: "floor" }),
    slab: make({ color: "#a9a69b" }),
    rug: make({ map: textures.rug, roughness: 1 }, { relief: { ...fabric, repeats: 4, depth: 0.003, tint: 0.7 } }),
    sofa: make({ color: SOFA_FABRICS[0].hex, roughness: FINISHES[SOFA_FABRICS[0].id].roughness }, { cloth: SOFA_FABRICS[0].id }),
    cover: make({ color: "#3a5284", roughness: 0.7 }),
    pillow: make({ color: "#d3c9b5", roughness: 0.95 }, { cloth: "oat" }),
    chair: make({ color: "#cfc4af", roughness: 0.95 }, { relief: { ...fabric, repeats: 2.8, depth: 0.0042 } }),
    cushion: make({ color: "#b8764a", roughness: 0.95 }, { cloth: "oat" }),
    linen: make({ color: "#d9d3c5", roughness: 1, side: THREE.DoubleSide }, { relief: { ...fabric, tint: 0.3 } }),
    walnut: make({ color: "#74492e", roughness: 0.48 }, { relief: wood }),
    slats: make({ color: "#7d5136", roughness: 0.5 }, { relief: { ...wood, upright: true } }),
    oak: make({ color: "#c0935f", roughness: 0.5 }, { relief: wood }),
    oakUpright: make({ color: "#c0935f", roughness: 0.5 }, { relief: { ...wood, upright: true } }),
    metal: make({ color: "#1f2326", roughness: 0.38, metalness: 0.6 }),
    brass: make({ color: "#b08a4e", roughness: 0.32, metalness: 0.85 }),
    ceramic: make({ color: "#e6e2d8", roughness: 0.35 }),
    stoneware: make({ vertexColors: true, roughness: 0.5 }, { relief: { map: textures.speckle, repeats: 3.4, depth: 0.0006, tint: 0.9 } }),
    straw: make({ color: "#d3b48a", roughness: 0.95, side: THREE.DoubleSide }),
    leaf: make({ color: "#3f6440", roughness: 0.5, side: THREE.DoubleSide }),
    soil: make({ color: "#33271f" }),
    book: make({ color: "#ffffff", roughness: 0.8 }),
    art: make({ map: textures.art, roughness: 0.8 }),
    contact: new THREE.MeshBasicMaterial({ map: textures.contact, transparent: true, opacity: 0.6, depthWrite: false }),
    shade: make({ color: "#efe2c8", emissive: "#ffb765", emissiveIntensity: 0, side: THREE.DoubleSide }),
    halo: new THREE.SpriteMaterial({
      map: textures.glow,
      color: "#ff9d4a",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  };

  return {
    ...materials,
    reveal,
    textures: Object.values(textures),
    /** Weaves the first fabrics. Call once the page is ready for the work. */
    async weaveFirst() {
      for (const next of covering) await next();
      return Promise.all(cloths.values());
    },
    /** Re-covers the sofa. Its colour is blended separately. */
    coverSofa: (id: SofaId) => upholster(materials.sofa, id),
    dispose() {
      disposed = true;
      Object.values(materials).forEach((material) => material.dispose());
      Object.values(textures).forEach((texture) => texture.dispose());
      cloths.forEach((cloth) => cloth.then((texture) => texture.dispose()));
    },
  };
}

export type RoomMaterials = ReturnType<typeof createMaterials>;
