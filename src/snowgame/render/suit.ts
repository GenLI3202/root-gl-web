/** What makes a spaceman of a snowboarder: a pack with two jets, and a bubble of glass. */
import { BufferAttribute, BufferGeometry, SphereGeometry } from "three";

type P3 = readonly [number, number, number];

const WHITE: P3 = [0.95, 0.94, 0.91];
const WINE: P3 = [0.52, 0.18, 0.27];
const STEEL: P3 = [0.62, 0.68, 0.8];

/** Boxes and jets in the axes of the trunk: to its side, up it, ahead of it; metres */
export function packShape(): BufferGeometry {
  const position: number[] = [];
  const normal: number[] = [];
  const color: number[] = [];
  const face = (corners: readonly P3[], n: P3, paint: P3): void => {
    const [a, b, c, d] = corners;
    for (const v of [a, b, c, a, c, d]) {
      position.push(...v);
      normal.push(...n);
      color.push(...paint, 1);
    }
  };
  const box = ([x, y, z]: P3, [w, h, t]: P3, paint: P3): void => {
    for (const axis of [0, 1, 2] as const) {
      for (const s of [-1, 1]) {
        const half = [w, h, t];
        const at = (u: number, v: number): P3 => {
          const p = [0, 0, 0];
          p[axis] = s * half[axis];
          p[(axis + 1) % 3] = u * half[(axis + 1) % 3];
          p[(axis + 2) % 3] = v * half[(axis + 2) % 3];
          return [x + p[0], y + p[1], z + p[2]];
        };
        const n = [0, 0, 0];
        n[axis] = s;
        // Counted against the clock from outside, on either side
        const round: P3[] = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)];
        face(s > 0 ? round : round.reverse(), n as unknown as P3, paint);
      }
    }
  };
  box([0, 0.3, -0.25], [0.17, 0.2, 0.085], WHITE);
  box([0, 0.45, -0.25], [0.13, 0.06, 0.095], WINE);
  for (const side of [-1, 1]) {
    box([side * 0.1, 0.06, -0.26], [0.045, 0.07, 0.05], STEEL);
    box([side * 0.1, -0.005, -0.26], [0.06, 0.014, 0.065], WINE);
  }
  // The box of dials on the chest
  box([0, 0.33, 0.185], [0.085, 0.065, 0.03], WHITE);
  box([0.035, 0.345, 0.216], [0.018, 0.018, 0.006], WINE);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("color", new BufferAttribute(new Float32Array(color), 4));
  geometry.setAttribute("_fx", new BufferAttribute(new Float32Array((position.length / 3) * 4), 4));
  return geometry;
}

export function bubbleShape(): BufferGeometry {
  const ball = new SphereGeometry(0.235, 24, 16);
  ball.deleteAttribute("uv");
  ball.translate(0, 0.055, 0);
  const count = ball.getAttribute("position").count;
  ball.setAttribute("color", new BufferAttribute(new Float32Array(count * 4).fill(1), 4));
  ball.setAttribute("_fx", new BufferAttribute(new Float32Array(count * 4), 4));
  return ball;
}
