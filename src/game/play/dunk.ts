/**
 * The dunk. With the ball in hand in front of the hoop there is nothing to aim: the throw that
 * drops the ball through the middle is worked out for the player, from where they are and with
 * the speed they fly at. Plain numbers; the world judges the throw like any other.
 */
import { hoopCenterAt } from "../sim/flight";
import { predictFlight } from "../sim/predict";
import { DT } from "../sim/system";
import type { Vec3 } from "../sim/types";
import { handPoint, releaseBall, type World } from "../sim/world";
import { dunkVelocity } from "./alleyoop";

/** A made shot from closer than this is printed as a dunk. */
export const DUNK_RANGE = 9;
/** How far past the plane of the hoop a player inside the ring may be and still dunk. */
const INSIDE = 1.5;
/** How far in front of the hoop the player stands at least as the ball leaves the hand. */
const STAND = 2.2;
/** Where a player too far to the side for a clean drop leaps to: this far out, this far aside. */
const LEAP = { out: 3, across: 2.5 };
/** Steps the ball is followed: it reaches the hoop in far fewer. */
const STEPS = 240;

/** The throw of a dunk: along `aim`, a unit vector, at `speed`, with the player at `stand`. */
export interface DunkThrow {
  aim: Vec3;
  speed: number;
  stand: Vec3;
}

const center: Vec3 = { x: 0, y: 0, z: 0 };
const hand: Vec3 = { x: 0, y: 0, z: 0 };
const velocity: Vec3 = { x: 0, y: 0, z: 0 };

/** Where the player is as seen from the hoop: out along its open side, and across from its axis. */
function fromHoop(world: World): { out: number; across: number } {
  const c = hoopCenterAt(world.hoop, world.time, center);
  const { p } = world.state.player;
  const n = world.hoop.normal;
  const out = (p.x - c.x) * n.x + (p.y - c.y) * n.y + (p.z - c.z) * n.z;
  const far2 = (p.x - c.x) ** 2 + (p.y - c.y) ** 2 + (p.z - c.z) ** 2;
  return { out, across: Math.sqrt(Math.max(0, far2 - out * out)) };
}

/** The player's place moved to `out` in front of the hoop and at most `across` from its axis. */
function placeAt(world: World, out: number, across: number): Vec3 {
  const now = fromHoop(world);
  const { p } = world.state.player;
  const n = world.hoop.normal;
  const k = now.across > across ? across / now.across : 1;
  const place = (at: number, c: number, normal: number): number => c + normal * out + (at - c - normal * now.out) * k;
  return { x: place(p.x, center.x, n.x), y: place(p.y, center.y, n.y), z: place(p.z, center.z, n.z) };
}

/** The throw through the middle of the hoop by a player at `stand`; null when none goes in. */
function dropFrom(world: World, stand: Vec3): DunkThrow | null {
  const { player, ball, step } = world.state;
  const c = hoopCenterAt(world.hoop, step * DT, center);
  let aim: Vec3 = { x: c.x - stand.x, y: c.y - stand.y, z: c.z - stand.z };
  let speed = 0;
  // The hand moves with the aim: a few passes settle both
  for (let pass = 0; pass < 4; pass++) {
    handPoint(stand, aim, hand);
    if (!dunkVelocity(hand, step, ball.body, world.hoop, velocity)) return null;
    const x = velocity.x - player.v.x;
    const y = velocity.y - player.v.y;
    const z = velocity.z - player.v.z;
    speed = Math.hypot(x, y, z);
    if (speed < 1e-3) return null;
    aim = { x: x / speed, y: y / speed, z: z / speed };
  }
  releaseBall(stand, player.v, aim, speed, hand, velocity);
  const flight = predictFlight(hand, velocity, step, ball.body, world.hoop, STEPS, 4);
  return flight.cross?.scored ? { aim, speed, stand } : null;
}

/**
 * The throw that dunks the ball in hand from where the player is, or null when they are not in
 * front of the hoop, not near enough, or no such throw goes in.
 */
export function dunkFrom(world: World): DunkThrow | null {
  const { out, across } = fromHoop(world);
  if (Math.hypot(out, across) >= DUNK_RANGE || out < -INSIDE) return null;
  if (out < STAND && across >= world.hoop.radius) return null;
  const stand = out >= STAND ? { ...world.state.player.p } : placeAt(world, STAND, across);
  return dropFrom(world, stand) ?? dropFrom(world, placeAt(world, Math.max(out, LEAP.out), LEAP.across));
}

/** How near the plane of the hoop a player flying at it dunks without being asked. */
const REACH = 3.4;
/** How fast they must be coming, in units a second: whoever floats there may still take aim. */
const COMING = 2;

/** True while the player flies into the hoop from its open side, within arm's reach of it. */
export function fliesIn(world: World): boolean {
  const { out, across } = fromHoop(world);
  if (out > REACH || out < -INSIDE || across >= world.hoop.radius) return false;
  const { v } = world.state.player;
  const n = world.hoop.normal;
  return v.x * n.x + v.y * n.y + v.z * n.z < -COMING;
}

/**
 * Flying through the hoop with the ball in hand is a dunk. After a rewind back into the hand it
 * waits until the player has been out of reach once: a dunk taken back must not be made again.
 */
export class DunkWatch {
  private armed = true;

  /** Call before each step of time running forward: true when the ball is to be dunked now. */
  due(world: World, held: boolean): boolean {
    const comes = held && fliesIn(world);
    if (!comes) this.armed = true;
    return comes && this.armed;
  }

  /** Time was run back. */
  rewound(): void {
    this.armed = false;
  }
}
