/**
 * One step of a thrown ball. `World.step` and `predictFlight` both advance a flying ball with
 * `stepBallFlight` and nothing else, so a prediction and the real flight agree bit for bit.
 */
import {
  ballRadiusOf,
  BODIES,
  BODY_COUNT,
  bodyPosition,
  bodyVelocity,
  DT,
  gravityAt,
  type GravityField,
} from "./system";
import { TUNING } from "./tuning";
import type { CourtDef, HoopCrossing, Vec3 } from "./types";

/** What happened during one flight step. */
export interface FlightStepResult {
  /** First planet the ball bounced off, 0 for none. */
  bounceBody: number;
  /** Normal speed of that impact, relative to the planet. */
  bounceSpeed: number;
  rim: boolean;
  /** Normal speed of the rim impact. */
  rimSpeed: number;
  /** The centre passed the plane of the hoop within radius + tube; `crossing` holds the details. */
  crossed: boolean;
  /** The centre passed the infinite plane of the hoop from the front, at any distance. */
  planeFrontal: boolean;
  /** Valid when `crossed` or `planeFrontal`. */
  crossing: HoopCrossing;
  /** The centre entered the sun. */
  burn: boolean;
  /** The ball is beyond the far limit. */
  far: boolean;
}

export function createCrossing(): HoopCrossing {
  return {
    step: 0,
    frac: 0,
    time: 0,
    pos: { x: 0, y: 0, z: 0 },
    vel: { x: 0, y: 0, z: 0 },
    offset: 0,
    frontal: false,
    scored: false,
  };
}

export function cloneCrossing(c: HoopCrossing): HoopCrossing {
  return { ...c, pos: { ...c.pos }, vel: { ...c.vel } };
}

export function createFlightResult(): FlightStepResult {
  return {
    bounceBody: 0,
    bounceSpeed: 0,
    rim: false,
    rimSpeed: 0,
    crossed: false,
    planeFrontal: false,
    crossing: createCrossing(),
    burn: false,
    far: false,
  };
}

const acc: Vec3 = { x: 0, y: 0, z: 0 };
const pOld: Vec3 = { x: 0, y: 0, z: 0 };
const vOld: Vec3 = { x: 0, y: 0, z: 0 };
const bodyP: Vec3 = { x: 0, y: 0, z: 0 };
const bodyV: Vec3 = { x: 0, y: 0, z: 0 };
const rimAt: Vec3 = { x: 0, y: 0, z: 0 };

/**
 * Where the centre of the hoop is at simulation time `t`: it only moves on a court that swings
 * or on a planet it rides.
 */
export function hoopCenterAt(court: CourtDef, t: number, out: Vec3): Vec3 {
  const c = court.center;
  const swing = court.swing;
  if (court.rides !== undefined) bodyPosition(court.rides, t, out);
  else {
    out.x = 0;
    out.y = 0;
    out.z = 0;
  }
  const k = swing ? swing.reach * Math.sin((2 * Math.PI * t) / swing.period) : 0;
  out.x += c.x + (swing ? swing.along.x * k : 0);
  out.y += c.y + (swing ? swing.along.y * k : 0);
  out.z += c.z + (swing ? swing.along.z * k : 0);
  return out;
}

/** 1 while gravity pulls and -1 while it pushes, at the start of world step `step`. */
export function gravitySign(court: CourtDef, step: number): number {
  const every = court.flipSteps;
  return every && Math.floor(step / every) % 2 === 1 ? -1 : 1;
}

/**
 * Velocity Verlet over one fixed step, from t = step * DT to (step + 1) * DT, in place.
 * Acceleration is evaluated at both ends of the step; nothing is carried between steps, so the
 * state is just p and v. `sign0` and `sign1` scale the field at the two ends: -1 turns the pull
 * into a push.
 */
export function verletStep(
  p: Vec3,
  v: Vec3,
  step: number,
  skipBody: number,
  field: GravityField,
  sign0 = 1,
  sign1 = 1,
): void {
  const half0 = 0.5 * DT * sign0;
  const half1 = 0.5 * DT * sign1;
  field(p, step * DT, skipBody, acc);
  v.x += acc.x * half0;
  v.y += acc.y * half0;
  v.z += acc.z * half0;
  p.x += v.x * DT;
  p.y += v.y * DT;
  p.z += v.z * DT;
  field(p, (step + 1) * DT, skipBody, acc);
  v.x += acc.x * half1;
  v.y += acc.y * half1;
  v.z += acc.z * half1;
}

/** Pushes the ball out of every planet but its own and reflects it off them. */
function collidePlanets(p: Vec3, v: Vec3, t: number, body: number, out: FlightStepResult): void {
  const br = ballRadiusOf(body);
  const e = TUNING.planetRestitution;
  for (let i = 1; i < BODY_COUNT; i++) {
    if (i === body) continue;
    bodyPosition(i, t, bodyP);
    const dx = p.x - bodyP.x;
    const dy = p.y - bodyP.y;
    const dz = p.z - bodyP.z;
    const reach = BODIES[i].radius + br;
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= reach * reach) continue;
    const d = Math.sqrt(d2);
    const mx = d > 0 ? dx / d : 0;
    const my = d > 0 ? dy / d : 1;
    const mz = d > 0 ? dz / d : 0;
    p.x = bodyP.x + mx * reach;
    p.y = bodyP.y + my * reach;
    p.z = bodyP.z + mz * reach;
    bodyVelocity(i, t, bodyV);
    const vn = (v.x - bodyV.x) * mx + (v.y - bodyV.y) * my + (v.z - bodyV.z) * mz;
    if (vn >= 0) continue;
    const k = (1 + e) * vn;
    v.x -= k * mx;
    v.y -= k * my;
    v.z -= k * mz;
    if (out.bounceBody === 0) {
      out.bounceBody = i;
      out.bounceSpeed = -vn;
    }
  }
}

/**
 * Treats the rim as a torus (ring radius `hoop.radius`, tube `hoop.tube`) round `c` and
 * reflects off it. A rim that moves is taken as standing still for the bounce.
 */
function collideRim(p: Vec3, v: Vec3, hoop: CourtDef, c: Vec3, br: number,
  out: FlightStepResult): void {
  const n = hoop.normal;
  const reach = hoop.tube + br;
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const dz = p.z - c.z;
  const h = dx * n.x + dy * n.y + dz * n.z;
  if (h >= reach || h <= -reach) return;
  const qx = dx - n.x * h;
  const qy = dy - n.y * h;
  const qz = dz - n.z * h;
  const q = Math.sqrt(qx * qx + qy * qy + qz * qz);
  if (q < 1e-9) return;
  const s = hoop.radius / q;
  const kx = qx * s;
  const ky = qy * s;
  const kz = qz * s;
  const wx = dx - kx;
  const wy = dy - ky;
  const wz = dz - kz;
  const w = Math.sqrt(wx * wx + wy * wy + wz * wz);
  if (w >= reach || w === 0) return;
  const mx = wx / w;
  const my = wy / w;
  const mz = wz / w;
  p.x = c.x + kx + mx * reach;
  p.y = c.y + ky + my * reach;
  p.z = c.z + kz + mz * reach;
  const vn = v.x * mx + v.y * my + v.z * mz;
  if (vn >= 0) return;
  const k = (1 + TUNING.rimRestitution) * vn;
  v.x -= k * mx;
  v.y -= k * my;
  v.z -= k * mz;
  out.rim = true;
  out.rimSpeed = -vn;
}

/** Fills `out.crossing` when the segment pOld -> p passes the plane of the hoop. */
function detectCrossing(p: Vec3, v: Vec3, step: number, hoop: CourtDef, br: number,
  out: FlightStepResult): void {
  // A hoop that swings stays in its own plane, so the plane is where the resting centre has it;
  // the plane of a hoop that rides a planet goes along with the planet
  let c = hoop.center;
  const n = hoop.normal;
  const riding = hoop.rides !== undefined;
  const c0 = riding ? hoopCenterAt(hoop, step * DT, rimAt) : c;
  const s0 = (pOld.x - c0.x) * n.x + (pOld.y - c0.y) * n.y + (pOld.z - c0.z) * n.z;
  const c1 = riding ? hoopCenterAt(hoop, (step + 1) * DT, rimAt) : c;
  const s1 = (p.x - c1.x) * n.x + (p.y - c1.y) * n.y + (p.z - c1.z) * n.z;
  if (s0 > 0 === s1 > 0) return;
  const frac = s0 / (s0 - s1);
  const x = out.crossing;
  x.pos.x = pOld.x + (p.x - pOld.x) * frac;
  x.pos.y = pOld.y + (p.y - pOld.y) * frac;
  x.pos.z = pOld.z + (p.z - pOld.z) * frac;
  x.vel.x = vOld.x + (v.x - vOld.x) * frac;
  x.vel.y = vOld.y + (v.y - vOld.y) * frac;
  x.vel.z = vOld.z + (v.z - vOld.z) * frac;
  if (hoop.swing || riding) c = hoopCenterAt(hoop, (step + frac) * DT, rimAt);
  const ox = x.pos.x - c.x;
  const oy = x.pos.y - c.y;
  const oz = x.pos.z - c.z;
  x.step = step;
  x.frac = frac;
  x.time = (step + frac) * DT;
  x.offset = Math.sqrt(ox * ox + oy * oy + oz * oz);
  x.frontal = s0 > 0;
  x.scored = x.frontal && x.offset < hoop.radius - br;
  out.crossed = x.offset < hoop.radius + hoop.tube;
  out.planeFrontal = x.frontal;
}

/**
 * Advances a flying ball by one step in place: Verlet in the field of the sun and every planet
 * but its own body, then bounces off planets, then off the rim, then the hoop-plane crossing test
 * on the segment travelled, then the sun and far-limit checks. `step` is the world step index at
 * the start of the step.
 */
export function stepBallFlight(
  p: Vec3,
  v: Vec3,
  step: number,
  body: number,
  hoop: CourtDef,
  out: FlightStepResult,
): FlightStepResult {
  out.bounceBody = 0;
  out.bounceSpeed = 0;
  out.rim = false;
  out.rimSpeed = 0;
  out.crossed = false;
  out.planeFrontal = false;
  out.burn = false;
  out.far = false;
  pOld.x = p.x;
  pOld.y = p.y;
  pOld.z = p.z;
  vOld.x = v.x;
  vOld.y = v.y;
  vOld.z = v.z;
  verletStep(p, v, step, body, gravityAt, gravitySign(hoop, step), gravitySign(hoop, step + 1));
  const br = ballRadiusOf(body);
  collidePlanets(p, v, (step + 1) * DT, body, out);
  collideRim(p, v, hoop, hoopCenterAt(hoop, (step + 1) * DT, rimAt), br, out);
  detectCrossing(p, v, step, hoop, br, out);
  const r2 = p.x * p.x + p.y * p.y + p.z * p.z;
  const sun = BODIES[0].radius;
  out.burn = r2 < sun * sun;
  out.far = r2 > TUNING.farLimit * TUNING.farLimit;
  return out;
}
