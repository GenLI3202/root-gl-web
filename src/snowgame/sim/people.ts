/**
 * The other people on the mountain. They ride by the player's own rules, slower, each in a lane
 * of their own. Who comes from behind has to look out; when they come close and nobody steers, the
 * one in front makes room.
 */
import { Guide, WAYS } from "./guide";
import type { Mountain } from "./mountain";
import { random } from "./noise";
import { Ride } from "./ride";

export const PEOPLE = {
  /** They move only while the player is this near, metres */
  awake: 95,
  /** Closer than this is a crash; faster than this, metres per second, a bad one */
  touch: 0.85,
  bad: 5,
  /** Passing with this much room to the side is polite */
  room: 2.6,
  /** They begin to brake here, metres per second */
  easy: 6,
  /** So near behind somebody they look round and make way */
  yields: 13,
} as const;

/** Run by run: metres from the summit where people wait, and their lane */
const WHERE: readonly (readonly (readonly [number, number])[])[] = [
  [],
  [
    [150, 7],
    [265, -7],
    [430, 7],
  ],
  [
    [120, -7],
    [215, 7],
    [330, 8],
    [455, -7],
    [545, 7],
  ],
  [[310, 8]],
];

export interface Person {
  ride: Ride;
  guide: Guide;
  /** Which clothes they wear */
  look: number;
  awake: boolean;
  passed: boolean;
}

/** `mine`: the player came from behind; `bad`: hard enough to end the day */
export type Meeting = { kind: "crash"; mine: boolean; bad: boolean } | { kind: "passed"; polite: boolean };

export class People {
  readonly all: Person[] = [];

  constructor(
    private readonly mountain: Mountain,
    run: number,
    /** Something that stands on the piste: metres from the summit, and on which side */
    beside: { run: number; side: number } | null = null,
  ) {
    const next = random(run * 97 + 5);
    WHERE[run].forEach(([metres, own], i) => {
      // Whoever still has to pass it keeps to the other side from the start
      const lane = beside && metres < beside.run ? -Math.sign(beside.side) * Math.abs(own) : own;
      const ride = new Ride(mountain, { goofy: next() > 0.5 });
      let left = metres;
      for (const id of WAYS.open) {
        const line = mountain.lines.find((l) => l.spec.id === id);
        if (!line) continue;
        if (left <= line.length) {
          const p = mountain.place(id, left, lane);
          ride.put(p.x, p.z, 0);
          break;
        }
        left -= line.length;
      }
      const guide = new Guide(mountain, { round: 54, lane, way: WAYS.open, sight: 1.2 });
      this.all.push({ ride, guide, look: i + run, awake: false, passed: false });
    });
  }

  /** One step for everybody near the player */
  step(player: Ride): void {
    for (const p of this.all) {
      const { ride } = p;
      const far = Math.hypot(ride.x - player.x, ride.z - player.z);
      if (far > PEOPLE.awake || ride.z < -590) {
        p.awake = false;
        continue;
      }
      p.awake = true;
      const behind = player.z - ride.z;
      let hands = { steer: 0, crouch: 0, tall: 0, ...p.guide.steer(ride) };
      if (behind > 0 && behind < PEOPLE.yields && Math.abs(player.x - ride.x) < 2.4) {
        const away = ride.x >= player.x ? 1 : -1;
        const past = this.mountain.past(ride.x + away * 2.5, ride.z);
        hands = { steer: past > -0.5 ? -away : away, crouch: 0, tall: 0 };
      }
      // Going slowly is their way: the quicker it gets, the harder they brake
      const quick = (ride.speed - PEOPLE.easy) / 2.5;
      if (quick > 0) hands.crouch = Math.max(hands.crouch, Math.min(1, quick));
      ride.step(hands);
      ride.events.length = 0;
    }
  }

  /** What happened between the player and the others since the last step */
  meet(player: Ride): Meeting | null {
    for (const p of this.all) {
      if (p.passed || !p.awake) continue;
      const dx = player.x - p.ride.x;
      const dz = player.z - p.ride.z;
      const far = Math.hypot(dx, dz);
      if (far < PEOPLE.touch && player.mode === "ride" && player.safe === 0) {
        p.passed = true;
        const vx = player.vx - p.ride.vx;
        const vz = player.vz - p.ride.vz;
        // Whoever comes from above has to look out
        const mine = dz > -0.4;
        return { kind: "crash", mine, bad: mine && Math.hypot(vx, vz) > PEOPLE.bad };
      }
      if (dz < -1.5 && far < 14) {
        p.passed = true;
        return { kind: "passed", polite: Math.abs(dx) >= PEOPLE.room };
      }
    }
    return null;
  }
}
