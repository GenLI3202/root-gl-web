/**
 * What the climbing engine is told of a hold. It knows six plain kinds of hold, each lying round its
 * middle; here they are laid so that the edge, the sides or the hole it takes hold of are where the
 * maker's hold has them, and a foot finds the top of the outline. Nothing here draws.
 */
import { cornersOf, gripOf } from "../data/boards/models/index";
import type { Placed } from "../data/boards/models/index";
import type { HoldKind } from "../data/boards/types";
import { heightAt, slickAt } from "./outline";

export interface EngineHold {
  kind: HoldKind;
  /** centimetres on the board */
  u: number;
  v: number;
  open: number;
  like: { w: number; d: number; deep: number };
  /** taken from below, the palm up; any other grip follows from what the hold is */
  grip?: "under";
}

type P2 = readonly [number, number];

/** an edge that faces down by more than this (a sine) is taken from below */
const UNDER = -0.35;

/** the engine's pocket: its hole is this much of its width and size, and lies a little toward its good side */
const HOLE = { w: 0.23, d: 0.21, off: 0.05 };
/** two hands on one hold: as far apart as it is wide, but never so close that they are in each other, centimetres from its middle */
const SHARED = { least: 4.2, most: 5.6 };
/** how much of a pinch's length counts, or the hand would hang at its very end */
const GRASP = 8;
/** a hold never counts as thinner than this from edge to edge */
const THIN = 3;
/** nor as less deep: a hand is no thinner than this on the thinnest edge */
const SHALLOW = 2.6;
/** a hand that lies on a round hold keeps this far off the wood */
const ROUND_TOP = 5;

/** how high the outline is above a place beside the bolt, straight up; null where the hold does not reach */
export function topAt(corners: readonly P2[], x: number): number | null {
  const ys = corners.flatMap(([a, b], i) => {
    const [c, d] = corners[(i + 1) % corners.length];
    return a === c || x < Math.min(a, c) || x > Math.max(a, c) ? [] : [b + ((d - b) * (x - a)) / (c - a)];
  });
  return ys.length ? Math.max(...ys) : null;
}

/** a top that falls off more than this, up to across, holds no shoe */
const STEEP = 1.5;

/** the best place for a foot on top of a hold, near its middle: where the top is rough, and rather level than steep */
function stand({ model, turn }: Placed, corners: readonly P2[], middle: number): { aside: number; top: number } | null {
  const a = (-turn * Math.PI) / 180;
  const rough = (x: number, y: number): boolean => !slickAt(model, [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
  let best: { aside: number; top: number; cost: number } | null = null;
  for (let aside = -9; aside <= 9; aside += 0.5) {
    const x = middle + aside;
    const [top, left, right] = [x, x - 1, x + 1].map((u) => topAt(corners, u));
    if (top === null || left === null || right === null || !rough(x, top - 0.2) || !rough(x, top - 0.7)) continue;
    const steep = Math.abs(right - left) / 2;
    if (steep > STEEP) continue;
    const cost = Math.abs(aside) + 4 * Math.max(0, steep - 0.5);
    if (!best || cost < best.cost) best = { aside, top, cost };
  }
  return best;
}

export interface Reach {
  hand: EngineHold;
  /** the same place for the engine, as high as the outline is where the foot stands, so many centimetres to the right of its middle */
  foot: EngineHold;
  aside: number;
  /** there is a rough place on top for a foot */
  firm: boolean;
  /** half the way between two hands that share it */
  apart: number;
}

/** for a hand, and for a foot that stands on the same hold */
export function reachOf(placed: Placed, [u, v]: P2): Reach {
  const { kind, at, to, wide, thick = 0 } = gripOf(placed);
  const corners = cornersOf(placed);
  /* for the engine a pinch faces up along itself, and the hand closes over it near that end */
  const pinch = kind === "pinch";
  const open = pinch ? to + (Math.cos((to * Math.PI) / 180) < 0 ? -90 : 90) : to;
  const a = (open * Math.PI) / 180;
  const way: P2 = [Math.cos(a), Math.sin(a)];
  const out: P2 = [Math.cos((to * Math.PI) / 180), Math.sin((to * Math.PI) / 180)];
  /* a hand lies over the whole of a round hold, and only on the edge of any other */
  const deep = kind === "sloper" ? Math.max(placed.model.top, ROUND_TOP) : Math.max(SHALLOW, heightAt(placed.model, placed.model.grip.at));
  const [hole] = placed.model.holes ?? [];
  const pocket = kind === "pocket" && hole;
  const like = pocket
    ? { w: hole.r[0] / HOLE.w, d: hole.r[1] / HOLE.d, deep }
    : pinch
      ? { w: thick, d: Math.min(wide, GRASP), deep }
      : { w: wide, d: Math.max(THIN, ...corners.map(([x, y]) => (at[0] - x) * way[0] + (at[1] - y) * way[1])), deep };
  /* from the edge, or from the middle of the hole, back to the middle of what the engine thinks is there */
  const back = pocket ? like.d * HOLE.off : like.d / 2;
  const middle: P2 = pinch ? [at[0] - (out[0] * thick) / 2, at[1] - (out[1] * thick) / 2] : [at[0] - way[0] * back, at[1] - way[1] * back];
  const spot = { u: u + middle[0], v: v + middle[1] };
  const found = stand(placed, corners, middle[0]);
  const on = found ?? { aside: 0, top: Math.max(...corners.map(([, y]) => y)) };
  const under = !pinch && !pocket && way[1] < UNDER;
  return {
    /* the engine knows a hand from below only on a jug */
    hand: { kind: under ? "jug" : kind, ...spot, open: ((open % 360) + 360) % 360, like: under ? { ...like, deep: Math.max(deep, ROUND_TOP) } : like, ...(under ? { grip: "under" as const } : {}) },
    foot: { kind: "foot", ...spot, open: 90, like: { w: Math.min(wide, 8), d: Math.max(1, 2 * (on.top - middle[1])), deep } },
    aside: on.aside,
    firm: found !== null,
    apart: Math.min(SHARED.most, Math.max(SHARED.least, wide / 2 - 1.6)),
  };
}
