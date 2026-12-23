/**
 * The climber as a solid: round bars, a rounded trunk and two hands, put where the engine's bones
 * are (climber-core.js). A new pose only moves the points of the same mesh.
 */
import { BufferAttribute, BufferGeometry, Group, Mesh, Sphere, Vector3 } from "three";
import type { ShaderMaterial } from "three";
import { FINE, LINKS } from "./climber-core.js";
import type { Inks } from "../ink";
import { withRim } from "../kit";

interface Template {
  /** directions out of the bar; its own axis is y */
  normals: number[];
  /** 0: the point belongs to the bar's beginning, 1: to its end */
  ends: number[];
  index: number[];
}

/** a bar with round ends: rings from one pole over the two equators to the other */
function barOf(sides: number, rings: number): Template {
  const normals: number[] = [];
  const ends: number[] = [];
  const index: number[] = [];
  const rows = [
    ...Array.from({ length: rings + 1 }, (_, i) => ({ a: (-90 + (90 * i) / rings) * (Math.PI / 180), end: 0 })),
    ...Array.from({ length: rings + 1 }, (_, i) => ({ a: ((90 * i) / rings) * (Math.PI / 180), end: 1 })),
  ];
  for (const { a, end } of rows)
    for (let j = 0; j < sides; j += 1) {
      const b = (j / sides) * Math.PI * 2;
      normals.push(Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b));
      ends.push(end);
    }
  for (let i = 0; i < rows.length - 1; i += 1)
    for (let j = 0; j < sides; j += 1) {
      const k = (j + 1) % sides;
      const [p, q, r, s] = [i * sides + j, i * sides + k, (i + 1) * sides + j, (i + 1) * sides + k];
      index.push(p, r, q, q, r, s);
    }
  return { normals, ends, index };
}

/** the trunk: a ball pulled apart to four corners, `ends` says which: 0 right and 1 left neck, 2 left and 3 right waist */
function trunkOf(steps: number, rings: number): Template {
  const normals: number[] = [];
  const ends: number[] = [];
  const index: number[] = [];
  const wide = 4 * (steps + 1);
  for (let i = 0; i <= rings; i += 1)
    for (let q = 0; q < 4; q += 1)
      for (let j = 0; j <= steps; j += 1) {
        const a = (i / rings) * Math.PI;
        const b = ((q + j / steps) * Math.PI) / 2;
        normals.push(Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a));
        ends.push(q);
      }
  for (let i = 0; i < rings; i += 1)
    for (let j = 0; j < wide; j += 1) {
      const k = (j + 1) % wide;
      const [p, q, r, s] = [i * wide + j, i * wide + k, (i + 1) * wide + j, (i + 1) * wide + k];
      index.push(p, r, q, q, r, s);
    }
  for (const [ring, flip] of [[0, false], [rings, true]] as const) {
    const c = [0, 1, 2, 3].map((q) => ring * wide + q * (steps + 1));
    index.push(...(flip ? [c[0], c[2], c[1], c[0], c[3], c[2]] : [c[0], c[1], c[2], c[0], c[2], c[3]]));
  }
  return { normals, ends, index };
}

/** a band round the waist: two half circles and what is between them, as the trunk is cut there */
const BELT = { half: 0.066, thick: 0.074, high: 0.026 } as const;
/** the chalk bag, turned about its own axis: [radius, height] from the bottom up to its mouth */
const BAG: readonly (readonly [number, number])[] = [[0.001, -0.134], [0.028, -0.132], [0.042, -0.122], [0.048, -0.104], [0.053, -0.055], [0.056, -0.02]];
const COLLAR: readonly (readonly [number, number])[] = [[0.055, -0.027], [0.062, -0.025], [0.064, -0.012], [0.062, 0], [0.055, 0.001]];
const MOUTH: readonly (readonly [number, number])[] = [[0.056, -0.001], [0.043, -0.001]];
const CHALK: readonly (readonly [number, number])[] = [[0.045, -0.002], [0.03, 0.01], [0.001, 0.016]];

/** something turned on a lathe: `normals` hold the way out and `ends` the row of its outline */
function latheOf(outline: readonly (readonly [number, number])[], sides: number): Template {
  const normals: number[] = [];
  const ends: number[] = [];
  const index: number[] = [];
  outline.forEach((_, i) => {
    const [before, after] = [outline[Math.max(0, i - 1)], outline[Math.min(outline.length - 1, i + 1)]];
    const [dr, dh] = [after[0] - before[0], after[1] - before[1]];
    const l = Math.hypot(dr, dh) || 1;
    for (let j = 0; j < sides; j += 1) {
      const a = (j / sides) * Math.PI * 2;
      normals.push((Math.cos(a) * dh) / l, -dr / l, (Math.sin(a) * dh) / l);
      ends.push(i);
    }
  });
  for (let i = 0; i < outline.length - 1; i += 1)
    for (let j = 0; j < sides; j += 1) {
      const k = (j + 1) % sides;
      const [p, q, u, v] = [i * sides + j, i * sides + k, (i + 1) * sides + j, (i + 1) * sides + k];
      index.push(p, u, q, q, u, v);
    }
  return { normals, ends, index };
}

const ROUND = 18;
const LATHES = [BAG, COLLAR, MOUTH, CHALK].map((outline) => ({ outline, shape: latheOf(outline, ROUND) }));
const BAND = latheOf([[1, -1], [1, 1]], 24);

const BAR = barOf(14, 5);
const FINGER = barOf(7, 2);
const TRUNK = trunkOf(5, 8);
const TRUNK_THICK = 0.068;
const BODY = LINKS.length;
const CORNERS_FROM = (BODY + FINE) * 8;
const WAIST_FROM = CORNERS_FROM + 12;

/** the shadow falls on this plane, in the climber's own frame: a point of it and the way out of it */
export interface Ground {
  normal: Vector3;
  sun: Vector3;
}

export interface Body {
  group: Group;
  /** `sway`: how far the chalk bag swings out of the plumb line */
  pose(bones: Float32Array, sway?: Vector3): void;
  dispose(): void;
}

export interface BodyPaint {
  inks: Inks;
  rim: ShaderMaterial;
  fine: ShaderMaterial;
  shade: string;
}

function geometryOf(parts: readonly { shape: Template; paint: number }[]): { g: BufferGeometry; pos: BufferAttribute; nor: BufferAttribute } {
  const count = parts.reduce((n, p) => n + p.shape.ends.length, 0);
  const pos = new BufferAttribute(new Float32Array(count * 3), 3);
  const nor = new BufferAttribute(new Float32Array(count * 3), 3);
  const paint = new Float32Array(count * 2);
  const index: number[] = [];
  let base = 0;
  for (const { shape, paint: ink } of parts) {
    for (const i of shape.index) index.push(base + i);
    for (let i = 0; i < shape.ends.length; i += 1) paint.set([ink, -1], (base + i) * 2);
    base += shape.ends.length;
  }
  const g = new BufferGeometry();
  g.setAttribute("position", pos);
  g.setAttribute("normal", nor);
  g.setAttribute("paint", new BufferAttribute(paint, 2));
  g.setIndex(index);
  g.boundingSphere = new Sphere(new Vector3(0, 1.4, 0.3), 2.4);
  return { g, pos, nor };
}

const [x, y, z, a, b, n] = Array.from({ length: 6 }, () => new Vector3());

/** writes one bar's points, starting at vertex `at` */
function bar(shape: Template, bones: Float32Array, link: number, pos: Float32Array, nor: Float32Array, at: number): number {
  const o = link * 8;
  a.fromArray(bones, o);
  b.fromArray(bones, o + 3);
  y.subVectors(b, a);
  if (y.lengthSq() < 1e-8) y.set(0, 1, 0);
  y.normalize();
  x.set(Math.abs(y.x) < 0.8 ? 1 : 0, Math.abs(y.x) < 0.8 ? 0 : 1, 0).cross(y).normalize();
  z.crossVectors(x, y);
  for (let i = 0; i < shape.ends.length; i += 1) {
    const [u, v, w] = [shape.normals[i * 3], shape.normals[i * 3 + 1], shape.normals[i * 3 + 2]];
    n.set(x.x * u + y.x * v + z.x * w, x.y * u + y.y * v + z.y * w, x.z * u + y.z * v + z.z * w);
    const end = shape.ends[i] ? b : a;
    const r = bones[o + 6 + shape.ends[i]];
    n.toArray(nor, (at + i) * 3);
    pos[(at + i) * 3] = end.x + n.x * r;
    pos[(at + i) * 3 + 1] = end.y + n.y * r;
    pos[(at + i) * 3 + 2] = end.z + n.z * r;
  }
  return at + shape.ends.length;
}

function trunk(bones: Float32Array, pos: Float32Array, nor: Float32Array, at: number): number {
  const corner = [0, 1, 2, 3].map((i) => new Vector3().fromArray(bones, CORNERS_FROM + i * 3));
  x.subVectors(corner[0], corner[1]).normalize();
  y.addVectors(corner[0], corner[1]).sub(corner[2]).sub(corner[3]);
  y.addScaledVector(x, -y.dot(x)).normalize();
  z.crossVectors(x, y);
  for (let i = 0; i < TRUNK.ends.length; i += 1) {
    const [u, v, w] = [TRUNK.normals[i * 3], TRUNK.normals[i * 3 + 1], TRUNK.normals[i * 3 + 2]];
    n.set(x.x * u + y.x * v + z.x * w, x.y * u + y.y * v + z.y * w, x.z * u + y.z * v + z.z * w);
    n.toArray(nor, (at + i) * 3);
    corner[TRUNK.ends[i]].clone().addScaledVector(n, TRUNK_THICK).toArray(pos, (at + i) * 3);
  }
  return at + TRUNK.ends.length;
}

const [right, up, back, mouth, axis, aside] = Array.from({ length: 6 }, () => new Vector3());
const STILL = new Vector3();

/** the bag hangs a little to the right of the spine */
const ASIDE = 0.03;

/** the belt, and the bag that hangs from it behind, its mouth a little toward whoever climbs behind */
function waist(bones: Float32Array, sway: Vector3, pos: Float32Array, nor: Float32Array, at: number): void {
  a.fromArray(bones, WAIST_FROM);
  right.fromArray(bones, WAIST_FROM + 3).normalize();
  up.fromArray(bones, WAIST_FROM + 6).normalize();
  back.fromArray(bones, WAIST_FROM + 9).normalize();
  let k = at;
  for (let i = 0; i < BAND.ends.length; i += 1, k += 1) {
    const [u, w] = [BAND.normals[i * 3], BAND.normals[i * 3 + 2]];
    n.set(0, 0, 0).addScaledVector(right, u).addScaledVector(back, w).normalize().toArray(nor, k * 3);
    x.copy(a)
      .addScaledVector(right, Math.sign(u) * (Math.abs(u) > 1e-3 ? BELT.half : 0) + u * BELT.thick)
      .addScaledVector(back, w * BELT.thick)
      .addScaledVector(up, (BAND.ends[i] - 0.5) * BELT.high)
      .toArray(pos, k * 3);
  }
  axis.set(0, 1, 0).addScaledVector(aside.copy(back).setY(0), 0.85).add(sway).normalize();
  aside.copy(back).addScaledVector(axis, -back.dot(axis));
  const flat = aside.length();
  mouth.copy(a).addScaledVector(back, BELT.thick + 0.003).addScaledVector(right, ASIDE);
  if (flat > 0.25) mouth.addScaledVector(aside.divideScalar(flat), 0.061);
  else mouth.addScaledVector(back, 0.025);
  /* any two ways across the axis will do: it is round */
  x.set(1, 0, 0).addScaledVector(axis, -axis.x).normalize();
  z.crossVectors(x, axis);
  for (const { outline, shape } of LATHES)
    for (let i = 0; i < shape.ends.length; i += 1, k += 1) {
      const [u, v, w] = [shape.normals[i * 3], shape.normals[i * 3 + 1], shape.normals[i * 3 + 2]];
      n.set(0, 0, 0).addScaledVector(x, u).addScaledVector(axis, v).addScaledVector(z, w).normalize().toArray(nor, k * 3);
      const [r, h] = outline[shape.ends[i]];
      const turn = ((i % ROUND) / ROUND) * Math.PI * 2;
      y.copy(mouth).addScaledVector(axis, h).addScaledVector(x, Math.cos(turn) * r).addScaledVector(z, Math.sin(turn) * r).toArray(pos, k * 3);
    }
}

export function makeBody({ inks, rim, fine, shade }: BodyPaint, ground: Ground | null): Body {
  const ink = (name: string): number => inks.names.get(name) ?? 0;
  const body = geometryOf([
    ...LINKS.map((name) => ({ shape: BAR, paint: ink(name) })),
    { shape: TRUNK, paint: ink("coat") },
    { shape: BAND, paint: ink("belt") },
    ...["bag", "collar", "mouth", "chalk"].map((name, i) => ({ shape: LATHES[i].shape, paint: ink(name) })),
  ]);
  const hands = geometryOf(Array.from({ length: FINE }, () => ({ shape: FINGER, paint: ink("skin") })));
  const group = new Group();
  const shells = [withRim(body.g, rim, true), withRim(hands.g, fine, true)];
  for (const s of shells) s.geometry.boundingSphere = body.g.boundingSphere;
  group.add(new Mesh(body.g, inks.surface), new Mesh(hands.g, inks.surface), ...shells);

  /* the same points once more, laid on the wall along the light */
  let dark: BufferAttribute | null = null;
  let darkness: BufferGeometry | null = null;
  if (ground) {
    const count = body.pos.count;
    dark = new BufferAttribute(new Float32Array(count * 3), 3);
    darkness = new BufferGeometry();
    darkness.setAttribute("position", dark);
    darkness.setAttribute("normal", new BufferAttribute(new Float32Array(count * 3).fill(0.5), 3));
    const paint = new Float32Array(count * 2);
    for (let i = 0; i < count; i += 1) paint.set([ink(shade), 0], i * 2);
    darkness.setAttribute("paint", new BufferAttribute(paint, 2));
    darkness.setIndex(body.g.getIndex());
    darkness.boundingSphere = body.g.boundingSphere;
    group.add(new Mesh(darkness, inks.surface));
  }

  return {
    group,
    pose(bones, sway = STILL) {
      const [p, q] = [body.pos.array as Float32Array, body.nor.array as Float32Array];
      let at = 0;
      for (let i = 0; i < BODY; i += 1) at = bar(BAR, bones, i, p, q, at);
      at = trunk(bones, p, q, at);
      waist(bones, sway, p, q, at);
      const [r, s] = [hands.pos.array as Float32Array, hands.nor.array as Float32Array];
      at = 0;
      for (let i = 0; i < FINE; i += 1) at = bar(FINGER, bones, BODY + i, r, s, at);
      for (const t of [body.pos, body.nor, hands.pos, hands.nor]) t.needsUpdate = true;
      if (!dark || !ground) return;
      const d = dark.array as Float32Array;
      const { normal, sun } = ground;
      const k = 1 / sun.dot(normal);
      for (let i = 0; i < p.length; i += 3) {
        const h = (p[i] * normal.x + p[i + 1] * normal.y + p[i + 2] * normal.z - 0.012) * k;
        d[i] = p[i] - sun.x * h;
        d[i + 1] = p[i + 1] - sun.y * h;
        d[i + 2] = p[i + 2] - sun.z * h;
      }
      dark.needsUpdate = true;
    },
    dispose() {
      for (const g of [body.g, hands.g, darkness, ...shells.map((m) => m.geometry)]) g?.dispose();
    },
  };
}
