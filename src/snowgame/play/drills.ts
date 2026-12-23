/**
 * The exercises of the later lessons: across the hill, dipping and coming back, a turn ridden to
 * its end, a sheet of ice, the edge alone, the other foot in front. Each is a small thing that
 * watches the ride; the trainer counts, praises and starts anew.
 */
import type { Practice } from "../sim/practice";
import { HOLDS } from "../sim/practice";
import { CHANGE, STEP } from "../sim/tuning";
import type { Hands } from "./input";
import type { Cap, Fix, Live } from "./lessons";

/** What a drill sees and does of its trainer */
export interface Ground {
  readonly ride: Practice;
  readonly done: number;
  /** Metres down the ground, and beyond the edge of the piste */
  readonly along: number;
  readonly past: number;
  lit: Cap | null;
  live: Live | null;
  goal: readonly [number, number] | null;
  good(): void;
  miss(fix: Fix): void;
  /** Back to the start of the step */
  again(): void;
  /** A mistake that ends the try: everything stands still while the reason is read, then again */
  fail(fix: Fix): void;
  /** Puts the rider at the top of the ground: across the hill on the heel edge, or gliding */
  stand(set: number): void;
  glide(speed: number): void;
}

export interface Drill {
  begin(g: Ground): void;
  step(g: Ground, hands: Hands, taps: readonly Cap[]): void;
}

const DEG = 180 / Math.PI;
/** So many presses of the key within so many seconds are hammering, not a swap */
const HAMMER = { presses: 3, seconds: 0.8 } as const;
/** Metres one has to get across, and how far down that may lead */
const CROSS = { far: 8, drop: 3.6, edge: 0.5, stuck: 0.74 } as const;
/** Degrees from the fall line: a dip that counts, and one that went too far */
const DIP = { enough: 66, pull: 64, most: 12, across: 84, reps: 3 } as const;
/** On the edge alone: how fast at most, and seconds on one edge before the other is asked for */
const RAIL = { speed: 9, held: 0.7, over: 0.45 } as const;
/** Degrees a finished turn has come round, and one that was left open */
const ROUND = { closed: 62, open: 52 } as const;
/** The sheet of ice: metres before it, how long, room after it, how still the edge has to stay */
export const SHEET = { before: 4.5, long: 4.5, room: 7, still: 0.12 } as const;

const round = (r: Practice): number => r.heading * r.side * DEG;

/** Across the piste on one edge, to the left and back to the right */
const cross = (): Drill => {
  let [x, z, from] = [0, 0, 0];
  const start = (g: Ground): void => {
    [x, z, from] = [g.ride.x, g.ride.z, g.along];
  };
  return {
    begin(g) {
      g.stand(0.36);
      g.goal = [-CROSS.stuck, -CROSS.edge];
      start(g);
    },
    step(g, hands) {
      const { ride } = g;
      ride.fine(hands.fine());
      ride.events.length = 0;
      const side = g.done % 2 ? 1 : -1;
      const set = -ride.set;
      g.goal = [-CROSS.stuck, -CROSS.edge];
      g.lit = side < 0 ? "left" : "right";
      const well = ride.drift * side > 0.5 ? "far" : null;
      g.live = set < CROSS.edge ? "firm" : set > CROSS.stuck ? "loose" : well;
      if (!ride.across) {
        g.fail("flat");
        return;
      }
      // Metres to the wanted side, seen down the hill
      const over = ((ride.x - x) * Math.cos(ride.downhill) + (ride.z - z) * Math.sin(ride.downhill)) * side;
      if (over > CROSS.far) {
        g.good();
        start(g);
      } else if (g.along - from > CROSS.drop) {
        g.fail("drop");
      }
    },
  };
};

/** The nose dips toward the valley and comes back on the same edge */
const dip = (): Drill => {
  let least = 90;
  return {
    begin(g) {
      least = 90;
      g.stand(HOLDS);
      g.goal = [-0.12, 0.12];
      // The nose comes down slowly here: there is time to see it and to answer
      g.ride.lazy = 0.18;
    },
    step(g, hands) {
      const { ride } = g;
      ride.fine(hands.fine());
      // A few degrees of the old edge stay: it is the same one all the way
      ride.set = Math.min(ride.set, -0.03);
      ride.events.length = 0;
      if (ride.across) {
        g.lit = "D";
        g.live = null;
        g.goal = [-0.12, 0.12];
        const done = least;
        least = 90;
        if (done <= DIP.enough) {
          g.good();
          // It leads to the side every time: before the fence one begins in the middle again
          if (g.done < DIP.reps && g.past > -5) g.again();
        } else if (done < DIP.across) g.miss("shallow");
        return;
      }
      const off = Math.abs(ride.heading) * DEG;
      least = Math.min(least, off);
      const pull = off < DIP.pull;
      const set = ride.set < -0.5;
      g.lit = pull && !set ? "A" : null;
      g.live = pull ? (set ? "round" : "pull") : "wait";
      g.goal = pull ? [-0.8, -0.5] : [-0.12, 0.12];
      if (off <= DIP.most) g.fail("deep");
    },
  };
};

/** Shared by the drills ridden with the arrow keys: the ride goes on, falls are only noted */
function ridden(g: Ground, hands: Hands): ReturnType<Hands["read"]> | null {
  const { ride } = g;
  ride.leafing = false;
  ride.pardons = 1;
  const controls = hands.read(ride.time, STEP);
  ride.step(controls);
  if (ride.mode === "fall" || ride.mode === "rise") {
    for (const e of ride.events.splice(0)) {
      if (e.kind === "caught") g.miss("caught");
      if (e.kind === "fall" && e.why === "flat") g.miss("straight");
    }
    g.lit = null;
    g.live = null;
    return null;
  }
  return controls;
}

/** Held to one side a turn ends in a stop */
const halt = (): Drill => {
  let last = 0;
  return {
    begin(g) {
      last = 0;
      g.glide(5);
    },
    step(g, hands) {
      const controls = ridden(g, hands);
      const { ride } = g;
      ride.events.length = 0;
      if (!controls) return;
      const { steer } = controls;
      // Once to each side: after one stop the other side is asked for
      const fresh = last === 0 || ride.side !== last;
      g.live = steer !== 0 && fresh ? "round" : last !== 0 ? "other" : null;
      if (ride.speed > 0.7 || steer === 0 || round(ride) < 70 || !fresh) return;
      last = ride.side;
      g.good();
    },
  };
};

/** Turn after turn, each finished before the next begins */
const close = (): Drill => {
  let peak = 0;
  let side = 0;
  return {
    begin(g) {
      [peak, side] = [0, 0];
      g.glide(4);
    },
    step(g, hands) {
      const { ride } = g;
      const before = peak;
      const controls = ridden(g, hands);
      if (!controls) return;
      if (ride.side !== side) [side, peak] = [ride.side, 0];
      peak = Math.max(peak, round(ride));
      const down = controls.steer === 0 && Math.abs(ride.heading) * DEG < 14;
      if (controls.steer !== 0) g.live = peak < ROUND.closed ? "more" : "free";
      else g.live = down ? "other" : "free";
      g.lit = down && before > ROUND.open ? (ride.side > 0 ? "left" : "right") : null;
      for (const e of ride.events.splice(0)) {
        if (e.kind === "swerve") g.miss("straight");
        if (e.kind !== "change" || before === 0) continue;
        if (before >= ROUND.open && e.verdict !== "shaky") g.good();
        else if (before > CHANGE.round) g.miss("open");
      }
    },
  };
};

/** Over a sheet of ice without doing anything, and a stop behind it */
const quiet = (): Drill => {
  let entered: number | null = null;
  const lay = (g: Ground): void => {
    entered = null;
    const from = g.along + SHEET.before;
    g.ride.sheet = { from, to: from + SHEET.long };
  };
  return {
    begin(g) {
      g.stand(HOLDS);
      g.goal = [-0.5, -0.2];
      lay(g);
    },
    step(g, hands) {
      const { ride } = g;
      ride.fine(hands.fine());
      const events = ride.events.splice(0);
      if (events.some((e) => e.kind === "up")) g.again();
      const { sheet } = ride;
      if (ride.mode !== "ride" || !sheet) return;
      if (!ride.across) {
        g.fail("flat");
        return;
      }
      const past = g.along - sheet.to;
      if (ride.iced) {
        entered ??= ride.set;
        [g.live, g.lit, g.goal] = ["still", null, [entered - 0.05, entered + 0.05]];
        if (Math.abs(ride.set - entered) < SHEET.still) return;
        g.miss("icy");
        ride.topple("back", "edge");
        ride.saving = 0;
      } else if (past > 0) {
        [g.live, g.lit, g.goal] = ["hold", "A", [-1, -HOLDS]];
        if (ride.speed < 0.25) {
          g.good();
          lay(g);
        } else if (past > SHEET.room) {
          g.fail("over");
        }
      } else {
        g.live = ride.set > -0.16 ? "back" : null;
        [g.lit, g.goal] = [null, [-0.5, -0.2]];
      }
    },
  };
};

/** Shared by both drills on the edge alone: C is always ready, and pressed it is on */
function railed(g: Ground, hands: Hands, taps: readonly Cap[]): number | null {
  const { ride } = g;
  ride.charge = 1;
  if (taps.includes("C")) ride.tip();
  const controls = ridden(g, hands);
  ride.events.length = 0;
  if (!controls) return null;
  if (g.past > 2) {
    g.fail("wide");
    return null;
  }
  if (ride.carving > 0) {
    // On the ground it lasts as long as one needs, and never gets too fast
    ride.carving = Math.max(ride.carving, 1);
    if (ride.speed > RAIL.speed) {
      ride.vx *= RAIL.speed / ride.speed;
      ride.vz *= RAIL.speed / ride.speed;
    }
    return controls.steer;
  }
  g.lit = ride.speed > 3 ? "C" : null;
  g.live = ride.speed > 3 ? "tip" : null;
  return null;
}

/** One long bend on each edge */
const rail = (): Drill => {
  let held = 0;
  let last = 0;
  return {
    begin(g) {
      [held, last] = [0, 0];
      g.glide(7);
    },
    step(g, hands, taps) {
      const { ride } = g;
      const steer = railed(g, hands, taps);
      if (steer === null) {
        held = 0;
        return;
      }
      const fresh = last === 0 || Math.sign(steer) !== last;
      // The key to hold stays lit for as long as it has to be held
      g.lit = last > 0 ? "left" : "right";
      const tipped = Math.abs(ride.edge) > 0.35;
      g.live = last && (steer === 0 || !fresh) ? "other" : steer !== 0 && tipped ? "round" : "lean";
      held = steer !== 0 && fresh && Math.abs(ride.edge) > 0.6 ? held + STEP : 0;
      if (held < RAIL.held) return;
      last = Math.sign(steer);
      held = 0;
      g.good();
    },
  };
};

/** From edge to edge without waiting */
const line = (): Drill => {
  let side = 0;
  let held = 0;
  return {
    begin(g) {
      [side, held] = [0, 0];
      g.glide(7);
    },
    step(g, hands, taps) {
      const { ride } = g;
      const steer = railed(g, hands, taps);
      if (steer === null) {
        [side, held] = [0, 0];
        return;
      }
      const now = Math.abs(ride.edge) > 0.5 ? Math.sign(ride.edge) : 0;
      if (now !== 0 && now === side) held += STEP;
      const over = held > RAIL.over;
      g.live = side === 0 ? "lean" : over ? "over" : "round";
      g.lit = (side || 1) > 0 === over ? "left" : "right";
      if (now === 0 || now === side) return;
      // The first edge is only the beginning
      if (side !== 0 && held > 0.3) g.good();
      [side, held] = [now, 0];
    },
  };
};

/** Pressed while the board runs flat down the hill, the feet change places */
const swap = (): Drill => {
  let pressed: number[] = [];
  let clock = 0;
  return {
    begin(g) {
      g.glide(5);
    },
    step(g, hands, taps) {
      const { ride } = g;
      clock += STEP;
      const tap = taps.includes("X");
      pressed = [...pressed, ...(tap ? [clock] : [])].filter((t) => clock - t < HAMMER.seconds);
      const calm = pressed.length < HAMMER.presses;
      const meant = tap && calm;
      const flat = Math.abs(ride.edge) < 0.3 && Math.abs(ride.heading) * DEG < 24;
      if (meant && ride.mode === "ride") {
        if (!flat) g.miss("bent");
        else if (ride.swap()) g.good();
      }
      const controls = ridden(g, hands);
      ride.events.length = 0;
      if (!controls) return;
      const ready = calm && flat && ride.mode === "ride" && ride.spin === 0;
      g.lit = ready ? "X" : null;
      g.live = ready ? "swap" : ride.mode === "ride" && ride.spin === 0 ? "level" : null;
    },
  };
};

/** Four turns with the other foot in front */
const other = (): Drill => {
  let turned = false;
  return {
    begin(g) {
      turned = false;
      g.glide(4);
      g.ride.switched = true;
    },
    step(g, hands) {
      const { ride } = g;
      const controls = ridden(g, hands);
      if (!controls) return;
      const far = round(ride);
      if (controls.steer !== 0 && far > 30) turned = true;
      const down = controls.steer === 0 && Math.abs(far) < 14;
      if (controls.steer !== 0) g.live = far > 44 ? "free" : turned ? "round" : null;
      else g.live = down ? (turned ? "other" : null) : "free";
      g.lit = down && turned ? (ride.side > 0 ? "left" : "right") : null;
      for (const e of ride.events.splice(0)) {
        if (e.kind === "swerve") g.miss("straight");
        if (e.kind !== "change" || e.round <= CHANGE.round) continue;
        if (e.verdict === "early" || e.verdict === "shaky") g.miss("early");
        else g.good();
      }
    },
  };
};

export const DRILLS: Partial<Record<string, () => Drill>> = {
  cross,
  dip,
  halt,
  close,
  quiet,
  rail,
  line,
  swap,
  other,
};

