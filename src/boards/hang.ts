/** Puts a maker's hold on the wood: its solid, its edges and holes in ink, and the line where it meets the wood */
import type { HoldModel, Placed } from "@/data/boards/models";
import type { Kit, P3 } from "@/route/kit";
import { solidOf } from "./holds";
import { heightAt, inside, outlineOf, shineOf, slickAt } from "./outline";
import type { P2 } from "./outline";

const CM = 0.01;
/** how far the line at the wood reaches out from under the hold, and how high above the wood it lies: metres */
const FOOT = { wide: 0.006, high: 0.003 };
const EDGE = 0.004;
/** how wide the light on a smooth patch is */
const SHINE = 0.008;

/** from afar chalk is a few short strokes: how wide, how far apart, how long from the edge; centimetres but for the first */
const CHALK = { wide: 0.011, apart: 1.85, long: 2.3 };

/** where hands leave their chalk: a stroke for every finger that finds room, or both sides of a pinch */
function strokes(model: HoldModel): P3[][] {
  const { kind, at, to, wide, thick = 0 } = model.grip;
  const a = (to * Math.PI) / 180;
  const spot = (side: number, back: number): P3 => {
    const [x, y] = [at[0] - Math.cos(a) * back - Math.sin(a) * side, at[1] - Math.sin(a) * back + Math.cos(a) * side];
    return [x, y, heightAt(model, [x, y]) + 0.12];
  };
  const { face } = outlineOf(model);
  /* as far as the hold's own rough face goes: on a smooth patch nobody pulls */
  const run = (from: P3, to: P3): P3[] => {
    const held = Array.from({ length: 9 }, (_, i): P3 => [0, 1, 2].map((k) => from[k] + ((to[k] - from[k]) * i) / 8) as unknown as P3).filter(([x, y]) => inside(face, [x, y]) && !slickAt(model, [x, y]));
    return held.length > 2 ? [held[0], held[held.length - 1]] : [];
  };
  if (kind === "foot") return [];
  /* the thumb, across from the fingers */
  const thumb = thick ? [run(spot(-0.8, thick - 0.6), spot(0.8, thick - 0.6))] : [];
  const from = kind === "pocket" ? wide / 2 + 0.3 : 0.5;
  const many = Math.min(4, Math.floor(wide / 1.75));
  const fingers = Array.from({ length: many }, (_, i) => {
    const side = (i - (many - 1) / 2) * CHALK.apart;
    return run(spot(side, from), spot(side, from + CHALK.long * (thick ? 0.5 : i % 2 ? 1 : 0.75)));
  });
  return [...thumb, ...fingers].filter((s) => s.length);
}

const lay = (points: readonly P3[], up = 0): P3[] => points.map(([x, y, z]) => [x * CM, y * CM, (z + up) * CM]);

/** round the kits' own origin, which is the bolt: `shell` throws the outline, `solid` is what one sees, `thin` what is only drawn; chalk where hands go */
export function hangHold(shell: Kit, solid: Kit, thin: Kit, { model, turn }: Placed, hand = false): void {
  const made = solidOf(model);
  const { body, slick, dark, edges } = made;
  shell.mesh(lay(made.shell.points), made.shell.normals, made.shell.triangles, model.stuff);
  solid.mesh(lay(body.points), body.normals, body.triangles, model.stuff);
  if (slick.points.length) {
    solid.mesh(lay(slick.points), slick.normals, slick.triangles, "gloss");
    const shine = shineOf(model, turn);
    if (shine) thin.path(lay(shine), false, "chalk", SHINE);
  }
  if (hand) for (const stroke of strokes(model)) thin.path(lay(stroke), false, "chalk", CHALK.wide);
  for (const floor of dark) thin.face(lay(floor), ["line", 0]);
  for (const edge of edges) thin.path(lay(edge, 0.05), true, "line", EDGE);
  const foot = outlineOf(model).foot.map(([x, y]): P2 => {
    const l = Math.hypot(x, y) || 1;
    return [x * CM + (x / l) * FOOT.wide, y * CM + (y / l) * FOOT.wide];
  });
  thin.at([0, 0, FOOT.high], () => thin.cut(foot, 0, ["line", 0], "line", ""));
}
