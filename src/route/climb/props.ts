/** What lies at one's feet: a chalk bucket and a brush on one side, a pair of shoes on the other; and the board on top */
import { Group, Mesh } from "three";
import type { Inks } from "../ink";
import { Kit, oval, roundRect, withRim } from "../kit";
import type { P3 } from "../kit";

function tub(kit: Kit): void {
  const n = 28;
  const ring = (r: number, y: number): P3[] => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 6.2832) * r, y, Math.sin((i / n) * 6.2832) * r]);
  const wall = (a: P3[], b: P3[], ink: string, inward = 1): void => {
    const normals = [...a, ...b].map(([x, , z]): P3 => {
      const l = Math.hypot(x, z) || 1;
      return [(inward * x) / l, 0, (inward * z) / l];
    });
    const tris = a.flatMap((_, i) => {
      const j = (i + 1) % n;
      return [i, i + n, j, j, i + n, j + n];
    });
    kit.mesh([...a, ...b], normals, tris, ink);
  };
  wall(ring(0.145, 0), ring(0.178, 0.27), "bucket");
  wall(ring(0.196, 0.255), ring(0.2, 0.33), "bucket");
  wall(ring(0.196, 0.255), ring(0.176, 0.255), "beam");
  wall(ring(0.182, 0.33), ring(0.17, 0.24), "beam", -1);
  kit.face(ring(0.172, 0.25), ["leg", 1]);
  for (const [r, y] of [[0.145, 0], [0.196, 0.255], [0.2, 0.33], [0.182, 0.33]]) kit.path(ring(r, y), true, "line", 0.009);
  /* its sides as an eye in front sees them */
  for (const s of [-1, 1]) {
    kit.line([s * 0.145, 0, 0], [s * 0.178, 0.255, 0], "line", 0.009);
    kit.line([s * 0.196, 0.255, 0], [s * 0.2, 0.33, 0], "line", 0.009);
  }
  /* the handle, let down in front */
  const arc = Array.from({ length: 17 }, (_, i): P3 => {
    const a = (i / 16) * Math.PI;
    return [Math.cos(a) * 0.207, 0.29 - Math.sin(a) * 0.16, 0.05 + Math.sin(a) * 0.15];
  });
  kit.path(arc, false, "line", 0.034);
  kit.path(arc.map(([x, y, z]): P3 => [x, y, z + 0.004]), false, "bucket", 0.018);
}

type Slice = readonly [along: number, half: number, low: number, high: number];

/** a climbing shoe standing on the mat, its toe toward +x, cut in slices from the heel on */
const LAST: readonly Slice[] = [
  [-0.128, 0.002, 0.06, 0.075], [-0.126, 0.016, 0.026, 0.1], [-0.11, 0.03, 0.012, 0.126], [-0.075, 0.037, 0.008, 0.136], [-0.035, 0.038, 0.01, 0.128],
  [0.01, 0.041, 0.012, 0.106], [0.055, 0.047, 0.008, 0.084], [0.1, 0.05, 0.003, 0.068], [0.14, 0.041, 0, 0.056], [0.166, 0.026, 0.002, 0.045],
  [0.18, 0.012, 0.008, 0.034], [0.183, 0.001, 0.016, 0.024],
];

function sliceAt(x: number): Slice {
  const i = Math.max(1, LAST.findIndex(([u]) => u > x));
  const [p, q] = [LAST[i - 1], LAST[i]];
  const e = (x - p[0]) / (q[0] - p[0]);
  return [x, p[1] + (q[1] - p[1]) * e, p[2] + (q[2] - p[2]) * e, p[3] + (q[3] - p[3]) * e];
}

function shoe(kit: Kit): void {
  const n = 18;
  const skin = (rows: readonly Slice[], ink: string): void => {
    const points: P3[] = [];
    const normals: P3[] = [];
    for (const [x, w, lo, hi] of rows)
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        points.push([x, (lo + hi) / 2 + ((hi - lo) / 2) * Math.sign(s) * Math.abs(s) ** 0.75, w * Math.sign(c) * Math.abs(c) ** 0.75]);
        normals.push([0, s, c]);
      }
    const tris: number[] = [];
    for (let r = 0; r < rows.length - 1; r += 1)
      for (let i = 0; i < n; i += 1) {
        const j = (i + 1) % n;
        const [p, q, u, v] = [r * n + i, r * n + j, (r + 1) * n + i, (r + 1) * n + j];
        tris.push(p, u, q, q, u, v);
      }
    kit.mesh(points, normals, tris, ink);
  };
  skin(LAST, "shoe");
  skin(LAST.map(([x, w, lo, hi]): Slice => [x * 1.02, w && w + 0.004, lo - 0.004, Math.min(hi, lo + 0.034)]), "sole");
  /* two straps over the instep */
  for (const x of [-0.004, 0.038])
    skin([x, x + 0.02].map((at): Slice => {
      const [, w, lo, hi] = sliceAt(at);
      return [at + 0.006, w + 0.003, lo + 0.02, hi + 0.004];
    }), "sole");
  /* the pull loop at the heel */
  kit.at([-0.112, 0.118, 0], () => kit.ball([0, 0.03, 0], [0.013, 0.036, 0.017], "shoe", 0, 6), [0, 0, 14]);
}

function brush(kit: Kit): void {
  kit.cut(roundRect(-0.15, 0, 0.06, 0.034, 0.016), 0.03, "wood", "wood", "line", 0.008);
  kit.cut(roundRect(0.05, -0.004, 0.17, 0.034, 0.008), 0.034, "wood", "wood", "line", 0.008);
  for (let i = 0; i < 7; i += 1) kit.cut(roundRect(0.056 + i * 0.0155, 0.034, 0.07 + i * 0.0155, 0.074, 0.005, 2), 0.026, "brush", "brush", "line", 0.006);
  kit.at([-0.125, 0.017, 0.002], () => kit.cut(oval(0, 0, 0.008, 0.008, 10), 0, ["sole", 0], "sole", "line", 0.004));
}

export interface Lay {
  /** how far from the middle the two sides lie */
  apart: number;
  /** the size of the bucket and of the shoes, beside life */
  tub: number;
  shoes: number;
}

/** everything around the origin, the bucket to the left */
export function makeFeet(inks: Inks, { apart, tub: wide, shoes: big }: Lay): Group {
  const [flat, round] = [new Kit(inks), new Kit(inks)];
  const chalk = (x: number, y: number, z: number, r: number): void => round.ball([x, y, z], [r, r * 0.75, r], "chalk", 0, 6);
  flat.at([-apart, 0, 0], () => tub(flat), [-14, 0, 0], wide);
  round.at([-apart, 0, 0], () => {
    for (const [x, y, z, r] of [[-0.06, 0.3, 0.04, 0.07], [0.04, 0.32, -0.02, 0.085], [0.09, 0.29, 0.06, 0.06], [-0.02, 0.29, 0.1, 0.06]]) chalk(x, y, z, r);
  }, [0, 0, 0], wide);
  flat.at([-apart + 0.42, 0.004, 0.14], () => brush(flat), [6, 0, 7], 1.35);
  for (const [x, z, turn] of [[apart - 0.08 * big, -0.06, 200], [apart + 0.25 * big, 0.1, 210]] as const) {
    const size = 1.35 * big;
    round.at([x, 0.005, z], () => shoe(round), [turn, 0, 0], size);
  }
  const group = new Group();
  const faces = round.surfaceGeometry();
  group.add(flat.build(), new Mesh(faces, inks.surface), withRim(faces, inks.rim("line", 0.007, 2.8)));
  return group;
}

/**
 * the fingerboard on its frame: a plank that leans out as far as the engine's wall does there; `at`
 * is the middle of the plank, seen from the foot of that wall
 */
export function board(kit: Kit, at: P3, over: number): void {
  const back = at[2] - 0.22;
  for (const x of [-0.62, 0.62]) {
    kit.box([x - 0.05, 0, back - 0.1], [x + 0.05, 2.72, back], { all: "beam", width: 0.018 });
    kit.box([x - 0.05, 0, back - 0.55], [x + 0.05, 0.1, back + 0.75], { all: "beam", width: 0.018 });
  }
  kit.box([-0.78, 2.6, back - 0.12], [0.78, 2.74, back + 0.02], { all: "beam", width: 0.018 });
  kit.box([-0.67, at[1] - 0.05, back], [0.67, at[1] + 0.05, back + 0.12], { all: "beam", width: 0.018 });
  kit.at(at, () => kit.box([-0.46, -0.19, -0.1], [0.46, 0.17, -0.002], { all: "wood", width: 0.018 }), [0, over, 0]);
}
