/**
 * Analytic Keplerian orbits. Positions are a pure function of time, valid for any t (negative
 * too) and exactly periodic in the mean anomaly. Frame: the ecliptic is the y = 0 plane and y
 * points to ecliptic north, so prograde orbits turn counter-clockwise seen from +y. Ecliptic
 * coordinates (X, Y, Z) map to scene coordinates as (x, y, z) = (X, Z, -Y), a proper rotation.
 */
import type { OrbitElements, Vec3 } from "./types";

const TWO_PI = Math.PI * 2;

/** Orbital period of the Earth in simulation seconds. */
export const EARTH_PERIOD = 80;

/** Scene distance of a real distance in AU: logarithmic, so the outer planets stay in reach. */
export function compressAu(au: number): number {
  return 46 + 80 * Math.log10(au / 0.387);
}

/** Kepler's third law on the real semi-major axis, scaled so that one year is 80 s. */
export function periodSeconds(au: number): number {
  return EARTH_PERIOD * au ** 1.5;
}

/** Eccentric anomaly E with E - e sin E = M, by Newton iteration from Danby's starting value. */
export function solveKepler(meanAnomaly: number, e: number): number {
  const m = meanAnomaly - TWO_PI * Math.round(meanAnomaly / TWO_PI);
  const sinM = Math.sin(m);
  let big = m + 0.85 * e * (sinM > 0 ? 1 : sinM < 0 ? -1 : 0);
  for (let i = 0; i < 50; i++) {
    const f = big - e * Math.sin(big) - m;
    const step = f / (1 - e * Math.cos(big));
    big -= step;
    if (Math.abs(step) < 1e-14) break;
  }
  return big + (meanAnomaly - m);
}

/** Perifocal unit vectors P (towards perihelion) and Q in scene coordinates, plus constants. */
interface OrbitBasis {
  px: number;
  py: number;
  pz: number;
  qx: number;
  qy: number;
  qz: number;
  /** Semi-minor axis. */
  b: number;
  /** Mean motion in rad/s. */
  n: number;
}

/** Elements are treated as immutable: the basis is computed once per elements object. */
const bases = new WeakMap<OrbitElements, OrbitBasis>();

function basisOf(el: OrbitElements): OrbitBasis {
  const cached = bases.get(el);
  if (cached !== undefined) return cached;
  const cO = Math.cos(el.node);
  const sO = Math.sin(el.node);
  const cw = Math.cos(el.peri);
  const sw = Math.sin(el.peri);
  const ci = Math.cos(el.inc);
  const si = Math.sin(el.inc);
  // Ecliptic components of P and Q.
  const pX = cO * cw - sO * sw * ci;
  const pY = sO * cw + cO * sw * ci;
  const pZ = sw * si;
  const qX = -cO * sw - sO * cw * ci;
  const qY = -sO * sw + cO * cw * ci;
  const qZ = cw * si;
  const basis: OrbitBasis = {
    px: pX,
    py: pZ,
    pz: -pY,
    qx: qX,
    qy: qZ,
    qz: -qY,
    b: el.a * Math.sqrt(1 - el.e * el.e),
    n: TWO_PI / el.period,
  };
  bases.set(el, basis);
  return basis;
}

function eccentricAnomalyAt(el: OrbitElements, t: number): number {
  const phase = t / el.period;
  const frac = phase - Math.floor(phase);
  return solveKepler(el.m0 + TWO_PI * frac, el.e);
}

/** Position on the orbit at time t (seconds), relative to the focus at the origin. */
export function orbitPosition(el: OrbitElements, t: number, out: Vec3): Vec3 {
  const basis = basisOf(el);
  const big = eccentricAnomalyAt(el, t);
  const x = el.a * (Math.cos(big) - el.e);
  const y = basis.b * Math.sin(big);
  out.x = basis.px * x + basis.qx * y;
  out.y = basis.py * x + basis.qy * y;
  out.z = basis.pz * x + basis.qz * y;
  return out;
}

/** Velocity on the orbit at time t, the exact time derivative of `orbitPosition`. */
export function orbitVelocity(el: OrbitElements, t: number, out: Vec3): Vec3 {
  const basis = basisOf(el);
  const big = eccentricAnomalyAt(el, t);
  const cosE = Math.cos(big);
  const rate = basis.n / (1 - el.e * cosE);
  const vx = -el.a * Math.sin(big) * rate;
  const vy = basis.b * cosE * rate;
  out.x = basis.px * vx + basis.qx * vy;
  out.y = basis.py * vx + basis.qy * vy;
  out.z = basis.pz * vx + basis.qz * vy;
  return out;
}
