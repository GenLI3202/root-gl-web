/**
 * A clump of peonies on the near bank, low at the right of the wide view: the flower of Luoyang,
 * on the side of the lake that looks across to its great Buddha. Drawn cut-outs that all face
 * the viewer, the leaves behind, the open flowers in the middle and a bud on either side.
 */
import { BufferAttribute, BufferGeometry } from "three";
import { MAT, Paint, SURFACE } from "../kit";
import table from "../render/drawn.json";
import { VIEWPOINT } from "../terrain";
import type { Height } from "./planting";

/** Where the clump stands, and how far about it nothing else grows */
export const PEONIES = { x: -13.55, z: 25.75, clear: 0.95 } as const;

interface Stem {
  card: Extract<keyof typeof table.cards, `peony-${number}`>;
  /** Metres to the right of the clump's middle and toward the viewer */
  right: number;
  near: number;
  /** Metres from root to tip */
  tall: number;
  /** How far it leans to the right, and how far it is turned from the viewer, in radians */
  lean: number;
  turn: number;
  mirrored?: boolean;
}

/** From the back to the front: deep red, rose and pink */
const STEMS: readonly Stem[] = [
  { card: "peony-8", right: -0.46, near: -0.24, tall: 0.62, lean: -0.3, turn: 0.35 },
  { card: "peony-8", right: 0.44, near: -0.26, tall: 0.66, lean: 0.26, turn: -0.3, mirrored: true },
  { card: "peony-7", right: -0.62, near: -0.08, tall: 0.6, lean: -0.2, turn: 0.2, mirrored: true },
  { card: "peony-2", right: 0.36, near: -0.06, tall: 0.78, lean: 0.12, turn: -0.18 },
  { card: "peony-6", right: 0.76, near: 0.02, tall: 0.5, lean: 0.24, turn: -0.1 },
  { card: "peony-1", right: -0.16, near: 0.04, tall: 0.8, lean: -0.06, turn: 0.1 },
  { card: "peony-8", right: 0.12, near: 0.12, tall: 0.42, lean: 0.1, turn: 0 },
  { card: "peony-4", right: -0.44, near: 0.2, tall: 0.56, lean: -0.16, turn: 0.22 },
  { card: "peony-5", right: 0.3, near: 0.24, tall: 0.54, lean: 0.14, turn: -0.12 },
];

/** Bends of a stem from root to tip */
const ROWS = 3;

/** The whole clump as one shape, in world coordinates */
export function buildPeonies(height: Height): BufferGeometry {
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const open: number[] = [];
  const index: number[] = [];
  const away = Math.atan2(VIEWPOINT.x - PEONIES.x, VIEWPOINT.z - PEONIES.z);
  const [toX, toZ] = [Math.sin(away), Math.cos(away)];
  for (const { card, right, near, tall, lean, turn, mirrored } of STEMS) {
    const { uv: place, aspect } = table.cards[card];
    const [left, top, rightmost, bottom] = place;
    const x = PEONIES.x + right * toZ + near * toX;
    const z = PEONIES.z - right * toX + near * toZ;
    const ground = height(x, z) - 0.03;
    const [faceX, faceZ] = [Math.sin(away + turn), Math.cos(away + turn)];
    const half = tall / aspect / 2;
    const base = position.length / 3;
    for (let row = 0; row <= ROWS; row += 1) {
      const t = row / ROWS;
      const bend = lean * t;
      const out = tall * t * Math.sin(bend);
      const up = tall * t * Math.cos(bend);
      // The heavy head nods a little toward whoever looks at it
      const nod = 0.12 * tall * t * t;
      for (const side of [-1, 1]) {
        const across = out + half * side * Math.cos(bend);
        position.push(
          x + across * faceZ + nod * faceX,
          ground + up - half * side * Math.sin(bend),
          z - across * faceX + nod * faceZ
        );
        normal.push(faceX * 0.45 + faceZ * side * 0.2, 0.84, faceZ * 0.45 - faceX * side * 0.2);
        uv.push(left + (rightmost - left) * t, side < 0 === !mirrored ? top : bottom);
        open.push(0.5 + 0.5 * Math.min(1, t * 1.5));
      }
      if (row === 0) continue;
      const a = base + (row - 1) * 2;
      index.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  const paint = new Paint(open.length);
  open.forEach((sky, i) => {
    const shade = 0.7 + 0.3 * sky;
    paint.set(i, [shade, shade, shade], MAT.foliage, { open: sky, surface: SURFACE.needles });
  });
  paint.apply(geometry);
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  return geometry;
}
