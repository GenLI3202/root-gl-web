/**
 * Shapes for a standing route, put together in code: flat faces, a line along every edge that a
 * pen would draw, and cut-out figures with a little thickness. A Kit collects them and turns them
 * into two meshes, one for the faces and one for the lines.
 */
import { BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, ShapeUtils, Vector2, Vector3 } from "three";
import type { ShaderMaterial } from "three";
import type { Inks } from "./ink";

export type P2 = readonly [number, number];
export type P3 = readonly [number, number, number];
/** a paint's name, or the name with a tone of its own: 0 light, 1 middle, 2 shade; 3 to 5 the same, never hazy */
export type Ink = string | readonly [string, 0 | 1 | 2 | 3 | 4 | 5];

export interface BoxPaint {
  all: Ink;
  top?: Ink;
  front?: Ink;
  side?: Ink;
  /** "" draws no edges */
  line?: string;
  width?: number;
}

const LINE = 0.028;
/** the four corners of a drawn line: which side of it, which end */
const CORNERS = [[-1, 0], [1, 0], [1, 1], [-1, 1]] as const;

export class Kit {
  private readonly pos: number[] = [];
  private readonly nor: number[] = [];
  private readonly pai: number[] = [];
  private readonly idx: number[] = [];
  private readonly lPos: number[] = [];
  private readonly lTip: number[] = [];
  private readonly lPen: number[] = [];
  private readonly lIdx: number[] = [];
  private here = new Matrix4();
  /** what lines are drawn in unless a shape says otherwise */
  pen = "line";

  constructor(private readonly inks: Inks) {}

  /** draws `make` moved to `at`, turned by yaw, pitch and roll (degrees) and scaled */
  at(at: P3, make: () => void, turn: P3 = [0, 0, 0], scale: number | P3 = 1): this {
    const before = this.here;
    const rad = Math.PI / 180;
    const s = typeof scale === "number" ? ([scale, scale, scale] as const) : scale;
    const m = new Matrix4()
      .makeTranslation(...at)
      .multiply(new Matrix4().makeRotationY(turn[0] * rad))
      .multiply(new Matrix4().makeRotationX(turn[1] * rad))
      .multiply(new Matrix4().makeRotationZ(turn[2] * rad))
      .multiply(new Matrix4().makeScale(...s));
    this.here = before.clone().multiply(m);
    make();
    this.here = before;
    return this;
  }

  private paint(ink: Ink): P2 {
    const [name, tone] = typeof ink === "string" ? [ink, -1] : ink;
    const i = this.inks.names.get(name);
    if (i === undefined) throw new Error(`No paint called ${name}`);
    return [i, tone];
  }

  /** a flat convex face, its corners counter-clockwise from outside */
  face(points: readonly P3[], ink: Ink): void {
    const ps = points.map((p) => new Vector3(...p).applyMatrix4(this.here));
    const n = new Vector3().subVectors(ps[1], ps[0]).cross(new Vector3().subVectors(ps[2], ps[0])).normalize();
    const base = this.pos.length / 3;
    const paint = this.paint(ink);
    for (const p of ps) {
      this.pos.push(p.x, p.y, p.z);
      this.nor.push(n.x, n.y, n.z);
      this.pai.push(...paint);
    }
    for (let i = 1; i < ps.length - 1; i += 1) this.idx.push(base, base + i, base + i + 1);
  }

  /** faces with rounded shading: points with their own normals */
  mesh(points: readonly P3[], normals: readonly P3[], triangles: readonly number[], ink: Ink): void {
    const base = this.pos.length / 3;
    const paint = this.paint(ink);
    const v = new Vector3();
    points.forEach((p, i) => {
      v.set(...p).applyMatrix4(this.here);
      this.pos.push(v.x, v.y, v.z);
      v.set(...normals[i]).transformDirection(this.here);
      this.nor.push(v.x, v.y, v.z);
      this.pai.push(...paint);
    });
    for (const t of triangles) this.idx.push(base + t);
  }

  line(a: P3, b: P3, ink = this.pen, width = LINE): void {
    if (!ink) return;
    const p = new Vector3(...a).applyMatrix4(this.here);
    const q = new Vector3(...b).applyMatrix4(this.here);
    const [paint] = this.paint(ink);
    const base = this.lPos.length / 3;
    for (const [side, end] of CORNERS) {
      const [from, to] = end ? [q, p] : [p, q];
      this.lPos.push(from.x, from.y, from.z);
      this.lTip.push(to.x, to.y, to.z);
      this.lPen.push(end ? -side : side, -1, paint, width);
    }
    this.lIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  path(points: readonly P3[], closed = false, ink = this.pen, width = LINE): void {
    for (let i = 1; i < points.length; i += 1) this.line(points[i - 1], points[i], ink, width);
    if (closed) this.line(points[points.length - 1], points[0], ink, width);
  }

  /** a box from its low corner to its high one */
  box(a: P3, b: P3, paint: BoxPaint): void {
    const [x0, y0, z0] = a;
    const [x1, y1, z1] = b;
    const { all, top = all, front = all, side = all } = paint;
    this.face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], top);
    this.face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], all);
    this.face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], front);
    this.face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], front);
    this.face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], side);
    this.face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], side);
    const pen = paint.line ?? this.pen;
    if (!pen) return;
    for (const y of [y0, y1]) this.path([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], true, pen, paint.width);
    for (const x of [x0, x1]) for (const z of [z0, z1]) this.line([x, y0, z], [x, y1, z], pen, paint.width);
  }

  /**
   * a cut-out in the xy plane, `deep` thick toward the back, with a line round its front; `edge` is the paint of
   * its thickness. Counter-clockwise points.
   */
  cut(shape: readonly P2[], deep: number, ink: Ink, edge: Ink = ink, pen: string = this.pen, width = LINE): void {
    const outline = area(shape) < 0 ? [...shape].reverse() : shape;
    const flat = outline.map(([x, y]) => new Vector2(x, y));
    const tris = ShapeUtils.triangulateShape(flat, []).flat();
    const n = outline.map((): P3 => [0, 0, 1]);
    this.mesh(outline.map(([x, y]): P3 => [x, y, 0]), n, tris, ink);
    if (deep > 0) {
      outline.forEach(([x, y], i) => {
        const [u, v] = outline[(i + 1) % outline.length];
        this.face([[x, y, 0], [x, y, -deep], [u, v, -deep], [u, v, 0]], edge);
      });
      this.mesh(
        outline.map(([x, y]): P3 => [x, y, -deep]),
        outline.map((): P3 => [0, 0, -1]),
        [...tris].reverse(),
        edge,
      );
      if (pen) this.path(outline.map(([x, y]): P3 => [x, y, -deep]), true, pen, width);
    }
    if (pen) this.path(outline.map(([x, y]): P3 => [x, y, 0]), true, pen, width);
  }

  /** a round post or pipe from a to b along y, with a line down each side seen from the front and rings at the ends */
  pipe(at: P3, radius: number, high: number, ink: Ink, sides = 10): void {
    const [x, y, z] = at;
    const ring = (h: number): P3[] =>
      Array.from({ length: sides }, (_, i) => {
        const a = (i / sides) * Math.PI * 2;
        return [x + Math.cos(a) * radius, y + h, z + Math.sin(a) * radius];
      });
    const low = ring(0);
    const top = ring(high);
    const n = low.map(([a, , c]): P3 => [(a - x) / radius, 0, (c - z) / radius]);
    const tris: number[] = [];
    for (let i = 0; i < sides; i += 1) {
      const j = (i + 1) % sides;
      tris.push(i, i + sides, j, j, i + sides, j + sides);
    }
    this.mesh([...low, ...top], [...n, ...n], tris, ink);
    this.face([...top].reverse(), ink);
    if (!this.pen) return;
    this.path(low, true);
    this.path(top, true);
    this.line([x - radius, y, z], [x - radius, y + high, z]);
    this.line([x + radius, y, z], [x + radius, y + high, z]);
  }

  /**
   * a rounded lump: a ball stretched to the three radii, `rough` (0 to 1) of it knobbly. Give it a line of its own
   * with `withRim`; a Kit's lines run along edges, and this has none
   */
  ball(at: P3, [rx, ry, rz]: P3, ink: Ink, rough = 0, rings = 8): void {
    const around = rings * 2;
    const points: P3[] = [];
    const normals: P3[] = [];
    for (let i = 0; i <= rings; i += 1)
      for (let j = 0; j < around; j += 1) {
        const [a, b] = [(i / rings) * Math.PI, (j / around) * Math.PI * 2];
        const [x, y, z] = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)];
        const r = 1 + rough * 0.3 * Math.sin(x * 4 + at[0] * 7) * Math.sin(y * 5 + at[1] * 3) * Math.sin(z * 4 + 1);
        points.push([at[0] + x * rx * r, at[1] + y * ry * r, at[2] + z * rz * r]);
        const l = Math.hypot(x / rx, y / ry, z / rz);
        normals.push([x / rx / l, y / ry / l, z / rz / l]);
      }
    const tris: number[] = [];
    for (let i = 0; i < rings; i += 1)
      for (let j = 0; j < around; j += 1) {
        const k = (j + 1) % around;
        const [a, b, c, d] = [i * around + j, i * around + k, (i + 1) * around + j, (i + 1) * around + k];
        tris.push(a, b, c, b, d, c);
      }
    this.mesh(points, normals, tris, ink);
  }

  /** a ribbon between two rows of points, shaded by the normals given or facing up */
  ribbon(left: readonly P3[], right: readonly P3[], ink: Ink, normal?: (i: number) => P3): void {
    const points = left.flatMap((p, i) => [p, right[i]]);
    const tris: number[] = [];
    for (let i = 0; i < left.length - 1; i += 1) {
      const k = i * 2;
      tris.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    this.mesh(points, left.flatMap((_, i) => [normal?.(i) ?? [0, 1, 0], normal?.(i) ?? [0, 1, 0]]), tris, ink);
  }

  surfaceGeometry(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(this.pos), 3));
    g.setAttribute("normal", new BufferAttribute(new Float32Array(this.nor), 3));
    g.setAttribute("paint", new BufferAttribute(new Float32Array(this.pai), 2));
    g.setIndex(this.idx);
    return g;
  }

  lineGeometry(): BufferGeometry {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(this.lPos), 3));
    g.setAttribute("tip", new BufferAttribute(new Float32Array(this.lTip), 3));
    g.setAttribute("pen", new BufferAttribute(new Float32Array(this.lPen), 4));
    g.setIndex(this.lIdx);
    return g;
  }

  /** faces and lines as one thing to put in a scene; `inks.lying` for things that lie on the ground */
  build(faces: ShaderMaterial = this.inks.surface): Group {
    const group = new Group();
    if (this.idx.length) group.add(new Mesh(this.surfaceGeometry(), faces));
    if (this.lIdx.length) group.add(new Mesh(this.lineGeometry(), this.inks.line));
    return group;
  }
}

/**
 * adds the shell that `Inks.rim` draws a line with: the same faces, each corner pushed out the way its neighbours agree
 * on. `smooth` says that they do already, every corner is there once
 */
export function withRim(source: BufferGeometry, rim: ShaderMaterial, smooth = false): Mesh {
  const pos = source.getAttribute("position");
  const nor = source.getAttribute("normal");
  if (smooth) {
    const g = new BufferGeometry();
    g.setAttribute("position", pos);
    g.setAttribute("bulge", nor);
    g.setIndex(source.getIndex());
    return new Mesh(g, rim);
  }
  const sums = new Map<string, Vector3>();
  const key = (i: number): string => `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
  for (let i = 0; i < pos.count; i += 1) {
    const sum = sums.get(key(i)) ?? new Vector3();
    sum.add(new Vector3(nor.getX(i), nor.getY(i), nor.getZ(i)));
    sums.set(key(i), sum);
  }
  const bulge = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i += 1) sums.get(key(i))?.clone().normalize().toArray(bulge, i * 3);
  const g = new BufferGeometry();
  g.setAttribute("position", pos);
  g.setAttribute("bulge", new BufferAttribute(bulge, 3));
  g.setIndex(source.getIndex());
  return new Mesh(g, rim);
}

const area = (ps: readonly P2[]): number =>
  ps.reduce((sum, [x, y], i) => {
    const [u, v] = ps[(i + 1) % ps.length];
    return sum + x * v - u * y;
  }, 0);

/* ── flat shapes, counter-clockwise ── */

export const rect = (x0: number, y0: number, x1: number, y1: number): P2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export function roundRect(x0: number, y0: number, x1: number, y1: number, r: number, n = 5): P2[] {
  const corner = (cx: number, cy: number, from: number): P2[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = from + (i / n) * (Math.PI / 2);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });
  return [
    ...corner(x1 - r, y1 - r, 0),
    ...corner(x0 + r, y1 - r, Math.PI / 2),
    ...corner(x0 + r, y0 + r, Math.PI),
    ...corner(x1 - r, y0 + r, Math.PI * 1.5),
  ];
}

export const oval = (cx: number, cy: number, rx: number, ry: number, n = 28, from = 0, to = 360): P2[] =>
  Array.from({ length: n + (to - from < 360 ? 1 : 0) }, (_, i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });

/** a smooth closed or open curve through the points */
export function smooth(points: readonly P2[], closed = true, n = 6): P2[] {
  const out: P2[] = [];
  const m = points.length;
  const pick = (i: number): P2 => (closed ? points[(i + m) % m] : points[Math.min(m - 1, Math.max(0, i))]);
  for (let i = 0; i < (closed ? m : m - 1); i += 1) {
    const [a, b, c, d] = [pick(i - 1), pick(i), pick(i + 1), pick(i + 2)];
    for (let k = 0; k < n; k += 1) {
      const t = k / n;
      const at = (j: 0 | 1): number =>
        0.5 *
        (2 * b[j] +
          (c[j] - a[j]) * t +
          (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
          (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([at(0), at(1)]);
    }
  }
  if (!closed) out.push(points[m - 1]);
  return out;
}
