/**
 * A board straight from the front, as a guidebook prints it. Drawn while the site is built, so that
 * it is there first; without WebGL it is the picture one climbs in.
 */
import type { Grid } from "@/data/boards/geometry";
import { placedAt } from "@/data/boards/models";
import { LINKS } from "@/route/climb/climber-core.js";
import { barsOf, endOf, heldFrom, nextMove } from "./climb";
import type { Climb, Moment } from "./climb";
import { GOAL, LIGHT, arrowSvg, at, hidden, lightSvg, numberSides, numberSvg } from "./marks";
import type { Bar, Dot } from "./marks";
import { holdSvg } from "./tile";

/** how wide a number is, centimetres */
const NUMBER = 21;
const f = (n: number): string => n.toFixed(1);

/** the leaning part laid flat above the upright strip: centimetres to the right and down, and off the wood */
function onPaper({ grid, problem }: Climb): (p: readonly [number, number, number]) => [number, number, number] {
  const a = (problem.angle * Math.PI) / 180;
  const kick = grid.kick / 100;
  return ([x, y, z]) => [x * 100, -(grid.kick + (Math.cos(a) * (y - kick) + Math.sin(a) * z) * 100), (Math.cos(a) * z - Math.sin(a) * (y - kick)) * 100];
}

const spot = (climb: Climb, place: string): Dot => {
  const [u, v] = at(climb.grid, place);
  return [u, -v];
};

/** the climber: a round bar for every link, the ones near the wood first */
function figureSvg(climb: Climb, bones: Float32Array): string {
  const put = onPaper(climb);
  const bars = LINKS.map((name, i) => {
    const o = i * 8;
    const a = put([bones[o], bones[o + 1], bones[o + 2]]);
    const b = put([bones[o + 3], bones[o + 4], bones[o + 5]]);
    return { deep: (a[2] + b[2]) / 2, d: `M${f(a[0])} ${f(a[1])}L${f(b[0] + 0.01)} ${f(b[1])}`, wide: (bones[o + 6] + bones[o + 7]) * 100, name };
  });
  const from = LINKS.length * 8;
  const corner = [0, 1, 2, 3].map((i) => put([bones[from + i * 3], bones[from + i * 3 + 1], bones[from + i * 3 + 2]]));
  const trunk = { deep: corner.reduce((s, c) => s + c[2], 0) / 4 + 2, d: `M${corner.map((c) => `${f(c[0])} ${f(c[1])}`).join("L")}Z`, wide: 13.6, name: "coat" };
  const waist = put([bones[from + 12], bones[from + 13], bones[from + 14]]);
  const bag = { deep: trunk.deep + 1, d: `M${f(waist[0] + 3)} ${f(waist[1] + 5)}v9`, wide: 10, name: "bag" };
  return [...bars, trunk, bag]
    .sort((p, q) => p.deep - q.deep)
    .map(({ d, wide, name }) => `<path class="edge" stroke-width="${f(wide + 2.6)}" d="${d}"/><path class="body ${name}" stroke-width="${f(wide)}" d="${d}"/>`)
    .join("");
}

/** the empty board */
export function plank(grid: Grid): string {
  const [w, top] = [grid.half, grid.kick + grid.long];
  const dots = grid.dots.map(([u, v]) => `M${f(u)} ${f(-v)}h.01`).join("");
  return `<path class="wood" d="M${-w} 0V${-top}H${w}V0Z"/><path class="strip" d="M${-w} 0V${-grid.kick}H${w}V0Z"/><path class="dots" d="${dots}"/>`;
}

export const flatBox = ({ half, kick, long }: Grid): string => `${-half - 5} ${-kick - long - 5} ${2 * half + 10} ${kick + long + 10}`;

/** where the body is on the flat picture at a moment */
export function bodyOnPaper(climb: Climb, t: number): Bar[] {
  const put = onPaper(climb);
  const dot = (p: readonly [number, number, number]): Dot => [put(p)[0], put(p)[1]];
  return barsOf(climb.act.at(t).bones).map(({ a, b, r }) => ({ a: dot(a), b: dot(b), r: r * 100 }));
}
/** a number this near to the body lies on it, centimetres round its middle */
export const ON_BODY = NUMBER * 0.4;

export interface FlatShows {
  /** the moment to show; without it nobody is on the board */
  now?: Moment;
  numbers?: boolean;
  arrow?: boolean;
  /** false: the empty board is there already */
  wood?: boolean;
}

/** what goes into an <svg> whose viewBox is `flatBox` */
export function flatSvg(climb: Climb, { now, numbers = true, arrow = true, wood = true }: FlatShows = {}): string {
  const { grid, problem, act, order } = climb;
  const places = Object.entries(problem.holds);
  let s = (wood ? plank(grid) : "") + places.map(([p, h]) => lightSvg(h.role, spot(climb, p))).join("");
  for (const [place] of places) {
    const placed = placedAt(problem.board, place);
    if (placed) s += holdSvg(placed, spot(climb, place));
  }
  const move = now && arrow ? nextMove(climb, now.t) : null;
  if (now) s += figureSvg(climb, act.at(now.t).bones);
  if (now && move) {
    const goal = spot(climb, move.to);
    const [x, y] = onPaper(climb)(endOf(act.at(now.t).bones, move.limb));
    s += `<circle class="goal" cx="${f(goal[0])}" cy="${f(goal[1])}" r="${GOAL}"/>${arrowSvg([x, y], goal, GOAL, { foot: move.limb.endsWith("F"), way: now.t > move.t + 1e-6 })}`;
  }
  if (!numbers) return s;
  const held = now ? heldFrom(climb, now.t) : 0;
  const body = now ? bodyOnPaper(climb, now.t) : [];
  /* above everything, and clear of the ring round the goal; one that is climbed past is not written on somebody's back */
  return s + [...numberSides(climb)].map(([place, [dx, dy]]) => {
    const [x, y] = spot(climb, place);
    const far = (place === move?.to ? GOAL + 2 : LIGHT.outer) + NUMBER / 2;
    const [spotted, past]: [Dot, boolean] = [[x + dx * far, y - dy * far], (order.get(place) ?? 0) < held];
    return past && hidden(body, spotted, ON_BODY) ? "" : numberSvg(order.get(place) ?? 0, spotted, NUMBER, past);
  }).join("");
}
