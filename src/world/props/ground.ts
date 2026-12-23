/**
 * The valley floor and the lake surface: a height-field mesh coloured by what grows or lies
 * there (meadow, scree, alpine rock, snow, the mossy ochre shelves of the painted bank).
 */
import { BufferAttribute, BufferGeometry } from "three";
import { MAT, Paint, SURFACE } from "../kit";
import type { MatId, SurfaceId } from "../kit";
import { clamp, fbm, smoothstep } from "../noise";
import { unpaced } from "../pace";
import type { Pace } from "../pace";
import { C, WATER, mix } from "../palette";
import type { RGB } from "../palette";
import {
  BOUNDS,
  SHORE_BAND,
  WATER_LEVEL,
  eastness, falling,
  lakeSdf,
  terrainHeight,
} from "../terrain";

/** Sides of the ground's squares in metres: about the lake, where the eye is, and beyond */
const FINE = 1.15;
const COARSE = 2.8;
/** How many times larger the squares are than the finest */
const SQUARES = { fine: 1, coarse: 2, bare: 4 } as const;
/** Where the ground is fine */
const NEAR = { minX: -62, maxX: 36, minZ: -46, maxZ: 42 } as const;
/**
 * And as fine on to here in the east, where the path leads: a stretch of its own, so that not a
 * corner moves of the ground the wide view shows
 */
const EAST_FINE = 66;

interface GroundSample {
  color: RGB;
  mat: MatId;
  surface: SurfaceId;
}

function groundSample(x: number, z: number, y: number, slope: number): GroundSample {
  const east = eastness(x, z);
  const patch = fbm(x / 14 + 2.1, z / 14 + 7.7, 3);
  const dry = fbm(x / 31 + 40.3, z / 31 + 11.9, 3);
  const shoreDistance = lakeSdf(x, z);

  if (y < -0.05) return { color: C.shoreWet, mat: MAT.ground, surface: SURFACE.earth };

  // Snow settles above the tree line, lower in hollows than on windy ridges
  const snowLine = 50 + 14 * (fbm(x / 26, z / 26, 3) - 0.5) + slope * 22;
  if (y > snowLine) return { color: C.snow, mat: MAT.snow, surface: SURFACE.snow };

  const alpine = smoothstep(26, 46, y + 10 * (patch - 0.5));
  const steep = smoothstep(0.24, 0.46, slope + 0.12 * (patch - 0.5));
  const rockAlp = mix(C.rockAlp, C.rockAlpWarm, smoothstep(0.35, 0.7, dry));
  const rockWest = mix(mix(C.rock, C.rockWarm, patch), rockAlp, alpine);
  // The painted bank: ochre stone with green lying on whatever faces the sky
  const rockEast = mix(C.stoneOchre, C.stoneOchreDeep, 0.7 * smoothstep(0.4, 0.75, patch));

  let grass: RGB = mix(C.grass, C.grassDry, smoothstep(0.36, 0.62, dry));
  grass = mix(grass, C.grassDeep, smoothstep(0.52, 0.76, patch) * 0.62);
  // Autumn lies deeper on the slopes than on the bank by the water
  grass = mix(grass, C.grassAutumn, smoothstep(6, 26, y) * 0.55);
  const moss = mix(C.moss, C.mossBlue, smoothstep(0.45, 0.7, dry));
  let groundEast = mix(rockEast, moss, smoothstep(0.34, 0.1, slope) * 0.75);
  // The eastern hills in the old blue-green manner: ochre feet, malachite slopes, azurite tops
  const hill = smoothstep(52, 70, x) * smoothstep(2.2, 5.5, y);
  if (hill > 0) {
    const green = mix(C.peakSlope, C.malachite, smoothstep(0.32, 0.62, patch));
    const top = mix(green, C.azurite, 0.8 * smoothstep(9, 19, y + 9 * (dry - 0.5)));
    groundEast = mix(mix(groundEast, C.peakFoot, 0.5 * hill), top, smoothstep(3.4, 7.5, y) * hill);
  }
  let color: RGB = mix(grass, groundEast, east);

  // The meadows' long fall to the painted bank is a green hillside, not a wall of rock
  const hillside = falling(x, z);
  color = mix(color, mix(C.grassDeep, moss, 0.3 + 0.4 * east), hillside * steep * 0.8);
  const rockShare = Math.max(steep * (1 - hillside) * (1 - 0.7 * hill), alpine * 0.8);
  color = mix(color, mix(rockWest, rockEast, east), rockShare);
  // A strip of trodden earth and gravel where the ground meets the water
  if (shoreDistance < 1) {
    color = mix(mix(C.shore, C.soil, patch), color, smoothstep(0.3, 1, shoreDistance));
  }
  if (east > 0.5) {
    const stone = rockShare > 0.4 || (slope > 0.16 && hillside < 0.5);
    return {
      color,
      mat: stone ? MAT.rock : MAT.ground,
      surface: stone ? SURFACE.inkrock : SURFACE.inkground,
    };
  }
  if (rockShare > 0.5) {
    return { color, mat: MAT.rock, surface: alpine > 0.5 ? SURFACE.alpine : SURFACE.granite };
  }
  return { color, mat: MAT.ground, surface: shoreDistance < 0.9 ? SURFACE.earth : SURFACE.meadow };
}

/** Grid lines along one axis: `fine` steps from `from` to `to` and on to `on`, coarse ones outside */
function gridLines(
  min: number,
  max: number,
  from: number,
  to: number,
  fine: number,
  coarse: number,
  on = to
): Float64Array {
  const lines: number[] = [];
  const run = (a: number, b: number, step: number): void => {
    const count = Math.max(1, Math.round((b - a) / step));
    for (let i = 0; i < count; i += 1) lines.push(a + ((b - a) * i) / count);
  };
  run(min, from, coarse);
  run(from, to, fine);
  if (on > to) run(to, on, fine);
  run(on, max, coarse);
  lines.push(max);
  return Float64Array.from(lines);
}

const gridOf = (detail: keyof typeof SQUARES): [Float64Array, Float64Array] => {
  const step = SQUARES[detail];
  return [
    gridLines(BOUNDS.minX, BOUNDS.maxX, NEAR.minX, NEAR.maxX, FINE * step, COARSE * step, EAST_FINE),
    gridLines(BOUNDS.minZ, BOUNDS.maxZ, NEAR.minZ, NEAR.maxZ, FINE * step, COARSE * step),
  ];
};

/**
 * Height of the ground as it is drawn: on the triangles of `buildGround`, which cut across the
 * hollows and humps of `terrainHeight`. For what has to lie flat on it
 */
export function drawnGround(detail: keyof typeof SQUARES): (x: number, z: number) => number {
  const [xs, zs] = gridOf(detail);
  const cell = (lines: Float64Array, v: number): number => {
    let [low, high] = [0, lines.length - 2];
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (lines[middle] <= v) low = middle;
      else high = middle - 1;
    }
    return low;
  };
  return (x, z) => {
    const [i, j] = [cell(xs, x), cell(zs, z)];
    const u = (x - xs[i]) / (xs[i + 1] - xs[i]);
    const v = (z - zs[j]) / (zs[j + 1] - zs[j]);
    const at = (di: number, dj: number): number => terrainHeight(xs[i + di], zs[j + dj]);
    return u + v <= 1
      ? at(0, 0) * (1 - u - v) + at(1, 0) * u + at(0, 1) * v
      : at(1, 1) * (u + v - 1) + at(0, 1) * (1 - u) + at(1, 0) * (1 - v);
  };
}

/**
 * The ground as one mesh, fine about the lake and coarser beyond. Each triangle takes its kind
 * and its sheet from its last corner, so they never blend. `coarse` doubles the squares, for
 * small devices and for the reflection; `bare` is the reflection on a small device.
 */
export async function buildGround(
  detail: keyof typeof SQUARES = "fine",
  pace: Pace = unpaced
): Promise<BufferGeometry> {
  const [xs, zs] = gridOf(detail);
  const stride = xs.length;
  const count = stride * zs.length;
  const position = new Float32Array(count * 3);
  for (let j = 0; j < zs.length; j += 1) {
    for (let i = 0; i < stride; i += 1) {
      const at = (j * stride + i) * 3;
      position[at] = xs[i];
      position[at + 1] = terrainHeight(xs[i], zs[j]);
      position[at + 2] = zs[j];
    }
    await pace();
  }
  const height = (i: number, j: number): number => position[(j * stride + i) * 3 + 1];

  const normal = new Float32Array(count * 3);
  const paint = new Paint(count);
  for (let j = 0; j < zs.length; j += 1) {
    const back = Math.max(0, j - 1);
    const ahead = Math.min(zs.length - 1, j + 1);
    for (let i = 0; i < stride; i += 1) {
      const left = Math.max(0, i - 1);
      const right = Math.min(stride - 1, i + 1);
      const nx = -(height(right, j) - height(left, j)) / (xs[right] - xs[left]);
      const nz = -(height(i, ahead) - height(i, back)) / (zs[ahead] - zs[back]);
      const length = Math.hypot(nx, 1, nz);
      const index = j * stride + i;
      normal[index * 3] = nx / length;
      normal[index * 3 + 1] = 1 / length;
      normal[index * 3 + 2] = nz / length;
      const y = height(i, j);
      const sample = groundSample(xs[i], zs[j], y, 1 - 1 / length);
      // Hollows are a little darker, ridges a little lighter
      const around = (height(left, j) + height(right, j) + height(i, back) + height(i, ahead)) / 4;
      const bend = clamp((y - around) / (xs[right] - xs[left]), -0.5, 0.5);
      paint.set(index, sample.color, sample.mat, {
        surface: sample.surface,
        open: clamp(0.92 + bend * 1.6, 0.6, 1),
        ridge: bend,
      });
    }
    await pace();
  }

  const cells = (stride - 1) * (zs.length - 1);
  const index = new Uint32Array(cells * 6);
  let at = 0;
  for (let j = 0; j < zs.length - 1; j += 1) {
    for (let i = 0; i < stride - 1; i += 1) {
      const a = j * stride + i;
      index.set([a, a + stride, a + 1, a + 1, a + stride, a + stride + 1], at);
      at += 6;
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  paint.apply(geometry);
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.computeBoundingSphere();
  return geometry;
}

/**
 * The lake surface: one flat sheet at the water level, far wider than the lake itself, with a
 * fine grid over the lake. Each corner carries how far it is from the shore (0 at the shore,
 * 1 from `SHORE_BAND` metres out) in the glow slot, so the drawing pass knows the bank.
 */
export function buildWater(small = false): BufferGeometry {
  const step = small ? 3.6 : 2.1;
  const xs: number[] = [BOUNDS.minX - 200];
  for (let x = -98; x <= 64; x += step) xs.push(x);
  xs.push(BOUNDS.maxX + 200);
  const zs: number[] = [BOUNDS.minZ - 100];
  for (let z = -84; z <= 26; z += step) zs.push(z);
  zs.push(BOUNDS.maxZ + 100);

  const quads = (xs.length - 1) * (zs.length - 1);
  const position = new Float32Array(quads * 18);
  const normal = new Float32Array(quads * 18);
  const paint = new Paint(quads * 6);
  const depthAt = (x: number, z: number): number => clamp(-lakeSdf(x, z) / SHORE_BAND, 0, 1);
  let v = 0;
  const push = (x: number, z: number): void => {
    position.set([x, WATER_LEVEL, z], v * 3);
    normal.set([0, 1, 0], v * 3);
    paint.set(v, WATER, MAT.water, { glow: depthAt(x, z) });
    v += 1;
  };
  for (let j = 0; j < zs.length - 1; j += 1) {
    for (let i = 0; i < xs.length - 1; i += 1) {
      push(xs[i], zs[j]);
      push(xs[i], zs[j + 1]);
      push(xs[i + 1], zs[j]);
      push(xs[i + 1], zs[j]);
      push(xs[i], zs[j + 1]);
      push(xs[i + 1], zs[j + 1]);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  paint.apply(geometry);
  geometry.computeBoundingSphere();
  return geometry;
}
