/**
 * Where each lesson is on the wall and where along the page the eye reaches it, in screens of
 * scrolling. The route swings from side to side: along the mat to the left, up to the right over
 * the footwork, back to the left over the holds, right again through the volumes, and then straight
 * on over the roof. Free of anything that draws, so the page can be given its length when it is built.
 */
import { spot, STRETCHES, TOP } from "./wall";
import type { P3 } from "./wall";

export interface LevelStops {
  id: string;
  stops: readonly string[];
}

export interface Spot {
  id: string;
  /** mat: stands in front of the wall; wall: hangs on it; top: on the platform above the edge */
  on: "mat" | "wall" | "top";
  /** the world's point under the figure: where the engine's wall begins */
  at: P3;
  x: number;
  /** along the wall, for those that hang on it */
  v: number;
}

export interface Way {
  /** by lesson */
  spots: ReadonlyMap<string, Spot>;
  stop(lesson: string): number;
  /** where the line above a level is reached */
  gate(level: string): number;
  length: number;
}

/** [x, v] of each lesson on the wall; the ground's are [x, metres in front of the wall] */
const GROUND = [[6.6, 1.7], [4.75, 0.7], [2.9, 0.7], [1.1, 1.7]] as const;
const [, , steep, roof, last] = STRETCHES;
const PLACES: Readonly<Record<string, readonly (readonly [number, number])[]>> = {
  feet: [[-2.1, 0], [-0.8, 0.95], [0.5, 1.9], [1.8, 2.85]],
  holds: [[1.7, 5.05], [0.6, 5.95], [-0.5, 6.85], [-1.5, 7.7], [-2.3, 8.55]],
  balance: [[-1.5, 11.05], [-0.1, 12], [1.4, 12.95]],
  steep: [[1.3, steep.v + 0.05], [-0.2, roof.v - 1.25], [-2.1, last.v + 0.05]],
  top: [[-0.8, last.v + 0.4], [2.15, last.v + 0.72], [0.3, TOP.v - 1.96]],
};
/** on the platform: [x, metres behind the edge]; the first one sits right on it */
const ABOVE = [[-1.2, 0.08], [1.9, 2.1]] as const;

export const FIRST_AT = 1.15;
const STOP_STEP = 0.72;
const GATE_STEP = 0.6;
/** from the last line to the last picture */
const END_STEP = 0.9;

export function makeWay(levels: readonly LevelStops[]): Way {
  const spots = new Map<string, Spot>();
  const ats = new Map<string, number>();
  let at = FIRST_AT;
  levels.forEach((level, l) => {
    level.stops.forEach((id, i) => {
      if (l || i) at += i ? STOP_STEP : GATE_STEP;
      ats.set(id, at);
      if (level.id === "ground") {
        const [x, out] = GROUND[i % GROUND.length];
        spots.set(id, { id, on: "mat", at: [x, 0, out - 0.7], x, v: 0 });
        return;
      }
      const places = PLACES[level.id];
      if (i < places.length) {
        const [x, v] = places[i];
        spots.set(id, { id, on: "wall", at: spot(x, v), x, v });
        return;
      }
      const [x, back] = ABOVE[(i - places.length) % ABOVE.length];
      spots.set(id, { id, on: "top", at: [x, TOP.y, TOP.z - back], x, v: TOP.v });
    });
    at += GATE_STEP;
    ats.set(`gate:${level.id}`, at);
  });
  return {
    spots,
    stop: (id) => ats.get(id) ?? 0,
    gate: (id) => ats.get(`gate:${id}`) ?? 0,
    length: at + END_STEP,
  };
}
