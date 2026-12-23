import { PLANET_INK } from "./palette";
import type { MapName } from "./planet-maps";

/** What the ground of a body is: all weather, bare rock, or seas and coasts. */
export type GroundKind = "gas" | "rock" | "seas";

interface Inks {
  tones: readonly number[];
  mark: number;
  core: number;
  cap: number;
  air: number;
}

/** A small companion that goes round a body for show: nothing can be done with it. */
export interface MoonPaint {
  color: number;
  shade: number;
  /** Radius and distance, in radii of the body. */
  radius: number;
  away: number;
  /** Radians a second round the body, and where it starts. */
  pace: number;
  start: number;
}

export interface PlanetPaint {
  map: MapName;
  inks: Inks;
  kind: GroundKind;
  /** Tones at which one ink gives way to the next, from the darkest up. */
  steps: readonly [number, number, number, number, number];
  /** Cover value at which the mark turns to its core; above 2 there is none. */
  coreAt: number;
  /** Strength of the pen line between two inks. */
  contour: number;
  /** Strength of the strokes along the wind or the coast. */
  stroke: number;
  /** How much finer weather, or rougher edges, come up near the camera. */
  fine: number;
  /** Height of the relief of the map, and of the small craters that come up near the camera. */
  relief: number;
  pits: number;
  /** Breadth of the air at the limb, as the cosine it reaches to; 0 for none. */
  airWidth: number;
  /** How far its inks are pulled apart where a universe prints in two: for pale planets. */
  spread?: number;
  cloudy?: boolean;
  /** Broad rings that can be stood on. */
  rings?: boolean;
  /** A thin ring, by its distance from the middle, for show. */
  thinRing?: number;
  moons?: readonly MoonPaint[];
}

const NO_CORE = 9;

const GAS = {
  kind: "gas", coreAt: NO_CORE, contour: 0.7, stroke: 1, fine: 0.3, relief: 0, pits: 0, airWidth: 0,
} as const;
const ROCK = {
  kind: "rock", coreAt: NO_CORE, contour: 0.55, stroke: 0, fine: 0.22, relief: 1.6, pits: 0.55,
  airWidth: 0,
} as const;

/** How each body is painted. Keys follow the body ids of the simulation. */
export const PLANET_PAINT: Record<string, PlanetPaint> = {
  mercury: {
    ...ROCK, map: "mercury", inks: PLANET_INK.mercury, steps: [0.2, 0.36, 0.5, 0.66, 0.84],
  },
  venus: {
    ...GAS, map: "venus", inks: PLANET_INK.venus, steps: [0.24, 0.4, 0.54, 0.68, 0.84],
    contour: 0.8, fine: 0.2, airWidth: 0.36, spread: 0.8,
  },
  earth: {
    map: "earth", inks: PLANET_INK.earth, kind: "seas", steps: [0.2, 0.42, 0.5, 0.65, 0.84],
    coreAt: 1.05, contour: 0.9, stroke: 0.8, fine: 0.07, relief: 1, pits: 0, airWidth: 0.34,
    cloudy: true,
    moons: [
      {
        color: PLANET_INK.moonGrey, shade: PLANET_INK.mercury.tones[2],
        radius: 0.2, away: 1.9, pace: 0.22, start: 0.6,
      },
    ],
  },
  mars: {
    ...ROCK, map: "mars", inks: PLANET_INK.mars, steps: [0.1, 0.26, 0.44, 0.62, 0.8],
    coreAt: 0.95, pits: 0.2, relief: 1.2, airWidth: 0.2,
  },
  jupiter: {
    ...GAS, map: "jupiter", inks: PLANET_INK.jupiter, steps: [0.16, 0.32, 0.48, 0.64, 0.82],
    coreAt: 1.02, contour: 0.85,
    moons: [
      {
        color: PLANET_INK.moonYellow, shade: PLANET_INK.jupiter.tones[2],
        radius: 0.075, away: 1.5, pace: 0.34, start: 2.2,
      },
      {
        color: PLANET_INK.moonDust, shade: PLANET_INK.mercury.tones[1],
        radius: 0.1, away: 2.05, pace: 0.2, start: 4.4,
      },
    ],
  },
  saturn: {
    ...GAS, map: "saturn", inks: PLANET_INK.saturn, steps: [0.3, 0.46, 0.6, 0.74, 0.9],
    coreAt: 1.0, contour: 0.4, stroke: 0.8, fine: 0.2, spread: 0.85, rings: true,
  },
  uranus: {
    ...GAS, map: "uranus", inks: PLANET_INK.uranus, steps: [0.36, 0.48, 0.58, 0.68, 0.8],
    coreAt: 1.0, contour: 0.35, stroke: 0.6, fine: 0.12, airWidth: 0.34, spread: 1,
    thinRing: 1.7,
  },
  neptune: {
    ...GAS, map: "neptune", inks: PLANET_INK.neptune, steps: [0.26, 0.4, 0.54, 0.68, 0.84],
    coreAt: 1.02, contour: 0.55, fine: 0.24, airWidth: 0.34,
  },
  pluto: { ...ROCK, map: "pluto", inks: PLANET_INK.pluto, steps: [0.16, 0.32, 0.48, 0.64, 0.8] },
};
