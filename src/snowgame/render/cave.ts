/**
 * The cave: an arch of blue ice in a bank of snow, with stars in its cracks, and behind the mouth
 * the whirl one falls into. Built where it stands, on the snow as it lies there.
 */
import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  GLSL3,
  Group,
  Mesh,
  RawShaderMaterial,
} from "three";
import { MOUTH, outOf } from "../cave/caves";
import type { Cave } from "../cave/caves";
import { WHIRL } from "../cave/vortex";
import type { Mountain } from "../sim/mountain";
import { wander } from "../sim/noise";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
in vec3 lie;
uniform mat4 viewMatrix, projectionMatrix;
uniform vec3 uEye;
out vec3 vP;
out vec3 vN;
out vec3 vLie;
void main() {
  vec3 p = position;
#ifdef GLOW
  // On the snow, a little nearer to the eye than the snow itself
  float off = distance(p, uEye);
  p += (uEye - p) / off * min(0.03 + 0.005 * off, 0.3 * off);
#endif
  vP = p;
  vN = normal;
  vLie = lie;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
uniform float uWhirl;
in vec3 vP;
in vec3 vN;
// Metres right of the middle, up from the snow, in from the mouth
in vec3 vLie;
out vec4 colour;
${WHIRL}
void main() {
#ifdef DEPTH
  colour = vec4(1.0);
#else
  float d = distance(uEye, vP);
  float foot = uPix * d;
  vec3 n = normalize(vN);
  if (dot(n, uEye - vP) < 0.0) n = -n;
#ifdef SNOW
  vec4 fine = texture(tNoise, vP.xz * 0.21);
  float lit = smoothstep(-0.05, 0.34, dot(n, uSun) + (fine.b - 0.5) * 0.14) * mix(0.55, 1.0, sunAt(vP, n));
  vec3 c = mix(uLit, uShade, (1.0 - lit) * 0.72);
  vec2 p = abs(n.y) > 0.6 ? vP.xz : vec2(vLie.x, vLie.y * 1.2);
  c = mix(c, uPen, hatchAt(p, foot, (1.0 - lit) * 0.5, 0.9) * 0.42);
  // The ice below shines into the edge of the snow
  c = mix(c, vec3(0.55, 0.82, 0.98), (1.0 - smoothstep(0.0, 1.1, vLie.z + 0.75)) * 0.35);
  colour = vec4(airy(c, d), 1.0);
#endif
#ifdef ICE
  float l = 0.5 + 0.5 * dot(n, normalize(uSun + vec3(0.0, 0.5, 0.0)));
  vec2 p = vec2(vLie.x + vLie.z * 0.8, vLie.y);
  vec4 broad = texture(tNoise, p * 0.09);
  vec3 c = mix(vec3(0.16, 0.45, 0.82), vec3(0.45, 0.85, 0.96), clamp(l * 0.9 + (broad.r - 0.5) * 0.8, 0.0, 1.0));
  c = mix(c, c * 0.72, hatchAt(p, foot, 0.55, 1.1) * 0.5);
  c = mix(c, vec3(0.86, 0.97, 1.0), hatchAt(p * 1.3, foot, clamp(l - 0.35, 0.0, 1.0) * 0.6, 0.5) * 0.45);
  // Cracks, and what shines through them
  float k = texture(tNoise, p * 0.135 + 0.2).g;
  float k2 = texture(tNoise, p * 0.26 + 0.6).r;
  // As thin as a pencil's stroke, near and far
  float s1 = fwidth(k), s2 = fwidth(k2);
  float thin = clamp(0.028 / foot, 1.1, 2.6);
  float vein = (1.0 - smoothstep(thin * 0.5, thin, abs(k - 0.5) / max(s1, 1e-4))) * smoothstep(0.0004, 0.0012, s1);
  vein = max(vein, 0.65 * (1.0 - smoothstep(thin * 0.35, thin * 0.8, abs(k2 - 0.5) / max(s2, 1e-4))) * smoothstep(0.0004, 0.0012, s2));
  float halo = 1.0 - smoothstep(0.0, 0.06, abs(k - 0.5));
  c = mix(c, vec3(0.8, 0.95, 1.0), halo * 0.35);
  c = mix(c, vec3(1.0, 0.95, 0.8), vein * 0.9);
  vec4 h = dots(floor(p * 2.3));
  float star = step(0.6, h.x) * (1.0 - smoothstep(0.05, 0.11 + foot, length(fract(p * 2.3) - 0.25 - 0.5 * h.yz)));
  c = mix(c, vec3(1.0, 0.97, 0.86), star);
  // Deeper in it is violet already
  c = mix(c, vec3(0.35, 0.28, 0.75), smoothstep(0.2, 2.6, vLie.z) * 0.55);
  c = mix(c, c * mix(vec3(1.0), uShade, 0.4), 0.35 * uNight);
  colour = vec4(airy(c, d * 0.7), 1.0);
#endif
#ifdef DEEP
  vec2 at = vec2(vLie.x, vLie.y - 1.9) / 2.6;
  vec3 c = whirl(at, uWhirl, 0.82, max(foot / 2.6, 0.001));
  colour = vec4(c, 1.0);
#endif
#ifdef GLOW
  // Violet and gold on the snow before it
  float far = clamp(-vLie.z / 9.0, 0.0, 1.0);
  float side = abs(vLie.x) / (3.0 + 2.2 * far);
  float a = (1.0 - smoothstep(0.35, 1.0, side)) * (1.0 - smoothstep(0.15, 1.0, far));
  float h = hatchAt(vP.xz, foot, 0.55, 0.35);
  vec3 c = mix(vec3(0.62, 0.52, 0.98), vec3(1.0, 0.86, 0.58), smoothstep(0.35, 0.75, h + 0.35 * (1.0 - side)));
  colour = vec4(c, a * (0.3 + 0.4 * h));
#endif
#endif
}
`;

const RIBS = 26;
type Put = (aside: number, up: number, into: number) => number;

/** Triangles laid out in the cave's own measures, standing on the snow of the mountain */
class Shape {
  readonly position: number[] = [];
  readonly lie: number[] = [];
  readonly index: number[] = [];

  constructor(
    private readonly cave: Cave,
    private readonly mountain: Mountain,
  ) {}

  readonly put: Put = (aside, up, into) => {
    const { x, z } = outOf(this.cave, aside, into);
    this.position.push(x, this.mountain.height(x, z) + up, z);
    this.lie.push(aside, up, into);
    return this.position.length / 3 - 1;
  };

  /** Rows of points, each as long as the others, sewn together */
  sheet(rows: readonly (readonly number[])[]): void {
    for (let j = 1; j < rows.length; j++) {
      for (let i = 1; i < rows[j].length; i++) {
        const [a, b, c, d] = [rows[j - 1][i - 1], rows[j - 1][i], rows[j][i - 1], rows[j][i]];
        this.index.push(a, b, c, b, d, c);
      }
    }
  }

  /** `sharp`: every triangle a face of its own, as ice breaks */
  geometry(sharp: boolean): BufferGeometry {
    const indexed = new BufferGeometry();
    indexed.setAttribute("position", new BufferAttribute(new Float32Array(this.position), 3));
    indexed.setAttribute("lie", new BufferAttribute(new Float32Array(this.lie), 3));
    indexed.setIndex(this.index);
    const geometry = sharp ? indexed.toNonIndexed() : indexed;
    geometry.computeVertexNormals();
    return geometry;
  }
}

/** The outline of the mouth and of the ice round it at a rib: 0 the right foot … 1 the left */
function arch(u: number, out: number): [number, number] {
  const a = Math.PI * u;
  const lump = wander(u * 7 + 2, out * 1.7 + 5) * (0.18 + 0.5 * out);
  const wide = MOUTH.half + MOUTH.wall * out * 1.25 + lump;
  const high = MOUTH.high + MOUTH.wall * out * 1.1 + lump * 1.3;
  return [Math.cos(a) * wide, Math.sin(a) ** 0.82 * high - 0.35];
}

function ice(shape: Shape): void {
  const row = (out: number, into: (u: number) => number, rough: number): number[] =>
    Array.from({ length: RIBS + 1 }, (_, i) => {
      const u = i / RIBS;
      const [aside, up] = arch(u, out);
      const j = wander(i * 1.7, out * 9 + 3) * rough;
      return shape.put(aside + j, up + j * 0.7, into(u) + wander(i * 2.3 + 9, out * 5) * rough * 1.4);
    });
  shape.sheet([
    row(-0.16, () => 2.7, 0.1),
    row(-0.05, () => 1.3, 0.16),
    row(0.02, () => 0.1, 0.12),
    row(0.35, () => -0.55, 0.26),
    row(0.72, () => -0.4, 0.3),
    row(1.05, () => 0.35, 0.1),
  ]);
  // Icicles along the upper edge
  for (let i = 0; i < 9; i++) {
    const u = 0.2 + (i / 8) * 0.6 + 0.02 * wander(i * 3, 1);
    const [aside, up] = arch(u, 0.05);
    const long = 0.55 + 0.75 * Math.abs(wander(i * 5.1, 8));
    const w = 0.13 + 0.07 * long;
    const tip = shape.put(aside, up - long, 0);
    const ring = [0, 1, 2, 3].map((k) =>
      shape.put(aside + Math.cos(k * 1.57) * w, up + 0.25, Math.sin(k * 1.57) * w),
    );
    ring.forEach((p, k) => shape.index.push(p, ring[(k + 1) % 4], tip));
  }
}

function bank(shape: Shape): void {
  const rows: number[][] = [];
  const cuts = 11;
  for (let j = 0; j <= cuts; j++) {
    const v = j / cuts;
    rows.push(
      Array.from({ length: RIBS + 1 }, (_, i) => {
        const u = i / RIBS;
        const [aside, up] = arch(u, 0.92);
        const lump = 1 + 0.16 * wander(u * 5 + 1, v * 3 + 2) * Math.min(1, v * 5);
        const back = Math.sqrt(Math.max(0, 1 - v ** 2.2));
        // The snow hangs over the ice like the brim of a cap, and flows out at the feet
        const brim = j === 0 ? -0.18 : j === 1 ? 0.62 : 0.5;
        const spread = 1 + 0.38 * Math.cos(Math.PI * u) ** 6 * Math.min(1, 0.4 + v * 2);
        const top = (up + 0.35 + brim) * lump * (j === 0 ? 1 : 0.35 + 0.65 * back);
        return shape.put(aside * spread * (1 + 0.1 * Math.sin(v * 3)) * (0.55 + 0.45 * back), Math.max(-0.3, j === cuts ? -0.3 : top), -0.75 + v * (MOUTH.deep + 0.7));
      }),
    );
  }
  shape.sheet(rows);
  // Two heaps at its feet
  for (const [aside, into, wide, high] of [
    [MOUTH.half + 2.1, -0.9, 1.9, 1.05],
    [-MOUTH.half - 2.3, -0.7, 2.2, 1.25],
    [MOUTH.half + 3.6, 1.2, 1.6, 0.8],
  ]) {
    const heap = Array.from({ length: 5 }, (_, j) =>
      Array.from({ length: 13 }, (_, i) => {
        const [a, r] = [(i / 12) * Math.PI * 2, j / 4];
        const w = wide * r * (1 + 0.14 * wander(i * 1.1, wide));
        return shape.put(aside + Math.cos(a) * w, high * (1 - r * r) - 0.2 * r, into + Math.sin(a) * w);
      }),
    );
    shape.sheet(heap);
  }
}

function deep(shape: Shape): void {
  // From the threshold, so that it is closed down to the snow
  const middle = shape.put(0, -0.5, 2.5);
  const rim = Array.from({ length: RIBS + 1 }, (_, i) => {
    const [aside, up] = arch(i / RIBS, -0.05);
    return shape.put(aside * 1.02, up + 0.05, 2.5);
  });
  for (let i = 1; i < rim.length; i++) shape.index.push(middle, rim[i - 1], rim[i]);
}

function glow(shape: Shape): void {
  shape.sheet(
    Array.from({ length: 11 }, (_, j) =>
      Array.from({ length: 11 }, (_, i) => shape.put((i - 5) * 1.05, 0, 1.5 - j * 1.05)),
    ),
  );
}

const PARTS = [
  { kind: "SNOW", build: bank, sharp: false },
  { kind: "ICE", build: ice, sharp: true },
  { kind: "DEEP", build: deep, sharp: false },
  { kind: "GLOW", build: glow, sharp: false },
] as const;

export class CaveMesh {
  readonly group = new Group();
  /** For the shadow it throws */
  readonly shadow: Mesh<BufferGeometry, RawShaderMaterial>;
  private readonly parts: Mesh<BufferGeometry, RawShaderMaterial>[];

  constructor(
    shared: Shared,
    private readonly mountain: Mountain,
    whirl: { value: number },
  ) {
    const material = (kind: string): RawShaderMaterial =>
      new RawShaderMaterial({
        glslVersion: GLSL3,
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: { ...shared, uWhirl: whirl },
        defines: { [kind]: 1 },
        side: DoubleSide,
        transparent: kind === "GLOW",
        depthWrite: kind !== "GLOW",
      });
    this.parts = PARTS.map(({ kind }) => new Mesh(new BufferGeometry(), material(kind)));
    this.shadow = new Mesh(new BufferGeometry(), material("DEPTH"));
    for (const mesh of [...this.parts, this.shadow]) {
      mesh.frustumCulled = false;
      mesh.matrixAutoUpdate = false;
    }
    this.parts[3].renderOrder = 1;
    this.group.add(...this.parts);
    this.stand(null);
  }

  /** Puts it where it stands on this run, or takes it away */
  stand(cave: Cave | null): void {
    this.group.visible = cave !== null;
    this.shadow.visible = cave !== null;
    if (!cave) return;
    PARTS.forEach(({ build, sharp }, i) => {
      const shape = new Shape(cave, this.mountain);
      build(shape);
      this.parts[i].geometry.dispose();
      this.parts[i].geometry = shape.geometry(sharp);
    });
    this.shadow.geometry = this.parts[0].geometry;
  }
}
