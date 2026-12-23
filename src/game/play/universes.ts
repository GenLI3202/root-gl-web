/**
 * The universes of the game. Each one is the same sky drawn in its own way, with one rule
 * changed; this file holds what is plain numbers about them, so it can be tested without a
 * picture.
 */
import { LOOKS, type Look } from "../render/look";
import { SUN_HOOP } from "../sim/system";
import type { CourtDef, Vec3 } from "../sim/types";
import { TUNNEL, TUNNEL_AXIS, TUNNEL_SIDE } from "./tunnel-map";

export { TUNNEL, TUNNEL_AXIS, TUNNEL_SIDE } from "./tunnel-map";

export type Universe = "home" | "ink" | "pixel" | "neon" | "scrap";

export const UNIVERSES: readonly Universe[] = ["home", "ink", "pixel", "neon", "scrap"];

/** The eight-bit universe keeps time: a ball leaves the hand on the beat only, twice a second. */
export const BEAT_STEPS = 60;

/** What decides whether the beat is heard. */
export interface BeatState {
  universe: Universe;
  step: number;
  /** The game is played: not paused, not behind the page at the end of a timed game. */
  playing: boolean;
  /** The tab is hidden. */
  hidden: boolean;
}

/** True when the eight-bit universe's beat clicks at this step: on the beat, while it is played. */
export function beatClicks(s: BeatState): boolean {
  return s.universe === "pixel" && s.playing && !s.hidden && s.step % BEAT_STEPS === 0;
}
/** The scrapbook turns its sheet over every six seconds, and gravity with it. */
export const FLIP_STEPS = 720;

/** Neon city: the ring of light slides to and fro along its track. */
const NEON_COURT: CourtDef = Object.freeze({
  ...SUN_HOOP,
  swing: Object.freeze({ along: Object.freeze({ x: 0, y: 0, z: 1 }), reach: 9, period: 9 }),
});
const SCRAP_COURT: CourtDef = Object.freeze({ ...SUN_HOOP, flipSteps: FLIP_STEPS });

/** The hoop of a universe and the rule it changes in the kernel. */
export function courtOf(universe: Universe): CourtDef {
  if (universe === "neon") return NEON_COURT;
  if (universe === "scrap") return SCRAP_COURT;
  return SUN_HOOP;
}

/** How flying is drawn in a universe; null at home, where the state of play picks the hue. */
export function cruiseLookOf(universe: Universe): Look | null {
  switch (universe) {
    case "ink":
      return LOOKS.inkCruise();
    case "pixel":
      return LOOKS.pixelCruise();
    case "neon":
      return LOOKS.neonCruise();
    case "scrap":
      return LOOKS.scrapCruise();
    default:
      return null;
  }
}

/** How a made shot is printed in a universe; null at home, where the kind of shot decides. */
export function printLookOf(universe: Universe): Look | null {
  switch (universe) {
    case "ink":
      return LOOKS.ink();
    case "pixel":
      return LOOKS.pixelPrint();
    case "neon":
      return LOOKS.neonPrint();
    case "scrap":
      return LOOKS.scrapPrint();
    default:
      return null;
  }
}

/**
 * How a throw through a door into `universe` is printed: the one picture torn in two, the home
 * comic on the thrower's side and the way of the universe beyond on the other.
 */
export function crossingLookOf(universe: Universe): Look | null {
  const look = printLookOf(universe);
  if (look) look.split = 1;
  return look;
}

/** The universes on the four walls as seen from `from`: every one but it, in the standing order. */
export function tunnelWalls(from: Universe): Universe[] {
  return UNIVERSES.filter((universe) => universe !== from);
}

/**
 * Which wall a move leaves the tube by: 0 the wall on the side of `TUNNEL_SIDE`, 1 the one
 * opposite, 2 the ceiling, 3 the floor; -1 when the move does not start inside the tube, stays
 * in it, or leaves by an open end.
 */
export function tunnelWall(from: Vec3, to: Vec3): number {
  const half = TUNNEL.half;
  const reach = TUNNEL.length / 2;
  const along = (p: Vec3): number => (p.x - TUNNEL.x) * TUNNEL_AXIS.x + (p.z - TUNNEL.z) * TUNNEL_AXIS.z;
  const across = (p: Vec3): number => (p.x - TUNNEL.x) * TUNNEL_SIDE.x + (p.z - TUNNEL.z) * TUNNEL_SIDE.z;
  if (Math.abs(along(from)) > reach || Math.abs(across(from)) >= half || Math.abs(from.y - TUNNEL.y) >= half) {
    return -1;
  }
  if (Math.abs(along(to)) > reach) return -1;
  const s = across(to);
  const y = to.y - TUNNEL.y;
  if (s >= half) return 0;
  if (s <= -half) return 1;
  if (y >= half) return 2;
  if (y <= -half) return 3;
  return -1;
}
