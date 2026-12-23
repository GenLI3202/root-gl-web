/**
 * Where the game's planets are, for pages outside the game: the lake of the valley imports
 * this module (and nothing else of the game) to put the same planets under its water.
 *
 *   const { planetsAt } = await import("@/game/sim/planets");
 *
 * No three.js, no DOM, no state: this file and what it imports (`system.ts`, `kepler.ts`,
 * type-only `types.ts`) are plain arithmetic, a few kilobytes, and run the same in a browser,
 * a worker or Node.
 *
 * Time `t`: simulation seconds. t = 0 is the start of a round, when the planets stand spread
 * round the sun; any value may be asked in any order, negative ones too. One Earth year takes
 * about `YEAR_SECONDS` (80 s), the other periods follow Kepler's third law from the real orbits.
 * A page that only wants a living sky passes its own clock in seconds.
 *
 * Space: scene units, right-handed. The sun is at the origin; the ecliptic is the plane y = 0
 * with +y to its north, so seen from +y the planets turn counter-clockwise. Distances from the
 * sun are compressed logarithmically from the real ones: Mercury's orbit is about 46 units
 * out, Pluto's about `SYSTEM_RADIUS`. Radii are the game's, not to scale. To draw the system
 * elsewhere, scale by (your radius / `SYSTEM_RADIUS`) and move the origin to your sun.
 */
import { BODIES, type PlanetPlace, planetsAt } from "./system";

export { type PlanetPlace, planetsAt };
export type { BodyId } from "./types";

/** Seconds of simulation time for one turn of the Earth. */
export { EARTH_PERIOD as YEAR_SECONDS } from "./kepler";

/** Radius of the sun as drawn in the game, in scene units. */
export const SUN_RADIUS: number = BODIES[0].radius;

/** No planet is ever farther from the sun than this, in scene units. */
export const SYSTEM_RADIUS: number = Math.ceil(
  BODIES.reduce((far, body) => Math.max(far, body.orbit ? body.orbit.a * (1 + body.orbit.e) : 0), 0),
);
