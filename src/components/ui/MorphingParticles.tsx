'use client';

import { Component, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, ShaderMaterial, type Points } from 'three';

/* ------------------------------------------------------------------
   Shape sampling: each shape is a list of weighted 2D primitives.
   Points are distributed across primitives in proportion to weight.
------------------------------------------------------------------- */

type Sampler = (count: number, out: number[]) => void;
const rand = Math.random;

const segment =
  (ax: number, ay: number, bx: number, by: number): Sampler =>
  (n, out) => {
    for (let i = 0; i < n; i++) {
      const t = rand();
      out.push(ax + (bx - ax) * t, ay + (by - ay) * t);
    }
  };

const arc =
  (cx: number, cy: number, r: number, a0: number, a1: number): Sampler =>
  (n, out) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * rand();
      out.push(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
  };

const disc =
  (cx: number, cy: number, r: number): Sampler =>
  (n, out) => {
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2;
      const rr = Math.sqrt(rand()) * r;
      out.push(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
  };

const rectFill =
  (cx: number, cy: number, w: number, h: number): Sampler =>
  (n, out) => {
    for (let i = 0; i < n; i++) out.push(cx + (rand() - 0.5) * w, cy + (rand() - 0.5) * h);
  };

const combine =
  (parts: Array<[number, Sampler]>): Sampler =>
  (n, out) => {
    const total = parts.reduce((sum, [w]) => sum + w, 0);
    let used = 0;
    parts.forEach(([w, sample], i) => {
      const count = i === parts.length - 1 ? n - used : Math.floor((n * w) / total);
      used += count;
      sample(count, out);
    });
  };

const roundRect = (cx: number, cy: number, w: number, h: number, r: number): Sampler => {
  const sw = w - 2 * r;
  const sh = h - 2 * r;
  const q = (r * Math.PI) / 2;
  return combine([
    [sw, segment(cx - sw / 2, cy + h / 2, cx + sw / 2, cy + h / 2)],
    [sw, segment(cx - sw / 2, cy - h / 2, cx + sw / 2, cy - h / 2)],
    [sh, segment(cx - w / 2, cy - sh / 2, cx - w / 2, cy + sh / 2)],
    [sh, segment(cx + w / 2, cy - sh / 2, cx + w / 2, cy + sh / 2)],
    [q, arc(cx + sw / 2, cy + sh / 2, r, 0, Math.PI / 2)],
    [q, arc(cx - sw / 2, cy + sh / 2, r, Math.PI / 2, Math.PI)],
    [q, arc(cx - sw / 2, cy - sh / 2, r, Math.PI, Math.PI * 1.5)],
    [q, arc(cx + sw / 2, cy - sh / 2, r, Math.PI * 1.5, Math.PI * 2)],
  ]);
};

/* 1. Website: browser window with hero, image and cards. */
const browser = combine([
  [34, roundRect(0, 0, 7.2, 5, 0.32)],
  [10, segment(-3.6, 1.85, 3.6, 1.85)],
  [1.2, disc(-3.2, 2.2, 0.1)],
  [1.2, disc(-2.88, 2.2, 0.1)],
  [1.2, disc(-2.56, 2.2, 0.1)],
  [6, roundRect(0.5, 2.2, 4, 0.3, 0.15)],
  [6, segment(-3.0, 1.15, 0.4, 1.15)],
  [5, segment(-3.0, 0.8, -0.4, 0.8)],
  [3, segment(-3.0, 0.3, 0.1, 0.3)],
  [3, segment(-3.0, 0.05, -0.6, 0.05)],
  [5, roundRect(-2.35, -0.55, 1.3, 0.42, 0.21)],
  [16, rectFill(1.95, 0.4, 2.5, 2.1)],
  [6, roundRect(-2.35, -1.75, 2.0, 1.05, 0.12)],
  [6, roundRect(0, -1.75, 2.0, 1.05, 0.12)],
  [6, roundRect(2.35, -1.75, 2.0, 1.05, 0.12)],
]);

/* 2. Online store: shopping bag with handle, label and sparkles. */
const bag = combine([
  [8, segment(-2.0, 1.5, 2.0, 1.5)],
  [9, segment(-2.45, -2.6, 2.45, -2.6)],
  [8, segment(-2.0, 1.5, -2.45, -2.6)],
  [8, segment(2.0, 1.5, 2.45, -2.6)],
  [11, arc(0, 1.5, 1.15, 0, Math.PI)],
  [1.4, disc(-1.15, 1.2, 0.1)],
  [1.4, disc(1.15, 1.2, 0.1)],
  [7, roundRect(0, -0.65, 2.5, 1.0, 0.5)],
  [3, segment(-0.7, -0.65, 0.7, -0.65)],
  [2, segment(3.0, 1.6, 3.0, 2.5)],
  [2, segment(2.55, 2.05, 3.45, 2.05)],
  [1.4, segment(-3.1, -0.4, -3.1, 0.3)],
  [1.4, segment(-3.45, -0.05, -2.75, -0.05)],
  [1, disc(3.25, -1.6, 0.09)],
]);

/* 3. Web platform: dashboard with sidebar, KPI cards, bars and donut. */
const barHeights = [1.0, 1.6, 1.25, 2.1, 1.5, 2.4];
const dashboard = combine([
  [30, roundRect(0, 0, 7.2, 5, 0.32)],
  [7, segment(-2.1, 2.5, -2.1, -2.5)],
  [3, disc(-2.85, 1.95, 0.22)],
  [2, segment(-3.2, 1.2, -2.5, 1.2)],
  [2, segment(-3.2, 0.75, -2.4, 0.75)],
  [2, segment(-3.2, 0.3, -2.6, 0.3)],
  [2, segment(-3.2, -0.15, -2.5, -0.15)],
  [5, roundRect(-0.95, 1.65, 1.8, 0.95, 0.12)],
  [5, roundRect(1.05, 1.65, 1.8, 0.95, 0.12)],
  [4, roundRect(2.75, 1.65, 1.3, 0.95, 0.12)],
  ...barHeights.map((h, i): [number, Sampler] => [3 * h, rectFill(-1.6 + i * 0.5, -2.0 + h / 2, 0.28, h)]),
  [3, segment(-1.85, -2.05, 1.1, -2.05)],
  [7, arc(2.4, -0.9, 0.9, 0, Math.PI * 2 * 0.72)],
  [3, arc(2.4, -0.9, 0.55, 0, Math.PI * 2)],
]);

/* 4. Mobile app: phone with content plus two floating notifications. */
const phoneRows = [-0.05, -0.7, -1.35];
const phone = combine([
  [30, roundRect(0, 0, 2.9, 5.7, 0.45)],
  [3, roundRect(0, 2.5, 0.9, 0.22, 0.11)],
  [2, segment(-0.45, -2.6, 0.45, -2.6)],
  [3, segment(-1.1, 1.95, 0.2, 1.95)],
  [1.5, disc(0.95, 1.95, 0.12)],
  [12, rectFill(0, 1.0, 2.3, 1.2)],
  ...phoneRows.flatMap((y): Array<[number, Sampler]> => [
    [2, disc(-0.85, y, 0.18)],
    [2, segment(-0.5, y + 0.08, 1.05, y + 0.08)],
    [1.5, segment(-0.5, y - 0.12, 0.5, y - 0.12)],
  ]),
  ...[-0.8, -0.27, 0.27, 0.8].map((x): [number, Sampler] => [1, disc(x, -2.1, 0.09)]),
  [5, roundRect(2.45, 1.2, 1.7, 0.75, 0.2)],
  [1.5, disc(1.95, 1.2, 0.13)],
  [1.5, segment(2.2, 1.28, 3.05, 1.28)],
  [1, segment(2.2, 1.08, 2.7, 1.08)],
  [5, roundRect(-2.45, -1.1, 1.7, 0.75, 0.2)],
  [1.5, disc(-2.95, -1.1, 0.13)],
  [1.5, segment(-2.7, -1.02, -1.85, -1.02)],
  [1, segment(-2.7, -1.22, -2.2, -1.22)],
]);

export const SHAPES = [browser, bag, dashboard, phone];

function buildShape(count: number, sampler: Sampler, depth = 0.35): Float32Array {
  const points: number[] = [];
  sampler(count, points);

  // Shuffle so particles travel to unrelated spots, which reads as a swirl when morphing.
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const k = order[i];
    out[i * 3] = points[k * 2] + (rand() - 0.5) * 0.05;
    out[i * 3 + 1] = points[k * 2 + 1] + (rand() - 0.5) * 0.05;
    out[i * 3 + 2] = (rand() - 0.5) * depth;
  }
  return out;
}

function buildScatter(count: number, radius = 9): Float32Array {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const r = Math.cbrt(rand()) * radius;
    out[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    out[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    out[i * 3 + 2] = r * Math.cos(phi);
  }
  return out;
}

/* ------------------------------------------------------------------
   Shaders: the morph happens on the GPU.
------------------------------------------------------------------- */

const vertexShader = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aRand;
  varying float vRand;
  varying float vAlpha;

  float easeInOutCubic(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    float delay = aRand * 0.35;
    float p = easeInOutCubic(clamp((uProgress - delay) / 0.65, 0.0, 1.0));
    vec3 pos = mix(aFrom, aTo, p);

    // Particles bow out in depth while travelling.
    float travel = sin(p * 3.14159);
    pos.z += travel * (aRand - 0.5) * 5.0;
    pos.x += travel * sin(aRand * 40.0) * 0.9;

    // Gentle idle shimmer.
    pos += vec3(
      sin(uTime * 0.9 + aRand * 50.0),
      cos(uTime * 0.7 + aRand * 30.0),
      sin(uTime * 0.5 + aRand * 20.0)
    ) * 0.025;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (12.0 / -mv.z);
    vRand = aRand;
    vAlpha = 0.45 + 0.55 * fract(aRand * 7.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vRand;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.05, d) * vAlpha;
    vec3 color = vRand > 0.8 ? uColorB : uColorA;
    gl_FragColor = vec4(color, alpha);
  }
`;

const MORPH_SECONDS = 1.8;

function Particles({ stage, reducedMotion }: { stage: number; reducedMotion: boolean }) {
  const pointsRef = useRef<Points>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const invalidate = useThree((state) => state.invalidate);
  const initial = useRef({ stage, reducedMotion });

  const count = useMemo(() => (window.innerWidth < 768 ? 2600 : 5200), []);
  const shapes = useMemo(() => SHAPES.map((s) => buildShape(count, s)), [count]);

  const geometry = useMemo(() => {
    const { stage: s, reducedMotion: rm } = initial.current;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute('aFrom', new BufferAttribute(rm ? shapes[s].slice() : buildScatter(count), 3));
    g.setAttribute('aTo', new BufferAttribute(shapes[s].slice(), 3));
    const r = new Float32Array(count);
    for (let i = 0; i < count; i++) r[i] = rand();
    g.setAttribute('aRand', new BufferAttribute(r, 1));
    return g;
  }, [count, shapes]);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uProgress: { value: initial.current.reducedMotion ? 1 : 0 },
          uTime: { value: 0 },
          uSize: { value: count < 3000 ? 3.0 : 2.6 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
          uColorA: { value: new Color('#fbbf24') },
          uColorB: { value: new Color('#38bdf8') },
        },
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    [count]
  );

  const progress = useRef(initial.current.reducedMotion ? 1 : 0);
  const isFirstStage = useRef(true);

  // Morph to the new shape when the stage changes.
  useEffect(() => {
    if (isFirstStage.current) {
      isFirstStage.current = false;
      return;
    }
    const from = geometry.getAttribute('aFrom') as BufferAttribute;
    const to = geometry.getAttribute('aTo') as BufferAttribute;
    (from.array as Float32Array).set(to.array as Float32Array);
    (to.array as Float32Array).set(shapes[stage % shapes.length]);
    from.needsUpdate = true;
    to.needsUpdate = true;
    progress.current = reducedMotion ? 1 : 0;
    material.uniforms.uProgress.value = progress.current;
    invalidate();
  }, [stage, geometry, shapes, material, reducedMotion, invalidate]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (progress.current < 1) progress.current = Math.min(1, progress.current + dt / MORPH_SECONDS);
    material.uniforms.uProgress.value = progress.current;
    material.uniforms.uTime.value += dt;

    const pts = pointsRef.current;
    if (!pts) return;
    const t = material.uniforms.uTime.value as number;
    const targetY = Math.sin(t * 0.35) * 0.28 + pointer.current.x * 0.25;
    const targetX = Math.sin(t * 0.25) * 0.08 + pointer.current.y * 0.15;
    pts.rotation.y += (targetY - pts.rotation.y) * 0.05;
    pts.rotation.x += (targetX - pts.rotation.x) * 0.05;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}

/* ------------------------------------------------------------------
   Canvas wrapper with WebGL guard.
------------------------------------------------------------------- */

class SilentBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface MorphingParticlesProps {
  stage: number;
  active: boolean;
  reducedMotion: boolean;
}

export default function MorphingParticles({ stage, active, reducedMotion }: MorphingParticlesProps) {
  const supported = useMemo(hasWebGL, []);
  if (!supported) return null;

  return (
    <SilentBoundary>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 10.5], fov: 50 }}
        frameloop={reducedMotion ? 'demand' : active ? 'always' : 'never'}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        style={{ pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <Particles stage={stage} reducedMotion={reducedMotion} />
      </Canvas>
    </SilentBoundary>
  );
}
