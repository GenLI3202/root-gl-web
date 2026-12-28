/**
 * The front of the jacket lies on the thighs. The jacket is one stiff part, so it is bent here, corner
 * by corner: straight down as far as the lap, and from there on along the thigh, a finger's breadth
 * over it, whichever way the thigh goes. Its two halves each follow their own. The same rule stands
 * here twice, for the graphics card and for the tests.
 *
 * Everything is in the jacket's own axes, in metres: x to the left, y up from the hips, z ahead.
 */
import type { Pose } from "../body/rider";
import { along, cross, dot, flat, norm, sub } from "../body/vec";
import type { V3 } from "../body/vec";

const LAP = {
  /** Half the jacket's breadth, and how far ahead its front is */
  half: 0.243,
  wall: 0.137,
  /** How far over the middle of a thigh the cloth lies; nothing of it comes nearer than `clear`, so
   *  far down the thigh */
  over: 0.146,
  clear: 0.143,
  long: 0.42,
  /** From the spine to a hip, and how much further out the middle of the wide leg lies */
  hip: 0.09,
  out: 0.012,
  /** From the jacket's back to its front it takes part more and more */
  front: 0.09,
  /** Between the thighs one half goes over into the other */
  between: 0.07,
  /** So much of the chest over the lap gives way with it, and so quickly it bends */
  chest: 0.14,
  bend: 0.05,
  /** Never bent further than this nor turned further aside, radians; a thigh that hangs is not aside */
  most: 1.9,
  aside: 1.05,
  /** Over thighs drawn up higher than square, as one sits, it rides up to the lap itself: from here to
   *  there, radians */
  rides: [1.64, 1.72],
  hangs: [0.08, 0.35],
  /** The way the cloth is lifted between the thighs: up and ahead */
  lift: [0.6, 0.8],
} as const;

/** The way a thigh goes from the hip, and how far before the middle of the body its hip is */
export interface Thigh {
  way: V3;
  ahead: number;
}

/** Both thighs as the jacket has them */
export function thighsOf(P: Pose): { L: Thigh; R: Thigh } {
  const up = norm(sub(P.sc, P.pel));
  const front = flat(cross(norm(sub(P.L.sh, P.R.sh)), up), up);
  const side = cross(up, front);
  const own = (v: V3): V3 => ({ x: dot(v, side), y: dot(v, up), z: dot(v, front) });
  const thigh = ({ hip, knee }: Pose["L"]): Thigh => ({ way: own(norm(sub(knee, hip))), ahead: own(sub(hip, P.pel)).z * 0.01 });
  return { L: thigh(P.L), R: thigh(P.R) };
}

const n = (value: number): string => value.toFixed(5);

/** `lain(p, a, b, …)`: moves a corner of the jacket and turns two directions there with the cloth */
export const LAIN = /* glsl */ `
vec3 hipOf(vec4 thigh, float side) {
  return vec3(side * (sqrt(max(${n(LAP.hip * LAP.hip)} - thigh.w * thigh.w, 0.0)) + ${n(LAP.out)}), 0.0, thigh.w);
}
// So far along the way "up" a place has to go to be off the thigh
float offThigh(vec3 p, vec3 up, vec3 way, vec3 hip) {
  vec3 r = p - hip;
  float along = dot(r, way);
  vec3 v = r - way * clamp(along, 0.0, ${n(LAP.long)});
  float deep = dot(v, v) - ${n(LAP.clear * LAP.clear)};
  if (deep >= 0.0) return 0.0;
  vec3 k = along > 0.0 && along < ${n(LAP.long)} ? up - way * dot(up, way) : up;
  float kk = max(dot(k, k), 0.05), vk = dot(v, k);
  return (sqrt(max(vk * vk - kk * deep, 0.0)) - vk) / kk;
}
void onThigh(inout vec3 p, inout vec3 a, inout vec3 b, vec4 thigh, float side) {
  float level = length(thigh.xz);
  float aside = clamp(atan(thigh.x, max(thigh.z, 0.0) + 0.001), -${n(LAP.aside)}, ${n(LAP.aside)}) * smoothstep(${n(LAP.hangs[0])}, ${n(LAP.hangs[1])}, level);
  // Turned so that the thigh goes straight ahead
  float c = cos(aside), s = sin(aside);
  mat2 there = mat2(c, s, -s, c), back = mat2(c, -s, s, c);
  vec3 q = p, way = thigh.xyz, hip = hipOf(thigh, side);
  q.xz = there * q.xz; way.xz = there * way.xz; hip.xz = there * hip.xz; a.xz = there * a.xz; b.xz = there * b.xz;
  float front = smoothstep(0.0, ${n(LAP.front)}, max(p.z, q.z));
  float high = atan(way.z, -way.y), angle = clamp(high, 0.0, ${n(LAP.most)});
  float own = length(vec2(${n(LAP.half)} * s, ${n(LAP.wall)} * c));
  float rides = smoothstep(${n(LAP.rides[0])}, ${n(LAP.rides[1])}, high);
  float wall = mix(max(${n(LAP.clear)} + hip.z, own), own, rides);
  float lap = ${n(LAP.over)} * tan(angle * 0.5);
  float down = lap - q.y;
  if (down > 0.0) down *= 1.0 - rides;
  float turn = angle * clamp(down / ${n(LAP.bend)}, 0.0, 1.0);
  float o = q.z - own;
  vec3 to = down > 0.0
    ? vec3(q.x, lap - down * cos(angle) + o * sin(turn), wall + down * sin(angle) + o * cos(turn))
    : q + vec3(0.0, 0.0, (wall - own) * smoothstep(-${n(LAP.chest)}, 0.0, down));
  // Whatever is still too near the thigh goes off it, square to it
  vec3 off = vec3(0.0, sin(angle), cos(angle));
  to += off * offThigh(to, off, way, hip);
  q = mix(q, to, front);
  turn *= front;
  mat2 bent = mat2(cos(turn), -sin(turn), sin(turn), cos(turn));
  a.yz = bent * a.yz; b.yz = bent * b.yz;
  a.xz = back * a.xz; b.xz = back * b.xz; q.xz = back * q.xz;
  p = q;
}
void lain(inout vec3 p, inout vec3 a, inout vec3 b, vec4 left, vec4 right) {
  vec3 q = p, c = a, d = b;
  float whose = smoothstep(-${n(LAP.between)}, ${n(LAP.between)}, p.x);
  onThigh(p, a, b, left, 1.0);
  onThigh(q, c, d, right, -1.0);
  p = mix(q, p, whose); a = mix(c, a, whose); b = mix(d, b, whose);
  // In the middle, where both halves meet, the higher thigh counts
  float middle = 4.0 * whose * (1.0 - whose) * smoothstep(0.0, ${n(LAP.front)}, p.z);
  vec3 up = vec3(0.0, ${n(LAP.lift[0])}, ${n(LAP.lift[1])});
  p += up * middle * max(offThigh(p, up, left.xyz, hipOf(left, 1.0)), offThigh(p, up, right.xyz, hipOf(right, -1.0)));
}
`;

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const smooth = (lo: number, hi: number, v: number): number => {
  const t = clamp((v - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
};
const { sin, cos } = Math;

const hipOf = ({ ahead }: Thigh, side: 1 | -1): V3 => ({ x: side * (Math.sqrt(Math.max(LAP.hip ** 2 - ahead ** 2, 0)) + LAP.out), y: 0, z: ahead });

function offThigh(p: V3, up: V3, way: V3, hip: V3): number {
  const r = sub(p, hip);
  const far = dot(r, way);
  const v = along(r, way, -clamp(far, 0, LAP.long));
  const deep = dot(v, v) - LAP.clear ** 2;
  if (deep >= 0) return 0;
  const k = far > 0 && far < LAP.long ? along(up, way, -dot(up, way)) : up;
  const [kk, vk] = [Math.max(dot(k, k), 0.05), dot(v, k)];
  return (Math.sqrt(Math.max(vk * vk - kk * deep, 0)) - vk) / kk;
}

function onThigh(p: V3, thigh: Thigh, side: 1 | -1): V3 {
  const { x, z } = thigh.way;
  const aside = clamp(Math.atan2(x, Math.max(z, 0) + 0.001), -LAP.aside, LAP.aside) * smooth(...LAP.hangs, Math.hypot(x, z));
  const [c, s] = [cos(aside), sin(aside)];
  const there = (v: V3): V3 => ({ x: c * v.x - s * v.z, y: v.y, z: s * v.x + c * v.z });
  const [q, way, hip] = [p, thigh.way, hipOf(thigh, side)].map(there);
  const front = smooth(0, LAP.front, Math.max(p.z, q.z));
  const high = Math.atan2(way.z, -way.y);
  const angle = clamp(high, 0, LAP.most);
  const own = Math.hypot(LAP.half * s, LAP.wall * c);
  const rides = smooth(...LAP.rides, high);
  const wall = mix(Math.max(LAP.clear + hip.z, own), own, rides);
  const lap = LAP.over * Math.tan(angle * 0.5);
  const down = (lap - q.y) * (q.y < lap ? 1 - rides : 1);
  const turn = angle * clamp(down / LAP.bend, 0, 1);
  const o = q.z - own;
  const bent = down > 0
    ? { x: q.x, y: lap - down * cos(angle) + o * sin(turn), z: wall + down * sin(angle) + o * cos(turn) }
    : { ...q, z: q.z + (wall - own) * smooth(-LAP.chest, 0, down) };
  const off = { x: 0, y: sin(angle), z: cos(angle) };
  const to = along(bent, off, offThigh(bent, off, way, hip));
  const m = { x: mix(q.x, to.x, front), y: mix(q.y, to.y, front), z: mix(q.z, to.z, front) };
  return { x: c * m.x + s * m.z, y: m.y, z: -s * m.x + c * m.z };
}

/** Where a corner of the jacket goes, as the graphics card has it */
export function lain(p: V3, { L, R }: { L: Thigh; R: Thigh }): V3 {
  const [l, r] = [onThigh(p, L, 1), onThigh(p, R, -1)];
  const whose = smooth(-LAP.between, LAP.between, p.x);
  const at = { x: mix(r.x, l.x, whose), y: mix(r.y, l.y, whose), z: mix(r.z, l.z, whose) };
  const up = { x: 0, y: LAP.lift[0], z: LAP.lift[1] };
  const middle = 4 * whose * (1 - whose) * smooth(0, LAP.front, at.z);
  return along(at, up, middle * Math.max(offThigh(at, up, L.way, hipOf(L, 1)), offThigh(at, up, R.way, hipOf(R, -1))));
}
