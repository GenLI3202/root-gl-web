/**
 * What grows on the mountain: whole larches and spruces near the road, drawn ones further off and
 * all about the valley, spruces under snow by the hut, and autumn grass along the lower bends.
 */
import { Matrix4 } from "three";
import type { InstancedMesh, Material } from "three";
import type { ModelPack } from "../../models/load";
import { composeMatrix } from "../kit";
import { many } from "../models";
import { lerp, rng, smoothstep } from "../noise";
import type { Pace } from "../pace";
import type { RGB } from "../palette";
import { clumpShape } from "../props/meadow";
import type { Clump } from "../props/meadow";
import { FRAME, PIECES } from "./below";
import { CLIMB_MIDDLE, VALLEY_PADS, fromValley, forestAt, groundOf, shoreAt, snowAt, toValley } from "./land";
import { spotAt } from "./roadside";
import { RUN_TREES } from "./run";
import { swell } from "./relief";
import { CLIMB_WAY, HAIRPINS_AT, HUT, MOUTH_HEIGHT, SUMMIT_HEIGHT, TUNNEL_LENGTH, fromDoor, toFrame } from "./way";
import { Color } from "three";

type Kind = "larch" | "spruce" | "snowy";

interface Tree {
  kind: Kind;
  u: number;
  y: number;
  v: number;
  scale: number;
  turn: number;
  /** Metres to the road */
  offRoad: number;
  /** One of those chosen by hand, that one rides close by */
  framing: boolean;
  /** Which part of the hills round about it stands on, for those that are only seen from afar */
  hills?: number;
}

const hut = toFrame(HUT.at[0], HUT.at[2]);

/** Metres each kind stands high at scale 1 */
const HEIGHTS: Readonly<Record<Kind, number>> = { larch: 9, spruce: 11, snowy: 8 };

/** Trees that frame the way, chosen by hand: [metres along the road, metres to its right, kind, scale] */
const FRAMING: readonly (readonly [number, number, Kind, number])[] = [
  [52, 8.5, "larch", 1.05],
  [63, 11, "spruce", 0.9],
  [70, 8, "larch", 0.72],
  [82, 12, "spruce", 1.05],
  [92, 9, "larch", 0.95],
  [128, 7.5, "larch", 1.15],
  // On the slope above the way out of the first hairpin
  [122, 12, "larch", 0.9],
  [127, 17, "spruce", 0.95],
  [131, 10.5, "larch", 0.5],
  [136, 14, "larch", 1.05],
  [141, 19, "larch", 0.8],
  [146, 11.5, "spruce", 0.62],
  [154, 15, "larch", 0.85],
  [163, 11, "larch", 0.55],
  [222, 9, "larch", 0.8],
  [238, 8.5, "spruce", 0.8],
  [250, 10, "spruce", 0.62],
  // White ones about the last bend in the snow
  [394, 12, "snowy", 0.8],
  [401, 16, "snowy", 1.1],
  [406, 11.5, "snowy", 0.6],
  [413, 14, "snowy", 0.95],
];

/**
 * The hills round about in parts, in degrees to the right of north from the climb: each part's wood
 * is drawn only while it is in the picture. (Those behind the valley have theirs with it)
 */
const HILL_PARTS: readonly (readonly [number, number])[] = [[205, 250], [250, 290], [290, 330], [330, 372]];

/** Trees under snow beside the hut: [u, v from the hut, scale] */
const BY_HUT: readonly (readonly [number, number, number])[] = [
  [4.5, -7.6, 0.85],
  [8.4, -8.6, 1.15],
  [13, -10.2, 0.95],
  [5, 13.6, 1.1],
  [-3, 13.4, 0.85],
];

/** Where one looks down on the lake from: along the legs that lead east, and before the hut */
const LAKEWARD = [
  [HAIRPINS_AT[0] + 14, HAIRPINS_AT[1] + 4],
  [HAIRPINS_AT[2] + 12, HAIRPINS_AT[3] + 6],
  [HAIRPINS_AT[4] + 12, CLIMB_WAY.length],
] as const;
const LOOKOUTS = LAKEWARD.flatMap(([from, to]) =>
  [0, 0.2, 0.4, 0.6, 0.8, 1].flatMap((t) => {
    // One's own eyes, and those of the camera some way behind and above
    const here = spotAt(from + (to - from) * t);
    const behind = spotAt(from + (to - from) * t - 6.5);
    return [{ u: here.u, y: here.y + 1.9, v: here.v }, { u: behind.u, y: here.y + 3.4, v: behind.v }];
  })
);
/** So far out from the shore the water stays free, in the valley's own metres */
const FREE_WATER = -9;

/** What else one should know again down there: its middle, half its width and its foot, in metres */
const SIGHTS = [
  { pad: VALLEY_PADS.cliff, half: 46, foot: 4 },
  { pad: VALLEY_PADS.chapel, half: 12, foot: 24 },
  { pad: VALLEY_PADS.cabin, half: 24, foot: 3 },
].map(({ pad: [p, q], ...rest }) => ({ ...fromValley(p, q), ...rest }));

/**
 * Whether something so high at a place would stand before the open lake, the Buddha, the chapel or
 * the cabin for whoever looks down from the road
 */
export function hidesView(u: number, v: number, foot: number, top: number): boolean {
  return LOOKOUTS.some((eye) => {
    const [du, dv] = [u - eye.u, v - eye.v];
    const away = Math.hypot(du, dv);
    if (away < 3) return false;
    const before = SIGHTS.some((sight) => {
      const [su, sv] = [sight.u - eye.u, sight.v - eye.v];
      const along = (su * du + sv * dv) / away;
      if (along < away + 6 || Math.abs(su * dv - sv * du) / away > sight.half) return false;
      return eye.y + ((top - eye.y) * along) / away > sight.foot;
    });
    if (before) return true;
    return [1, 0.72, 0.44].some((share) => {
      const fall = eye.y - lerp(foot, top, share);
      if (fall <= 1) return false;
      const { p, q } = toValley(eye.u + (du * eye.y) / fall, eye.v + (dv * eye.y) / fall);
      return shoreAt(p, q) < FREE_WATER;
    });
  });
}

/** How steep the land is at a place: 0 level, 1 upright */
const steepAt = (u: number, v: number, height: number, e: number): number => {
  const du = (groundOf(u + e, v).height - height) / e;
  const dv = (groundOf(u, v + e).height - height) / e;
  return 1 - 1 / Math.hypot(1, du, dv);
};

/** Every tree of the mountain and its valley */
export async function treesOf(small: boolean, pace: Pace): Promise<Tree[]> {
  const random = rng(2612);
  const trees: Tree[] = [];
  const add = (kind: Kind, u: number, v: number, scale: number, framing = false, hills?: number): void => {
    const { height, offRoad, roadHeight, s } = groundOf(u, v);
    // Its boughs must not reach over the road
    if (offRoad < 5) return;
    // Nor does one stand right below the wall where one looks down over it
    if (offRoad < 17 && height < roadHeight - 2 && LAKEWARD.some(([from, to]) => s > from && s < to)) return;
    // One chosen by hand is taken smaller until one looks over it
    const fits = (framing ? [1, 0.7, 0.5, 0.36] : [1]).find(
      (share) => !hidesView(u, v, height, height + HEIGHTS[kind] * scale * share)
    );
    if (fits === undefined) return;
    trees.push({ kind, u, y: height - 0.15, v, scale: scale * fits, turn: random() * 6.283, offRoad, framing, hills });
  };
  for (const [s, right, kind, scale] of FRAMING) {
    const { u, v, ru, rv } = spotAt(s);
    add(kind, u + ru * right, v + rv * right, scale, true);
  }
  for (const [u, v, scale] of BY_HUT) add("snowy", hut.u + u, hut.v + v, scale);
  for (const [right, on, scale] of RUN_TREES) {
    const { u, v } = fromDoor(right, on);
    add("snowy", u, v, scale);
  }

  // By the road: whole trees, that leave the view down into the valley open
  const near = small ? 900 : 2400;
  for (let i = 0; i < near; i += 1) {
    if (i % 60 === 0) await pace();
    const u = -96 + random() * 190;
    const v = -96 + random() * 245;
    const chance = random();
    const { height, offRoad } = groundOf(u, v);
    if (offRoad < 6.5 || height < 8) continue;
    const e = 1.4;
    const steep = steepAt(u, v, height, e);
    if (height - MOUTH_HEIGHT > 41) {
      // Above the line only a few, in little groups, white
      if (steep > 0.3 || chance > 0.1 || offRoad < 9) continue;
      if (Math.hypot(u - hut.u, v - hut.v) < 13) continue;
      if (swell(u / 15 + 8, v / 15 + 1, 2) < 0.05) continue;
      add("snowy", u, v, 0.5 + 0.5 * random());
      continue;
    }
    if (chance > forestAt(u, v, height, steep) * 0.62) continue;
    const golden = swell(u / 24 + 9.1, v / 24 + 3.3, 2) + (random() - 0.5) * 0.7 > -0.02;
    // The higher they stand, the smaller they have stayed
    const stunted = 1 - 0.35 * smoothstep(11, 37, height - MOUTH_HEIGHT);
    add(golden ? "larch" : "spruce", u, v, (0.5 + 0.55 * random()) * stunted);
  }

  // The wood about the valley, thick and small
  const far = small ? 4200 : 15000;
  for (let i = 0; i < far; i += 1) {
    if (i % 60 === 0) await pace();
    const p = -230 + random() * 460;
    const q = -250 + random() * 410;
    const { u, v } = fromValley(p, q);
    if (u < 96 && v > -100) continue;
    const chance = random();
    const shore = shoreAt(p, q);
    if (shore < 3.5) continue;
    if (PIECES.some((piece) => Math.hypot(piece.p - p, piece.q - q) < 8 * piece.scale)) continue;
    const { height } = groundOf(u, v);
    if (height > 92) continue;
    const e = 3;
    const steep = steepAt(u, v, height, e);
    if (chance > forestAt(u, v, height, steep) * 0.9 + 0.03) continue;
    const golden = swell(u / 30 + 9.1, v / 30 + 3.3, 2) + (random() - 0.5) * 0.8 > 0.08;
    add(golden ? "larch" : "spruce", u, v, 1 + 0.8 * random());
  }

  // On the hills behind the valley and before the high range they are only a trace of a wood
  const beyond = small ? 1200 : 5200;
  for (let i = 0; i < beyond; i += 1) {
    if (i % 60 === 0) await pace();
    const p = -330 + random() * 660;
    const q = -430 + random() * 330;
    const { u, v } = fromValley(p, q);
    if (Math.abs(p) < 230 && q > -250) continue;
    if (swell(u / 46 + 2.1, v / 46 + 7.7, 3) < -0.1 + 0.3 * (random() - 0.5)) continue;
    const golden = swell(u / 71 + 40.3, v / 71 + 11.9, 3) + (random() - 0.5) * 0.4 > 0.16;
    add(golden ? "larch" : "spruce", u, v, 1.1 + 0.8 * random());
  }

  // And all about on the other sides, thinner the further off they are
  const about = small ? 1900 : 9000;
  for (let i = 0; i < about; i += 1) {
    if (i % 60 === 0) await pace();
    const part = Math.floor(random() * HILL_PARTS.length);
    const [from, to] = HILL_PARTS[part];
    const a = ((from + (to - from) * random()) * Math.PI) / 180;
    const away = 175 + 480 * random() ** 0.8;
    const [u, v] = [CLIMB_MIDDLE.u + Math.sin(a) * away, CLIMB_MIDDLE.v - Math.cos(a) * away];
    // The same stands that the colour of the ground tells of (`farSampleAt` in ground.ts)
    if (swell(u / 46 + 2.1, v / 46 + 7.7, 3) < -0.12 + 0.24 * (random() - 0.5)) continue;
    const golden = swell(u / 71 + 40.3, v / 71 + 11.9, 3) + (random() - 0.5) * 0.4 > 0.1;
    add(golden ? "larch" : "spruce", u, v, 1 + 0.9 * random(), false, part);
  }
  return trees;
}

const DRAWN: Readonly<Record<"larch" | "spruce", Clump>> = {
  larch: { cards: ["top-1", "top-2", "top-1"], height: 9, spread: 0 },
  spruce: { cards: ["top-3", "top-4", "top-3"], height: 11, spread: 0 },
};
export interface Woods {
  near: InstancedMesh[];
  /** Drawn trees, that stand in the lake's mirror too */
  far: InstancedMesh[];
  /** Drawn trees on the hills round about: they throw no shadow, and no water holds them */
  hills: InstancedMesh[];
}

export async function plantWoods(
  models: ModelPack,
  own: ModelPack,
  material: Material,
  small: boolean,
  pace: Pace
): Promise<Woods> {
  const trees = await treesOf(small, pace);
  const woods: Woods = { near: [], far: [], hills: [] };
  const tone = new Color();
  const plant = (name: string, list: readonly Tree[], tints: (n: number) => RGB): InstancedMesh | null => {
    const shape = models.get(name)?.geometry ?? own.get(name)?.geometry;
    if (!shape || list.length === 0) return null;
    shape.computeBoundingBox();
    const fit = HEIGHTS[list[0].kind] / (shape.boundingBox?.max.y ?? 10);
    const mesh = many(name, shape, material, list.map((tree) => matrixOf(tree, fit)));
    list.forEach((_, n) => mesh.setColorAt(n, tone.setRGB(...tints(n))));
    return mesh;
  };
  const tint = (kind: Kind, dim = 1) => (n: number): RGB => {
    const k = (0.94 + ((n * 0.618) % 1) * 0.18) * dim;
    if (kind === "larch") return [k * 1.2, k * 1.1, k * 0.86];
    return kind === "spruce" ? [k * 1.16, k * 1.2, k * 1.04] : [k, k, k];
  };
  const wood = trees.filter(({ kind, hills }) => kind !== "snowy" && hills === undefined);
  // Whole trees stand by the road and before the eye; the rest are drawings of one
  const reach = small ? 9 : 24;
  const whole = wood.filter(({ offRoad }) => offRoad < reach);
  const drawn = wood.filter(({ offRoad }) => offRoad >= reach);
  for (const kind of ["larch", "spruce"] as const) {
    const list = whole.filter((tree) => tree.kind === kind);
    const close = small ? [] : list.filter(({ framing }) => framing);
    const rest = small ? list : list.filter(({ framing }) => !framing);
    [`${kind}`, `${kind}-2`].forEach((name, i) => {
      const mesh = plant(name, close.filter((_, n) => n % 2 === i), tint(kind));
      if (mesh) woods.near.push(mesh);
    });
    const simple = plant(`${kind}-far`, rest, tint(kind));
    if (simple) woods.near.push(simple);
    const cards = clumpShape(DRAWN[kind], 5);
    const sketched = drawn.filter((tree) => tree.kind === kind);
    const mesh = many(`${kind}-sketched`, cards, material, sketched.map((tree) => matrixOf(tree, 1)));
    sketched.forEach((_, n) => mesh.setColorAt(n, tone.setRGB(...tint(kind, 0.66)(n))));
    woods.far.push(mesh);
    for (let part = 0; part < HILL_PARTS.length; part += 1) {
      const there = trees.filter((tree) => tree.hills === part && tree.kind === kind);
      if (there.length === 0) continue;
      const hills = many(`${kind}-hills`, cards, material, there.map((tree) => matrixOf(tree, 1)));
      there.forEach((_, n) => hills.setColorAt(n, tone.setRGB(...tint(kind, 0.66)(n))));
      woods.hills.push(hills);
    }
    await pace();
  }
  const snowy = trees.filter(({ kind }) => kind === "snowy");
  // Those on the run are far enough off for the plainest copy
  const beyond = own.has("pass-spruce-far") ? snowy.filter(({ u }) => u > hut.u + 40) : [];
  const white = snowy.filter((tree) => !beyond.includes(tree));
  const stand = plant("pass-spruce-far", beyond, tint("snowy"));
  if (stand) woods.near.push(stand);
  const names = ["pass-spruce-a", "pass-spruce-b"].filter((name) => own.has(name));
  if (names.length === 0) {
    const green = white.map((tree) => ({ ...tree, kind: "spruce" as const, scale: tree.scale * 0.7 }));
    const plain = plant("spruce-far", green, tint("spruce"));
    if (plain) woods.near.push(plain);
  }
  names.forEach((name, i) => {
    const mesh = plant(name, white.filter((_, n) => n % names.length === i), tint("snowy"));
    if (mesh) woods.near.push(mesh);
  });
  return woods;
}

const matrixOf = ({ u, y, v, scale, turn }: Tree, fit: number): Matrix4 =>
  FRAME.clone().multiply(composeMatrix({ at: [u, y, v], rot: [0, turn, 0], scale: scale * fit }));

const TUFTS: Readonly<Record<string, Clump>> = {
  golden: { cards: ["grass-11", "grass-9", "grass-12", "grass-10"], height: 0.72, spread: 0.26 },
  mixed: { cards: ["grass-7", "grass-12", "grass-8", "grass-6"], height: 0.68, spread: 0.28 },
  crocus: { cards: ["flower-3", "flower-10", "flower-5", "grass-6"], height: 0.4, spread: 0.34 },
  bush: { cards: ["shrub-1", "shrub-2", "shrub-5"], height: 0.8, spread: 0.14 },
};
/** The low bushes up here in autumn: rust, olive, a dark green, and gold */
const HEATH: readonly RGB[] = [[1.12, 0.62, 0.36], [0.86, 0.72, 0.44], [0.62, 0.62, 0.4], [1.1, 0.78, 0.38], [0.98, 0.54, 0.34]];
/** Of so many tries, this share goes to the slopes further off, up to so many metres from the road */
const SLOPES = { share: 0.34, from: 9, to: 30 } as const;

/** Grass by the road, as far up as it grows */
export async function plantGrass(material: Material, small: boolean, pace: Pace): Promise<InstancedMesh[]> {
  const random = rng(815);
  const places: Record<string, Matrix4[]> = { golden: [], mixed: [], crocus: [], bush: [] };
  const tries = small ? 2300 : 15000;
  for (let i = 0; i < tries; i += 1) {
    if (i % 60 === 0) await pace();
    const s = TUNNEL_LENGTH + 1 + random() * (CLIMB_WAY.length - TUNNEL_LENGTH - 90);
    const side = random() < 0.5 ? -1 : 1;
    const slope = random() < SLOPES.share;
    const out = side * (slope ? lerp(SLOPES.from, SLOPES.to, random()) : 2.75 + 11 * random() ** 1.7);
    const chance = random();
    const size = 0.75 + 0.7 * random();
    const { u, v, ru, rv } = spotAt(s);
    const [gu, gv] = [u + ru * out, v + rv * out];
    const { height, offRoad, roadHeight } = groundOf(gu, gv);
    if (offRoad < 2.7 || height > SUMMIT_HEIGHT - 24) continue;
    // Up the slope, not down it: there one looks over it
    if (slope && (offRoad < 6 || height < roadHeight + 1.5)) continue;
    if (snowAt(gu, gv, height, 0.12) > 0.35) continue;
    if (0.5 + 0.5 * swell(gu / 4 + 1.7, gv / 4 + 5.1, 2) < 0.36 + 0.22 * chance) continue;
    const plain = chance > (slope ? 0.6 : 0.965) ? "bush" : chance < 0.6 ? "golden" : "mixed";
    const kind = height - MOUTH_HEIGHT > 16 && chance > 0.9 ? "crocus" : plain;
    // A bush is broad: it keeps its boughs off the asphalt
    if (kind === "bush" && offRoad < 4.6) continue;
    places[kind].push(
      FRAME.clone().multiply(
        composeMatrix({
          at: [gu, height, gv],
          rot: [0, random() * 6.283, 0],
          scale: size * (slope ? 1.3 : out * side > 8 ? 1.5 : 1.05),
        })
      )
    );
  }
  const tone = new Color();
  return Object.entries(places).flatMap(([name, matrices], n) => {
    if (matrices.length === 0) return [];
    const mesh = many(`tufts-${name}`, clumpShape(TUFTS[name], 31 + n * 5), material, matrices);
    if (name === "bush") matrices.forEach((_, k) => mesh.setColorAt(k, tone.setRGB(...HEATH[k % HEATH.length])));
    return [mesh];
  });
}

