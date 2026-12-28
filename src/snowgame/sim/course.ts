/**
 * What lies on the snow for each run: coins along the turns of a good ride, strips of fresh
 * grooves where that ride points down the hill, rescue packs. Worked out from the mountain, the
 * same every time.
 */
import { Guide, WAYS } from "./guide";
import type { Way } from "./guide";
import { LODGE } from "./map";
import type { PisteId } from "./map";
import type { Mountain } from "./mountain";
import type { Ride } from "./ride";
import { StanceRide } from "./stance";
import { LOG } from "./logs";
import { STEP } from "./tuning";

export type ItemKind = "coin" | "pack" | "strip" | "cocoa" | "helmet" | "log";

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
  /** Hangs over a log: whoever jumps over that has it, whoever rides past below has not */
  jump?: boolean;
  /** Where it was laid, once something has called it away from there */
  home?: { x: number; y: number; z: number };
}

export const STRIP = { long: 11, wide: 3 } as const;
/** How near one has to come, metres */
export const REACH = { coin: 1.9, pack: 2, cocoa: 2.1, helmet: 2.1, high: 2.7, up: 2 } as const;

/** Where a run begins */
export const START = { piste: "top", s: 6, d: 5 } as const;

/** From how deep a cut on coins come to the board, how near they have to be, and how much further
 *  each carve that hangs on the one before draws them, metres */
export const DRAWS = { cut: 0.7, reach: 3.4, grows: 0.5, most: 2.4 } as const;

/** Every run's own habit: how round its turns are, how many coins in one, which ways have them */
const RUN = [
  { round: 46, every: 2, coins: 5, ways: [WAYS.open, WAYS.daring], strips: 6, logs: 4 },
  { round: 42, every: 2, coins: 5, ways: [WAYS.open, WAYS.daring], strips: 8, logs: 6 },
  { round: 38, every: 2, coins: 5, ways: [WAYS.open, WAYS.daring], strips: 11, logs: 8 },
  { round: 34, every: 2, coins: 4, ways: [WAYS.open, WAYS.daring], strips: 9, logs: 7 },
] as const;

/** Metres down the run before which no log lies, between two of them, and from the next sheet of ice */
const LOGS = { first: 95, apart: 75, ice: 30, side: 4 } as const;

/** Rescue packs: metres down which way, how far aside */
const PACKS: readonly (readonly { way: Way; run: number; d: number }[])[] = [
  [],
  [
    { way: WAYS.open, run: 372, d: 0 },
    { way: WAYS.open, run: 905, d: 4 },
  ],
  [
    { way: WAYS.daring, run: 190, d: 0 },
    { way: WAYS.open, run: 470, d: -3 },
    { way: WAYS.daring, run: 880, d: 0 },
    { way: WAYS.open, run: 1130, d: 3 },
  ],
  [
    { way: WAYS.open, run: 250, d: 4 },
    { way: WAYS.daring, run: 500, d: 0 },
    { way: WAYS.open, run: 860, d: -5 },
    { way: WAYS.open, run: 1120, d: 0 },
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

const END = LODGE + 8;

const coin = (mountain: Mountain, x: number, z: number): Item => ({
  kind: "coin",
  x,
  y: mountain.height(x, z) + 0.75,
  z,
  yaw: 0,
  taken: false,
});

/** A log across the way, and an arch of coins that only a jump gets to */
function log(mountain: Mountain, x: number, z: number, yaw: number): Item[] {
  const lies = (at: number): { x: number; z: number } => ({ x: x + Math.sin(yaw) * at, z: z - Math.cos(yaw) * at });
  const coins = [-1, 0, 1].map((i): Item => {
    const p = lies(i * LOG.apart);
    return { ...coin(mountain, p.x, p.z), y: mountain.height(p.x, p.z) + LOG.coins - 0.3 * Math.abs(i), jump: true };
  });
  return [{ kind: "log", x, y: mountain.height(x, z) + LOG.high / 2, z, yaw, taken: false }, ...coins];
}

function turnRun(mountain: Mountain, way: Way, habit: (typeof RUN)[number]): Item[] {
  const { round, every, coins, strips, logs } = habit;
  const ride = new StanceRide(mountain);
  const guide = new Guide(mountain, { round, lane: 0, way });
  const from = mountain.place(START.piste, START.s, START.d);
  ride.put(from.x, from.z, 5);
  const items: Item[] = [];
  let turn = 0;
  let placed = 0;
  let metres = 0;
  let laid = 0;
  let sinceStrip = 0;
  let [all, lain, lastLog] = [0, 0, LOGS.first - LOGS.apart];
  const clear = (x: number, z: number): boolean => mountain.sheets.every((s) => Math.hypot(s.x - x, s.z - z) > LOGS.ice);
  for (let t = 0; t < 240 && ride.z > END; t += STEP) {
    ride.step({ steer: 0, crouch: 0, tall: 0, low: 0, ...guide.steer(ride) });
    metres += ride.speed * STEP;
    sinceStrip += ride.speed * STEP;
    all += ride.speed * STEP;
    for (const event of ride.events.splice(0)) {
      if (event.kind !== "change") continue;
      turn += 1;
      placed = 0;
      metres = 0;
      const steady = event.verdict === "perfect" && mountain.past(ride.x, ride.z) < -3;
      if (laid < strips && sinceStrip > mountain.length / (strips + 1.6) && steady) {
        laid += 1;
        sinceStrip = 0;
        const { x, z } = ride;
        const yaw = ride.course;
        items.push({ kind: "strip", x, y: mountain.height(x, z), z, yaw, taken: false });
      } else if (lain < logs && steady && sinceStrip > STRIP.long + 14 && all - lastLog > Math.max(LOGS.apart, mountain.length / (logs + 1.6)) && mountain.past(ride.x, ride.z) < -LOGS.side && clear(ride.x, ride.z)) {
        // Where a good ride points straight down the hill: one comes to it square, and lands well
        lain += 1;
        lastLog = all;
        items.push(...log(mountain, ride.x, ride.z, ride.course));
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

/** Everything that lies on the snow in one run */
export function layCourse(mountain: Mountain, run: number): Item[] {
  const items: Item[] = [];
  const habit = RUN[run];
  for (const way of habit.ways) items.push(...turnRun(mountain, way, habit));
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
  // Two ways share the summit, the middle and the end: one coin there, not two; one log, not two in
  // a row; and round a log only the coins that hang over it
  const logs: Item[] = [];
  for (const one of items) {
    if (one.kind === "log" && !logs.some((l) => Math.hypot(l.x - one.x, l.z - one.z) < LOGS.apart * 0.6)) logs.push(one);
  }
  const over = (coin: Item): boolean => logs.some((l) => Math.hypot(l.x - coin.x, l.z - coin.z) < LOG.apart + 0.6);
  const room = (coin: Item): boolean => !logs.some((l) => Math.hypot(l.x - coin.x, l.z - coin.z) < 5.5);
  return items.filter((a, i) => {
    if (a.kind === "log") return logs.includes(a);
    if (a.kind === "coin" && !(a.jump ? over(a) : room(a))) return false;
    return !items.some((b, k) => k < i && a.kind === b.kind && !a.jump === !b.jump && Math.hypot(a.x - b.x, a.z - b.z) < (a.jump ? 1 : 1.9));
  });
}

/** What the rider has just reached */
export function reached(items: readonly Item[], ride: Ride): Item[] {
  const found: Item[] = [];
  for (const item of items) {
    if (item.taken || item.kind === "log" || Math.abs(item.z - ride.z) > STRIP.long) continue;
    const dx = ride.x - item.x;
    const dz = ride.z - item.z;
    if (item.kind === "strip") {
      const along = dx * Math.sin(item.yaw) - dz * Math.cos(item.yaw);
      const aside = dx * Math.cos(item.yaw) + dz * Math.sin(item.yaw);
      if (Math.abs(aside) > STRIP.wide / 2 || along < -1 || along > STRIP.long) continue;
    } else if (item.jump) {
      if (ride.mode !== "air" || Math.hypot(dx, dz) > REACH.coin) continue;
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
export function callCoins(items: readonly Item[], ride: StanceRide, own: number, dt: number): boolean {
  const cuts = ride.stance.cut >= DRAWS.cut ? DRAWS.reach + Math.min(DRAWS.most, DRAWS.grows * ride.chain) : 0;
  const reach = Math.max(own, cuts);
  if (reach === 0) return false;
  let moved = false;
  for (const item of items) {
    if (item.taken || item.kind !== "coin" || (item.jump && ride.mode !== "air")) continue;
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
