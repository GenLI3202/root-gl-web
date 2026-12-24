/**
 * The footpaths, laid on the ground as it is drawn: a ribbon of trodden earth or gravel with an
 * uneven edge, or flat stones sunk into the grass.
 */
import { BufferAttribute, BufferGeometry } from "three";
import { Geo, MAT, SURFACE } from "../kit";
import type { Vec3 } from "../kit";
import { fbm, rng } from "../noise";
import { C, mix } from "../palette";
import type { RGB } from "../palette";
import { alongPath } from "../paths";
import type { Path } from "../paths";
import { lakeSdf } from "../terrain";
import type { Height } from "./planting";

/** Over the ground, so that the two never fight for depth */
const LIFT = 0.03;
/** Across the ribbon: from its edge, which lies in the ground, over the trodden middle */
const ACROSS = [-1, -0.72, 0, 0.72, 1] as const;

function ribbon(path: Path, height: Height): BufferGeometry {
  const spots = alongPath(path, 0.45);
  const last = spots.length - 1;
  const point = (i: number, k: number): number[] => {
    const { x, z, dirX, dirZ, s } = spots[i];
    const side = ACROSS[k];
    // The edge wanders, and both ends run out to a point
    const ends = Math.min(1, 0.25 + Math.min(i, last - i) * 0.3);
    const wide = path.half * ends * (0.62 + 0.55 * fbm(s * 0.55 + 7 * Math.sign(side), path.half * 9, 2) +
      0.22 * fbm(s * 2.3 + 3 * Math.sign(side), 4, 2));
    const [px, pz] = [x - dirZ * side * wide, z + dirX * side * wide];
    return [px, height(px, pz) + (Math.abs(side) === 1 ? -0.02 : LIFT), pz];
  };
  const position: number[] = [];
  for (let i = 0; i < last; i += 1) {
    for (let k = 0; k < ACROSS.length - 1; k += 1) {
      const [a, b, c, d] = [point(i, k), point(i, k + 1), point(i + 1, k + 1), point(i + 1, k)];
      position.push(...a, ...d, ...c, ...a, ...c, ...b);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  return geometry;
}

/** Metres to either side over which a flat stone takes the slope it lies on */
const LIES_OVER = 0.38;

/** A place on the ground, tilted as the ground is there */
function lyingAt(height: Height, x: number, z: number): { at: Vec3; rot: Vec3 } {
  const [west, east] = [height(x - LIES_OVER, z), height(x + LIES_OVER, z)];
  const [north, south] = [height(x, z - LIES_OVER), height(x, z + LIES_OVER)];
  const pitch = Math.atan((south - north) / (2 * LIES_OVER));
  const roll = Math.atan(((east - west) / (2 * LIES_OVER)) * Math.cos(pitch));
  return { at: [x, (west + east + north + south) / 4, z], rot: [-pitch, 0, roll] };
}

/** Worn stone, light enough to be seen in the grass from afar */
const PALE: RGB = mix(C.rockWarm, C.snow, 0.42);

const TONES: Readonly<Record<"trodden" | "gravel", RGB>> = {
  trodden: mix(C.soil, C.grassDry, 0.35),
  gravel: mix(mix(C.shore, C.rockWarm, 0.72), C.snow, 0.12),
};

/** Stones a stride apart, no two alike, lying as the ground does, their tops just over the grass */
function slabs(geo: Geo, path: Path, height: Height): void {
  const random = rng(Math.round(path.line[0][0] * 31));
  let next = 0;
  for (const { x, z, s, dirX, dirZ } of alongPath(path, 0.12)) {
    if (s < next || lakeSdf(x, z) < 0.5) continue;
    const long = 0.34 + random() * 0.13;
    next = s + long * 2 + 0.1 + random() * 0.08;
    const wide = path.half * (0.82 + random() * 0.3);
    const aside = (random() - 0.5) * path.half * 0.3;
    const [px, pz] = [x - dirZ * aside, z + dirX * aside];
    const turn = Math.atan2(dirX, dirZ) + (random() - 0.5) * 0.3;
    geo.group(lyingAt(height, px, pz), () => geo.cyl(1, 1.04, 0.16, {
      at: [0, -0.01, 0],
      rot: [0, turn, 0],
      scale: [wide, 1, long],
      color: mix(PALE, C.moss, 0.04 + random() * 0.14),
      mat: MAT.rock, surface: SURFACE.granite, seg: 7, flat: true, jitter: 0.1, jitterFreq: 1.7,
    }));
  }
}

/** Small stones that feet have pushed to the edges */
function pebbles(geo: Geo, path: Path, height: Height): void {
  const random = rng(431);
  for (const { x, z, dirX, dirZ } of alongPath(path, 0.42)) {
    const [side, lies] = [random() < 0.5 ? -1 : 1, random()];
    if (lies < 0.35) continue;
    const off = side * path.half * (0.72 + random() * 0.5);
    const [px, pz] = [x - dirZ * off, z + dirX * off];
    const size = 0.05 + 0.09 * random() ** 2;
    geo.ball(size, {
      at: [px, height(px, pz) + size * 0.25, pz], rot: [0, random() * 6, 0], scale: [1.25, 0.6, 1],
      color: mix(lies < 0.7 ? C.rockWarm : C.rock, C.snow, 0.25), mat: MAT.rock, surface: SURFACE.granite, detail: 0, smooth: false,
    });
  }
}

/** Some of them as one shape; `height` is the ground as it is drawn */
export function buildPaths(height: Height, paths: readonly Path[]): Geo {
  const geo = new Geo();
  for (const path of paths) {
    if (path.kind === "slabs") slabs(geo, path, height);
    else {
      const tone = TONES[path.kind];
      geo.add(ribbon(path, height), {
        color: tone, mat: MAT.ground, surface: SURFACE.earth,
        tint: ({ x, z }) => mix(mix(tone, C.soil, 0.55 * fbm(x * 0.33 + 4, z * 0.33, 2)), C.grassDry, 0.5 * fbm(x * 0.7, z * 0.7, 2)),
      });
      if (path.kind === "gravel") pebbles(geo, path, height);
    }
  }
  return geo;
}
