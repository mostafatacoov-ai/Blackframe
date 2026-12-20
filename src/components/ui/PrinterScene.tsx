'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { buildLattice, HALF_HEIGHT, latticeGlsl } from '@/components/ui/lattice';

/* ------------------------------------------------------------------
   The print: a pose for every moment of the loop.
   World height 0 is the surface of the resin. The object hangs from the
   build plate and is printed from the top down, as in a real resin printer.
------------------------------------------------------------------- */

const LAYERS = 38;
const LAYER_SECONDS = 1;
const LAYER_HEIGHT = (2 * HALF_HEIGHT) / LAYERS;
/** How far the plate lifts to peel a layer off the bottom of the vat. */
const PEEL = 0.12;
const PRINT_SECONDS = LAYERS * LAYER_SECONDS;
const HOLD_SECONDS = 7;
const RESET_SECONDS = 2.4;
const LOOP_SECONDS = PRINT_SECONDS + HOLD_SECONDS + RESET_SECONDS;
const FINAL_LIFT = 0.3;
/** Start with part of the object already there, so that there is something to see at once. */
const START_SECONDS = PRINT_SECONDS * 0.42;
/** The finished object, hanging still. */
const FINISHED_SECONDS = PRINT_SECONDS + HOLD_SECONDS - 0.1;

const OUT_OF_SIGHT = -20;

interface Pose {
  /** Height of the centre of the object. */
  plate: number;
  /** Height inside the object down to which it has been printed. */
  cut: number;
  /** Strength of the UV light under the vat. */
  flash: number;
  ripple: number;
  /** Height of the light that cures the finished object. */
  sweep: number;
  /** 0: solid, 1: gone. */
  fade: number;
  /** Share of the object that is printed. */
  progress: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (from: number, to: number, v: number) => {
  const t = clamp01((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function poseAt(seconds: number): Pose {
  const t = seconds % LOOP_SECONDS;

  if (t < PRINT_SECONDS) {
    const layer = Math.floor(t / LAYER_SECONDS);
    const phase = t / LAYER_SECONDS - layer;
    // First the light hardens a layer under the surface, then the plate lifts it off and comes back down.
    const move = clamp01((phase - 0.34) / 0.66);
    return {
      plate: -HALF_HEIGHT + LAYER_HEIGHT * (layer + smoothstep(0, 1, move)) + PEEL * Math.sin(Math.PI * move),
      cut: HALF_HEIGHT - LAYER_HEIGHT * (layer + smoothstep(0.08, 0.32, phase)),
      flash: smoothstep(0, 0.09, phase) * (1 - smoothstep(0.26, 0.6, phase)),
      ripple: 0.2 + Math.sin(Math.PI * move),
      sweep: OUT_OF_SIGHT,
      // The raft and the supports of a new print take shape first.
      fade: 1 - smoothstep(0, 0.8, t),
      progress: t / PRINT_SECONDS,
    };
  }

  const held = t - PRINT_SECONDS;
  const reset = clamp01((held - HOLD_SECONDS) / RESET_SECONDS);
  return {
    plate: HALF_HEIGHT + FINAL_LIFT * smoothstep(0, 1.6, held) - (2 * HALF_HEIGHT + FINAL_LIFT) * smoothstep(0.35, 1, reset),
    cut: OUT_OF_SIGHT,
    flash: 0,
    ripple: 0.12,
    sweep: held > 1.2 && held < 5.4 ? 3.4 - 4 * smoothstep(1.2, 5.2, held) : OUT_OF_SIGHT,
    fade: smoothstep(0, 0.4, reset) * 1.01,
    progress: 1,
  };
}

/* ------------------------------------------------------------------
   Shaders. Two fixed lights: a warm key from the front left and a sky
   blue one from behind. Everything else is the light of the print itself.
------------------------------------------------------------------- */

const vertexShader = /* glsl */ `
  varying vec3 vObject;
  varying vec3 vWorld;
  varying vec3 vNormalWorld;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vObject = position;
    vWorld = world.xyz;
    vNormalWorld = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const common = /* glsl */ `
  uniform vec3 uDeep;
  uniform vec3 uAmber;
  uniform vec3 uPale;
  uniform vec3 uSky;
  uniform float uFlash;
  varying vec3 vObject;
  varying vec3 vWorld;
  varying vec3 vNormalWorld;

  const vec3 KEY = vec3(-0.4016, 0.7230, 0.5623);
  const vec3 BACK = vec3(0.8246, 0.2910, -0.4851);

  float saturate1(float v) { return clamp(v, 0.0, 1.0); }
`;

/** Amber resin: no real transparency, but light that wraps around and shines through from behind. */
const resinShader = /* glsl */ `
  ${common}
  uniform float uCutHeight;
  uniform float uSweep;
  uniform float uFade;

  float hash(vec3 p) {
    return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  }

  void main() {
    if (vWorld.y < uCutHeight) discard;
    if (uFade > 0.0 && hash(floor(vObject * 24.0)) < uFade) discard;

    vec3 n = normalize(vNormalWorld) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 v = normalize(cameraPosition - vWorld);

    float wrap = saturate1(dot(n, KEY) * 0.6 + 0.4);
    float rim = pow(1.0 - saturate1(dot(n, v)), 2.5);
    float through = pow(saturate1(-dot(v, normalize(BACK + n * 0.45))), 2.0);
    float gloss = pow(saturate1(dot(n, normalize(KEY + v))), 70.0);
    float light = 0.02 + 0.66 * wrap * wrap + 0.6 * through + 0.4 * rim;

    // Faint lines where one layer meets the next.
    float seam = smoothstep(0.7, 1.0, abs(fract(vObject.y / ${LAYER_HEIGHT.toFixed(5)}) - 0.5) * 2.0);

    vec3 color = uDeep * (1.0 - saturate1(light)) * 0.75 + uAmber * light * 1.08 + uPale * light * light * light * 0.2;
    color *= 1.0 - 0.1 * seam;
    color += uSky * rim * saturate1(dot(n, BACK)) * 0.5 + vec3(gloss * 0.75);
    if (!gl_FrontFacing) color *= 0.5;

    // The newest layer glows, the vat lights the object from below, and at the end the curing light passes.
    float height = max(vWorld.y, 0.0);
    float below = exp(-height * 1.4) * saturate1(0.45 - n.y * 0.8);
    float sweep = exp(-abs(vWorld.y - uSweep) * 6.0);
    color += uPale * exp(-(vWorld.y - uCutHeight) * 8.0) * (0.3 + 0.9 * uFlash);
    color += below * (uAmber * 0.25 + uSky * uFlash * 1.3);
    color += sweep * (uPale * 0.3 + uSky * rim * 1.2);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** The liquid surface. During a flash it shows the true cross-section of the layer being printed. */
const surfaceShader = /* glsl */ `
  ${common}
  uniform float uCut;
  uniform float uTime;
  uniform float uRipple;
  uniform vec2 uHalfSize;
  ${latticeGlsl}

  void main() {
    float printing = step(${(-HALF_HEIGHT - 1).toFixed(4)}, uCut);
    float layer = clamp(uCut, ${(0.02 - HALF_HEIGHT).toFixed(4)}, ${(HALF_HEIGHT - 0.02).toFixed(4)});
    float slice = mix(1.0, latticeAt(vec3(vObject.x, layer, vObject.z)), printing);
    float away = max(slice, 0.0);
    float mask = 1.0 - smoothstep(-0.015, 0.015, slice);

    float wave = sin(away * 46.0 - uTime * 9.0) * exp(-away * 5.0) * uRipple * 0.16
      + sin(vObject.x * 5.0 + uTime) * 0.012
      + sin(vObject.z * 6.5 - uTime * 0.8) * 0.012;
    vec2 outward = vObject.xz / max(length(vObject.xz), 0.001);
    vec3 n = normalize(vec3(outward.x * wave, 1.0, outward.y * wave));
    vec3 v = normalize(cameraPosition - vWorld);

    float fresnel = pow(1.0 - saturate1(dot(n, v)), 3.0);
    float gloss = pow(saturate1(dot(reflect(-v, n), vec3(-0.3522, 0.5534, -0.7547))), 24.0);
    vec2 inset = uHalfSize - abs(vObject.xz);
    float edge = smoothstep(0.0, 0.5, min(inset.x, inset.y));

    vec3 color = uDeep * (0.15 + 0.55 * edge) + uAmber * (0.04 + fresnel * 0.3) + uPale * gloss * 0.5;
    color += uAmber * exp(-away * 5.0) * 0.16 * printing;
    color += uFlash * (vec3(0.8, 0.95, 1.0) * mask * 1.4 + uSky * (exp(-away * 9.0) * 0.9 + exp(-away * 2.4) * 0.35));

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const metalShader = /* glsl */ `
  ${common}
  uniform vec3 uColor;

  void main() {
    vec3 n = normalize(vNormalWorld);
    vec3 v = normalize(cameraPosition - vWorld);
    float key = saturate1(dot(n, KEY));
    float back = saturate1(dot(n, BACK));
    float keyGloss = pow(saturate1(dot(n, normalize(KEY + v))), 30.0);
    float backGloss = pow(saturate1(dot(n, normalize(BACK + v))), 12.0);

    // The vat is a light of its own.
    vec3 toVat = vec3(0.0, 0.1, 0.0) - vWorld;
    float vat = saturate1(dot(n, normalize(toVat))) / (0.4 + dot(toVat, toVat));

    vec3 color = uColor * (0.35 + 1.1 * key + uSky * back * 2.2 + (uSky * uFlash * 9.0 + uAmber * 1.6) * vat);
    color += vec3(keyGloss * 0.05) + uSky * backGloss * 0.15;

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/** The line of UV light that escapes between the vat and the base. */
const glowShader = /* glsl */ `
  ${common}

  void main() {
    gl_FragColor = vec4(uSky * (0.12 + 1.1 * uFlash), 1.0);
    #include <colorspace_fragment>
  }
`;

/* ------------------------------------------------------------------
   The printer, built once and then only moved.
------------------------------------------------------------------- */

const VAT = { width: 2.56, depth: 2 };

type Box = [width: number, height: number, depth: number, x: number, y: number, z: number];

function createPrinter(step: number) {
  const disposables: Array<{ dispose(): void }> = [];
  const keep = <T extends { dispose(): void }>(resource: T): T => {
    disposables.push(resource);
    return resource;
  };

  // Every material points at the same values, so one change reaches all of them.
  const uniforms = {
    uDeep: { value: new THREE.Color('#5c2a02') },
    uAmber: { value: new THREE.Color('#f59e0b') },
    uPale: { value: new THREE.Color('#ffd58a') },
    uSky: { value: new THREE.Color('#38bdf8') },
    uFlash: { value: 0 },
    uCut: { value: 0 },
    uCutHeight: { value: 0 },
    uSweep: { value: OUT_OF_SIGHT },
    uFade: { value: 0 },
    uTime: { value: 0 },
    uRipple: { value: 0 },
    uHalfSize: { value: new THREE.Vector2(VAT.width / 2, VAT.depth / 2) },
  };
  const material = (fragmentShader: string, extra: Record<string, THREE.IUniform> = {}, side: THREE.Side = THREE.FrontSide) =>
    keep(new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...uniforms, ...extra }, side }));

  const resin = material(resinShader, {}, THREE.DoubleSide);
  const metal = (color: string) => material(metalShader, { uColor: { value: new THREE.Color(color) } });
  const dark = metal('#1b1c22');
  const body = metal('#2b2d35');
  const steel = metal('#8d929e');

  const printer = new THREE.Group();
  const moving = new THREE.Group();
  printer.add(moving);

  const add = (parent: THREE.Group, geometry: THREE.BufferGeometry, look: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(keep(geometry), look);
    mesh.position.set(x, y, z);
    parent.add(mesh);
  };
  const box = (parent: THREE.Group, look: THREE.Material, [width, height, depth, x, y, z]: Box) =>
    add(parent, new RoundedBoxGeometry(width, height, depth, 2, Math.min(0.035, height / 3, width / 3)), look, x, y, z);

  // Base, light gap, vat
  box(printer, dark, [2.96, 0.42, 2.75, 0, -0.57, -0.22]);
  box(printer, material(glowShader), [2.8, 0.06, 2.24, 0, -0.33, 0]);
  for (const side of [-1, 1]) {
    box(printer, body, [VAT.width + 0.18, 0.36, 0.09, 0, -0.1, side * (VAT.depth / 2 + 0.045)]);
    box(printer, body, [0.09, 0.36, VAT.depth, side * (VAT.width / 2 + 0.045), -0.1, 0]);
  }
  add(printer, new THREE.PlaneGeometry(VAT.width, VAT.depth).rotateX(-Math.PI / 2), material(surfaceShader));

  // Column with two rails
  box(printer, dark, [0.62, 4.05, 0.3, 0, 1.66, -1.42]);
  for (const side of [-1, 1]) box(printer, steel, [0.07, 3.9, 0.06, side * 0.17, 1.66, -1.24]);

  // Build plate and the arm that carries it
  box(moving, steel, [1.62, 0.14, 1.3, 0, HALF_HEIGHT + 0.27, 0]);
  box(moving, body, [0.46, 0.2, 0.46, 0, HALF_HEIGHT + 0.44, 0]);
  box(moving, body, [0.5, 0.16, 1.3, 0, HALF_HEIGHT + 0.6, -0.55]);

  // The object, with the raft and the thin supports that hold it to the plate
  const lattice = buildLattice(step);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(lattice.positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(lattice.normals, 3));
  geometry.setIndex(new THREE.BufferAttribute(lattice.indices, 1));
  add(moving, geometry, resin);
  add(moving, new THREE.CylinderGeometry(0.66, 0.6, 0.04, 48), resin, 0, HALF_HEIGHT + 0.18, 0);
  const support = keep(new THREE.CylinderGeometry(0.035, 0.016, 0.2, 8));
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const pin = new THREE.Mesh(support, resin);
    pin.position.set(Math.cos(angle) * 0.4, HALF_HEIGHT + 0.08, Math.sin(angle) * 0.4);
    moving.add(pin);
  }

  return {
    object: printer,
    update(seconds: number, turn: number): Pose {
      const pose = poseAt(seconds);
      moving.position.y = pose.plate;
      printer.rotation.y = turn;
      uniforms.uFlash.value = pose.flash;
      uniforms.uCut.value = pose.cut;
      uniforms.uCutHeight.value = pose.plate + pose.cut;
      uniforms.uSweep.value = pose.sweep;
      uniforms.uFade.value = pose.fade;
      uniforms.uTime.value = seconds % LOOP_SECONDS;
      uniforms.uRipple.value = pose.ripple;
      return pose;
    },
    dispose: () => disposables.forEach((resource) => resource.dispose()),
  };
}

/** Frames slower than this are a struggle. After enough of them the animation gives up and stays still. */
const SLOW_FRAME = 0.1;
const SLOW_LIMIT = 30;

interface SceneProps {
  /** Whether time passes. */
  running: boolean;
  /** Show the finished object instead of the print. */
  still: boolean;
  onFirstFrame: () => void;
  onProgress: (share: number) => void;
  onSlow: () => void;
}

function Printer({ running, still, onFirstFrame, onProgress, onSlow }: SceneProps) {
  // Fewer triangles on phones: about 36,000 instead of 66,000.
  const printer = useMemo(() => createPrinter(window.innerWidth < 768 ? 0.05 : 0.038), []);
  const invalidate = useThree((state) => state.invalidate);
  const seconds = useRef(START_SECONDS);
  const pointer = useRef(0);
  const turn = useRef(-0.5);
  const drawn = useRef(false);
  const slow = useRef(0);

  useEffect(() => () => printer.dispose(), [printer]);

  useEffect(() => invalidate(), [still, invalidate]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current = (event.clientX / window.innerWidth) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useFrame((_, delta) => {
    if (running) {
      const passed = Math.min(delta, 0.05);
      seconds.current += passed;
      const target = -0.5 + Math.sin(seconds.current * 0.22) * 0.2 + pointer.current * 0.16;
      turn.current += (target - turn.current) * Math.min(1, passed * 2.5);

      // A pause of a second or more is the browser's doing, not the graphics card's.
      if (delta < 1) slow.current = Math.max(0, slow.current + (delta > SLOW_FRAME ? 1 : -1));
      if (slow.current > SLOW_LIMIT) onSlow();
    }
    const pose = printer.update(still ? FINISHED_SECONDS : seconds.current, turn.current);
    onProgress(pose.progress);
    if (!drawn.current) {
      drawn.current = true;
      onFirstFrame();
    }
  });

  return <primitive object={printer.object} />;
}

/* ------------------------------------------------------------------
   Canvas. When it can't be shown, the frame around it (PrinterStage)
   keeps the still drawing.
------------------------------------------------------------------- */

function hasWebGL2() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface PrinterSceneProps extends SceneProps {
  visible: boolean;
  /** The scene can't be shown (any more). */
  onFail: () => void;
}

export default function PrinterScene({ visible, onFail, ...scene }: PrinterSceneProps) {
  const supported = useMemo(hasWebGL2, []);
  if (!supported) return null;

  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.75, 10.3], fov: 30, near: 1, far: 30 }}
      frameloop={scene.running ? 'always' : visible ? 'demand' : 'never'}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      resize={{ scroll: false }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0, 1.3, 0);
        gl.domElement.addEventListener('webglcontextlost', onFail);
        gl.debug.onShaderError = (context, program) => {
          console.error('[printer] The shader did not compile:', context.getProgramInfoLog(program));
          onFail();
        };
      }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <Printer {...scene} />
    </Canvas>
  );
}
