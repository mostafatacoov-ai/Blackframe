/**
 * The object in the 3D printing scene: a hollow vase whose wall is a gyroid lattice.
 *
 * The lattice is worked out in the coordinates of the wall (depth, angle, height), so its cells follow
 * the curve. `density()` and `latticeGlsl` describe the same shape: the first builds the mesh, the second
 * draws the cross-section of the layer being cured, as the screen under a real resin vat does. Keep them in step.
 */

export const HALF_HEIGHT = 1.3;

const WALL = 0.34;
const RIM = 0.13;
/** Cells around the object. A whole number, or the pattern wouldn't close. */
export const AROUND = 13;
export const ANGLE_TWIST = 6;
const DEPTH_FREQUENCY = 12;
export const HEIGHT_FREQUENCY = 11.6;
const FILL = 0.46;
const ROUNDING = 0.055;

const RADIUS = 0.58;
const BULGE = 0.19;
const BEND = 2.2;
const BEND_START = 0.5;

/** Distance from the axis to the middle of the wall. */
export const middleRadius = (y: number) => RADIUS + BULGE * Math.cos(y * BEND + BEND_START);
const middleRadiusSlope = (y: number) => -BULGE * BEND * Math.sin(y * BEND + BEND_START);

const smoothMax = (a: number, b: number) => {
  const h = Math.max(ROUNDING - Math.abs(a - b), 0) / ROUNDING;
  return Math.max(a, b) + h * h * ROUNDING * 0.25;
};

/** Below zero inside the object. `depth` runs through the wall, from -WALL / 2 to WALL / 2. */
function density(depth: number, angle: number, y: number): number {
  const a = depth * DEPTH_FREQUENCY;
  const b = angle * AROUND + y * ANGLE_TWIST;
  const c = y * HEIGHT_FREQUENCY;
  const gyroid = Math.sin(a) * Math.cos(b) + Math.sin(b) * Math.cos(c) + Math.sin(c) * Math.cos(a);
  const rim = HALF_HEIGHT - RIM - Math.abs(y);
  const lattice = -smoothMax((gyroid - FILL) / 12, -rim);
  return smoothMax(smoothMax(lattice, Math.abs(depth) - WALL / 2), Math.abs(y) - HALF_HEIGHT);
}

const glsl = (value: number) => value.toFixed(4);

export const latticeGlsl = /* glsl */ `
  float smoothMax(float a, float b) {
    float h = max(${glsl(ROUNDING)} - abs(a - b), 0.0) / ${glsl(ROUNDING)};
    return max(a, b) + h * h * ${glsl(ROUNDING * 0.25)};
  }

  float latticeAt(vec3 p) {
    float depth = length(p.xz) - ${glsl(RADIUS)} - ${glsl(BULGE)} * cos(p.y * ${glsl(BEND)} + ${glsl(BEND_START)});
    vec3 q = vec3(
      depth * ${glsl(DEPTH_FREQUENCY)},
      atan(p.z, p.x) * ${glsl(AROUND)} + p.y * ${glsl(ANGLE_TWIST)},
      p.y * ${glsl(HEIGHT_FREQUENCY)}
    );
    float gyroid = dot(sin(q), cos(q.yzx));
    float rim = ${glsl(HALF_HEIGHT - RIM)} - abs(p.y);
    float lattice = -smoothMax((gyroid - ${glsl(FILL)}) / 12.0, -rim);
    return smoothMax(smoothMax(lattice, abs(depth) - ${glsl(WALL / 2)}), abs(p.y) - ${glsl(HALF_HEIGHT)});
  }
`;

export interface LatticeMesh {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
}

/**
 * Meshes the object with surface nets: one vertex per grid cell that the surface passes through, one quad
 * per grid edge that it crosses. `step` is roughly the length of a cell.
 */
export function buildLattice(step: number): LatticeMesh {
  const depths = Math.ceil(WALL / step) + 3;
  const angles = Math.round((Math.PI * 2 * 0.72) / step);
  const heights = Math.ceil((2 * HALF_HEIGHT) / step) + 3;
  const turn = (Math.PI * 2) / angles;
  const depthAt = (i: number) => (i - (depths - 1) / 2) * step;
  const heightAt = (k: number) => (k - (heights - 1) / 2) * step;
  // The angle wraps around, the other two don't.
  const at = (i: number, j: number, k: number) => i + depths * ((j % angles) + angles * k);

  const field = new Float32Array(depths * angles * heights);
  for (let k = 0; k < heights; k++)
    for (let j = 0; j < angles; j++)
      for (let i = 0; i < depths; i++) field[at(i, j, k)] = density(depthAt(i), j * turn, heightAt(k));

  const vertexOf = new Int32Array(field.length).fill(-1);
  const positions: number[] = [];
  const normals: number[] = [];
  const corner = new Float32Array(8);

  for (let k = 0; k < heights - 1; k++)
    for (let j = 0; j < angles; j++)
      for (let i = 0; i < depths - 1; i++) {
        let inside = 0;
        for (let c = 0; c < 8; c++) {
          corner[c] = field[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))];
          if (corner[c] < 0) inside++;
        }
        if (inside === 0 || inside === 8) continue;

        // The vertex sits at the average of the points where the surface crosses the cell's edges.
        let di = 0;
        let dj = 0;
        let dk = 0;
        let crossings = 0;
        for (let from = 0; from < 8; from++)
          for (let axis = 1; axis < 8; axis <<= 1) {
            const to = from | axis;
            if (to === from || corner[from] < 0 === corner[to] < 0) continue;
            const t = corner[from] / (corner[from] - corner[to]);
            di += (from & 1) + (axis === 1 ? t : 0);
            dj += ((from >> 1) & 1) + (axis === 2 ? t : 0);
            dk += (from >> 2) + (axis === 4 ? t : 0);
            crossings++;
          }
        di /= crossings;
        dj /= crossings;
        dk /= crossings;
        const angle = (j + dj) * turn;
        const y = heightAt(k + dk);
        const radius = middleRadius(y) + depthAt(i + di);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        // The gradient of the field inside the cell, turned from wall coordinates into a direction in space.
        const outward =
          ((1 - dj) * (1 - dk) * (corner[1] - corner[0]) +
            dj * (1 - dk) * (corner[3] - corner[2]) +
            (1 - dj) * dk * (corner[5] - corner[4]) +
            dj * dk * (corner[7] - corner[6])) /
          step;
        const around =
          ((1 - di) * (1 - dk) * (corner[2] - corner[0]) +
            di * (1 - dk) * (corner[3] - corner[1]) +
            (1 - di) * dk * (corner[6] - corner[4]) +
            di * dk * (corner[7] - corner[5])) /
          (turn * radius);
        const up =
          ((1 - di) * (1 - dj) * (corner[4] - corner[0]) +
            di * (1 - dj) * (corner[5] - corner[1]) +
            (1 - di) * dj * (corner[6] - corner[2]) +
            di * dj * (corner[7] - corner[3])) /
            step -
          middleRadiusSlope(y) * outward;
        const length = Math.hypot(outward, around, up) || 1;

        vertexOf[at(i, j, k)] = positions.length / 3;
        positions.push(radius * cos, y, radius * sin);
        normals.push((outward * cos - around * sin) / length, up / length, (outward * sin + around * cos) / length);
      }

  const indices: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (flip) indices.push(a, c, b, a, d, c);
    else indices.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < heights - 1; k++)
    for (let j = 0; j < angles; j++)
      for (let i = 1; i < depths - 1; i++) {
        const here = field[at(i, j, k)] < 0;
        const v = (bi: number, bj: number, bk: number) => vertexOf[at(i - bi, j - bj + angles, k - bk)];
        if (here !== field[at(i + 1, j, k)] < 0) quad(v(0, 0, 0), v(0, 1, 0), v(0, 1, 1), v(0, 0, 1), here);
        if (here !== field[at(i, j + 1, k)] < 0) quad(v(0, 0, 0), v(0, 0, 1), v(1, 0, 1), v(1, 0, 0), here);
        if (here !== field[at(i, j, k + 1)] < 0) quad(v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0), here);
      }

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    indices: new Uint32Array(indices),
  };
}
