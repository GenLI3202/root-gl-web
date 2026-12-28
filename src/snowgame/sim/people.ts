/**
 * The other people on the mountain. They ride by the player's own rules, slower, each in a lane
 * of their own. Who comes from behind has to look out; when they come close and nobody steers, the
 * one in front makes room.
 */
import { Guide, WAYS } from "./guide";
import type { Item } from "./course";
import { logAhead } from "./logs";
import { LODGE } from "./map";
import type { Mountain } from "./mountain";
import { random } from "./noise";
import { Ride } from "./ride";
import type { Controls } from "./ride";

export const PEOPLE = {
  /** They move only while the player is this near, metres */
  awake: 95,
  /** Closer than this is a crash; faster than this, metres per second, a bad one */
  touch: 0.85,
  bad: 5,
  /** Two bodies keep so far apart once they have met, lying in the snow a little further, and come
   *  apart by so much in a step at most */
  body: 1.15,
  lying: 2.2,
  parts: 0.05,
  /** After a bad one: how fast the player slides on to one side, and the other down the hill, m/s */
  slides: 3.6,
  shoved: 5,
  /** Passing with this much room to the side is polite */
  room: 2.6,
  /** They begin to brake here, metres per second */
  easy: 6,
  /** So near behind somebody they look round and make way */
  yields: 13,
  /** Seconds before a log they jump, and how hard, m/s */
  jumps: 0.4,
  hops: 4.3,
} as const;

/** Run by run: metres from the summit where people wait, and their lane */
const WHERE: readonly (readonly (readonly [number, number])[])[] = [
  [],
  [
    [150, 7],
    [265, -7],
    [430, 7],
    [770, -8],
    [900, 9],
    [1090, 7],
  ],
  [
    [120, -7],
    [215, 7],
    [330, 8],
    [455, -7],
    [545, 7],
    [720, 8],
    [830, -9],
    [945, 9],
    [1060, -7],
    [1180, 7],
  ],
  [
    [310, 8],
    [880, -9],
  ],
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

const down = ({ mode }: Ride): boolean => mode === "fall" || mode === "rise";

/** Keeps two bodies from standing in each other; `share`: how much of it the first one gives way */
export function part(a: Ride, b: Ride, share = 0.5): void {
  const room = down(a) || down(b) ? PEOPLE.lying : PEOPLE.body;
  const [dx, dz] = [a.x - b.x, a.z - b.z];
  const far = Math.hypot(dx, dz);
  if (far >= room || Math.abs(a.y - b.y) > 1.6) return;
  const [nx, nz] = far > 1e-3 ? [dx / far, dz / far] : [1, 0];
  const by = Math.min(PEOPLE.parts, room - far);
  a.x += nx * by * share;
  a.z += nz * by * share;
  b.x -= nx * by * (1 - share);
  b.z -= nz * by * (1 - share);
  const closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
  if (closing >= 0) return;
  a.vx -= nx * closing * share;
  a.vz -= nz * closing * share;
  b.vx += nx * closing * (1 - share);
  b.vz += nz * closing * (1 - share);
}

/** What somebody on the mountain does now; the player close behind them makes them give way */
export function handsOf({ ride, guide }: Pick<Person, "ride" | "guide">, player: Ride): Controls {
  const behind = player.z - ride.z;
  let hands = { steer: 0, crouch: 0, tall: 0, ...guide.steer(ride) };
  if (behind > 0 && behind < PEOPLE.yields && Math.abs(player.x - ride.x) < 2.4) {
    const away = ride.x >= player.x ? 1 : -1;
    const past = ride.mountain.past(ride.x + away * 2.5, ride.z);
    hands = { steer: past > -0.5 ? -away : away, crouch: 0, tall: 0 };
  }
  // Going slowly is their way: the quicker it gets, the harder they brake
  const quick = (ride.speed - PEOPLE.easy) / 2.5;
  if (quick > 0) hands.crouch = Math.max(hands.crouch, Math.min(1, quick));
  return hands;
}

export class People {
  readonly all: Person[] = [];
  /** What lies on the snow: they jump over it as well */
  items: readonly Item[] = [];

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
      if (far > PEOPLE.awake || ride.z < LODGE + 14) {
        p.awake = false;
        continue;
      }
      p.awake = true;
      const log = this.items.length && ride.mode === "ride" ? logAhead(this.items, ride) : null;
      if (log && log.seconds < PEOPLE.jumps) ride.hop(PEOPLE.hops);
      ride.step(handsOf(p, player));
      ride.events.length = 0;
      // Until somebody has met the player for the first time that is left for `meet` to judge
      if (p.passed || player.mode !== "ride" || player.safe > 0) part(player, ride);
    }
  }

  /** After a bad crash: both go down, apart from each other, and both to be seen */
  knock(player: Ride): void {
    const apart = (p: Person): number => Math.hypot(p.ride.x - player.x, p.ride.z - player.z);
    const { ride } = this.all.reduce((a, b) => (apart(b) < apart(a) ? b : a));
    const on = this.mountain.piste(ride.x, ride.z);
    const [sin, cos] = [Math.sin(on.yaw), -Math.cos(on.yaw)];
    // To the side one was on already; right behind somebody, toward the middle of the piste
    const aside = (player.x - ride.x) * -cos + (player.z - ride.z) * sin;
    const side = Math.sign(Math.abs(aside) > 0.15 ? aside : -on.d) || 1;
    const [ax, az] = [-cos * side, sin * side];
    const { slides, shoved } = PEOPLE;
    player.knock((sin * 0.1 + ax * 0.8) * slides, (cos * 0.1 + az * 0.8) * slides);
    ride.knock((sin - ax * 0.1) * shoved, (cos - az * 0.1) * shoved);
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
