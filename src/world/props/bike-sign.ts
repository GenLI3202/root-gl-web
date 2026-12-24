/**
 * The small wooden board beside the waiting bike: a bicycle and an arrow up the road, painted on
 * both sides, so that whoever comes by sees that this bike is there to be ridden. Its frame: the
 * foot of the post at the origin, the board facing +z, the arrow pointing to +x.
 */
import { Geo, MAT, SURFACE } from "../kit";
import type { PartOptions, Vec3 } from "../kit";
import { C, LAPIERRE, mix } from "../palette";

/** The board: half its length without the point, half its height, the point, its thickness */
const HALF = 0.42;
const TALL = 0.19;
const POINT = 0.16;
const THICK = 0.05;
/** Height of its middle over the ground */
const MIDDLE = 1.2;
const POST = { half: 0.048, top: 1.52, root: 0.5 } as const;

/** Hubs, frame and bars of the bicycle, which rides toward +x; its middle is the origin */
const REAR: Vec3 = [-0.13, -0.045, 0];
const FRONT: Vec3 = [0.13, -0.045, 0];
const CRANKS: Vec3 = [-0.015, -0.05, 0];
const SEAT: Vec3 = [-0.05, 0.066, 0];
const HEAD: Vec3 = [0.096, 0.062, 0];
const BICYCLE: readonly (readonly [Vec3, Vec3])[] = [
  [REAR, CRANKS], [REAR, SEAT], [CRANKS, SEAT], [CRANKS, HEAD], [SEAT, HEAD], [HEAD, FRONT],
  // Saddle, stem and the bend of the bars
  [SEAT, [-0.055, 0.092, 0]], [[-0.088, 0.093, 0], [-0.024, 0.093, 0]],
  [HEAD, [0.088, 0.1, 0]], [[0.088, 0.1, 0], [0.136, 0.096, 0]], [[0.136, 0.096, 0], [0.134, 0.064, 0]],
];
const WHEEL = 0.08;
const ARROW: readonly (readonly [Vec3, Vec3])[] = [
  [[-0.1, 0, 0], [0.11, 0, 0]], [[0.11, 0, 0], [0.045, 0.06, 0]], [[0.11, 0, 0], [0.045, -0.06, 0]],
];

const PAINTED: PartOptions = { mat: MAT.accent, color: LAPIERRE };

export function buildBikeSign(): Geo {
  const geo = new Geo();
  const wood: PartOptions = { mat: MAT.wood, surface: SURFACE.plank, flat: true };
  geo.box(POST.half * 2, POST.top + POST.root, POST.half * 2, {
    ...wood, at: [-0.04, (POST.top - POST.root) / 2, 0], color: mix(C.woodDark, C.wood, 0.4),
    jitter: 0.012, jitterFreq: 3,
  });
  // Two planks, the upper one a little longer: it is a made thing, not a printed one
  for (const [low, high, more] of [[-TALL, -0.004, 0], [0.004, TALL, 0.03]] as const) {
    const tip = (y: number): number => HALF + POINT * (1 - Math.abs(y) / TALL);
    geo.prism([[-HALF - more, low], [tip(low), low], [tip(high), high], [-HALF - more, high]], THICK, {
      ...wood, at: [0, MIDDLE, POST.half + THICK / 2], color: mix(C.wood, C.woodLight, more > 0 ? 0.75 : 0.6),
    });
  }
  // The post is let into the back: the board shows on both sides of it
  for (const z of [POST.half + THICK + 0.002, POST.half - 0.002]) {
    geo.group({ at: [-0.2, MIDDLE, z] }, () => {
      for (const at of [REAR, FRONT]) {
        geo.ring(WHEEL, 0.009, { ...PAINTED, at, rot: [Math.PI / 2, 0, 0], seg: 22, radial: 5 });
      }
      for (const [a, b] of BICYCLE) geo.bar(a, b, 0.0095, { ...PAINTED, seg: 5 });
    });
    geo.group({ at: [0.33, MIDDLE, z] }, () => {
      for (const [a, b] of ARROW) geo.bar(a, b, 0.014, { ...PAINTED, seg: 5 });
    });
  }
  return geo;
}
