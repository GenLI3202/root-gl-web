/**
 * A small modelling kit: props are written as code that adds coloured parts to a `Geo`, which
 * bakes them into one BufferGeometry with the attributes the world's shader reads: `position`,
 * `normal`, `color` (in alpha how much open sky the point sees) and `_fx` (kind, surface, ridge,
 * glow), the same as the models of `tools/models` carry. One prop, one draw call.
 */
import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  IcosahedronGeometry,
  LatheGeometry,
  Matrix4,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from "three";
import { noise3v } from "./noise";
import type { Pace } from "./pace";
import type { RGB } from "./palette";

/** Corners copied by `mergePaced` between two calls of its pace */
const MERGE_RUN = 4096;

/** Material ids the composite shader tells apart; stored in the G-buffer's alpha */
export const MAT = {
  sky: 0,
  ground: 1,
  rock: 2,
  wood: 3,
  foliage: 4,
  water: 5,
  /** Keeps its colour in every style: the bike frame */
  accent: 6,
  /** Lit from inside: windows and lanterns */
  glow: 7,
  /** Made things with flat paint: metal, glass, signs, plaster */
  hard: 8,
  road: 9,
  snow: 10,
  cloth: 12,
  skin: 13,
  metal: 14,
  glass: 15,
} as const;

export type MatId = (typeof MAT)[keyof typeof MAT];

/** The hand-drawn sheets a surface may be covered with, as in `tools/models/materials.json` */
export const SURFACE = {
  plain: 0,
  plank: 1,
  log: 2,
  endgrain: 3,
  shingle: 4,
  masonry: 5,
  granite: 6,
  alpine: 7,
  meadow: 8,
  earth: 9,
  asphalt: 10,
  bark: 11,
  snow: 12,
  weave: 13,
  inkrock: 14,
  inkground: 15,
  inkbark: 16,
  inkwash: 17,
  inktile: 18,
  needles: 19,
  limestone: 20,
  weathered: 21,
  /** Plain, and warm in the shade: see `SHADE_ON` in `render/chunks.ts` */
  lime: 22,
} as const;

export type SurfaceId = (typeof SURFACE)[keyof typeof SURFACE];

/** The sheet a kind is covered with when its builder names none */
const USUAL_SURFACE: Partial<Record<MatId, SurfaceId>> = {
  [MAT.rock]: SURFACE.granite,
  [MAT.wood]: SURFACE.plank,
  [MAT.road]: SURFACE.asphalt,
};

/** Ridge value of a point that neither stands out nor lies in a fold */
export const RIDGE_FLAT = 128;

const byte = (value: number): number => Math.round(Math.min(1, Math.max(0, value)) * 255);

/** The two packed attributes of a geometry of `count` corners, to be filled with `paint` */
export class Paint {
  readonly color: Uint8Array;
  readonly fx: Uint8Array;

  constructor(count: number) {
    this.color = new Uint8Array(count * 4);
    this.fx = new Uint8Array(count * 4);
  }

  set(
    corner: number,
    color: RGB,
    mat: MatId,
    { open = 1, surface = 0, ridge = 0, glow = 0 }: PaintExtras = {}
  ): void {
    const i = corner * 4;
    this.color[i] = byte(color[0]);
    this.color[i + 1] = byte(color[1]);
    this.color[i + 2] = byte(color[2]);
    this.color[i + 3] = byte(open);
    this.fx[i] = mat;
    this.fx[i + 1] = surface;
    this.fx[i + 2] = Math.round(Math.min(255, Math.max(0, RIDGE_FLAT + ridge * 127)));
    this.fx[i + 3] = byte(glow);
  }

  apply(geometry: BufferGeometry): BufferGeometry {
    geometry.setAttribute("color", new BufferAttribute(this.color, 4, true));
    geometry.setAttribute("_fx", new BufferAttribute(this.fx, 4));
    return geometry;
  }
}

export interface PaintExtras {
  /** 0..1, how much open sky the point sees */
  open?: number;
  surface?: SurfaceId;
  /** -1..1: below 0 in a fold, above 0 on a ridge */
  ridge?: number;
  /** 0..1, how much it shines on its own */
  glow?: number;
}

export type Vec3 = readonly [number, number, number];

export interface PartOptions {
  color?: RGB;
  mat?: MatId;
  surface?: SurfaceId;
  /** 0..1, how much the part shines on its own at dusk */
  glow?: number;
  at?: Vec3;
  /** Euler angles in radians, applied in XYZ order */
  rot?: Vec3;
  scale?: number | Vec3;
  /** Faceted normals instead of smooth ones */
  flat?: boolean;
  /** Displace vertices by this many metres of smooth noise, for a hand-made wobble */
  jitter?: number;
  /** Spatial frequency of the jitter noise (default 0.6 per metre) */
  jitterFreq?: number;
  /** Per-vertex colour from the vertex's position and normal in the part's own space */
  tint?: (position: Vector3, normal: Vector3) => RGB;
}

const WHITE: RGB = [1, 1, 1];

export function composeMatrix(options: PartOptions): Matrix4 {
  const [x, y, z] = options.at ?? [0, 0, 0];
  const [rx, ry, rz] = options.rot ?? [0, 0, 0];
  const s = options.scale ?? 1;
  const scale = typeof s === "number" ? new Vector3(s, s, s) : new Vector3(s[0], s[1], s[2]);
  return new Matrix4().compose(
    new Vector3(x, y, z),
    new Quaternion().setFromEuler(new Euler(rx, ry, rz, "XYZ")),
    scale
  );
}

export class Geo {
  private positions: number[] = [];
  private normals: number[] = [];
  private colors: number[] = [];
  /** Kind, glow and surface of each corner */
  private aux: number[] = [];
  private stack: Matrix4[] = [new Matrix4()];

  /** Number of triangles added so far */
  get triangles(): number {
    return this.positions.length / 9;
  }

  /** Run `build` inside a local frame: parts it adds are placed relative to `frame` */
  group(frame: Pick<PartOptions, "at" | "rot" | "scale">, build: () => void): this {
    const top = this.stack[this.stack.length - 1];
    this.stack.push(top.clone().multiply(composeMatrix(frame)));
    build();
    this.stack.pop();
    return this;
  }

  /** Add any three.js geometry as a part. The geometry is consumed (disposed). */
  add(geometry: BufferGeometry, options: PartOptions = {}): this {
    const source = geometry.index ? geometry.toNonIndexed() : geometry;
    const matrix = this.stack[this.stack.length - 1].clone().multiply(composeMatrix(options));
    const positionAttr = source.getAttribute("position");
    const normalAttr = source.getAttribute("normal");
    const color = options.color ?? WHITE;
    const mat = options.mat ?? MAT.hard;
    const glow = options.glow ?? 0;
    const surface = options.surface ?? USUAL_SURFACE[mat] ?? 0;
    const jitter = options.jitter ?? 0;
    const freq = options.jitterFreq ?? 0.6;
    const count = positionAttr.count;

    const local = new Vector3();
    const localNormal = new Vector3();
    const world: Vector3[] = [];
    const worldNormals: Vector3[] = [];
    const vertexColors: RGB[] = [];
    // A mirrored frame flips the winding; normals must follow the inverse transpose
    const normalMatrix = new Matrix4().copy(matrix).invert().transpose();

    for (let i = 0; i < count; i += 1) {
      local.fromBufferAttribute(positionAttr, i);
      if (normalAttr) localNormal.fromBufferAttribute(normalAttr, i);
      else localNormal.set(0, 1, 0);
      vertexColors.push(options.tint ? options.tint(local, localNormal) : color);
      const p = local.clone().applyMatrix4(matrix);
      if (jitter > 0) {
        const [nx, ny, nz] = noise3v(p.x * freq, p.y * freq, p.z * freq);
        p.x += nx * jitter;
        p.y += ny * jitter;
        p.z += nz * jitter;
      }
      world.push(p);
      worldNormals.push(localNormal.clone().transformDirection(normalMatrix));
    }

    const edgeA = new Vector3();
    const edgeB = new Vector3();
    const face = new Vector3();
    for (let i = 0; i < count; i += 3) {
      const useFace = options.flat === true || !normalAttr;
      if (useFace) {
        edgeA.subVectors(world[i + 1], world[i]);
        edgeB.subVectors(world[i + 2], world[i]);
        face.crossVectors(edgeA, edgeB).normalize();
      }
      for (let k = 0; k < 3; k += 1) {
        const p = world[i + k];
        // Jittered smooth parts keep their smooth normals unless `flat` is asked for
        const n = useFace ? face : worldNormals[i + k];
        const c = vertexColors[i + k];
        this.positions.push(p.x, p.y, p.z);
        this.normals.push(n.x, n.y, n.z);
        this.colors.push(c[0], c[1], c[2]);
        this.aux.push(mat, glow, surface);
      }
    }
    if (source !== geometry) source.dispose();
    geometry.dispose();
    return this;
  }

  /** Box centred on its own origin */
  box(width: number, height: number, depth: number, options: PartOptions = {}): this {
    return this.add(new BoxGeometry(width, height, depth), options);
  }

  /** Cylinder (or frustum) along y, centred on its own origin */
  cyl(
    radiusTop: number,
    radiusBottom: number,
    height: number,
    options: PartOptions & { seg?: number; open?: boolean } = {}
  ): this {
    return this.add(
      new CylinderGeometry(radiusTop, radiusBottom, height, options.seg ?? 10, 1, options.open),
      options
    );
  }

  /** Cone along y, base at -height/2 */
  cone(radius: number, height: number, options: PartOptions & { seg?: number } = {}): this {
    return this.add(new ConeGeometry(radius, height, options.seg ?? 8), options);
  }

  /** Round ball; `detail` 0..3 picks an icosahedron (good for rocks with `flat` and `jitter`) */
  ball(radius: number, options: PartOptions & { detail?: number; smooth?: boolean } = {}): this {
    const geometry = options.smooth
      ? new SphereGeometry(radius, 14, 10)
      : new IcosahedronGeometry(radius, options.detail ?? 1);
    return this.add(geometry, options);
  }

  /** Ring around the y axis (a torus lying flat) */
  ring(
    radius: number,
    tube: number,
    options: PartOptions & { seg?: number; radial?: number; arc?: number } = {}
  ): this {
    const geometry = new TorusGeometry(radius, tube, options.radial ?? 6, options.seg ?? 20,
      options.arc ?? Math.PI * 2);
    geometry.rotateX(Math.PI / 2);
    return this.add(geometry, options);
  }

  /** Round tube through points; `closed` joins the ends */
  tube(
    points: readonly Vec3[],
    radius: number,
    options: PartOptions & { seg?: number; radial?: number; closed?: boolean; straight?: boolean } = {}
  ): this {
    const curve = new CatmullRomCurve3(
      points.map(([x, y, z]) => new Vector3(x, y, z)),
      options.closed ?? false,
      options.straight ? "catmullrom" : "centripetal",
      options.straight ? 0 : 0.5
    );
    return this.add(
      new TubeGeometry(curve, options.seg ?? points.length * 4, radius, options.radial ?? 6,
        options.closed ?? false),
      options
    );
  }

  /** Straight round bar from `a` to `b`, radius `ra` at a and `rb` at b */
  bar(a: Vec3, b: Vec3, ra: number, options: PartOptions & { rb?: number; seg?: number } = {}): this {
    const start = new Vector3(a[0], a[1], a[2]);
    const end = new Vector3(b[0], b[1], b[2]);
    const direction = new Vector3().subVectors(end, start);
    const length = direction.length();
    const geometry = new CylinderGeometry(options.rb ?? ra, ra, length, options.seg ?? 8, 1);
    geometry.applyQuaternion(
      new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize())
    );
    geometry.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    return this.add(geometry, options);
  }

  /** Surface of revolution around y from a profile of [radius, y] pairs, bottom to top */
  lathe(profile: readonly (readonly [number, number])[], options: PartOptions & { seg?: number } = {}): this {
    return this.add(
      new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), options.seg ?? 12),
      options
    );
  }

  /**
   * Flat outline in the xy plane pushed `depth` along z (centred on z = 0). Use it for
   * gables, brackets, frame tubes with a cross-section, sign blades.
   */
  prism(outline: readonly (readonly [number, number])[], depth: number, options: PartOptions = {}): this {
    const shape = new Shape(outline.map(([x, y]) => new Vector2(x, y)));
    const geometry = new ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geometry.translate(0, 0, -depth / 2);
    return this.add(geometry, options);
  }

  /** One flat four-cornered face, corners counter-clockwise seen from the front */
  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3, options: PartOptions = {}): this {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new BufferAttribute(new Float32Array([...a, ...b, ...c, ...a, ...c, ...d]), 3)
    );
    return this.add(geometry, { ...options, flat: true });
  }

  /** Copy everything another Geo holds into this one, inside the current frame */
  merge(other: Geo, frame: Pick<PartOptions, "at" | "rot" | "scale"> = {}): this {
    const copy = this.mergeStart(other, frame);
    copy(0, other.positions.length / 3);
    for (const value of other.colors) this.colors.push(value);
    for (const value of other.aux) this.aux.push(value);
    return this;
  }

  /**
   * `merge`, with `pace` called between runs of corners, so that merging something large can
   * share the thread with the page. What it makes is what `merge` makes.
   */
  async mergePaced(
    other: Geo,
    frame: Pick<PartOptions, "at" | "rot" | "scale">,
    pace: Pace
  ): Promise<this> {
    const copy = this.mergeStart(other, frame);
    const corners = other.positions.length / 3;
    for (let from = 0; from < corners; from += MERGE_RUN) {
      copy(from, Math.min(corners, from + MERGE_RUN));
      await pace();
    }
    for (const value of other.colors) this.colors.push(value);
    for (const value of other.aux) this.aux.push(value);
    return this;
  }

  /** The copying of positions and normals that `merge` does, for a run of corners at a time */
  private mergeStart(
    other: Geo,
    frame: Pick<PartOptions, "at" | "rot" | "scale">
  ): (from: number, to: number) => void {
    const matrix = this.stack[this.stack.length - 1].clone().multiply(composeMatrix(frame));
    const normalMatrix = new Matrix4().copy(matrix).invert().transpose();
    const p = new Vector3();
    const n = new Vector3();
    return (from: number, to: number): void => {
      for (let i = from * 3; i < to * 3; i += 3) {
        p.set(other.positions[i], other.positions[i + 1], other.positions[i + 2])
          .applyMatrix4(matrix);
        n.set(other.normals[i], other.normals[i + 1], other.normals[i + 2])
          .transformDirection(normalMatrix);
        this.positions.push(p.x, p.y, p.z);
        this.normals.push(n.x, n.y, n.z);
      }
    };
  }

  /** Bake into a geometry the world shader can draw */
  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(this.positions), 3));
    geometry.setAttribute("normal", new BufferAttribute(new Float32Array(this.normals), 3));
    const count = this.positions.length / 3;
    const paint = new Paint(count);
    for (let i = 0; i < count; i += 1) {
      const c = i * 3;
      paint.set(i, [this.colors[c], this.colors[c + 1], this.colors[c + 2]], this.aux[c] as MatId, {
        glow: this.aux[c + 1],
        surface: this.aux[c + 2] as SurfaceId,
      });
    }
    paint.apply(geometry);
    geometry.computeBoundingSphere();
    geometry.computeBoundingBox();
    return geometry;
  }
}
