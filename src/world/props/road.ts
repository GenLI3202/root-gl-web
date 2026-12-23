/**
 * The pass road, in world coordinates (x west to east, z from the far mountains toward the
 * viewer, y up): an asphalt ribbon laid on the levelled bed along `roadPath()`, with darker
 * verges and a dashed centre line. `guardRails` says where a fence keeps the riders in: on the
 * downhill side of the bends.
 */
import { BufferAttribute, BufferGeometry } from "three";
import { Geo, MAT } from "../kit";
import type { PartOptions, Vec3 } from "../kit";
import { unpaced } from "../pace";
import type { Pace } from "../pace";
import { C, scale } from "../palette";
import { ROAD_HALF_WIDTH, roadPath, terrainHeight } from "../terrain";

/** Height of the asphalt above the bed, so the two never fight for depth */
const LIFT = 0.07;
/** Width of the darker strip along each edge of the asphalt */
const VERGE = 0.32;
const LINE_HALF = 0.06;
const LINE_LIFT = 0.015;
/** Centre-line rhythm: so many metres painted, then the same unpainted */
const DASH = 3;
/** The inner edge never comes closer to a bend's centre than this share of its radius */
const INNER_LIMIT = 0.7;

const ASPHALT = C.road;
const VERGE_TONE = scale(C.road, 0.74);

interface Section {
  x: number;
  y: number;
  z: number;
  s: number;
  /** Unit vector in the ground plane pointing to the left of travel */
  nx: number;
  nz: number;
  /** Signed curvature in 1/m, positive when the road bends toward the left */
  k: number;
}

let sectionCache: Section[] | null = null;

/** The centre line with its left normal and a smoothed curvature at every sample */
function sections(): Section[] {
  if (sectionCache) return sectionCache;
  const path = roadPath();
  const last = path.length - 1;
  const heading = path.slice(0, last).map((p, i) => Math.atan2(path[i + 1].z - p.z,
    path[i + 1].x - p.x));
  const turn = path.map((_, i) => {
    if (i === 0 || i === last) return 0;
    let d = heading[i] - heading[i - 1];
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d / Math.max(0.2, (path[i + 1].s - path[i - 1].s) / 2);
  });
  sectionCache = path.map((p, i) => {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(last, i + 1)];
    const length = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    let k = 0;
    let weight = 0;
    for (let j = Math.max(0, i - 2); j <= Math.min(last, i + 2); j += 1) {
      k += turn[j];
      weight += 1;
    }
    return { x: p.x, y: p.y, z: p.z, s: p.s, nx: -(b.z - a.z) / length,
      nz: (b.x - a.x) / length, k: k / weight };
  });
  return sectionCache;
}

/** Point at signed offset `o` (left positive) across the road at a section, on the bed */
function across(section: Section, o: number, lift: number): Vec3 {
  // Squeeze the inner half on tight bends so its edge never folds back on itself
  const inner = Math.sign(o) === Math.sign(section.k) && section.k !== 0;
  const limit = inner ? Math.min(1, (INNER_LIMIT / Math.abs(section.k)) / ROAD_HALF_WIDTH) : 1;
  const x = section.x + section.nx * o * limit;
  const z = section.z + section.nz * o * limit;
  return [x, terrainHeight(x, z) + lift, z];
}

/** One strip of the ribbon between two offsets, as a flat-shaded sheet */
function strip(list: readonly Section[], from: number, to: number, lift: number,
  keep: (index: number) => boolean = () => true): BufferGeometry {
  const positions: number[] = [];
  for (let i = 0; i < list.length - 1; i += 1) {
    if (!keep(i)) continue;
    const a = across(list[i], from, lift);
    const b = across(list[i], to, lift);
    const c = across(list[i + 1], to, lift);
    const d = across(list[i + 1], from, lift);
    // Counter-clockwise seen from above: the offset grows to the left of travel
    positions.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
  return geometry;
}

const SURFACE: PartOptions = { mat: MAT.road, flat: true };

async function addRibbon(geo: Geo, list: readonly Section[], pace: Pace): Promise<void> {
  const w = ROAD_HALF_WIDTH;
  geo.add(strip(list, -w, -w + VERGE, LIFT), { ...SURFACE, color: VERGE_TONE });
  await pace();
  geo.add(strip(list, -w + VERGE, w - VERGE, LIFT), { ...SURFACE, color: ASPHALT });
  await pace();
  geo.add(strip(list, w - VERGE, w, LIFT), { ...SURFACE, color: VERGE_TONE });
  await pace();
  // Dashes: a segment is painted when its middle falls in the painted half of the rhythm
  const painted = (i: number): boolean => ((list[i].s + list[i + 1].s) / 2) % (DASH * 2) < DASH;
  geo.add(strip(list, -LINE_HALF, LINE_HALF, LIFT + LINE_LIFT, painted), {
    ...SURFACE, color: C.roadLine,
  });
}

/** How far the natural ground falls away on each side, a few metres beyond the bed */
function drops(section: Section): { left: number; right: number } {
  const reach = ROAD_HALF_WIDTH + 5.6;
  const left = terrainHeight(section.x + section.nx * reach, section.z + section.nz * reach);
  const right = terrainHeight(section.x - section.nx * reach, section.z - section.nz * reach);
  return { left: section.y - left, right: section.y - right };
}

interface RailRun {
  side: number;
  from: number;
  to: number;
}

/** Stretches that want a guard rail: bends, or a steep fall, on the side that falls away */
function railRuns(list: readonly Section[]): RailRun[] {
  const side = list.map((section) => {
    const { left, right } = drops(section);
    const fall = Math.max(left, right);
    const bend = Math.abs(section.k) > 1 / 30;
    if (fall < 0.35 || (!bend && fall < 1.4)) return 0;
    return left > right ? 1 : -1;
  });
  // Carry each rail a few metres past where it is needed
  const grown = side.map((value, i) => {
    if (value !== 0) return value;
    for (let d = 1; d <= 4; d += 1) {
      if (side[i - d]) return side[i - d];
      if (side[i + d]) return side[i + d];
    }
    return 0;
  });
  const runs: RailRun[] = [];
  let start = 0;
  for (let i = 1; i <= grown.length; i += 1) {
    if (i < grown.length && grown[i] === grown[start]) continue;
    if (grown[start] !== 0 && list[i - 1].s - list[start].s >= 7) {
      runs.push({ side: grown[start], from: start, to: i - 1 });
    }
    start = i;
  }
  return runs;
}

/** How far beside the road the posts stand */
const RAIL_OUT = ROAD_HALF_WIDTH + 0.42;

/** The lines on the ground that guard rails follow, their posts' road side to the right */
export function guardRails(): Vec3[][] {
  const list = sections();
  return railRuns(list).map(({ side, from, to }) => {
    const line = list
      .slice(from, to + 1)
      .map((section): Vec3 => across(section, side * RAIL_OUT, 0));
    // The rails hang on the left of the way a fence goes
    return side > 0 ? line.reverse() : line;
  });
}

/** The whole pass road, in world coordinates */
export async function buildRoad(pace: Pace = unpaced): Promise<Geo> {
  const geo = new Geo();
  await addRibbon(geo, sections(), pace);
  return geo;
}
