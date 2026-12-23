/**
 * The broad pencil lines of the last picture. While the mountain unfolds each point travels from
 * its place in the snow to its place in the drawing; the line is laid out on the screen itself,
 * so that it is as wide as a pencil's stroke wherever it runs.
 */
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, GLSL3, Mesh, RawShaderMaterial, Vector4 } from "three";
import type { Matrix4, Texture, Vector3 } from "three";
import { channels } from "../render/tones";

const VERTEX = /* glsl */ `
precision highp float;
in vec4 position;
in vec4 lie;
in vec3 dye;
out vec4 vLie;
out vec3 vDye;
void main() {
  vLie = lie;
  vDye = dye;
  gl_Position = position;
}
`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D tNoise;
in vec4 vLie;
in vec3 vDye;
out vec4 colour;
void main() {
  // Along the line and across it in widths of the line, how strong it is, wax or a thin rope
  float s = vLie.x, t = vLie.y, plain = max(vLie.w, 0.0);
  vec4 slow = texture(tNoise, vec2(s * 0.011, t * 0.06 + vDye.g));
  vec4 long_ = texture(tNoise, vec2(s * 0.035, t * 0.42 + vDye.r * 3.0));
  float tooth = texture(tNoise, vec2(s * 0.19, t * 0.21)).a;
  float edge = abs(t) + (tooth - 0.5) * 0.22 + (slow.r - 0.5) * 0.16;
  float soft = max(fwidth(t), 0.05);
  float body = 1.0 - smoothstep(0.86 - soft, 0.86 + soft, edge);
  // Strokes along the way: the pencil went over it more than once, and paper shows between
  float grain = long_.a * 0.55 + tooth * 0.45;
  float ink = mix(0.62, 0.97, smoothstep(0.3, 0.62, grain));
  vec3 c = mix(vDye, vDye * vDye, smoothstep(0.3, 0.95, edge) * 0.5);
  c = mix(c, mix(vDye, vec3(1.0, 0.985, 0.95), 0.75), (1.0 - smoothstep(0.24, 0.42, grain)) * (1.0 - smoothstep(0.5, 0.9, abs(t))));
  // The board that rode on stars has left them in its line
  vec2 cell = vec2(s * 0.62, t * 1.1 + 1.5);
  vec4 h = fract(sin(vec4(dot(floor(cell), vec2(127.1, 311.7)), dot(floor(cell), vec2(269.5, 183.3)),
    dot(floor(cell), vec2(419.2, 371.9)), 1.0)) * 43758.5453);
  vec2 off = (fract(cell) - 0.3 - 0.4 * h.yz) * vec2(1.6, 0.9);
  float star = step(0.45, h.x) * (1.0 - smoothstep(0.13, 0.24, length(off))) * max(-vLie.w, 0.0);
  c = mix(c, vec3(1.0, 0.97, 0.86), star);
  float a = max(body * ink, star * body);
  colour = vec4(mix(c, vDye, plain), mix(a, 1.0 - smoothstep(0.7, 1.0, abs(t)), plain) * vLie.z);
}
`;

/** One line: where its points are now, in the world, and how it is drawn */
export interface Line {
  points: Vector3[];
  /** Beside that, in heights of the sheet */
  aside?: readonly { dx: number; dy: number; thick: number; stars: boolean }[];
  colour: string;
  /** Pixels, and how much of it shows */
  width: number;
  shown: number;
  /** A thin even line, such as a rope */
  plain?: boolean;
  /** So many metres nearer to the eye than it is: over the snow, under the huts */
  lift: number;
}

const p = new Vector4();

export class Pencil {
  readonly mesh: Mesh<BufferGeometry, RawShaderMaterial>;
  private readonly position: BufferAttribute;
  private readonly lie: BufferAttribute;
  private readonly dye: BufferAttribute;
  private readonly index: BufferAttribute;

  constructor(noise: { value: Texture | null }, private readonly most = 4600) {
    const geometry = new BufferGeometry();
    const attribute = (size: number): BufferAttribute =>
      new BufferAttribute(new Float32Array(most * 2 * size), size).setUsage(DynamicDrawUsage) as BufferAttribute;
    this.position = attribute(4);
    this.lie = attribute(4);
    this.dye = attribute(3);
    this.index = new BufferAttribute(new Uint16Array(most * 6), 1);
    this.index.setUsage(DynamicDrawUsage);
    geometry.setAttribute("position", this.position);
    geometry.setAttribute("lie", this.lie);
    geometry.setAttribute("dye", this.dye);
    geometry.setIndex(this.index);
    const material = new RawShaderMaterial({
      glslVersion: GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: { tNoise: noise },
      side: DoubleSide,
      transparent: true,
      depthWrite: false,
    });
    this.mesh = new Mesh(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.matrixAutoUpdate = false;
    this.mesh.renderOrder = 4;
    this.mesh.visible = false;
  }

  /** Lays all lines out on a screen of `w` by `h` pixels; `see`: from the world to the screen */
  lay(lines: readonly Line[], see: Matrix4, eye: Vector3, w: number, h: number): void {
    let count = 0;
    let corners = 0;
    for (const line of lines) {
      if (line.shown <= 0 || line.points.length < 2) continue;
      const n = Math.min(line.points.length, this.most - count);
      const at: { x: number; y: number; z: number; w: number }[] = [];
      for (let i = 0; i < n; i++) {
        const from = line.points[i];
        const far = eye.distanceTo(from);
        const k = 1 - Math.min(line.lift, far * 0.3) / far;
        p.set(
          eye.x + (from.x - eye.x) * k,
          eye.y + (from.y - eye.y) * k,
          eye.z + (from.z - eye.z) * k,
          1,
        ).applyMatrix4(see);
        const off = line.aside?.[i];
        const deep = Math.max(p.w, 0.01);
        at.push({
          x: ((p.x / deep) * w) / 2 + (off ? off.dx * h : 0),
          y: ((p.y / deep) * h) / 2 - (off ? off.dy * h : 0),
          z: p.z / deep,
          w: p.w,
        });
      }
      const [r, g, b] = channels(line.colour);
      let along = 0;
      for (let i = 0; i < n; i++) {
        const [a, c] = [at[Math.max(0, i - 1)], at[Math.min(n - 1, i + 1)]];
        const long = Math.hypot(c.x - a.x, c.y - a.y) || 1;
        const [nx, ny] = [-(c.y - a.y) / long, (c.x - a.x) / long];
        if (i) along += Math.hypot(at[i].x - at[i - 1].x, at[i].y - at[i - 1].y);
        // The pencil comes down and lifts off softly
        const end = Math.min(1, (0.45 * line.width + Math.min(along, (n - 1 - i) * 3)) / (1.6 * line.width));
        const half = (line.width / 2) * (line.plain ? 1 : 1.12 * Math.sqrt(end) * (line.aside?.[i].thick ?? 1));
        for (const side of [-1, 1]) {
          const k = (count + i) * 2 + (side > 0 ? 1 : 0);
          const seen = at[i].w > 0.02;
          this.position.setXYZW(
            k,
            seen ? ((at[i].x + nx * half * side) * 2) / w : 9,
            seen ? ((at[i].y + ny * half * side) * 2) / h : 9,
            at[i].z,
            1,
          );
          this.lie.setXYZW(k, along / line.width, side * 1.12, line.shown, line.plain ? 1 : line.aside?.[i].stars ? -1 : 0);
          this.dye.setXYZ(k, r, g, b);
        }
        if (i === 0) continue;
        const k = (count + i - 1) * 2;
        (this.index.array as Uint16Array).set([k, k + 1, k + 2, k + 1, k + 3, k + 2], corners);
        corners += 6;
      }
      count += n;
    }
    for (const attribute of [this.position, this.lie, this.dye, this.index]) attribute.needsUpdate = true;
    this.mesh.geometry.setDrawRange(0, corners);
    this.mesh.visible = corners > 0;
  }
}
