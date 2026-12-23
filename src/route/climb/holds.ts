/** Holds as solids: the lessons' own outlines, a few layers deep, with a bolt through the middle */
import type { Kit, P3 } from "../kit";
import type { CoreHold } from "./climber-core.js";

const ROUND = 20;
type Outline = (angle: number) => readonly [number, number];

/** [along the edge, toward the good side] in halves of the hold's width and size, as the lessons draw it */
const OUTLINES: Readonly<Record<CoreHold["kind"], Outline>> = {
  jug: (a) => {
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return [c * (1 - 0.06 * s), s > 0 ? 1 - 0.75 * Math.abs(c) ** 3.2 - 0.12 * (1 - c * c) : s * (1 - 0.12 * c)];
  },
  edge: (a) => [Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.45, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6],
  sloper: (a) => [Math.cos(a), Math.sin(a) * (Math.sin(a) > 0 ? 1 : 0.9)],
  pinch: (a) => [Math.cos(a) * (0.8 + 0.2 * Math.cos(2 * a) ** 2 + 0.12 * Math.sin(a) ** 2), Math.sin(a)],
  pocket: (a) => [Math.cos(a) * (1 + 0.06 * Math.sin(3 * a)), Math.sin(a) * (1 + 0.08 * Math.cos(2 * a))],
  foot: (a) => {
    const s = Math.sin(a);
    return [Math.cos(a) * (1 - 0.1 * s), s > 0 ? Math.abs(s) ** 0.55 * 0.95 : s];
  },
};
/** [how deep, how wide there] */
const LAYERS: Readonly<Record<"round" | "any", readonly (readonly [number, number])[]>> = {
  round: [[0, 1], [0.35, 0.95], [0.65, 0.77], [0.86, 0.5], [1, 0.12]],
  any: [[0, 1], [0.5, 0.97], [0.8, 0.86], [1, 0.62]],
};

export type HoldShape = Pick<CoreHold, "kind" | "w" | "d" | "deep" | "size">;

/** the route's holds are drawn larger than the lessons' so that the line can be read from the mat */
const BOLD = 1.38;

/** a hold grown downward and to the sides: the edge that hands and feet are on stays where it is */
export function bold(hold: HoldShape): { hold: HoldShape; down: number } {
  return { hold: { ...hold, w: hold.w * BOLD, d: hold.d * BOLD }, down: (hold.d / 2) * hold.size * (BOLD - 1) };
}

const EDGE = 0.014;
const outlineOf = (hold: HoldShape): (readonly [number, number])[] =>
  Array.from({ length: ROUND }, (_, i) => OUTLINES[hold.kind]((i / ROUND) * Math.PI * 2));

/** a hold around the kit's own origin, x along the wall, y toward its good side, z off the wood */
export function lump(kit: Kit, hold: HoldShape, ink: string): void {
  const { size } = hold;
  const [a, b, deep] = [(hold.w / 2) * size, (hold.d / 2) * size, hold.deep * size];
  const layers = LAYERS[hold.kind === "sloper" ? "round" : "any"];
  const rim = outlineOf(hold);
  const points: P3[] = [];
  const normals: P3[] = [];
  layers.forEach(([h, wide], l) => {
    const before = layers[Math.max(0, l - 1)];
    const after = layers[Math.min(layers.length - 1, l + 1)];
    const lean = ((before[1] - after[1]) * (a + b)) / 2 / Math.max(1e-3, (after[0] - before[0]) * deep);
    for (const [s, d] of rim) {
      points.push([s * a * wide, d * b * wide, h * deep]);
      const [nx, ny] = [s / a, d / b];
      const l2 = Math.hypot(nx, ny) || 1;
      const long = Math.hypot(1, lean);
      normals.push([nx / l2 / long, ny / l2 / long, lean / long]);
    }
  });
  const tris: number[] = [];
  for (let l = 0; l < layers.length - 1; l += 1)
    for (let i = 0; i < ROUND; i += 1) {
      const j = (i + 1) % ROUND;
      const [p, q, r, s] = [l * ROUND + i, l * ROUND + j, (l + 1) * ROUND + i, (l + 1) * ROUND + j];
      tris.push(p, q, r, q, s, r);
    }
  const top = points.length;
  points.push([0, 0, deep]);
  normals.push([0, 0, 1]);
  for (let i = 0; i < ROUND; i += 1) tris.push(top, top - ROUND + i, top - ROUND + ((i + 1) % ROUND));
  kit.mesh(points, normals, tris, ink);
}

/** the line where it meets the wood: what the wall would hide of the line round it */
export function footing(kit: Kit, hold: HoldShape, line: string): void {
  const [a, b] = [(hold.w / 2) * hold.size, (hold.d / 2) * hold.size];
  kit.cut(outlineOf(hold).map(([s, d]): [number, number] => [s * (a + EDGE), d * (b + EDGE)]), 0, [line, 0], line, "");
}

/** the bolt that keeps it on the wall; drawn apart, or the line round the hold would run round it too */
export function bolt(kit: Kit, hold: HoldShape, dark: string): void {
  if (hold.kind === "foot") return;
  const r = 0.013 * hold.size;
  const at = hold.deep * hold.size + 0.004;
  const ring = Array.from({ length: 8 }, (_, i): P3 => [Math.cos((i / 8) * Math.PI * 2) * r, Math.sin((i / 8) * Math.PI * 2) * r, at]);
  kit.face(ring, [dark, 2]);
  kit.path(ring, true, "line", 0.008);
}
