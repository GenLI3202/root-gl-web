/**
 * The white stag: one skin over the bones of `body/stag.ts`, lofted here from cross sections and bent
 * in the vertex shader. The body is left white; lilac pencil along its forms and a blue-violet
 * contour hold it against the snow. Metres; the nose points along +x, y is up, z to its right.
 */
import {
  AlwaysStencilFunc,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  EqualStencilFunc,
  GLSL3,
  Group,
  IncrementStencilOp,
  Matrix4,
  Mesh,
  RawShaderMaterial,
  ReplaceStencilOp,
  Vector3,
} from "three";
import type { Ground } from "../sim/mountain";
import { LEG_ORDER, REST, STAG, TRUNK, TRUNK_BONES, pose } from "../body/stag";
import type { Stance } from "../body/stag";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";
import { DEER_PAINT, channels } from "./tones";

type P3 = readonly [number, number, number];
const [MIDDLE, PELVIS, CHEST, NECK, NAPE, HEAD, TAIL] = TRUNK_BONES.map((_, i) => i);

/** One cross section: its middle, half its height and width, the bone it hangs on, and the next */
interface Cut {
  at: P3;
  high: number;
  wide: number;
  bone: number;
  /** Another bone that holds it too, and how much */
  also?: number;
  share?: number;
}

/** The two bones that hold a cut most, on the way from one cut to the next */
function held(a: Cut, b: Cut, t: number): Pick<Cut, "bone" | "also" | "share"> {
  const most = new Map<number, number>();
  const add = (bone: number, much: number): void => void most.set(bone, (most.get(bone) ?? 0) + much);
  for (const [cut, much] of [[a, 1 - t], [b, t]] as const) {
    add(cut.bone, much * (1 - (cut.share ?? 0)));
    add(cut.also ?? cut.bone, much * (cut.share ?? 0));
  }
  const [one, two] = [...most].sort((p, q) => q[1] - p[1]);
  return { bone: one[0], also: two?.[0], share: two ? two[1] / (one[1] + two[1]) : 0 };
}

/** `fine` cuts for every one given, on a smooth line through them all */
function smooth(cuts: readonly Cut[], fine: number): Cut[] {
  const at = (i: number): Cut => cuts[Math.min(cuts.length - 1, Math.max(0, i))];
  const out: Cut[] = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const four = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < fine; k++) {
      const t = k / fine;
      const line = (of: (c: Cut) => number): number => {
        const [a, b, c, d] = four.map(of);
        const bow = (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3;
        return b + 0.5 * ((c - a) * t + bow);
      };
      const place = [0, 1, 2].map((n) => line((c) => c.at[n])) as unknown as P3;
      out.push({
        at: place,
        high: Math.max(0.002, line((c) => c.high)),
        wide: Math.max(0.002, line((c) => c.wide)),
        ...held(four[1], four[2], t),
      });
    }
  }
  return [...out, cuts[cuts.length - 1]];
}

class Shape {
  readonly position: number[] = [];
  readonly color: number[] = [];
  readonly bone: number[] = [];
  readonly index: number[] = [];

  /** A skin round cross sections, closed at both ends; `round` corners to each */
  loft(rows: readonly Cut[], paint: string, round = 10, fine = 3): void {
    const cuts = fine > 1 ? smooth(rows, fine) : rows;
    const first = this.position.length / 3;
    const [r, g, b] = channels(paint);
    cuts.forEach((cut, i) => {
      const before = new Vector3(...cuts[Math.max(0, i - 1)].at);
      const way = new Vector3(...cuts[Math.min(cuts.length - 1, i + 1)].at).sub(before).normalize();
      const side = Math.abs(way.z) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 0, 1);
      const up = new Vector3().crossVectors(side, way).normalize();
      side.crossVectors(way, up).normalize();
      for (let k = 0; k < round; k++) {
        const a = (k / round) * Math.PI * 2;
        const p = new Vector3(...cut.at)
          .addScaledVector(up, Math.cos(a) * cut.high)
          .addScaledVector(side, Math.sin(a) * cut.wide);
        this.position.push(p.x, p.y, p.z);
        this.color.push(r, g, b);
        this.bone.push(cut.bone, cut.also ?? cut.bone, cut.share ?? 0);
      }
    });
    for (let i = 0; i + 1 < cuts.length; i++) {
      for (let k = 0; k < round; k++) {
        const [a, c] = [first + i * round + k, first + i * round + ((k + 1) % round)];
        this.index.push(a, c, a + round, c, c + round, a + round);
      }
    }
    for (const [row, flip] of [
      [first, true],
      [first + (cuts.length - 1) * round, false],
    ] as const) {
      for (let k = 1; k + 1 < round; k++) {
        this.index.push(row, row + (flip ? k + 1 : k), row + (flip ? k : k + 1));
      }
    }
  }

  /** A thin horn along points, thinner toward its tip */
  horn(points: readonly P3[], from: number, to: number, bone: number, paint: string): void {
    const cuts = points.map((at, i) => {
      const r = from + ((to - from) * i) / (points.length - 1);
      return { at, high: r, wide: r, bone };
    });
    this.loft(cuts, paint, 6, 2);
  }

  get count(): number {
    return this.position.length;
  }

  /** Everything since `from` is the head: a little larger, the crown a little lower, on its neck */
  head(from: number): void {
    const [x, y] = TRUNK.head;
    for (let i = from; i < this.position.length; i += 3) {
      const up = this.position[i + 1] - 1.73;
      const crown = Math.max(0, up - 0.09);
      this.position[i] = x + (this.position[i] - 0.8) * 1.1 - crown * 0.42;
      this.position[i + 1] = y + Math.min(up, 0.09) * 1.12 + crown * 0.82;
      this.position[i + 2] *= 1.12;
    }
  }

  done(): BufferGeometry {
    const geometry = new BufferGeometry();
    const put = (name: string, from: number[]): void => {
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(from), 3));
    };
    put("position", this.position);
    put("color", this.color);
    put("bone", this.bone);
    geometry.setIndex(this.index);
    geometry.computeVertexNormals();
    return geometry;
  }
}

function build(): BufferGeometry {
  const shape = new Shape();
  const { fur, horn, dark } = DEER_PAINT;
  type Row = readonly [x: number, y: number, high: number, wide: number, bone: number, also?: number, share?: number];
  const cuts = (rows: readonly Row[], z: (i: number) => number = () => 0): Cut[] =>
    rows.map(([x, y, high, wide, bone, also, share], i) => ({ at: [x, y, z(i)], high, wide, bone, also, share }));
  // Trunk: a deep chest, the belly drawn up before the thighs, a round croup
  shape.loft(
    cuts([
      [-0.745, 1.04, 0.03, 0.03, PELVIS],
      [-0.72, 1.045, 0.1, 0.085, PELVIS],
      [-0.64, 1.035, 0.165, 0.145, PELVIS],
      [-0.52, 1.015, 0.193, 0.175, PELVIS],
      [-0.39, 1.0, 0.185, 0.178, PELVIS, MIDDLE, 0.15],
      [-0.25, 0.99, 0.17, 0.172, PELVIS, MIDDLE, 0.5],
      [-0.1, 0.972, 0.182, 0.182, MIDDLE],
      [0.05, 0.952, 0.21, 0.192, MIDDLE, CHEST, 0.5],
      [0.2, 0.945, 0.25, 0.193, CHEST],
      [0.33, 0.945, 0.272, 0.183, CHEST],
      [0.45, 0.955, 0.25, 0.158, CHEST],
      [0.52, 0.96, 0.195, 0.128, CHEST],
      [0.565, 0.975, 0.115, 0.08, CHEST],
      [0.585, 0.985, 0.03, 0.03, CHEST],
    ]),
    fur,
    20,
  );
  // The neck rises out of the withers in a bow, its mane hanging deep in front
  shape.loft(
    cuts([
      [0.1, 0.99, 0.1, 0.1, CHEST],
      [0.21, 1.0, 0.18, 0.15, CHEST],
      [0.31, 1.02, 0.212, 0.16, CHEST],
      [0.4, 1.055, 0.236, 0.16, CHEST, NECK, 0.3],
      [0.485, 1.115, 0.235, 0.147, CHEST, NECK, 0.7],
      [0.55, 1.195, 0.207, 0.13, NECK],
      [0.595, 1.28, 0.174, 0.114, NECK, NAPE, 0.35],
      [0.63, 1.37, 0.143, 0.101, NECK, NAPE, 0.65],
      [0.662, 1.455, 0.118, 0.091, NAPE],
      [0.695, 1.53, 0.1, 0.083, NAPE, HEAD, 0.4],
      [0.735, 1.59, 0.085, 0.074, NAPE, HEAD, 0.8],
      [0.76, 1.62, 0.03, 0.03, HEAD],
    ]),
    fur,
    16,
  );
  shape.loft(cuts([[-0.69, 1.13, 0.035, 0.04, TAIL], [-0.765, 1.1, 0.046, 0.05, TAIL], [-0.815, 1.02, 0.034, 0.038, TAIL], [-0.83, 0.95, 0.008, 0.01, TAIL]]), fur, 8);
  // Head, ears and crown are drawn round the poll and then set on the neck
  const headed = shape.count;
  shape.loft(
    cuts([
      [0.745, 1.735, 0.03, 0.03, HEAD],
      [0.775, 1.74, 0.072, 0.062, HEAD],
      [0.835, 1.738, 0.086, 0.074, HEAD],
      [0.905, 1.715, 0.078, 0.066, HEAD],
      [0.985, 1.678, 0.056, 0.046, HEAD],
      [1.065, 1.642, 0.043, 0.036, HEAD],
      [1.13, 1.614, 0.037, 0.033, HEAD],
      [1.155, 1.602, 0.03, 0.028, HEAD],
    ]),
    fur,
    14,
  );
  shape.loft(cuts([[1.13, 1.622, 0.032, 0.029, HEAD], [1.168, 1.604, 0.024, 0.025, HEAD], [1.178, 1.599, 0.006, 0.008, HEAD]]), dark, 8);

  for (const side of [1, -1]) {
    const at = (x: number, y: number, z: number): P3 => [x, y, z * side];
    shape.loft(cuts([[0.876, 1.752, 0.004, 0.004, HEAD], [0.893, 1.748, 0.02, 0.008, HEAD], [0.914, 1.74, 0.004, 0.004, HEAD]], () => 0.066 * side), dark, 8);
    // Ears like leaves, turned out and back
    const ear = [0.05, 0.11, 0.185, 0.265];
    shape.loft(cuts([[0.785, 1.775, 0.02, 0.018, HEAD], [0.75, 1.805, 0.045, 0.02, HEAD], [0.705, 1.84, 0.048, 0.016, HEAD], [0.655, 1.87, 0.004, 0.004, HEAD]], (i) => ear[i] * side), fur, 8);
    // The crown: a beam that sweeps back, out and forward again, and six tines
    const beam = [at(0.812, 1.8, 0.038), at(0.79, 1.9, 0.085), at(0.735, 2.04, 0.18), at(0.69, 2.2, 0.275), at(0.695, 2.36, 0.33), at(0.75, 2.5, 0.33), at(0.83, 2.61, 0.29)];
    shape.horn(beam, 0.033, 0.011, HEAD, horn);
    shape.horn([at(0.802, 1.85, 0.06), at(0.885, 1.87, 0.095), at(0.965, 1.93, 0.115), at(1.01, 2.02, 0.11)], 0.022, 0.006, HEAD, horn);
    shape.horn([at(0.765, 1.965, 0.125), at(0.85, 2.0, 0.185), at(0.915, 2.08, 0.215)], 0.02, 0.006, HEAD, horn);
    shape.horn([at(0.69, 2.2, 0.275), at(0.785, 2.25, 0.35), at(0.85, 2.36, 0.375)], 0.02, 0.006, HEAD, horn);
    shape.horn([at(0.7, 2.38, 0.33), at(0.655, 2.52, 0.385), at(0.665, 2.65, 0.4)], 0.018, 0.006, HEAD, horn);
    shape.horn([at(0.75, 2.5, 0.33), at(0.725, 2.64, 0.335), at(0.755, 2.76, 0.315)], 0.017, 0.006, HEAD, horn);
  }

  shape.head(headed);

  // Legs: broad where the muscles are, then only sinew and bone down to a small dark hoof
  LEG_ORDER.forEach(({ end, side }, leg) => {
    const f = TRUNK_BONES.length + leg * 4;
    const near = (list: readonly number[]) => (i: number): number => list[Math.min(i, list.length - 1)] * side;
    if (end === "fore") {
      shape.loft(
        cuts(
          [
            [0.41, 1.13, 0.05, 0.03, CHEST],
            [0.425, 1.06, 0.125, 0.052, CHEST, f, 0.35],
            [0.425, 0.95, 0.142, 0.062, CHEST, f, 0.75],
            [0.4, 0.84, 0.115, 0.06, f, f + 1, 0.15],
            [0.388, 0.74, 0.082, 0.051, f, f + 1, 0.6],
            [0.398, 0.64, 0.056, 0.039, f + 1],
            [0.414, 0.52, 0.036, 0.028, f + 1],
            [0.424, 0.45, 0.034, 0.029, f + 1, f + 2, 0.3],
            [0.426, 0.41, 0.034, 0.029, f + 1, f + 2, 0.7],
            [0.42, 0.35, 0.024, 0.021, f + 2],
            [0.414, 0.23, 0.0205, 0.018, f + 2],
            [0.41, 0.155, 0.027, 0.023, f + 2, f + 3, 0.35],
            [0.413, 0.115, 0.027, 0.023, f + 2, f + 3, 0.7],
            [0.43, 0.065, 0.022, 0.021, f + 3],
          ],
          near([0.075, 0.09, 0.108, 0.112, 0.108, 0.102, 0.096, 0.094, 0.093, 0.091, 0.089, 0.088]),
        ),
        fur,
        12,
      );
      shape.loft(cuts([[0.428, 0.072, 0.026, 0.024, f + 3], [0.446, 0.03, 0.034, 0.028, f + 3], [0.456, 0, 0.041, 0.032, f + 3]], () => 0.088 * side), dark, 10);
      return;
    }
    shape.loft(
      cuts(
        [
          [-0.52, 1.17, 0.05, 0.03, PELVIS],
          [-0.525, 1.1, 0.15, 0.06, PELVIS, f, 0.3],
          [-0.51, 0.99, 0.19, 0.085, PELVIS, f, 0.65],
          [-0.47, 0.88, 0.172, 0.09, f],
          [-0.43, 0.79, 0.132, 0.076, f, f + 1, 0.4],
          [-0.44, 0.705, 0.094, 0.057, f, f + 1, 0.8],
          [-0.495, 0.62, 0.063, 0.041, f + 1],
          [-0.557, 0.545, 0.046, 0.031, f + 1],
          [-0.594, 0.49, 0.043, 0.029, f + 1, f + 2, 0.5],
          [-0.588, 0.425, 0.034, 0.025, f + 2],
          [-0.572, 0.32, 0.0245, 0.0205, f + 2],
          [-0.556, 0.2, 0.0215, 0.0185, f + 2],
          [-0.546, 0.15, 0.0275, 0.0235, f + 2, f + 3, 0.35],
          [-0.542, 0.112, 0.027, 0.0235, f + 2, f + 3, 0.7],
          [-0.525, 0.062, 0.022, 0.021, f + 3],
        ],
        near([0.06, 0.085, 0.108, 0.12, 0.12, 0.115, 0.108, 0.1, 0.097, 0.095, 0.093, 0.091]),
      ),
      fur,
      14,
    );
    shape.loft(cuts([[-0.527, 0.07, 0.026, 0.024, f + 3], [-0.509, 0.03, 0.034, 0.028, f + 3], [-0.499, 0, 0.04, 0.032, f + 3]], () => 0.09 * side), dark, 10);
  });
  return shape.done();
}

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
in vec3 color;
in vec3 bone;
uniform mat4 viewMatrix, projectionMatrix;
uniform mat4 uBones[${REST.length}];
uniform vec3 uSun, uFeet, uSlope, uEye;
uniform float uPix;
out vec3 vP;
out vec3 vN;
out vec3 vL;
out vec3 vC;
void main() {
  mat4 m = uBones[int(bone.x + 0.5)] * (1.0 - bone.z) + uBones[int(bone.y + 0.5)] * bone.z;
  vec3 p = (m * vec4(position, 1.0)).xyz;
  vN = mat3(m) * normal;
  vL = position;
  vC = color;
#ifdef SHADOW
  float over = dot(p - uFeet, uSlope);
  p += uSlope * 0.03 - uSun * max(over, 0.0) / max(dot(uSun, uSlope), 0.12);
#endif
#ifdef LINE
  // A little larger all round, by the width of a pencil line on the picture
  p += normalize(vN) * uPix * distance(uEye, p) * mix(0.7, 1.7, step(0.85, color.b));
#endif
  vP = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
#ifdef SHADOW
  // The snow is not as even as the plane the shadow lies in: it may be a little under the snow
  vec4 nearer = projectionMatrix * viewMatrix * vec4(mix(p, uEye, 0.04), 1.0);
  gl_Position.z = nearer.z / nearer.w * gl_Position.w;
#endif
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP;
in vec3 vN;
in vec3 vL;
in vec3 vC;
uniform float uGone;
out vec4 colour;
void main() {
  float d = distance(uEye, vP);
  float foot = uPix * d;
  if (uGone > 0.0 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) < uGone) discard;
  vec3 violet = mix(uPen, vec3(0.31, 0.3, 0.78), 0.6);
#ifdef LINE
  // The contour, thinner where the paper's tooth takes no pencil
  float worn = texture(tNoise, vL.xy * 2.7 + vL.z).a;
  colour = vec4(airy(mix(violet, uShade, smoothstep(0.5, 0.8, worn) * 0.5), d * 0.5), 1.0);
#elif defined(SHADOW)
  float open = sunAt(vP, vec3(0.0, 1.0, 0.0));
  // The body is left white: what shows it is its deep blue shadow
  vec3 blue = mix(uPen, vec3(0.29, 0.4, 0.9), 0.55);
  colour = vec4(mix(mix(uShade, blue, 0.5), blue, hatchAt(vP.xz, foot, 0.8, 0.9)), 0.94 * open);
#else
  vec3 n = normalize(vN);
  if (dot(n, uEye - vP) < 0.0) n = -n;
  float l = smoothstep(-0.35, 0.65, dot(n, uSun)) * (0.6 + 0.4 * sunAt(vP, n));
  float grain = texture(tNoise, vL.xy * 2.1).b - 0.5;
  // Bare paper in the light, and nearly so in the shade: there it stands out from the snow
  vec3 dark = vC * mix(vec3(1.0), uShade, 0.34);
  vec3 c = mix(dark, vC * 1.05, clamp(l * 1.25 + grain * 0.12, 0.0, 1.0));
  // Strokes lie the way the hair does, back and a little down, where the form turns under
  float under = clamp(0.3 - n.y * 0.7, 0.0, 0.9);
  float turn = abs(dot(n, normalize(uEye - vP)));
  float round = (1.0 - turn) * (1.0 - turn);
  c = mix(c, vC * uShade, clamp(round * 0.6 + under * 0.2, 0.0, 0.6));
  float level = clamp(0.7 - l, 0.0, 1.0) * 0.4 + under * 0.45 + round * 0.55;
  vec2 q = vec2(vL.x, vL.y + vL.z * 0.7) * 2.2;
  float h = mix(hatchAt(q, foot, level, -0.3), hatchAt(q, foot, level, 1.0), smoothstep(0.4, 0.58, vL.x));
  c = mix(c, violet, h * 0.36 * smoothstep(0.45, 0.8, vL.y));
  colour = vec4(airy(c, d * 0.6), 1.0);
#endif
}
`;

export class DeerMesh {
  readonly group = new Group();
  private readonly bones = REST.map(() => new Matrix4());
  private readonly uniforms: Shared;
  private readonly feet = new Vector3();
  private readonly slope = new Vector3(0, 1, 0);
  private readonly root = new Matrix4();
  private readonly step = new Matrix4();

  constructor(shared: Shared) {
    this.uniforms = Object.assign(Object.create(null) as Shared, shared, {
      uBones: { value: this.bones },
      uFeet: { value: this.feet },
      uSlope: { value: this.slope },
      uGone: { value: 0 },
    });
    const geometry = build();
    for (const pass of ["body", "line", "shadow"] as const) {
      const shadow = pass === "shadow";
      const material = new RawShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: this.uniforms,
        defines: pass === "body" ? {} : { [pass.toUpperCase()]: 1 },
        side: pass === "line" ? BackSide : DoubleSide,
        transparent: shadow,
        depthWrite: !shadow,
        stencilWrite: true,
        stencilRef: shadow ? 0 : 1,
        stencilFunc: shadow ? EqualStencilFunc : AlwaysStencilFunc,
        stencilZPass: shadow ? IncrementStencilOp : ReplaceStencilOp,
      });
      const mesh = new Mesh(geometry, material);
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
      mesh.renderOrder = shadow ? 3 : 0;
      this.group.add(mesh);
    }
    this.group.visible = false;
  }

  /** The stag where it is now; `size` for the last picture; `under`: how the snow lies where its
   *  shadow falls */
  place(stag: Standing, ground: Ground, time: number, size: number = STAG, under: Ground = ground): void {
    this.uniforms.uGone.value = stag.gone;
    this.feet.set(stag.x, ground.y, stag.z);
    this.slope.set(-under.gx, 1, -under.gz).normalize();
    // Running it lies along the slope; standing it keeps its back nearly level, and its legs do it
    const steep = Math.atan(ground.gx * Math.sin(stag.yaw) - ground.gz * Math.cos(stag.yaw));
    const lies = steep * (0.25 + 0.6 * stag.gallop);
    const { bones } = pose({
      stride: stag.stride,
      gallop: stag.gallop,
      bound: stag.bound / size,
      time,
      slope: Math.tan(steep - lies),
    });
    const { root, step } = this;
    // Its nose points along (sin yaw, -cos yaw)
    root
      .makeTranslation(stag.x, ground.y + stag.lift, stag.z)
      .multiply(step.makeRotationY(Math.PI / 2 - stag.yaw))
      .multiply(step.makeRotationZ(lies + stag.pitch))
      .multiply(step.makeScale(size, size, size));
    let gaze = 0;
    const turned = this.turned.identity();
    bones.forEach(({ x, y, turn }, i) => {
      const bone = this.bones[i];
      const [rx, ry] = REST[i];
      // Only neck, nape and head look aside as well, each a part of the way
      const share = i === NECK ? 0.26 : i === NAPE ? 0.34 : i === HEAD ? 0.4 : 0;
      bone.copy(root);
      if (share) {
        gaze = -stag.gaze * share;
        turned
          .multiply(step.makeTranslation(x, y, 0))
          .multiply(step.makeRotationY(gaze))
          .multiply(step.makeTranslation(-x, -y, 0));
        bone.multiply(turned);
      }
      bone
        .multiply(step.makeTranslation(x, y, 0))
        .multiply(step.makeRotationZ(turn))
        .multiply(step.makeTranslation(-rx, -ry, 0));
    });
  }

  private readonly turned = new Matrix4();
}

/** Where it stands or runs, and how */
export interface Standing extends Omit<Stance, "time"> {
  x: number;
  z: number;
  yaw: number;
  /** Metres over the snow, how far its nose points up besides, where it looks, how far it has faded */
  lift: number;
  pitch: number;
  gaze: number;
  gone: number;
}
