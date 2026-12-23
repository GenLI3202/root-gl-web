/**
 * The solar system of the game: the bodies, the hoop above the sun and the gravity field.
 * Planet positions are analytic in time, so nothing about them needs recording or replaying.
 */
import { compressAu, orbitPosition, orbitVelocity, periodSeconds } from "./kepler";
import type { BodyDef, BodyId, HoopDef, Vec3 } from "./types";

export const STEPS_PER_SECOND = 120;
/** Fixed simulation step in seconds. */
export const DT = 1 / STEPS_PER_SECOND;

const DEG = Math.PI / 180;

/** Signature shared by every acceleration field the flight integrator can use. */
export type GravityField = (p: Vec3, t: number, skipBody: number, out: Vec3) => Vec3;

interface PlanetRow {
  id: BodyId;
  /** J2000 semi-major axis (AU), eccentricity, inclination, longitude of the ascending node and
   * longitude of perihelion (degrees). */
  au: number;
  e: number;
  inc: number;
  node: number;
  lonPeri: number;
  /** Mean longitude at t = 0 (degrees), chosen so the planets start spread around the sun. */
  lon0: number;
  radius: number;
  gm: number;
  ballRadius: number;
  /** Sidereal rotation period in days; negative turns backwards. */
  rotationDays: number;
  /** Axial tilt in degrees, below 90 (backwards rotation is carried by the sign of the spin). */
  tilt: number;
}

/**
 * Orbital elements: J2000 mean elements from the NASA/JPL table "Approximate Positions of the
 * Planets" (Standish), general astronomical knowledge; Pluto from the same table. Rotation periods
 * and axial tilts are standard reference values. Radii, gm and ball radii are game-tuned.
 * Start longitudes step by the golden angle (137.508 degrees) from 20 degrees.
 */
const PLANETS: readonly PlanetRow[] = [
  {
    id: "mercury", au: 0.38709927, e: 0.20563593, inc: 7.00497902, node: 48.33076593,
    lonPeri: 77.45779628, lon0: 20, radius: 1.6, gm: 60, ballRadius: 0.3,
    rotationDays: 58.646, tilt: 0.034,
  },
  {
    id: "venus", au: 0.72333566, e: 0.00677672, inc: 3.39467605, node: 76.67984255,
    lonPeri: 131.60246718, lon0: 157.508, radius: 2.6, gm: 220, ballRadius: 0.36,
    rotationDays: -243.025, tilt: 2.64,
  },
  {
    id: "earth", au: 1.00000261, e: 0.01671123, inc: -0.00001531, node: 0,
    lonPeri: 102.93768193, lon0: 295.016, radius: 2.8, gm: 260, ballRadius: 0.36,
    rotationDays: 0.99727, tilt: 23.44,
  },
  {
    id: "mars", au: 1.52371034, e: 0.0933941, inc: 1.84969142, node: 49.55953891,
    lonPeri: -23.94362959, lon0: 72.524, radius: 2.0, gm: 110, ballRadius: 0.33,
    rotationDays: 1.02596, tilt: 25.19,
  },
  {
    id: "jupiter", au: 5.202887, e: 0.04838624, inc: 1.30439695, node: 100.47390909,
    lonPeri: 14.72847983, lon0: 210.032, radius: 6.0, gm: 1600, ballRadius: 0.6,
    rotationDays: 0.41354, tilt: 3.13,
  },
  {
    id: "saturn", au: 9.53667594, e: 0.05386179, inc: 2.48599187, node: 113.66242448,
    lonPeri: 92.59887831, lon0: 347.54, radius: 5.0, gm: 1100, ballRadius: 0.5,
    rotationDays: 0.44401, tilt: 26.73,
  },
  {
    id: "uranus", au: 19.18916464, e: 0.04725744, inc: 0.77263783, node: 74.01692503,
    lonPeri: 170.9542763, lon0: 125.048, radius: 3.8, gm: 520, ballRadius: 0.42,
    rotationDays: -0.71833, tilt: 82.23,
  },
  {
    id: "neptune", au: 30.06992276, e: 0.00859048, inc: 1.77004347, node: 131.78422574,
    lonPeri: 44.96476227, lon0: 262.556, radius: 3.6, gm: 480, ballRadius: 0.42,
    rotationDays: 0.67125, tilt: 28.32,
  },
  {
    id: "pluto", au: 39.48211675, e: 0.2488273, inc: 17.14001206, node: 110.30393684,
    lonPeri: 224.06891629, lon0: 40.064, radius: 1.2, gm: 25, ballRadius: 0.28,
    rotationDays: -6.3872, tilt: 57.47,
  },
];

/** Game-scale spin: a period of 6 s times the cube root of the real period in days. */
function spinOf(rotationDays: number): number {
  return (Math.sign(rotationDays) * 2 * Math.PI) / (6 * Math.cbrt(Math.abs(rotationDays)));
}

function planetDef(row: PlanetRow, index: number): BodyDef {
  return {
    id: row.id,
    index,
    au: row.au,
    gm: row.gm,
    radius: row.radius,
    ballRadius: row.ballRadius,
    orbit: Object.freeze({
      a: compressAu(row.au),
      e: row.e,
      inc: row.inc * DEG,
      node: row.node * DEG,
      peri: (row.lonPeri - row.node) * DEG,
      m0: (row.lon0 - row.lonPeri) * DEG,
      period: periodSeconds(row.au),
    }),
    spin: spinOf(row.rotationDays),
    tilt: row.tilt * DEG,
  };
}

/**
 * Index 0 is the sun, 1..9 Mercury to Pluto. The sun is never plucked; its `ballRadius` is the
 * default used when no ball is in play.
 */
export const BODIES: readonly BodyDef[] = Object.freeze([
  {
    id: "sun",
    index: 0,
    au: 0,
    gm: 15500,
    radius: 12,
    ballRadius: 0.36,
    orbit: null,
    spin: spinOf(25.38),
    tilt: 7.25 * DEG,
  },
  ...PLANETS.map((row, i) => planetDef(row, i + 1)),
]);

export const BODY_COUNT = BODIES.length;

const HOOP_ANGLE = 35 * DEG;

/** The ring of fire 26 units above the sun, facing away from it. */
export const SUN_HOOP: HoopDef = Object.freeze({
  center: Object.freeze({ x: 26 * Math.sin(HOOP_ANGLE), y: 26 * Math.cos(HOOP_ANGLE), z: 0 }),
  normal: Object.freeze({ x: Math.sin(HOOP_ANGLE), y: Math.cos(HOOP_ANGLE), z: 0 }),
  radius: 4.2,
  tube: 0.3,
});

/** Ball radius of a plucked body; the default ball radius for 0 (no ball). */
export function ballRadiusOf(body: number): number {
  return body > 0 && body < BODY_COUNT ? BODIES[body].ballRadius : BODIES[0].ballRadius;
}

/**
 * Two unit axes spanning the plane of the hoop: u = normalize(normal x Y) (X when the normal is
 * vertical) and v = normal x u.
 */
export function hoopAxes(hoop: HoopDef, outU: Vec3, outV: Vec3): void {
  const n = hoop.normal;
  let ux = -n.z;
  let uz = n.x;
  let l = Math.sqrt(ux * ux + uz * uz);
  if (l < 1e-9) {
    ux = 1;
    uz = 0;
    l = 1;
  }
  outU.x = ux / l;
  outU.y = 0;
  outU.z = uz / l;
  outV.x = n.y * outU.z - n.z * outU.y;
  outV.y = n.z * outU.x - n.x * outU.z;
  outV.z = n.x * outU.y - n.y * outU.x;
}

const GM = Float64Array.from(BODIES, (b) => b.gm);
/** Plummer softening: 0.1 of each radius, so the field stays finite inside a body. */
const SOFT2 = Float64Array.from(BODIES, (b) => (0.1 * b.radius) ** 2);

/**
 * Body positions memoized per time in a direct-mapped table of 2048 steps (17 s), so repeated
 * predictions over the same steps solve Kepler's equation once. Entries are exactly what
 * `orbitPosition` returns, so a hit and a miss give the same bits.
 */
const SLOT_COUNT = 2048;
const SLOT_MASK = SLOT_COUNT - 1;
const SLOT_STRIDE = BODY_COUNT * 3;
const slotTime = new Float64Array(SLOT_COUNT).fill(Number.NaN);
const slotPos = new Float64Array(SLOT_COUNT * SLOT_STRIDE);
const scratch: Vec3 = { x: 0, y: 0, z: 0 };

function positionsAt(t: number): number {
  const slot = Math.round(t * STEPS_PER_SECOND) & SLOT_MASK;
  const base = slot * SLOT_STRIDE;
  if (slotTime[slot] === t) return base;
  for (let i = 1; i < BODY_COUNT; i++) {
    const orbit = BODIES[i].orbit;
    if (orbit === null) continue;
    orbitPosition(orbit, t, scratch);
    slotPos[base + i * 3] = scratch.x;
    slotPos[base + i * 3 + 1] = scratch.y;
    slotPos[base + i * 3 + 2] = scratch.z;
  }
  slotTime[slot] = t;
  return base;
}

/** Centre of a body at time t; the sun stays at the origin. */
export function bodyPosition(index: number, t: number, out: Vec3): Vec3 {
  if (index <= 0 || index >= BODY_COUNT) {
    out.x = 0;
    out.y = 0;
    out.z = 0;
    return out;
  }
  const base = positionsAt(t) + index * 3;
  out.x = slotPos[base];
  out.y = slotPos[base + 1];
  out.z = slotPos[base + 2];
  return out;
}

/** Velocity of a body at time t; the sun does not move. */
export function bodyVelocity(index: number, t: number, out: Vec3): Vec3 {
  const orbit = index > 0 && index < BODY_COUNT ? BODIES[index].orbit : null;
  if (orbit === null) {
    out.x = 0;
    out.y = 0;
    out.z = 0;
    return out;
  }
  return orbitVelocity(orbit, t, out);
}

/**
 * Acceleration at p from the sun and every planet except `skipBody` (a planet index 1..9; any
 * other value leaves nothing out). Every body always contributes, at any distance: the cost is in
 * the planet positions, which are memoized per time, and a distance cutoff would add jumps.
 */
export function gravityAt(p: Vec3, t: number, skipBody: number, out: Vec3): Vec3 {
  const base = positionsAt(t);
  let ax = 0;
  let ay = 0;
  let az = 0;
  for (let i = 0; i < BODY_COUNT; i++) {
    if (i === skipBody && i !== 0) continue;
    const dx = slotPos[base + i * 3] - p.x;
    const dy = slotPos[base + i * 3 + 1] - p.y;
    const dz = slotPos[base + i * 3 + 2] - p.z;
    const r2 = dx * dx + dy * dy + dz * dz + SOFT2[i];
    const k = GM[i] / (r2 * Math.sqrt(r2));
    ax += dx * k;
    ay += dy * k;
    az += dz * k;
  }
  out.x = ax;
  out.y = ay;
  out.z = az;
  return out;
}

/** The sun's term of `gravityAt` alone, with the same signature. */
export function sunGravityAt(p: Vec3, _t: number, _skipBody: number, out: Vec3): Vec3 {
  const r2 = p.x * p.x + p.y * p.y + p.z * p.z + SOFT2[0];
  const k = -GM[0] / (r2 * Math.sqrt(r2));
  out.x = p.x * k;
  out.y = p.y * k;
  out.z = p.z * k;
  return out;
}

/** Potential energy per unit mass in the sun's softened field. */
export function sunPotential(p: Vec3): number {
  return -GM[0] / Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z + SOFT2[0]);
}

/** Where one planet is: scene units, sun at the origin, +y the ecliptic's north. */
export interface PlanetPlace {
  id: BodyId;
  /** Index into `BODIES`: 1 Mercury .. 9 Pluto. */
  index: number;
  x: number;
  y: number;
  z: number;
  /** Radius of the planet as drawn in the game. */
  radius: number;
}

/**
 * Every planet's centre at simulation time `t` seconds, Mercury to Pluto. A pure function of
 * `t`: the orbits are analytic, so any time may be asked in any order. Pages outside the game
 * (the lake that mirrors this sky) read the planets through this.
 */
export function planetsAt(t: number): PlanetPlace[] {
  const out: PlanetPlace[] = [];
  const p: Vec3 = { x: 0, y: 0, z: 0 };
  for (let i = 1; i < BODY_COUNT; i++) {
    const body = BODIES[i];
    if (body.orbit === null) continue;
    orbitPosition(body.orbit, t, p);
    out.push({ id: body.id, index: i, x: p.x, y: p.y, z: p.z, radius: body.radius });
  }
  return out;
}
