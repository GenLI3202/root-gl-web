/**
 * What the valley sees of the climb: a hair of a road in bends up the far range, and the hut on its
 * summit with one lit window. `scripts/pass-afar.mjs` laid the line on the range's model.
 */
import { BufferAttribute, BufferGeometry } from "three";
import { Geo, MAT, Paint, SURFACE } from "../kit";
import type { Vec3 } from "../kit";
import { smoothstep } from "../noise";
import { C, mix, rgb } from "../palette";
import type { RGB } from "../palette";
import lines from "./afar.json";
import { together } from "./sheet";

/** Half the road's width as it is drawn there, below and on the summit */
const HALF = { below: 0.42, above: 0.2 } as const;
const PALE = rgb("#f0dcb8");
const EDGE = rgb("#a08f9a");
const WOOD = rgb("#b57a48");
const DOOR = rgb("#e07a34");

/** The way every piece of it looks, so that the legs of the road all lie in one light */
const TOWARD = [-0.32, 0.68, 0.66] as const;

/** The line as bands that all face the valley: pale on top, a thin shade under it */
function band(piece: readonly number[], low: number, top: number): BufferGeometry {
  const position: number[] = [];
  const colors: RGB[] = [];
  const at = (n: number, lift: number): Vec3 => [piece[n], piece[n + 1] + lift, piece[n + 2] + lift * 0.4];
  for (let n = 0; n + 5 < piece.length; n += 3) {
    const up = (piece[n + 1] - low) / (top - low);
    const half = HALF.below + (HALF.above - HALF.below) * up;
    const worn = 0.7 * smoothstep(0.5, 0.75, up);
    for (const [from, to, tone] of [[half, -half * 0.6, PALE], [-half * 0.6, -half * 1.1, EDGE]] as const) {
      const [a, b, c, d] = [at(n, from), at(n, to), at(n + 3, to), at(n + 3, from)];
      // Wound so that its front looks at the valley whichever way the road runs
      const ring = piece[n + 3] >= piece[n] ? [a, b, c, a, c, d] : [a, c, b, a, d, c];
      for (const point of ring) {
        position.push(...point);
        colors.push(mix(tone, EDGE, worn));
      }
    }
  }
  const count = colors.length;
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  const normal = Float32Array.from({ length: count * 3 }, (_, n) => TOWARD[n % 3]);
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  const paint = new Paint(count);
  colors.forEach((color, n) => paint.set(n, color, MAT.road, { surface: SURFACE.plain }));
  return paint.apply(geometry);
}

/** The hut as the valley sees it, in the valley's own coordinates */
export const HUT_AFAR: Vec3 = [lines.full.hut[0], lines.full.hut[1] + 0.8, lines.full.hut[2]];

export function buildAfar(small: boolean): BufferGeometry {
  const { pieces, hut } = small ? lines.rough : lines.full;
  const bands = pieces.map((piece) => band(piece, pieces[0][1], hut[1]));
  return together([...bands, house(hut as unknown as Vec3).build()]);
}

function house([x, y, z]: Vec3): Geo {
  const geo = new Geo();
  const wood = { color: WOOD, mat: MAT.wood, surface: SURFACE.plain } as const;
  geo.group({ at: [x, y - 0.9, z], rot: [0, 0.35, 0], scale: 0.68 }, () => {
    geo.box(5.6, 2.6, 4.4, { ...wood, at: [0, 1.3, 0] });
    geo.prism([[-2.8, 2.6], [2.8, 2.6], [0, 4.1]], 4.4, wood);
    for (const side of [-1, 1]) {
      geo.box(3.9, 0.7, 5.4, {
        at: [side * 1.55, 3.6, 0],
        rot: [0, 0, -side * 0.49],
        color: C.snow,
        mat: MAT.snow,
        surface: SURFACE.plain,
      });
    }
    geo.box(0.8, 1.7, 0.8, { at: [1.5, 4.2, -0.6], color: C.stone, mat: MAT.rock, surface: SURFACE.plain });
    geo.box(1.7, 1.4, 0.1, {
      at: [-1.1, 1.5, 2.24],
      color: C.glass,
      mat: MAT.glow,
      surface: SURFACE.plain,
      glow: 1,
    });
    geo.box(1.15, 1.9, 0.1, { at: [1, 1.05, 2.24], color: DOOR, mat: MAT.wood, surface: SURFACE.plain });
  });
  return geo;
}
