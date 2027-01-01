/**
 * A problem and our way up it, put in the terms of the climbing engine (climber-core.js): where the
 * holds are, which hand or foot goes where and when, and the way of the hips. The hips' way is worked
 * out beforehand by scripts/boards-fit.mjs. Nothing here draws, and the script reads this file as it is.
 */
import type { Grid } from "../data/boards/geometry";
import { FREE } from "../data/boards/types";
import { placedAt } from "../data/boards/models/index";
import type { Beta, BoardId, Limb, Place, Problem } from "../data/boards/types";
import { reachOf } from "./reach";
import type { Reach } from "./reach";

/** the hips at one moment: seconds, then to the right, up along the wall, off it (cm), turn and lean (degrees) */
export type HipKey = readonly [t: number, u: number, v: number, out: number, twist: number, lean: number];

export interface Move {
  t: number;
  dur: number;
  limb: Limb;
  to: string;
  arc: number;
  up?: number;
  swing?: number;
}

export interface Timed {
  moves: Move[];
  /** when each step begins, and when it is over */
  steps: { from: number; till: number }[];
  /** moments when a new hold is held by everything that holds: one before the first move, one after each */
  stances: number[];
  length: number;
}

const FIRST = 0.8;
const HAND = 0.95;
const FOOT = 0.7;
/** between two moves of one step, after a step, and at the top */
const GAP = 0.12;
const REST = 0.45;
const END = 1.2;

export function timed(beta: Beta): Timed {
  const moves: Move[] = [];
  const steps: Timed["steps"] = [];
  const stances = [FIRST * 0.5];
  let now = FIRST;
  for (const step of beta.steps) {
    const from = now;
    let end = now;
    for (const go of step.go) {
      const dur = go.dur ?? (go.limb.endsWith("H") ? HAND : FOOT);
      const t = go.t === undefined ? now : from + go.t;
      moves.push({ t, dur, limb: go.limb, to: go.to, arc: go.arc ?? (go.limb.endsWith("H") ? 9 : 11), up: go.up, swing: go.swing });
      stances.push(t + dur + GAP / 2);
      now = t + dur + GAP;
      end = Math.max(end, t + dur);
    }
    now = end + REST;
    steps.push({ from, till: now });
  }
  return { moves, steps, stances, length: now - REST + END };
}

/** a foot let go: out to its side, the knee bent and the foot well off the wood, so that one sees that it stands on nothing; centimetres from the hip */
const HANGING = { rel: [16, -60, 28] };

/** how hands and feet find the hold at a place */
export function reachAt(board: BoardId, grid: Grid, place: Place): Reach {
  const at = grid.at(place);
  const placed = placedAt(board, place);
  if (!at || !placed) throw new Error(`${board}: nothing at ${place}`);
  return reachOf(placed, at);
}

/** a foot stands on a hold of its own, the same one as high as its top is */
const footed = (place: Place): string => `${place}^`;

/** where each hand goes, moved aside on a hold that the other hand holds at the same time; where each foot does */
function landed(start: Beta["start"], moves: readonly Move[], reach: (place: Place) => Reach): { start: Record<Limb, unknown>; moves: object[] } {
  const stays = (["LH", "RH"] as const).flatMap((limb) => {
    const own = moves.filter((m) => m.limb === limb);
    return [{ limb, to: start[limb], from: 0, move: null as Move | null }, ...own.map((m) => ({ limb, to: m.to, from: m.t, move: m as Move | null }))].map((s, i) => ({
      ...s,
      till: own[i] ? own[i].t + own[i].dur : Infinity,
    }));
  });
  const hand = (limb: Limb, move: Move | null, to: Place): unknown => {
    const mine = stays.find((s) => s.limb === limb && s.move === move);
    if (!mine || !stays.some((s) => s.limb !== limb && s.to === to && s.from < mine.till && mine.from < s.till)) return to;
    return { hold: to, du: reach(to).apart * sideOf(limb, reach(to).hand.open) };
  };
  const foot = (to: Place): unknown => (to === FREE ? HANGING : { hold: footed(to), du: reach(to).aside });
  return {
    start: { LF: foot(start.LF), RF: foot(start.RF), LH: hand("LH", null, start.LH), RH: hand("RH", null, start.RH) },
    moves: moves.map((m) => ({ ...m, to: m.limb.endsWith("H") ? hand(m.limb, m, m.to) : foot(m.to) })),
  };
}

/** which way along an edge the left or the right hand gives way: its own side, also where the edge faces down */
const sideOf = (limb: Limb, open: number): 1 | -1 => ((limb === "RH") === Math.sin((open * Math.PI) / 180) > -0.2 ? 1 : -1);

/** what the engine is given; without `hips` its own middle values */
export function sceneOf(problem: Problem, grid: Grid, beta: Beta, hips: readonly HipKey[] = []): object {
  const { moves, length } = timed(beta);
  const known = new Map<Place, Reach>();
  const reach = (place: Place): Reach => {
    const had = known.get(place) ?? reachAt(problem.board, grid, place);
    known.set(place, had);
    return had;
  };
  const feet = new Set([beta.start.LF, beta.start.RF, ...moves.filter((m) => m.limb.endsWith("F")).map((m) => m.to)]);
  feet.delete(FREE);
  const holds = Object.fromEntries([...Object.keys(problem.holds).map((place) => [place, reach(place).hand]), ...[...feet].map((place) => [footed(place), reach(place).foot])]);
  const key = (i: number): [number, number][] => hips.map((h) => [h[0], h[i]]);
  return {
    wall: [[0, grid.kick], [problem.angle, grid.long]],
    dur: length,
    holds,
    ...landed(beta.start, moves, reach),
    keys: hips.length ? { u: key(1), v: key(2), out: key(3), twist: key(4), lean: key(5), armL: null, armR: null } : {},
  };
}
