import { ANGLE_TWIST, AROUND, HALF_HEIGHT, HEIGHT_FREQUENCY, middleRadius } from '@/components/ui/lattice';

/**
 * A still drawing of the 3D printing scene, in the same framing. It is what visitors see until the
 * animated scene has loaded, and instead of it when WebGL isn't available. Rendered on the server only.
 */

const WIDTH = 480;
const HEIGHT = 600;
/** How far the object stands out of the resin, out of a full height of 2.6. */
const PRINTED = 1.5;

type Point = [x: number, y: number, z: number];

/* The camera of PrinterScene: at (0, 2.75, 10.3), looking at (0, 1.3, 0), 30 degrees. */
const TURN = -0.5;
const PITCH = Math.atan2(1.45, 10.3);
const DISTANCE = Math.hypot(1.45, 10.3);
const FOCAL = HEIGHT / 2 / Math.tan(Math.PI / 12);

function project([x, y, z]: Point): string {
  const across = x * Math.cos(TURN) + z * Math.sin(TURN);
  const towards = -x * Math.sin(TURN) + z * Math.cos(TURN);
  const up = (y - 1.3) * Math.cos(PITCH) - towards * Math.sin(PITCH);
  const away = DISTANCE - (y - 1.3) * Math.sin(PITCH) - towards * Math.cos(PITCH);
  const scale = FOCAL / away;
  return `${(WIDTH / 2 + across * scale).toFixed(1)} ${(HEIGHT / 2 - up * scale).toFixed(1)}`;
}

const line = (points: Point[]) => `M${points.map(project).join('L')}`;
const steps = (count: number) => Array.from({ length: count + 1 }, (_, i) => i / count);

/** Above zero when a point at this angle around the axis is on the viewer's side. */
const facing = (angle: number) => -Math.cos(angle) * Math.sin(TURN) + Math.sin(angle) * Math.cos(TURN);

/** The strands of the lattice: where its pattern is densest on the outer or on the inner face. */
function strands(inner: boolean) {
  const front: string[] = [];
  const back: string[] = [];
  for (let i = 0; i < AROUND; i++) {
    const points = steps(22).map((t): Point => {
      const y = HALF_HEIGHT - t * PRINTED;
      const angle = (Math.atan2(Math.cos(y * HEIGHT_FREQUENCY), inner ? -0.89 : 0.89) - y * ANGLE_TWIST + i * Math.PI * 2) / AROUND;
      const radius = middleRadius(y) + (inner ? -0.1 : 0.12);
      return [radius * Math.cos(angle), y - HALF_HEIGHT + PRINTED, radius * Math.sin(angle)];
    });
    const middle = points[11];
    (facing(Math.atan2(middle[2], middle[0])) > -0.05 ? front : back).push(line(points));
  }
  return { front: front.join(''), back: back.join('') };
}

/** Half a ring around the object, at a height of the pattern where the strands are joined. */
function ring(y: number, radius: number, front: boolean) {
  const start = TURN + (front ? 0 : Math.PI);
  return line(
    steps(16).map((t): Point => {
      const angle = start + t * Math.PI;
      return [radius * Math.cos(angle), y, radius * Math.sin(angle)];
    })
  );
}

interface BoxProps {
  size: Point;
  at: Point;
  fill: [top: string, front: string, side: string];
}

function Box({ size: [w, h, d], at: [x, y, z], fill: [top, front, side] }: BoxProps) {
  const [l, r, b, t, n, f] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2, z + d / 2, z - d / 2];
  return (
    <g strokeLinejoin="round" strokeWidth="1.5">
      <path d={`${line([[l, t, n], [r, t, n], [r, t, f], [l, t, f]])}Z`} fill={top} stroke={top} />
      <path d={`${line([[l, b, n], [r, b, n], [r, t, n], [l, t, n]])}Z`} fill={front} stroke={front} />
      <path d={`${line([[r, b, n], [r, b, f], [r, t, f], [r, t, n]])}Z`} fill={side} stroke={side} />
    </g>
  );
}

const DARK: BoxProps['fill'] = ['#34363f', '#1a1b21', '#12303f'];
const BODY: BoxProps['fill'] = ['#3b3e48', '#272930', '#1b3a4a'];
const STEEL: BoxProps['fill'] = ['#aeb4c2', '#8b909c', '#79a9c6'];

const outer = strands(false);
const inner = strands(true);
const JOINTS = [2, 1, 0].map((k) => (Math.PI / 2 + Math.PI * 2 * k) / HEIGHT_FREQUENCY);

export function PrinterIllustration({ className }: { className?: string }) {
  const top = PRINTED;
  const rimTop = ring(top - 0.06, 0.45, true) + ring(top - 0.06, 0.45, false);
  const joints = (front: boolean) => JOINTS.map((y) => ring(y - HALF_HEIGHT + PRINTED, middleRadius(y), front)).join('');

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="printer-strand" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="455">
          <stop offset="0" stopColor="#d98206" />
          <stop offset="0.55" stopColor="#f59e0b" />
          <stop offset="0.85" stopColor="#fcd9a0" />
          <stop offset="1" stopColor="#f0f9ff" />
        </linearGradient>
        <radialGradient id="printer-glow" gradientUnits="userSpaceOnUse" cx="240" cy="430" r="150" gradientTransform="matrix(1 0 0 0.36 0 275)">
          <stop offset="0.35" stopColor="#e0f2fe" />
          <stop offset="0.6" stopColor="#38bdf8" stopOpacity="0.75" />
          <stop offset="1" stopColor="#7c3f05" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Column */}
      <Box size={[0.62, 4.05, 0.3]} at={[0, 1.66, -1.42]} fill={DARK} />
      <Box size={[0.07, 3.9, 0.06]} at={[-0.17, 1.66, -1.24]} fill={STEEL} />
      <Box size={[0.07, 3.9, 0.06]} at={[0.17, 1.66, -1.24]} fill={STEEL} />

      {/* Base, light gap and vat with the glowing resin */}
      <Box size={[2.96, 0.42, 2.75]} at={[0, -0.57, -0.22]} fill={DARK} />
      <Box size={[2.8, 0.06, 2.24]} at={[0, -0.33, 0]} fill={['#38bdf8', '#38bdf8', '#38bdf8']} />
      <Box size={[2.74, 0.36, 2.18]} at={[0, -0.1, 0]} fill={BODY} />
      <path d={`${line([[-1.28, 0.06, 1], [1.28, 0.06, 1], [1.28, 0.06, -1], [-1.28, 0.06, -1]])}Z`} fill="#6b3606" />
      <path d={`${line([[-1.28, 0.06, 1], [1.28, 0.06, 1], [1.28, 0.06, -1], [-1.28, 0.06, -1]])}Z`} fill="url(#printer-glow)" />

      {/* The object, from back to front */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={outer.back} stroke="#7a4304" strokeWidth="11" />
        <path d={joints(false)} stroke="#6b3a04" strokeWidth="12" />
        <path d={inner.back} stroke="#9a5806" strokeWidth="9" />
        <path d={inner.front} stroke="#7a4304" strokeWidth="9" />
        <path d={joints(true)} stroke="#a8610a" strokeWidth="13" />
        <path d={outer.front} stroke="#5c2a02" strokeWidth="14" strokeOpacity="0.55" />
        <path d={outer.front} stroke="url(#printer-strand)" strokeWidth="11" />
        <path d={outer.front} stroke="#fff3d6" strokeWidth="2" strokeOpacity="0.6" transform="translate(-2.5 -1)" />
        <path d={rimTop} stroke="#d98206" strokeWidth="17" />
        <path d={ring(top - 0.02, 0.5, true)} stroke="#fcd9a0" strokeWidth="2.5" strokeOpacity="0.8" />
        <path
          d={steps(5)
            .map((t) => -0.25 + t * Math.PI)
            .map((angle) => line([[0.42 * Math.cos(angle), top, 0.42 * Math.sin(angle)], [0.42 * Math.cos(angle), top + 0.2, 0.42 * Math.sin(angle)]]))
            .join('')}
          stroke="#d98206"
          strokeWidth="4.5"
        />
      </g>

      {/* Build plate and arm */}
      <Box size={[0.5, 0.16, 1.3]} at={[0, top + 0.6, -0.55]} fill={BODY} />
      <Box size={[1.62, 0.14, 1.3]} at={[0, top + 0.27, 0]} fill={STEEL} />
      <Box size={[0.46, 0.2, 0.46]} at={[0, top + 0.44, 0]} fill={BODY} />
      <Box size={[0.5, 0.16, 0.75]} at={[0, top + 0.6, -0.28]} fill={BODY} />
    </svg>
  );
}
