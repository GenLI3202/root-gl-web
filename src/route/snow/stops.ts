/**
 * Where along the page the eye reaches each place, in screens of scrolling. Free of anything that
 * draws, so the page can be given its length when it is built.
 */
import { makeLand } from "./land";
import type { Land, LevelStops, Place } from "./land";

/** the four lessons in the hut, in their order, between the front door and the back one */
export const DOOR_AT = 0;
export const NOTICE_AT = 1;
export const ROOM_AT = [1.75, 2.4, 3.05, 3.7] as const;
export const PENNANT_AT = 4.35;
export const EXIT_AT = 4.95;
export const SKY_AT = 5.35;
/** high above the hut, the whole run below: the eye rests between these two */
export const OVER_AT = [6.5, 6.85] as const;
export const RUN_AT = 7.75;
const STOP_STEP = 0.72;
const GATE_STEP = 0.62;

export interface Way {
  land: Land;
  /** where a lesson's stop is */
  stop(lesson: string): number;
  /** where a place on the run is */
  place(p: Place): number;
  length: number;
}

export function makeWay(levels: readonly LevelStops[]): Way {
  const land = makeLand(levels);
  const lodge = levels.find((l) => l.id === "lodge")?.stops ?? [];
  const ats = new Map<string, number>();
  let at = RUN_AT;
  land.places.forEach((p, i) => {
    if (i) at += p.kind === "gate" || land.places[i - 1].kind === "gate" ? GATE_STEP : STOP_STEP;
    ats.set(`${p.kind}:${p.id}`, at);
  });
  return {
    land,
    stop: (id) => ROOM_AT[lodge.indexOf(id)] ?? ats.get(`stop:${id}`) ?? 0,
    place: (p) => ats.get(`${p.kind}:${p.id}`) ?? 0,
    length: at + 1,
  };
}
