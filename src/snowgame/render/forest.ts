/** The wood: snow-laden spruces in three finenesses, each drawn many at a time. */
import {
  DoubleSide,
  DynamicDrawUsage,
  Frustum,
  GLSL3,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Matrix4,
  Mesh,
  RawShaderMaterial,
  Sphere,
} from "three";
import type { BufferGeometry, Camera, Vector3 } from "three";
import type { ModelPack } from "@/models/load";
import type { Spruce } from "../sim/wood";
import { STROKES } from "./strokes";
import type { Shared } from "./strokes";

const VERTEX = /* glsl */ `
precision highp float;
in vec3 position;
in vec3 normal;
in vec4 color;
in vec4 _fx;
in vec4 stand;
in vec2 grow;
uniform mat4 viewMatrix, projectionMatrix;
out vec3 vP;
out vec3 vN;
out vec3 vL;
out vec4 vC;
flat out float vKind;
void main() {
  float c = cos(grow.y), s = sin(grow.y);
  mat2 turn = mat2(c, -s, s, c);
  float mine = fract(grow.y * 97.31);
  vec3 p = position * grow.x;
  // Broader for the last picture
  p.xz = turn * p.xz * (1.0 + stand.w);
  vec3 n = normal;
  n.xz = turn * n.xz;
  vL = position;
  vKind = _fx.x;
  // No two trees are of quite the same green
  vC = vec4(color.rgb * (0.94 + 0.12 * mine) * vec3(1.0, 1.0, 0.94 + 0.12 * fract(mine * 7.0)), color.a);
  vP = p + stand.xyz;
  vN = n;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}
`;

const FRAGMENT = /* glsl */ `
${STROKES}
in vec3 vP;
in vec3 vN;
in vec3 vL;
in vec4 vC;
flat in float vKind;
out vec4 colour;
void main() {
#ifdef DEPTH
  colour = vec4(1.0);
#else
  if (rubbed(vP, gl_FragCoord.xy, 4.2, 1.0)) discard;
  vec3 n = normalize(vN);
  float d = distance(uEye, vP);
  float foot = uPix * d;
  float sun = sunAt(vP, n);
  float l = clamp(dot(n, uSun) * 0.62 + 0.4, 0.0, 1.0) * (0.55 + 0.45 * sun) * mix(0.66, 1.0, vC.a);
  vec2 p = vec2(atan(vL.z, vL.x) * 1.2, vL.y);
  vec4 grain = texture(tNoise, p * 0.17);
  vec3 c;
  if (abs(vKind - 10.0) < 0.5) {
    float g = 1.0 - smoothstep(0.26, 0.56, l + (grain.b - 0.5) * 0.12);
    // Close by a cap keeps a breath of blue and of pencil in the sun too: before white snow a
    // bough would be an empty frame without it
    float near = (1.0 - smoothstep(16.0, 40.0, d)) * (1.0 - uMorph);
    c = mix(uLit, uShade, max(g * 0.8, 0.26 * near));
    c = mix(c, uPen, hatchAt(p, foot, max(g * 0.6, 0.3 * near), 1.0) * 0.42);
  } else {
    vec3 dark = vC.rgb * mix(vec3(1.0), uShade, 0.5) * mix(0.74, 0.62, uMorph);
    c = mix(dark, vC.rgb * mix(vec3(1.0), uLit, 0.5) * 1.12, smoothstep(0.12, 0.7, l));
    c = mix(c, vC.rgb * 0.62, hatchAt(p, foot, clamp(1.0 - l, 0.0, 1.0) * 0.75, 1.35) * 0.45);
  }
  colour = vec4(airy(warmed(c, vP), d), 1.0);
#endif
}
`;

export function forestMaterial(shared: Shared, depth = false): RawShaderMaterial {
  return new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: shared,
    defines: depth ? { DEPTH: 1 } : {},
    side: DoubleSide,
  });
}

/** A tree that stands elsewhere for the last picture, drawn as if near, and broader by a share */
export interface Posed extends Spruce {
  fine: boolean;
  broad?: number;
}

interface Crowd {
  mesh: Mesh<InstancedBufferGeometry, RawShaderMaterial>;
  stand: InstancedBufferAttribute;
  grow: InstancedBufferAttribute;
}

/** Up to where the finer spruces are drawn, in metres; a phone draws fewer of the finest */
const NEAR = { wide: 32, small: 17 } as const;
const MIDDLE = { wide: 120, small: 70 } as const;
/** The models by name, how high each is, and which of them stand close to the eye */
const SHAPES = [
  { name: "spruce-a", high: 11 },
  { name: "spruce-b", high: 9 },
  { name: "spruce-c", high: 5.5 },
  { name: "spruce-mid", high: 10 },
  { name: "spruce-far", high: 10 },
] as const;
const MID = 3;
const FAR = 4;
/** Metres from which every other tree is enough, and from which none is seen */
const DISTANT = { wide: { thin: 330, lost: 820 }, small: { thin: 230, lost: 560 } } as const;

export class Forest {
  readonly group = new Group();
  private readonly crowds: Crowd[];
  private readonly all: Crowd;
  private readonly seen = new Matrix4();
  private readonly frustum = new Frustum();
  private readonly ball = new Sphere();

  constructor(
    private readonly trees: readonly Spruce[],
    pack: ModelPack,
    material: RawShaderMaterial,
    depth: RawShaderMaterial,
    private readonly reach: "wide" | "small",
  ) {
    const shapes = SHAPES.map(({ name }) => {
      const model = pack.get(name);
      if (!model) throw new Error(`the pack has no "${name}"`);
      return model.geometry;
    });
    this.crowds = shapes.map((shape) => this.crowd(shape, material));
    this.all = this.crowd(shapes[MID], depth);
    trees.forEach((tree, i) => Forest.put(this.all, i, tree, MID));
    this.all.mesh.geometry.instanceCount = trees.length;
    this.group.add(...this.crowds.map((c) => c.mesh));
  }

  /** Only the trees that reach into a small part of the shadows */
  private few: Crowd | null = null;

  casting(part: Frustum): Mesh {
    this.few ??= this.crowd(this.all.mesh.geometry, this.all.mesh.material);
    let count = 0;
    for (const tree of this.trees) {
      this.ball.center.set(tree.x, tree.y + 5 * tree.size, tree.z);
      this.ball.radius = 6 * tree.size;
      if (part.intersectsSphere(this.ball)) Forest.put(this.few, count++, tree, MID);
    }
    this.few.mesh.geometry.instanceCount = count;
    this.touch(this.few, count);
    return this.few.mesh;
  }

  /** Every tree at once, for the shadows */
  get shadow(): Mesh {
    return this.all.mesh;
  }

  private crowd(shape: BufferGeometry, material: RawShaderMaterial): Crowd {
    const geometry = new InstancedBufferGeometry();
    geometry.setIndex(shape.getIndex());
    for (const name of ["position", "normal", "color", "_fx"]) {
      geometry.setAttribute(name, shape.getAttribute(name));
    }
    const count = this.trees.length;
    const stand = new InstancedBufferAttribute(new Float32Array(count * 4), 4);
    const grow = new InstancedBufferAttribute(new Float32Array(count * 2), 2);
    stand.setUsage(DynamicDrawUsage);
    grow.setUsage(DynamicDrawUsage);
    geometry.setAttribute("stand", stand);
    geometry.setAttribute("grow", grow);
    geometry.instanceCount = 0;
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.matrixAutoUpdate = false;
    return { mesh, stand, grow };
  }

  private static put(crowd: Crowd, i: number, tree: Spruce, shape: number, broad = 0): void {
    crowd.stand.setXYZW(i, tree.x, tree.y, tree.z, broad);
    // Sizes are for a tree of ten metres
    crowd.grow.setXY(i, (tree.size * 10) / SHAPES[shape].high, tree.turn);
  }

  /** Trees that stand elsewhere for a while: `fine` ones are drawn as if they were near */
  pose(trees: readonly Posed[]): void {
    const counts = SHAPES.map(() => 0);
    trees.forEach((tree, i) => {
      const kind = tree.turn > Math.PI ? 1 : 0;
      const shape = tree.fine ? kind : MID;
      Forest.put(this.crowds[shape], counts[shape]++, tree, shape, tree.broad);
      Forest.put(this.all, i, tree, MID, tree.broad);
    });
    this.show(counts);
    this.all.mesh.geometry.instanceCount = trees.length;
    this.touch(this.all, trees.length);
  }

  /** Everything where it grows again */
  putBack(): void {
    this.trees.forEach((tree, i) => Forest.put(this.all, i, tree, MID));
    this.all.mesh.geometry.instanceCount = this.trees.length;
    this.touch(this.all, this.trees.length);
  }

  private touch(crowd: Crowd, count: number): void {
    for (const [attribute, size] of [
      [crowd.stand, 4],
      [crowd.grow, 2],
    ] as const) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, count * size);
      attribute.needsUpdate = true;
    }
  }

  private show(counts: readonly number[]): void {
    this.crowds.forEach((crowd, i) => {
      crowd.mesh.geometry.instanceCount = counts[i];
      crowd.mesh.visible = counts[i] > 0;
      this.touch(crowd, counts[i]);
    });
  }

  /** Sorts the trees in view into the three finenesses */
  look(eye: Vector3, camera: Camera): void {
    this.seen.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    this.frustum.setFromProjectionMatrix(this.seen);
    const counts = SHAPES.map(() => 0);
    const [near, middle] = [NEAR[this.reach], MIDDLE[this.reach]];
    const { thin, lost } = DISTANT[this.reach];
    this.trees.forEach((tree, i) => {
      const far = Math.hypot(tree.x - eye.x, tree.y - eye.y, tree.z - eye.z);
      // A wood far off is as thick with half its trees, and beyond the haze it needs none
      if (far > lost || (far > thin && i % 2)) return;
      this.ball.center.set(tree.x, tree.y + 5 * tree.size, tree.z);
      this.ball.radius = 6 * tree.size;
      if (!this.frustum.intersectsSphere(this.ball)) return;
      // Young trees are of another kind than old ones
      const kind = tree.size < 0.62 ? 2 : tree.turn > Math.PI ? 1 : 0;
      const shape = far < near ? kind : far < middle ? MID : FAR;
      Forest.put(this.crowds[shape], counts[shape]++, tree, shape);
    });
    this.show(counts);
  }
}
