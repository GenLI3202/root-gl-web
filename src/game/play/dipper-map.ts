/**
 * The Dipper: seven stars in the sky of the home universe. Its bowl is a basket, so the mouth
 * of the bowl is a hoop, and a ball that drops into it lights the seven stars one after another.
 * Everything here is plain numbers; the drawing is in `dipper.ts`.
 */
import type { HoopDef, Vec3 } from "../sim/types";

/**
 * The seven stars on a sky chart, in degrees from the fourth: x along right ascension, y along
 * declination. In order: the four of the bowl from its outer lip round to the lip where the
 * handle begins, then the three of the handle.
 */
const CHART: readonly (readonly [number, number])[] = [
  [10.07, 4.72],
  [10.32, -0.65],
  [3.02, -3.34],
  [0, 0],
  [-5.37, -1.07],
  [-9.56, -2.1],
  [-12.84, -7.72],
];

export const DIPPER_COUNT = CHART.length;
/** The two stars the mouth of the bowl lies between. */
export const DIPPER_LIPS = [0, 3] as const;
/** World units per degree of the chart. */
const SCALE = 1;
/** The middle of the mouth of the bowl. */
const MOUTH: Vec3 = { x: -52, y: 84, z: -44 };
/** Seconds between one star lighting and the next. */
export const LIGHT_EVERY = 0.28;

function unit(x: number, y: number, z: number): Vec3 {
  const l = Math.hypot(x, y, z);
  return { x: x / l, y: y / l, z: z / l };
}

// The mouth looks away from the sun, so that the pull of the sun takes a ball into the bowl
const OUT = unit(MOUTH.x, MOUTH.y, MOUTH.z);
// The seven are seen the right way round, not as in a mirror, from where a round begins
const SEEN_FROM: Vec3 = { x: 56, y: 80, z: 46 };
const toward = { x: SEEN_FROM.x - MOUTH.x, y: SEEN_FROM.y - MOUTH.y, z: SEEN_FROM.z - MOUTH.z };
// Along the mouth: OUT x toward, so that ALONG, OUT and the way to the viewer are right-handed
const ALONG = unit(
  OUT.y * toward.z - OUT.z * toward.y,
  OUT.z * toward.x - OUT.x * toward.z,
  OUT.x * toward.y - OUT.y * toward.x,
);

const [a, b] = [CHART[DIPPER_LIPS[0]], CHART[DIPPER_LIPS[1]]];
const span = Math.hypot(a[0] - b[0], a[1] - b[1]);
const along2 = [(a[0] - b[0]) / span, (a[1] - b[1]) / span] as const;
const out2 = [-along2[1], along2[0]] as const;
const mid2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as const;

/** Where the seven stars are, in the order of the chart. */
export const DIPPER_STARS: readonly Vec3[] = Object.freeze(
  CHART.map(([x, y]) => {
    const s = ((x - mid2[0]) * along2[0] + (y - mid2[1]) * along2[1]) * SCALE;
    const t = ((x - mid2[0]) * out2[0] + (y - mid2[1]) * out2[1]) * SCALE;
    return Object.freeze({
      x: MOUTH.x + ALONG.x * s + OUT.x * t,
      y: MOUTH.y + ALONG.y * s + OUT.y * t,
      z: MOUTH.z + ALONG.z * s + OUT.z * t,
    });
  }),
);

/** The mouth of the bowl as a hoop: its rim passes through the two lips. */
export const DIPPER_HOOP: HoopDef = Object.freeze({
  center: Object.freeze({ ...MOUTH }),
  normal: Object.freeze({ ...OUT }),
  radius: (span / 2) * SCALE,
  tube: 0.14,
});

/** Lights the seven stars one after another. */
export class DipperLights {
  /** How many stars are lit. */
  lit = 0;
  private clock = -1;

  /** Puts all seven out and begins to light them again. */
  start(): void {
    this.lit = 0;
    this.clock = 0;
  }

  /**
   * Puts the row back to `lit` stars: the basket that lit it was run back over by a rewind.
   * Caught halfway through lighting up, it goes on from there.
   */
  restore(lit: number): void {
    this.lit = Math.min(DIPPER_COUNT, Math.max(0, Math.floor(lit)));
    this.clock = this.lit > 0 ? this.lit * LIGHT_EVERY : -1;
  }

  /** Moves on by `dt` seconds; the star that lights now, or -1. At most one star a call. */
  update(dt: number): number {
    if (this.clock < 0 || this.lit >= DIPPER_COUNT) return -1;
    this.clock += dt;
    if (this.clock < this.lit * LIGHT_EVERY) return -1;
    this.lit += 1;
    return this.lit - 1;
  }
}
