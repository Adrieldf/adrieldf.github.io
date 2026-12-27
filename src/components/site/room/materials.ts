import * as THREE from "three";
import { SOFA_FABRICS, WALL_COLOURS } from "./layout";

/** Small deterministic random source, so the room looks the same on every visit. */
export function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

type Paint = (context: CanvasRenderingContext2D, width: number, height: number) => void;

function paintTexture(width: number, height: number, paint: Paint, repeat?: [number, number]) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (context) paint(context, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  if (repeat) {
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(...repeat);
  }
  return texture;
}

const paintFloor: Paint = (c, w, h) => {
  const random = createRandom(7);
  // Drawn in 1536 x 1300 units, whatever the texture size.
  c.scale(w / 1536, h / 1300);
  w = 1536;
  h = 1300;
  const rows = 14;
  const rowHeight = h / rows;
  for (let row = 0; row < rows; row++) {
    let x = -random() * 340;
    while (x < w) {
      const length = 300 + random() * 260;
      c.fillStyle = `hsl(${29 + random() * 5} ${30 + random() * 8}% ${59 + random() * 9}%)`;
      c.fillRect(x, row * rowHeight, length, rowHeight);
      c.strokeStyle = "rgba(84, 56, 30, 0.10)";
      c.lineWidth = 1;
      for (let grain = 0; grain < 7; grain++) {
        const y = row * rowHeight + random() * rowHeight;
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(x + length * 0.3, y + random() * 5 - 2.5, x + length * 0.6, y + random() * 5 - 2.5, x + length, y);
        c.stroke();
      }
      c.strokeStyle = "rgba(60, 38, 20, 0.42)";
      c.lineWidth = 1.6;
      c.strokeRect(x, row * rowHeight, length, rowHeight);
      x += length;
    }
  }
};

const paintRug: Paint = (c, w, h) => {
  const random = createRandom(3);
  c.fillStyle = "#ddd8ca";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#5c6b86";
  c.lineWidth = 7;
  c.strokeRect(34, 34, w - 68, h - 68);
  c.lineWidth = 2.5;
  c.strokeRect(50, 50, w - 100, h - 100);
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = random() > 0.5 ? "rgba(255,255,255,0.10)" : "rgba(60,50,30,0.07)";
    c.fillRect(random() * w, random() * h, 3, 1);
  }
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

/** A soft dark patch that grounds furniture where it meets the floor. */
const paintContact: Paint = (c, w, h) => {
  c.shadowColor = "#000";
  c.shadowBlur = w * 0.2;
  c.shadowOffsetX = w * 2;
  c.fillStyle = "#000";
  c.fillRect(w * 0.24 - w * 2, h * 0.24, w * 0.52, h * 0.52);
};

const paintWeave: Paint = (c, w, h) => {
  const random = createRandom(11);
  c.fillStyle = "#f4f4f4";
  c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) {
    for (let x = 0; x < w; x += 4) {
      const shade = 205 + random() * 50;
      c.fillStyle = `rgb(${shade} ${shade} ${shade})`;
      c.fillRect(x + ((y / 4) % 2) * 2, y, 3, 3);
    }
  }
};

/**
 * Every surface starts as white card and is washed with its real colour from the window
 * side across the room. One shared uniform drives it, so the intro costs nothing afterwards.
 */
export function createMaterials() {
  const reveal = { value: 0 };
  const card = { value: new THREE.Color("#f1f2ef") };
  const textures = {
    floor: paintTexture(1024, 866, paintFloor),
    rug: paintTexture(768, 600, paintRug),
    art: paintTexture(320, 440, paintArt),
    contact: paintTexture(128, 128, paintContact),
    weave: paintTexture(128, 128, paintWeave, [3, 3]),
  };

  /** `corners` darkens walls and floor toward the edges where they meet, as bounced light would. */
  const corners = {
    none: "1.0",
    wall: "mix(0.8, 1.0, smoothstep(0.0, 0.9, max(vWash.x + 2.6, vWash.z + 2.2))) * mix(0.86, 1.0, smoothstep(0.0, 0.5, vWash.y))",
    floor: "mix(0.72, 1.0, smoothstep(0.0, 0.8, vWash.x + 2.6)) * mix(0.72, 1.0, smoothstep(0.0, 0.8, vWash.z + 2.2))",
  };
  const make = (options: THREE.MeshStandardMaterialParameters, shade: keyof typeof corners = "none") => {
    const material = new THREE.MeshStandardMaterial({ roughness: 0.85, ...options });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uReveal = reveal;
      shader.uniforms.uCard = card;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWash;")
        .replace(
          "#include <project_vertex>",
          `#include <project_vertex>
          vec4 washPosition = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            washPosition = instanceMatrix * washPosition;
          #endif
          vWash = (modelMatrix * washPosition).xyz;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWash;\nuniform float uReveal;\nuniform vec3 uCard;")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float washEdge = uReveal * 9.0 - (vWash.x + 2.7) - (2.6 - vWash.y) * 0.5;
          diffuseColor.rgb = mix(uCard, diffuseColor.rgb, smoothstep(0.0, 1.6, washEdge));
          diffuseColor.rgb *= ${corners[shade]};`,
        );
    };
    material.customProgramCacheKey = () => `wash-${shade}`;
    return material;
  };

  const materials = {
    wall: make({ color: WALL_COLOURS[0].hex, roughness: 0.95 }, "wall"),
    trim: make({ color: "#f3f2ed", roughness: 0.6 }),
    cut: make({ color: "#23282c", roughness: 0.9 }),
    floor: make({ map: textures.floor, roughness: 0.62 }, "floor"),
    slab: make({ color: "#b9b6ab" }),
    rug: make({ map: textures.rug, roughness: 1 }),
    sofa: make({ color: SOFA_FABRICS[0].hex, map: textures.weave, roughness: 0.95 }),
    chair: make({ color: "#d8cfbd", map: textures.weave, roughness: 0.95 }),
    cushion: make({ color: "#d3a27a", map: textures.weave, roughness: 0.95 }),
    walnut: make({ color: "#7a5236", roughness: 0.5 }),
    oak: make({ color: "#c79f70", roughness: 0.55 }),
    metal: make({ color: "#25292c", roughness: 0.42, metalness: 0.5 }),
    ceramic: make({ color: "#eceae3", roughness: 0.4 }),
    leaf: make({ color: "#4c6b46", roughness: 0.7, side: THREE.DoubleSide }),
    soil: make({ color: "#3f3128" }),
    book: make({ color: "#ffffff", roughness: 0.8 }),
    art: make({ map: textures.art, roughness: 0.8 }),
    contact: new THREE.MeshBasicMaterial({ map: textures.contact, transparent: true, opacity: 0.55, depthWrite: false }),
    shade: make({ color: "#f4ead6", emissive: "#ffc98a", emissiveIntensity: 0, side: THREE.DoubleSide }),
  };

  return {
    ...materials,
    reveal,
    textures: Object.values(textures),
    dispose() {
      Object.values(materials).forEach((material) => material.dispose());
      Object.values(textures).forEach((texture) => texture.dispose());
    },
  };
}

export type RoomMaterials = ReturnType<typeof createMaterials>;
