"use client";
/* eslint-disable react-hooks/immutability -- the pass, its uniforms and scene objects are Three.js state, not React's. */
import { useEffect, useMemo, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import type { RoomLink } from "./RoomScene";

/**
 * Ground-truth ambient occlusion: darkens creases and the gaps between things.
 * The room is drawn straight to the canvas, keeping its antialiasing and transparent
 * background, and the occlusion is then multiplied on top.
 */
export default function Occlusion({ link }: { link: RefObject<RoomLink> }) {
  const { scene, camera, size, viewport } = useThree();

  const effect = useMemo(() => {
    const pass = new GTAOPass(scene, camera, 2, 2);
    pass.output = GTAOPass.OUTPUT.Off;
    pass.normalMaterial.side = THREE.DoubleSide;
    pass.updateGtaoMaterial({ radius: 0.3, distanceExponent: 1.6, thickness: 0.1, scale: 1.1, samples: 12 });
    pass.updatePdMaterial({ radius: 14, samples: 16, rings: 3, lumaPhi: 10, depthPhi: 1, normalPhi: 0.8 });
    const multiply = new THREE.ShaderMaterial({
      uniforms: { occlusion: { value: pass.gtaoMap }, strength: { value: 0 } },
      vertexShader: "varying vec2 spot; void main() { spot = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `
        varying vec2 spot;
        uniform sampler2D occlusion;
        uniform float strength;
        void main() {
          float open = mix(1.0, texture2D(occlusion, spot).r, strength);
          // Shadowed creases keep a little warmth, as light bouncing off wood would.
          gl_FragColor = vec4(pow(vec3(open), vec3(0.88, 1.0, 1.08)), 1.0);
        }`,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: THREE.CustomBlending,
      blendSrc: THREE.DstColorFactor,
      blendDst: THREE.ZeroFactor,
      blendSrcAlpha: THREE.ZeroFactor,
      blendDstAlpha: THREE.OneFactor,
    });
    return { pass, multiply, quad: new FullScreenQuad(multiply) };
  }, [scene, camera]);

  useEffect(
    () => () => {
      effect.pass.dispose();
      effect.pass.gtaoMaterial.dispose();
      effect.multiply.dispose();
      effect.quad.dispose();
    },
    [effect],
  );
  // Same pixels as the canvas: anything coarser leaves steps along every edge.
  useEffect(
    () => effect.pass.setSize(Math.max(1, Math.floor(size.width * viewport.dpr)), Math.max(1, Math.floor(size.height * viewport.dpr))),
    [effect, size, viewport.dpr],
  );

  // A positive priority hands drawing over from React Three Fiber to this component.
  useFrame(({ gl }) => {
    gl.setRenderTarget(null);
    gl.render(scene, camera);
    // Fades out early on the way to the TV: it costs most when the room fills the window, and the TV picture must match the page's own video exactly.
    const strength = 1 - THREE.MathUtils.smoothstep(link.current.dock ? link.current.travel : 0, 0.08, 0.4);
    if (strength === 0) return;

    const swapped: THREE.Object3D[] = [];
    scene.traverse((object) => {
      const { unoccluded, occluder } = object.userData;
      if ((unoccluded && object.visible) || occluder) swapped.push(object);
    });
    swapped.forEach((object) => (object.visible = !object.visible));
    effect.pass.render(gl, null as never, null as never, 0, false);
    swapped.forEach((object) => (object.visible = !object.visible));

    effect.multiply.uniforms.strength.value = strength;
    const { autoClear } = gl;
    gl.autoClear = false;
    gl.setRenderTarget(null);
    effect.quad.render(gl);
    gl.autoClear = autoClear;
  }, 1);
  return null;
}
