/**
 * The mountain as it stands in the last picture. The real one is long and narrow; for the picture
 * it unfolds: drawn out to the sides, a little steeper, one broad round slope under one summit.
 * The same formula is written twice, for the graphics card and for whatever has to stand on it.
 */
import { Vector3 } from "three";
import { LIFT } from "../sim/map";

/** Metres: the summit and the lodge along z, how high the summit stands and how much it falls */
/** The lodge on the mountain itself: the way down is drawn half as long as it is */
const FOOT = LIFT.bottom[1] - 8;

export const HILL = {
  summit: 8,
  lodge: -640,
  top: 300,
  drop: 292,
  /** How round the summit is, how steeply it falls away behind */
  round: 0.07,
  back: 1.5,
  /** From here on it runs out, by so much flatter */
  run: 0.92,
  flat: 0.8,
  /** How much the shoulders hang at the summit's height and at the lodge's */
  hang: [2.3e-4, 0.35e-4],
  /** Beyond the ends the ground is drawn out, so that it fills the sheet */
  behind: 4,
  before: 3.2,
} as const;

const LONG = HILL.summit - HILL.lodge;
const SHORT = LONG / (HILL.summit - FOOT);
/** From 0 up, rounded over a width of `e` */
const soft = (x: number, e: number): number => 0.5 * (x + Math.sqrt(x * x + e * e));

/** Metres along z in the picture for a place on the mountain */
export function hillZ(z: number): number {
  if (z > HILL.summit) return HILL.summit + (z - HILL.summit) * HILL.behind;
  if (z < FOOT) return HILL.lodge + (z - FOOT) * HILL.before;
  return HILL.summit + (z - HILL.summit) * SHORT;
}

/** The snow's height in the picture */
export function hillY(x: number, z: number): number {
  const v = (HILL.summit - z) / LONG;
  const down = soft(v, HILL.round) - HILL.flat * soft(v - HILL.run, 0.05);
  const behind = HILL.back * soft(-v, HILL.round);
  const u = Math.min(1, Math.max(0, v));
  const hang = HILL.hang[0] + (HILL.hang[1] - HILL.hang[0]) * Math.sqrt(u);
  const folds =
    9 * Math.sin(x * 0.0085 + z * 0.004 + 0.6) + 5 * Math.sin(x * 0.019 - z * 0.013 + 4.1);
  const calm = Math.min(1, (x / 160) ** 2);
  return HILL.top - HILL.drop * (down + behind) - hang * x * x + folds * calm;
}

/** The same for the vertex shaders; `uMorph` 0 is the mountain, 1 the picture */
export const UNFOLD = /* glsl */ `
uniform float uMorph, uSpread;
float softly(float x, float e) { return 0.5 * (x + sqrt(x * x + e * e)); }
float hillY(vec2 p) {
  float v = (${HILL.summit.toFixed(1)} - p.y) / ${LONG.toFixed(1)};
  float down = softly(v, ${HILL.round.toFixed(3)}) - ${HILL.flat.toFixed(3)} * softly(v - ${HILL.run.toFixed(3)}, 0.05);
  float behind = ${HILL.back.toFixed(3)} * softly(-v, ${HILL.round.toFixed(3)});
  float hang = mix(${HILL.hang[0].toExponential(3)}, ${HILL.hang[1].toExponential(3)}, sqrt(clamp(v, 0.0, 1.0)));
  float folds = 9.0 * sin(p.x * 0.0085 + p.y * 0.004 + 0.6) + 5.0 * sin(p.x * 0.019 - p.y * 0.013 + 4.1);
  float calm = min(1.0, p.x * p.x / 25600.0);
  return ${HILL.top.toFixed(1)} - ${HILL.drop.toFixed(1)} * (down + behind) - hang * p.x * p.x + folds * calm;
}
void unfold(inout vec3 p, inout vec3 n) {
  if (uMorph <= 0.0) return;
  float z = p.z > ${HILL.summit.toFixed(1)} ? ${HILL.summit.toFixed(1)} + (p.z - ${HILL.summit.toFixed(1)}) * ${HILL.behind.toFixed(1)}
    : (p.z < ${FOOT.toFixed(1)} ? ${HILL.lodge.toFixed(1)} + (p.z - ${FOOT.toFixed(1)}) * ${HILL.before.toFixed(1)}
      : ${HILL.summit.toFixed(1)} + (p.z - ${HILL.summit.toFixed(1)}) * ${SHORT.toFixed(5)});
  vec2 q = vec2(p.x * uSpread, z);
  vec3 to = vec3(hillY(q - vec2(4.0, 0.0)) - hillY(q + vec2(4.0, 0.0)), 8.0,
    hillY(q - vec2(0.0, 4.0)) - hillY(q + vec2(0.0, 4.0)));
  p = mix(p, vec3(q.x, hillY(q), q.y), uMorph);
  n = normalize(mix(n, normalize(to), uMorph));
}
`;

/** How the picture is cut: where the eye stands and how far it sees, for a sheet of any shape */
export class Frame {
  readonly eye: Vector3;
  readonly pitch: number;
  /** Degrees from the lower edge to the upper */
  readonly fov: number;
  readonly spread: number;
  private readonly tan: number;

  /**
   * `foot`: the share of the height at the lower edge that is kept free for buttons;
   * the summit's snow comes to lie at `top` of the height, the lodge's at `low`
   */
  constructor(
    readonly aspect: number,
    foot = 0,
    top = aspect < 1 ? 0.17 : 0.125,
    low = 0.9,
  ) {
    this.eye = new Vector3(0, 236, -1190);
    const at = (z: number): number =>
      Math.atan2(hillY(0, z) - this.eye.y, z - this.eye.z);
    const [high, deep] = [at(HILL.summit), at(HILL.lodge)];
    // The two angles have to come to lie at two given heights of the sheet
    const [a, b] = [1 - 2 * top, 1 - 2 * (low - foot)];
    let pitch = (high + deep) / 2;
    let tan = 0.3;
    for (let i = 0; i < 40; i++) {
      tan = (Math.tan(high - pitch) - Math.tan(deep - pitch)) / (a - b);
      pitch += Math.atan(Math.tan(high - pitch) - a * tan) * 0.7;
    }
    this.pitch = pitch;
    this.tan = tan;
    this.fov = (2 * Math.atan(tan) * 180) / Math.PI;
    // The ground has to reach beyond both sides, up at the summit too
    this.spread = Math.max(4.6, (this.half(HILL.summit) * 1.22) / 150);
  }

  /** Metres from the eye along the way it looks */
  private depth(y: number, z: number): number {
    return (z - this.eye.z) * Math.cos(this.pitch) + (y - this.eye.y) * Math.sin(this.pitch);
  }

  /** Half the sheet's width in metres, at a place of the slope */
  half(z: number): number {
    return this.depth(hillY(0, z), z) * this.tan * this.aspect;
  }

  /** The sheet's height in metres, at a place of the slope */
  high(z: number): number {
    return this.depth(hillY(0, z), z) * this.tan * 2;
  }

  /**
   * A place on the slope: `u` from the left edge of the sheet (-1) to the right (1), `v` from the
   * summit (0) to the lodge (1). One looks up the hill, so the right of the sheet is toward -x
   */
  place(u: number, v: number): Vector3 {
    const z = HILL.summit - v * LONG;
    const x = -u * this.half(z);
    return new Vector3(x, hillY(x, z), z);
  }

  /** Where a point comes to lie on the sheet, 0 … 1 from the upper left */
  project(p: { x: number; y: number; z: number }): [number, number] {
    const deep = this.depth(p.y, p.z);
    const up = (p.y - this.eye.y) * Math.cos(this.pitch) - (p.z - this.eye.z) * Math.sin(this.pitch);
    return [0.5 - p.x / (2 * deep * this.tan * this.aspect), 0.5 - up / (2 * deep * this.tan)];
  }

  /** The place on the slope that lies at `u` and at a height of the sheet, 0 at the top */
  at(u: number, y: number): number {
    let [low, high] = [0, 1.25];
    for (let i = 0; i < 22; i++) {
      const v = (low + high) / 2;
      if (this.project(this.place(u, v))[1] < y) low = v;
      else high = v;
    }
    return (low + high) / 2;
  }

  /** The way into the picture through a place on the sheet */
  ray(x: number, y: number): Vector3 {
    const [right, up] = [(2 * x - 1) * this.tan * this.aspect, (1 - 2 * y) * this.tan];
    const [c, s] = [Math.cos(this.pitch), Math.sin(this.pitch)];
    return new Vector3(-right, s + up * c, c - up * s).normalize();
  }
}

/** A place on the mountain's snow while it unfolds: `m` 0 as it is, 1 as in the picture */
export function unfolded(
  out: Vector3,
  m: number,
  spread: number,
  x: number,
  y: number,
  z: number,
): Vector3 {
  if (m <= 0) return out.set(x, y, z);
  const [tx, tz] = [x * spread, hillZ(z)];
  const ty = hillY(tx, tz);
  return out.set(x + (tx - x) * m, y + (ty - y) * m, z + (tz - z) * m);
}
