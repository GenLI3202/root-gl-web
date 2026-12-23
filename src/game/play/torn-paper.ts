/**
 * The paper door as a thing in space: a page of the home comic with a hole punched through it.
 * Round the hole the paper has burst into pointed flaps that roll back over the page, to the
 * front and to the back, and show their bare undersides.
 */
import { BufferAttribute, BufferGeometry } from "three";
import { seeded } from "../render/bodies";

/** The page: where its torn inner and outer edges run, in units of the scene. */
export const PAGE = { inner: 10.7, outer: 15.2, inward: 0.35, outward: 1.1 } as const;

/** One flap: where round the hole its root is, half its breadth there, and how it rolls. */
export interface Flap {
  turn: number;
  half: number;
  long: number;
  /** 1 rolls to the front, -1 to the back. */
  side: 1 | -1;
  /** How far it is lifted off the page once rolled over, in radians, and how much its tip curls. */
  lift: number;
  tip: number;
  seed: number;
}

/** Points along a flap and across it. */
const ALONG = 14;
const ACROSS = 6;
/** Share of a flap that is the roll at its root. */
const ROLL = 0.34;

/** The flaps of the door: large ones to the front in no regular order, smaller ones behind. */
export function flapsOf(seed: number, count: number, side: 1 | -1): Flap[] {
  const random = seeded(seed);
  const breadths = Array.from({ length: count }, () => 0.45 + 1.25 * random() ** 1.4);
  const whole = breadths.reduce((sum, b) => sum + b, 0);
  let turn = random();
  return breadths.map((breadth) => {
    const share = breadth / whole;
    turn += share;
    return {
      turn: turn - share / 2,
      // Neighbours were one sheet: at the root each takes all of its share
      half: Math.sin(share * Math.PI) * PAGE.inner * 1.08,
      // A broad flap was torn from further in
      long: (3.1 + 2.1 * random() + 1.1 * breadth) * (side > 0 ? 1 : 0.66),
      side,
      lift: 0.12 + 0.5 * random(),
      tip: 0.5 + 0.9 * random(),
      seed: random() * 90,
    };
  });
}

/** Smooth noise along a line. */
function wave(x: number): number {
  const hash = (i: number): number => {
    const s = Math.sin(i * 127.1 + 11.3) * 43758.5453;
    return s - Math.floor(s);
  };
  const i = Math.floor(x);
  const t = x - i;
  return hash(i) + (hash(i + 1) - hash(i)) * t * t * (3 - 2 * t);
}

class Corners {
  readonly position: number[] = [];
  /** How far a corner is from the nearest tear, its share of the way along a flap, a number. */
  readonly rim: number[] = [];
  readonly index: number[] = [];

  add(x: number, y: number, z: number, edge: number, along: number, own: number): number {
    this.position.push(x, y, z);
    this.rim.push(edge, along, own);
    return this.position.length / 3 - 1;
  }

  /** Joins `columns` by `rows` corners laid down row by row from `first`. */
  grid(first: number, columns: number, rows: number): void {
    for (let i = 0; i < columns - 1; i++) {
      for (let k = 0; k < rows - 1; k++) {
        const a = first + i * rows + k;
        this.index.push(a, a + rows, a + 1, a + 1, a + rows, a + rows + 1);
      }
    }
  }

  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(Float32Array.from(this.position), 3));
    geometry.setAttribute("rim", new BufferAttribute(Float32Array.from(this.rim), 3));
    geometry.setIndex(this.index);
    geometry.computeVertexNormals();
    return geometry;
  }
}

/** The page round the hole, flat, facing local z. */
export function pageGeometry(): BufferGeometry {
  const around = 260;
  const across = 5;
  const corners = new Corners();
  for (let i = 0; i <= around; i++) {
    const k = i % around;
    const a = (k / around) * Math.PI * 2;
    const inner = PAGE.inner + PAGE.inward * (wave(k * 0.4) - 0.5);
    const slow = 0.6 * Math.sin(a * 3 + 1) + 0.4 * Math.sin(a * 7 + 4);
    const outer = PAGE.outer + PAGE.outward * (0.6 * slow + 0.7 * (wave(k * 0.23 + 50) - 0.5) + 0.3 * wave(k * 0.9));
    for (let j = 0; j <= across; j++) {
      const r = inner + ((outer - inner) * j) / across;
      corners.add(Math.cos(a) * r, Math.sin(a) * r, 0, Math.min(r - inner + 1, outer - r), 0, k / around);
    }
  }
  corners.grid(0, around + 1, across + 1);
  return corners.build();
}

/** How far out from its root and off the page a flap is, `s` of the way along it. */
function profile(flap: Flap, s: number): [number, number] {
  let out = 0;
  let off = 0;
  const steps = Math.max(1, Math.ceil(s * 40));
  for (let i = 0; i < steps; i++) {
    const at = ((i + 0.5) / steps) * s;
    const rolled = Math.min(1, at / ROLL);
    // It starts toward the middle of the hole, rolls over, and lies back nearly flat
    const angle = Math.PI + (flap.lift - Math.PI) * rolled + flap.tip * Math.max(0, at - 0.55);
    out += (Math.cos(angle) * flap.long * s) / steps;
    off += (Math.sin(angle) * flap.long * s) / steps;
  }
  return [out, off];
}

/** All of `flaps` as one thing. */
export function flapGeometry(flaps: readonly Flap[]): BufferGeometry {
  const corners = new Corners();
  for (const flap of flaps) {
    const a = flap.turn * Math.PI * 2;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const first = corners.position.length / 3;
    for (let i = 0; i <= ALONG; i++) {
      const along = i / ALONG;
      const [out, off] = profile(flap, along);
      // A tear runs to a point, never straight
      const narrow = (1 - along) ** 0.66;
      const drift = (wave(along * 3 + flap.seed) - 0.5) * 2.2 * along;
      for (let k = 0; k <= ACROSS; k++) {
        const u = (k / ACROSS) * 2 - 1;
        const rag = 1 + 0.26 * (wave(along * 9 + flap.seed + (u > 0 ? 40 : 0)) - 0.5);
        const side = u * flap.half * narrow * rag + drift;
        // Paper folds along a straight line: the hole has as many sides as flaps
        const x = Math.cos(flap.half / PAGE.inner) * PAGE.inner + 0.25 + out;
        const z = flap.side * (0.05 + off + 0.1 * (1 - u * u) * along);
        const edge = Math.min((1 - Math.abs(u)) * flap.half * narrow, (1 - along) * flap.long);
        corners.add(x * c - side * s, x * s + side * c, z, edge, along, flap.seed);
      }
    }
    corners.grid(first, ALONG + 1, ACROSS + 1);
  }
  return corners.build();
}
