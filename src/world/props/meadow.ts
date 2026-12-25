/**
 * Grass, seed heads, flowers, reeds and low shrubs, planted many at a time. Each clump is a few
 * drawn cut-outs crossed about one root. They stand dense where an eye is near and thin out with
 * distance; nothing grows on the road, on a pad or in the water.
 */
import { BufferAttribute, BufferGeometry } from "three";
import type { InstancedMesh, Material } from "three";
import { MAT, Paint, SURFACE } from "../kit";
import { fbm, rng } from "../noise";
import { unpaced } from "../pace";
import type { Pace } from "../pace";
import table from "../render/drawn.json";
import { PATHS, offPath } from "../paths";
import { eastness, lakeSdf, terrainHeight } from "../terrain";
import { byRoadEdge, byTheStore, clearOfThings, crowd } from "./planting";
import type { Height, Spot } from "./planting";
import { PEONIES } from "./peonies";

interface CutOut {
  /** Left, top, right and bottom on the sheet; the root is at the middle of the left side */
  uv: number[];
  /** Length from root to tip over width */
  aspect: number;
}

type CutOutName = keyof typeof table.cards;

export interface Clump {
  cards: readonly CutOutName[];
  /** Metres from root to tip */
  height: number;
  /** How far the cards lean apart, in radians */
  spread: number;
}

/** What a meadow is made of. Neighbouring clumps take different ones of the same family */
const CLUMPS = {
  green: { cards: ["grass-5", "grass-7", "grass-1", "grass-8"], height: 0.62, spread: 0.3 },
  mixed: { cards: ["grass-7", "grass-12", "grass-8", "grass-6"], height: 0.68, spread: 0.28 },
  golden: { cards: ["grass-11", "grass-9", "grass-12", "grass-10"], height: 0.72, spread: 0.26 },
  plume: { cards: ["reed-2", "grass-11", "reed-5"], height: 0.9, spread: 0.2 },
  white: { cards: ["flower-1", "flower-11", "flower-2", "grass-5"], height: 0.6, spread: 0.3 },
  yellow: { cards: ["flower-4", "flower-9", "flower-8", "grass-7"], height: 0.52, spread: 0.32 },
  violet: { cards: ["flower-3", "flower-10", "flower-5", "grass-6"], height: 0.52, spread: 0.32 },
  reed: { cards: ["reed-4", "reed-3", "grass-3"], height: 1.15, spread: 0.14 },
  brown: { cards: ["reed-1", "reed-8", "grass-8"], height: 0.95, spread: 0.2 },
  red: { cards: ["shrub-4", "shrub-4", "shrub-4"], height: 0.95, spread: 0.12 },
  bush: { cards: ["shrub-1", "shrub-2", "shrub-5"], height: 0.9, spread: 0.14 },
  /** Spring grass of the painted bank; last, as every kind's shapes follow from its place here */
  fresh: { cards: ["grass-3", "grass-2", "grass-1", "grass-4"], height: 0.6, spread: 0.34 },
} as const satisfies Record<string, Clump>;

export type ClumpKind = keyof typeof CLUMPS;

/** A clump's cards about the origin: bent a little outward, dark at the root */
export function clumpShape({ cards, height, spread }: Clump, seed: number): BufferGeometry {
  const random = rng(seed);
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const open: number[] = [];
  const index: number[] = [];
  cards.forEach((name, i) => {
    const { uv: place, aspect }: CutOut = table.cards[name];
    const [left, top, right, bottom] = place;
    const heading = ((i + random() * 0.5) / cards.length) * Math.PI;
    const [ox, oz] = [Math.cos(heading), Math.sin(heading)];
    const tall = height * (0.86 + random() * 0.28);
    const half = tall / aspect / 2;
    // The card stands across `heading` and leans to one side of itself
    const lean = (random() < 0.5 ? -1 : 1) * spread * (0.4 + random() * 0.8);
    const base = position.length / 3;
    for (let row = 0; row <= 2; row += 1) {
      const t = row / 2;
      const up = tall * t * Math.cos(lean * t);
      const out = tall * t * Math.sin(lean * t);
      for (const side of [-1, 1]) {
        position.push(ox * half * side - oz * out, up - 0.03, oz * half * side + ox * out);
        normal.push(ox * side * 0.25, 0.94, oz * side * 0.25);
        uv.push(left + (right - left) * t, side < 0 ? top : bottom);
        open.push(0.55 + 0.45 * Math.min(1, t * 1.6));
      }
      if (row > 0) {
        const a = base + (row - 1) * 2;
        index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  const paint = new Paint(open.length);
  open.forEach((sky, i) => {
    const shade = 0.72 + 0.28 * sky;
    paint.set(i, [shade, shade, shade], MAT.foliage, { open: sky, surface: SURFACE.needles });
  });
  paint.apply(geometry);
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}

export interface TuftSpot extends Spot {
  kind: ClumpKind;
}

/** A strip of ground: [min x, max x, min z, max z, tries, size of what grows there] */
export type MeadowStrip = readonly [number, number, number, number, number, number];

const MEADOWS: readonly MeadowStrip[] = [
  // Right before the wide view's eye, all along the picture's lower edge
  [-25, -8, 23, 29, 1500, 0.62],
  // The rest of the near bank
  [-42, 8, 20.5, 33, 1500, 0.85],
  // The cabin's shore, down to the water
  [-48, -10, -10, 3, 3200, 0.95],
  // About the cabin and the first bends of the road
  [-50, -8, -24, -6, 2200, 1],
  // The slopes behind, in larger and fewer clumps
  [-66, -4, -62, -20, 2600, 1.7],
  [-90, -6, -110, -58, 1000, 2.6],
  // Green on the painted bank's rocks
  [-13, 26, -34, -12, 700, 0.8],
];

/** Where the clumps stand; `thin` keeps three in ten */
export async function tuftSpots(
  thin = false,
  pace: Pace = unpaced,
  strips: readonly MeadowStrip[] = MEADOWS,
  seed = 4242
): Promise<TuftSpot[]> {
  const random = rng(seed);
  const spots: TuftSpot[] = [];
  for (const [minX, maxX, minZ, maxZ, tries, big] of strips) {
    const count = thin ? tries * 0.3 : tries;
    for (let i = 0; i < count; i += 1) {
      if (i % 60 === 0) await pace();
      const x = minX + random() * (maxX - minX);
      const z = minZ + random() * (maxZ - minZ);
      const chance = random();
      const scale = big * (0.7 + 0.6 * random());
      const shore = lakeSdf(x, z);
      if (shore < 0.05) continue;
      const bank = shore < 1.2;
      // Grass gathers in clumps
      const thick = fbm(x / (3.1 * big) + 1.7, z / (3.1 * big) + 5.1, 2);
      if (thick < (bank ? 0.4 : 0.4 + 0.2 * chance)) continue;
      if (!clearOfThings(x, z, -1.4) || terrainHeight(x, z) > 40) continue;
      if (Math.hypot(x - PEONIES.x, z - PEONIES.z) < PEONIES.clear) continue;
      if (offPath(x, z, 1, [PATHS.toRoad]) < 0.12 * big) continue;
      // On the paths round the lake and by the road's edge nothing grows; in the wide view it is
      // only made nothing of, so that every other blade there stays where it was
      const trodden = offPath(x, z) < 0.12 * big || byRoadEdge(x, z);
      if (trodden && strips !== MEADOWS) continue;
      const add = (kind: ClumpKind, size = 1): void => {
        // A shrub is broad, about as far to every side as it is tall
        const broad = (kind === "red" || kind === "bush") && byRoadEdge(x, z, scale * size * 0.8);
        // Nor in the store, before its door and on the court before the hoop
        spots.push({ kind, x, z, scale: trodden || broad || byTheStore(x, z, 0.25) ? 0 : scale * size });
      };
      if (eastness(x, z) > 0.5) {
        // Where one walks: reeds by the brook, flowers in drifts, short grass, hardly a shrub. On
        // the pavilion's rock, which is seen from over the lake, only green
        if (strips !== MEADOWS) {
          if (bank && chance < 0.6) add(chance < 0.35 ? "reed" : "green", 0.75);
          else if (fbm(x / 6 + 31, z / 6 + 77, 2) > 0.53 && chance < 0.75) {
            add(fbm(x / 10 + 5, z / 10 + 13, 2) < 0.52 ? "white" : "violet", 0.9);
          } else if (chance > 0.975) add("bush", 0.6);
          else if (chance > 0.35) add("fresh", 0.62);
          continue;
        }
        add(chance < 0.25 ? "bush" : "green", chance < 0.25 ? 0.7 : 0.8);
        continue;
      }
      if (shore < 0.8 && chance < 0.55) {
        add(chance < 0.3 ? "reed" : "brown", 0.8);
        continue;
      }
      const flowers = fbm(x / 5.5 + 31, z / 5.5 + 77, 2);
      if (flowers > 0.54 && chance < 0.42) {
        const family = fbm(x / 9 + 5, z / 9 + 13, 2);
        add(family < 0.46 ? "white" : family < 0.54 ? "yellow" : "violet");
        continue;
      }
      if (z < -14 && chance > 0.955) {
        add(chance > 0.975 ? "red" : "bush", 0.72);
        continue;
      }
      const dry = fbm(x / 12 + 40.3, z / 12 + 11.9, 2);
      add(chance > 0.86 ? "plume" : dry > 0.54 ? "golden" : dry > 0.46 ? "mixed" : "green");
    }
  }
  return spots;
}

/** Everything low that grows, one draw call for each family */
export async function buildMeadow(
  material: Material,
  thin: boolean,
  pace: Pace,
  height: Height,
  strips: readonly MeadowStrip[] = MEADOWS,
  seed?: number
): Promise<InstancedMesh[]> {
  const spots = await tuftSpots(thin, pace, strips, seed);
  const meshes: InstancedMesh[] = [];
  for (const [index, kind] of (Object.keys(CLUMPS) as ClumpKind[]).entries()) {
    const own = spots.filter((spot) => spot.kind === kind);
    if (own.length === 0) continue;
    const shape = clumpShape(CLUMPS[kind], 11 + index * 7);
    meshes.push(
      crowd(kind, shape, material, own, height, (i) => {
        const k = 1.02 + ((i * 0.618) % 1) * 0.22;
        // Shrubs are drawn in full colour: hold them back to sit with the autumn meadow
        if (kind === "red") return [k * 0.82, k * 0.8, k * 0.8];
        if (kind === "bush") return [k * 0.86, k * 0.8, k * 0.72];
        // Silver plumes turn gold in the valley's light
        if (kind === "plume") return [k * 0.96, k * 0.8, k * 0.52];
        return [k, k, k * 0.96];
      })
    );
    await pace();
  }
  return meshes;
}
