/**
 * One problem with everything worked out that a picture of it needs, and the clock that plays it
 * step by step. Nothing here draws or touches the page.
 */
import { GRIDS } from "@/data/boards/geometry";
import type { Grid } from "@/data/boards/geometry";
import { BETAS, PROBLEMS } from "@/data/boards/index";
import { FREE } from "@/data/boards/types";
import type { Beta, BoardId, Limb, Place, Problem } from "@/data/boards/types";
import { LINKS, moveOf } from "@/route/climb/climber-core.js";
import type { CoreMove } from "@/route/climb/climber-core.js";
import { sceneOf, timed } from "./scene";
import type { HipKey, Move, Timed } from "./scene";

const FILES = import.meta.glob<HipKey[]>("../data/boards/hips/*.json", { eager: true, import: "default" });
const HIPS = new Map(Object.entries(FILES).map(([path, rows]) => [path.replace(/^.*\/|\.json$/g, ""), rows]));

/** only problems whose way up is fitted can be shown */
export const SHOWN: readonly Problem[] = PROBLEMS.filter((p) => HIPS.has(p.id));
export const problemsOf = (board: BoardId): readonly Problem[] => SHOWN.filter((p) => p.board === board);

export interface Climb {
  problem: Problem;
  beta: Beta;
  grid: Grid;
  plan: Timed;
  act: CoreMove;
  /** the order of the holds the hands use, from 1; holds one starts from share the first number */
  order: ReadonlyMap<Place, number>;
}

/** what the hands hold, in the order they come to it */
export function orderOf(beta: Beta): Map<Place, number> {
  const order = new Map<Place, number>([[beta.start.LH, 1], [beta.start.RH, 1]]);
  let n = 1;
  for (const { limb, to } of beta.steps.flatMap((s) => s.go)) if (limb.endsWith("H") && !order.has(to)) order.set(to, (n += 1));
  return order;
}

const ready = new Map<string, Climb>();
export function climbOf(id: string): Climb {
  const had = ready.get(id);
  if (had) return had;
  const problem = SHOWN.find((p) => p.id === id);
  if (!problem) throw new Error(`No problem ${id}`);
  const beta = BETAS[id];
  const grid = GRIDS[problem.board];
  const climb: Climb = { problem, beta, grid, plan: timed(beta), act: moveOf(sceneOf(problem, grid, beta, HIPS.get(id))), order: orderOf(beta) };
  ready.set(id, climb);
  return climb;
}

/** the moment a step begins from: everything held, nothing moving yet */
export function restAt({ plan }: Pick<Climb, "plan">, step: number): number {
  if (step >= plan.steps.length) return plan.length;
  return step === 0 ? plan.stances[0] : plan.steps[step].from;
}

/** the hand or foot that goes next, or is on its way: one at a time, and only where it goes to a hold */
export const nextMove = ({ plan }: Pick<Climb, "plan">, t: number): Move | null => plan.moves.find((m) => m.to !== FREE && m.t + m.dur > t + 1e-6) ?? null;

/** the lowest number a hand still holds: the ones before it are climbed past */
export function heldFrom({ plan, beta, order }: Pick<Climb, "plan" | "beta" | "order">, t: number): number {
  const hold = (limb: "LH" | "RH"): Place => plan.moves.findLast((m) => m.limb === limb && m.t + m.dur <= t + 1e-6)?.to ?? beta.start[limb];
  return Math.min(order.get(hold("LH")) ?? 1, order.get(hold("RH")) ?? 1);
}

/** the step the words are about: the one its arrow belongs to, which while it runs shows before the last one is quite over */
export function toldStep(climb: Pick<Climb, "plan" | "beta">, { t, step, running }: Moment): number {
  const move = running ? nextMove(climb, t) : null;
  if (!move) return step;
  return Math.max(step, climb.plan.steps.findLastIndex((s) => s.from <= move.t + 1e-6));
}

/** the place in the bones where a hand or a foot ends */
const ENDS: Record<Limb, number> = { LF: 0, RF: 8, LH: LINKS.length - 3, RH: LINKS.length - 2 };
/** where it is, metres, in the climber's own room */
export function endOf(bones: Float32Array, limb: Limb): [number, number, number] {
  const o = ENDS[limb] * 8;
  if (limb.endsWith("H")) return [bones[o + 3], bones[o + 4], bones[o + 5]];
  return [(bones[o] + bones[o + 3]) / 2, (bones[o + 1] + bones[o + 4]) / 2, (bones[o + 2] + bones[o + 5]) / 2];
}

export type Place3 = readonly [number, number, number];
/** the body as bars, metres, in the climber's own room: every link, and the trunk down its middle and along its sides */
export function barsOf(bones: Float32Array): { a: Place3; b: Place3; r: number }[] {
  const at = (o: number): Place3 => [bones[o], bones[o + 1], bones[o + 2]];
  const links = LINKS.map((_, i) => ({ a: at(i * 8), b: at(i * 8 + 3), r: Math.max(bones[i * 8 + 6], bones[i * 8 + 7]) }));
  const [right, left, low, high] = [0, 1, 2, 3].map((i) => at(LINKS.length * 8 + i * 3));
  const half = (p: Place3, q: Place3): Place3 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2];
  const trunk = [[right, left], [left, low], [right, high], [half(right, left), half(low, high)]] as const;
  return [...links, ...trunk.map(([a, b]) => ({ a, b, r: 0.08 }))];
}

export interface Moment {
  t: number;
  /** the step that comes next while it rests, and the one that runs while it moves */
  step: number;
  running: boolean;
  /** everything is climbed */
  over: boolean;
}

/** how long the arrow is there before the limb goes, seconds: at the start of a step, and inside one */
const SHOW_FIRST = 0.8;
const SHOW_NEXT = 0.4;

export class Player {
  private step = 0;
  private t: number;
  private frame = 0;
  private running = false;
  private readonly count: number;

  constructor(
    private readonly climb: Climb,
    private readonly draw: (moment: Moment) => void,
    private readonly calm: () => boolean,
  ) {
    this.count = climb.plan.steps.length;
    this.t = restAt(climb, 0);
  }

  get now(): Moment {
    return { t: this.t, step: this.step, running: this.running, over: this.step >= this.count };
  }

  show(): void {
    this.draw(this.now);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.running = false;
  }

  /** rests at the beginning of a step; one more than there are is the top */
  jump(step: number): void {
    this.stop();
    this.step = Math.max(0, Math.min(this.count, step));
    this.t = restAt(this.climb, this.step);
    this.show();
  }

  next(): void {
    if (this.step >= this.count) this.jump(0);
    else this.run(this.step + 1);
  }

  /** back to the beginning of what runs, or one step down */
  back(): void {
    this.jump(this.running ? this.step : this.step - 1);
  }

  /** on to the top, or from the ground when it is over */
  all(): void {
    if (this.step >= this.count) this.jump(0);
    this.run(this.count);
  }

  /** stands still before every move, with the arrow already there */
  private run(till: number): void {
    this.stop();
    if (this.calm()) return this.jump(till);
    this.running = true;
    const { plan } = this.climb;
    const alone = till === this.step + 1;
    const first = this.step;
    let waited = -1;
    let wait = 0;
    let before = 0;
    const tick = (now: number): void => {
      let dt = before ? Math.min(0.05, (now - before) / 1000) : 0;
      before = now;
      if (wait > 0) {
        wait -= dt;
        dt = 0;
      }
      const i = plan.moves.findIndex((m) => m.t >= this.t - 1e-6);
      if (dt && i >= 0 && i !== waited && this.t + dt >= plan.moves[i].t) {
        waited = i;
        const start = plan.steps.findIndex((s) => Math.abs(s.from - plan.moves[i].t) < 1e-6);
        /* asked for one step, its arrow has been there all the while; a foot let go has none of its own */
        const known = start >= 0 ? alone && start === first : plan.moves[i].to === FREE || plan.moves[i - 1]?.to === FREE;
        wait = known ? 0 : start >= 0 ? SHOW_FIRST : SHOW_NEXT;
        this.t = plan.moves[i].t;
      } else this.t += dt;
      while (this.step < till && this.t >= restAt(this.climb, this.step + 1)) this.step += 1;
      if (this.step >= till) return this.jump(till);
      this.show();
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
    this.show();
  }
}
