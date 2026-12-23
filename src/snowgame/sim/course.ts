/**
 * What lies on the snow for each run: coins along the turns of a good ride, strips of fresh
 * grooves where that ride points down the hill, rescue packs. Worked out from the mountain, the
 * same every time.
 */
import { Guide, WAYS } from "./guide";
import type { Way } from "./guide";
import type { PisteId } from "./map";
import type { Mountain } from "./mountain";
import { Ride } from "./ride";
import { CARVE } from "./carve";
import { STEP } from "./tuning";

export type ItemKind = "coin" | "pack" | "strip" | "cocoa" | "helmet";

export interface Item {
  kind: ItemKind;
  x: number;
  y: number;
  z: number;
  /** The way a strip runs */
  yaw: number;
  taken: boolean;
  /** Fell out of the pocket as time ran back: worth twice as much */
  twice?: boolean;
  /** Hangs in the air: only a hop gets there */
  high?: boolean;
  /** Where it was laid, once something has called it away from there */
  home?: { x: number; y: number; z: number };
}

export const STRIP = { long: 11, wide: 3 } as const;
/** How near one has to come, metres */
export const REACH = { coin: 1.9, pack: 2, cocoa: 2.1, helmet: 2.1, high: 2.7, up: 2 } as const;

/** Where a run begins: at the summit; the first one of somebody who only drifts below the mid station */
export const START = {
  dawn: { piste: "kickers", s: 104, d: 2 },
  summit: { piste: "top", s: 6, d: 5 },
} as const;

/** Every run's own habit: how round its turns are, how many coins in one, which ways have them */
const RUN = [
  { round: 0, every: 2, coins: 4, ways: [WAYS.open], strips: 0 },
  { round: 42, every: 2, coins: 5, ways: [WAYS.open, WAYS.daring], strips: 4 },
  { round: 38, every: 2, coins: 5, ways: [WAYS.open, WAYS.daring], strips: 6 },
  { round: 34, every: 2, coins: 4, ways: [WAYS.open, WAYS.daring], strips: 5 },
] as const;

/** The first run of somebody who can turn: all the way from the summit, wide turns, one row of coins */
const MORNING = { round: 46, every: 2, coins: 5, ways: [WAYS.open, WAYS.daring], strips: 3 } as const;

/** Rescue packs: metres down which way, how far aside */
const PACKS: readonly (readonly { way: Way; run: number; d: number }[])[] = [
  [],
  [{ way: WAYS.open, run: 372, d: 0 }],
  [
    { way: WAYS.daring, run: 190, d: 0 },
    { way: WAYS.open, run: 470, d: -3 },
  ],
  [
    { way: WAYS.open, run: 250, d: 4 },
    { way: WAYS.daring, run: 500, d: 0 },
  ],
];

/** One thing to find on a run, where everybody comes past: cocoa before the hut at the mid station
 *  as the evening comes, a helmet at the summit for the hard snow of the night */
const FINDS: readonly ({ kind: "cocoa" | "helmet"; piste: PisteId; s: number; d: number } | null)[] = [
  null,
  null,
  { kind: "cocoa", piste: "mid", s: 24, d: -5 },
  { kind: "helmet", piste: "top", s: 40, d: 5.5 },
];

const END = -596;

/** The falling leaf down the first slope: long drifts from side to side */
function leafRun(mountain: Mountain): Item[] {
  const ride = new Ride(mountain, { turns: false });
  const from = mountain.place(START.dawn.piste, START.dawn.s, START.dawn.d);
  ride.put(from.x, from.z);
  const items: Item[] = [];
  let side = -1;
  let rest = 0;
  let metres = 0;
  for (let t = 0; t < 90 && ride.z > END; t += STEP) {
    const on = mountain.piste(ride.x, ride.z);
    if (rest > 0) rest -= STEP;
    else if (on.d * side > on.half * 0.42) {
      side = -side;
      rest = 0.4;
    }
    ride.step({ steer: rest > 0 ? 0 : side, crouch: 0, tall: 0 });
    metres += ride.speed * STEP;
    if (metres < 3.1 || t < 1.4) continue;
    metres = 0;
    // A gap at every change of direction, so that each drift is a row of its own
    if (Math.abs(ride.drift) > 0.75) items.push(coin(mountain, ride.x, ride.z));
  }
  return items;
}

const coin = (mountain: Mountain, x: number, z: number): Item => ({
  kind: "coin",
  x,
  y: mountain.height(x, z) + 0.75,
  z,
  yaw: 0,
  taken: false,
});

function turnRun(mountain: Mountain, way: Way, habit: (typeof RUN)[number] | typeof MORNING): Item[] {
  const { round, every, coins, strips } = habit;
  const ride = new Ride(mountain, {});
  const guide = new Guide(mountain, { round, lane: 0, way });
  const from = mountain.place(START.summit.piste, START.summit.s, START.summit.d);
  ride.put(from.x, from.z, 5);
  const items: Item[] = [];
  let turn = 0;
  let placed = 0;
  let metres = 0;
  let laid = 0;
  let sinceStrip = 0;
  for (let t = 0; t < 120 && ride.z > END; t += STEP) {
    ride.step({ steer: 0, crouch: 0, tall: 0, ...guide.steer(ride) });
    metres += ride.speed * STEP;
    sinceStrip += ride.speed * STEP;
    for (const event of ride.events.splice(0)) {
      if (event.kind !== "change") continue;
      turn += 1;
      placed = 0;
      metres = 0;
      const steady = event.verdict === "perfect" && mountain.past(ride.x, ride.z) < -3;
      if (laid < strips && sinceStrip > 560 / (strips + 1) && steady) {
        laid += 1;
        sinceStrip = 0;
        const { x, z } = ride;
        const yaw = ride.course;
        items.push({ kind: "strip", x, y: mountain.height(x, z), z, yaw, taken: false });
      }
    }
    if (turn < 2 || turn % every || placed >= coins || metres < 2.5) continue;
    if (mountain.past(ride.x, ride.z) > -1) continue;
    metres = 0;
    placed += 1;
    items.push(coin(mountain, ride.x, ride.z));
  }
  return items;
}

/** The point so many metres from the summit by this way */
function down(mountain: Mountain, way: Way, run: number, d: number): { x: number; z: number } {
  let left = run;
  for (const id of way) {
    const line = mountain.lines.find((l) => l.spec.id === id);
    if (!line) continue;
    if (left <= line.length) return mountain.place(id, left, d);
    left -= line.length;
  }
  return mountain.place("home", 0, d);
}

/** Everything that lies on the snow in one run. Whoever `turns` rides the first one from the summit, too */
export function layCourse(mountain: Mountain, run: number, turns = false): Item[] {
  const items: Item[] = [];
  const habit = run === 0 ? MORNING : RUN[run];
  if (run === 0 && !turns) items.push(...leafRun(mountain));
  else for (const way of habit.ways) items.push(...turnRun(mountain, way, habit));
  for (const pack of PACKS[run]) {
    const p = down(mountain, pack.way, pack.run, pack.d);
    const y = mountain.height(p.x, p.z) + 0.95;
    items.push({ kind: "pack", x: p.x, y, z: p.z, yaw: 0, taken: false });
  }
  const find = FINDS[run];
  if (find) {
    const { x, z } = mountain.place(find.piste, find.s, find.d);
    items.push({ kind: find.kind, x, y: mountain.height(x, z) + 0.95, z, yaw: 0, taken: false });
  }
  // Two ways share the summit, the middle and the end: one coin there, not two
  return items.filter(
    (a, i) =>
      !items.some(
        (b, k) => k < i && a.kind === b.kind && Math.hypot(a.x - b.x, a.z - b.z) < 1.9,
      ),
  );
}

/** What the rider has just reached */
export function reached(items: readonly Item[], ride: Ride): Item[] {
  const found: Item[] = [];
  for (const item of items) {
    if (item.taken || Math.abs(item.z - ride.z) > STRIP.long) continue;
    const dx = ride.x - item.x;
    const dz = ride.z - item.z;
    if (item.kind === "strip") {
      const along = dx * Math.sin(item.yaw) - dz * Math.cos(item.yaw);
      const aside = dx * Math.cos(item.yaw) + dz * Math.sin(item.yaw);
      if (Math.abs(aside) > STRIP.wide / 2 || along < -1 || along > STRIP.long) continue;
    } else if (item.high) {
      if (Math.hypot(dx, dz) > REACH.high || Math.abs(ride.y + 0.9 - item.y) > REACH.up) continue;
    } else if (Math.hypot(dx, dz) > REACH[item.kind] || ride.y - item.y > 1.4) {
      continue;
    }
    found.push(item);
  }
  return found;
}

/** Metres per second of a coin that has been called */
const CALLED = 19;

/** Coins fly to a board that draws them: on the edge alone, or with a gift from out there. True
 *  when one has moved */
export function callCoins(items: readonly Item[], ride: Ride, own: number, dt: number): boolean {
  const reach = Math.max(own, ride.carving > 0 ? CARVE.reach : 0);
  if (reach === 0) return false;
  let moved = false;
  for (const item of items) {
    if (item.taken || item.kind !== "coin") continue;
    const [dx, dy, dz] = [ride.x - item.x, ride.y + 0.8 - item.y, ride.z - item.z];
    const far = Math.hypot(dx, dy, dz);
    if (far > reach || far < 0.1) continue;
    item.home ??= { x: item.x, y: item.y, z: item.z };
    const by = Math.min(1, ((CALLED + ride.speed) * dt) / far);
    item.x += dx * by;
    item.y += dy * by;
    item.z += dz * by;
    moved = true;
  }
  return moved;
}
