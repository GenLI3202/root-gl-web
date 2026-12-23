/**
 * What stands where in the last picture: a few large trees in groups where no line runs, the hut
 * at the summit, the lodge below, the lift in a wide arc beside the slope.
 */
import { Vector3 } from "three";
import { random } from "../sim/noise";
import type { Dot } from "./bends";
import type { Frame } from "./hill";

/** Something that stands in the picture: its foot, and how much larger than life */
export interface Standing {
  at: Vector3;
  size: number;
  turn: number;
}

export interface Plan {
  trees: Standing[];
  /** The hut at the summit and the lodge */
  huts: [Standing, Standing];
  towers: Standing[];
  chairs: Standing[];
  stations: Standing[];
  /** Both ropes from the lodge to the summit */
  ropes: Vector3[][];
  /** The white deer, on a day somebody rode after it */
  deer: Standing | null;
}

/** A place on the sheet, 0 … 1 from the upper left */
type Point = readonly [number, number];
interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Where the doors are: across the sheet, -1 … 1 */
export const DOORS = { summit: 0, lodge: 0.22 } as const;
/** Shares of the sheet's width the huts take, and at least of its height */
const HUTS = { summit: [0.078, 0.085], lodge: [0.122, 0.15] } as const;
/** A model's own measures, metres */
const MODEL = { hut: 12, tree: 10, tower: 9, chair: 2.6 } as const;
/** The arc: from the lodge up, bulging to the right */
const ARC = { from: 0.985, to: 0.03, out: 0.46, towers: 8 } as const;
/** Trees of the slope in groups, and small ones along the shoulders */
const GROUPS = { most: 26, tries: 1500 } as const;

/** The deer's height as a share of the sheet's, and in metres as it is modelled */
const DEER = { high: 0.115, model: 2.45 } as const;

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export function layOut(
  frame: Frame,
  lines: readonly (readonly Dot[])[],
  kept: readonly Box[],
  seed = 5,
  met = false,
): Plan {
  const upright = frame.aspect < 1;
  const width = (z: number, [across, high]: readonly [number, number]): number =>
    Math.max(across * 2 * frame.half(z), high * frame.high(z) * (upright ? 0.9 : 1));
  const hut = (u: number, v: number, share: readonly [number, number], sink: number): Standing => {
    const at = frame.place(u, v);
    const size = width(at.z, share) / MODEL.hut;
    at.y -= sink * size;
    return { at, size, turn: Math.PI };
  };
  const huts: Plan["huts"] = [
    hut(DOORS.summit, 0.004, HUTS.summit, 0.5),
    hut(DOORS.lodge, 1.0, HUTS.lodge, 0.45),
  ];

  // ── the lift ──
  const arc = (t: number): Vector3 => {
    const v = mix(ARC.from, ARC.to, t);
    const bulge = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** 0.85;
    const u = mix(DOORS.lodge + (upright ? 0.24 : 0.13), DOORS.summit + (upright ? 0.2 : 0.09), t);
    return frame.place(u + bulge * ARC.out * (upright ? 0.86 : 1), v);
  };
  const towers: Standing[] = [];
  const tops: Vector3[] = [];
  for (let i = 0; i < ARC.towers; i++) {
    const at = arc((i + 0.62) / (ARC.towers + 0.24));
    const size = (frame.high(at.z) * (upright ? 0.047 : 0.058)) / MODEL.tower;
    at.y -= size * 0.3;
    towers.push({ at, size, turn: 0 });
    tops.push(new Vector3(at.x, at.y + size * MODEL.tower, at.z));
  }
  const [low, high] = [arc(-0.01), arc(1)];
  const stations = [low, high].map((at, i) => ({ at: at.clone(), size: huts[i ? 0 : 1].size * 0.42, turn: i ? 0 : Math.PI }));
  low.y += stations[0].size * 3;
  high.y += stations[1].size * 3;
  const holds = [low, ...tops, high];
  const hang = (side: number): Vector3[] => {
    const rope: Vector3[] = [];
    for (let i = 0; i + 1 < holds.length; i++) {
      const [a, b] = [holds[i], holds[i + 1]];
      const [sa, sb] = [towers[i - 1]?.size ?? 1, towers[i]?.size ?? 1];
      const steps = 10;
      for (let k = i ? 1 : 0; k <= steps; k++) {
        const t = k / steps;
        const p = new Vector3().lerpVectors(a, b, t);
        p.x += side * 1.7 * mix(sa, sb, t);
        p.y -= 4 * t * (1 - t) * a.distanceTo(b) * 0.045;
        rope.push(p);
      }
    }
    return rope;
  };
  const ropes = [hang(-1), hang(1)];
  const chairs: Standing[] = [];
  for (let i = 0; i + 1 < holds.length; i++) {
    const rope = ropes[i % 2];
    const at = rope[Math.min(rope.length - 1, i * 10 + 5)].clone();
    const size = (frame.high(at.z) * (upright ? 0.026 : 0.03)) / MODEL.chair;
    chairs.push({ at, size, turn: i % 2 ? Math.PI : 0 });
  }

  // ── the wood ──
  const next = random(seed);
  const near: Point[] = [];
  const { aspect } = frame;
  for (const line of lines) {
    line.forEach((dot, i) => {
      if (i % 2) return;
      const [x, y] = frame.project(frame.place(dot.u, dot.v));
      near.push([x + dot.dx / aspect, y + dot.dy]);
    });
  }
  for (const p of [...ropes[0], ...[...towers, ...stations].map((t) => t.at)]) near.push(frame.project(p));
  const boxes: Box[] = [...kept];
  for (const [i, { at, size }] of huts.entries()) {
    const [x, y] = frame.project(at);
    const wide = (size * MODEL.hut) / (2 * frame.half(at.z));
    const tall = wide * aspect;
    boxes.push({ x0: x - wide * 0.62, x1: x + wide * 0.62, y0: y - tall * 0.8, y1: y + tall * (i ? 0.5 : 0.3) });
  }

  const trees: Standing[] = [];
  const held: { x: number; y: number; h: number }[] = [];
  /** A tree's height as a share of the sheet's: larger the nearer it stands */
  const small = Math.min(1, 0.26 + 0.6 * aspect);
  const tall = (y: number): number => small * mix(0.054, 0.142, Math.max(0, y - 0.12) / 0.8);
  const free = (x: number, y: number, h: number): boolean => {
    const half = (h * 0.32) / aspect;
    const [x0, x1, y0, y1] = [x - half, x + half, y - h, y];
    if (x0 < 0.03 || x1 > 0.97 || y > 0.955) return false;
    if (boxes.some((b) => x1 > b.x0 && x0 < b.x1 && y1 > b.y0 && y0 < b.y1)) return false;
    const gap = 0.014;
    return !near.some(
      ([px, py]) => px > x0 - gap / aspect && px < x1 + gap / aspect && py > y0 - gap && py < y1 + gap,
    );
  };
  const stand = (x: number, y: number, h: number): boolean => {
    if (!free(x, y, h)) return false;
    const u = 2 * x - 1;
    const at = frame.place(u, frame.at(u, y));
    const size = (h * frame.high(at.z)) / MODEL.tree;
    at.y -= size * 0.25;
    trees.push({ at, size, turn: next() * Math.PI * 2 });
    return true;
  };
  // The deer first, where it has room: the wood grows round it
  let deer: Standing | null = null;
  for (let i = 0; met && !deer && i < 400; i++) {
    // From the middle of the left half outward, a little further each time
    const x = 0.27 + (0.22 * next() - 0.11) * (1 + i / 130);
    const y = 0.56 + (0.3 * next() - 0.15) * (1 + i / 200);
    const h = small * DEER.high;
    const beside = (h * 0.34) / aspect;
    if (![-beside, 0, beside].every((dx) => free(x + dx, y, h))) continue;
    const u = 2 * x - 1;
    const at = frame.place(u, frame.at(u, y));
    deer = { at, size: (h * frame.high(at.z)) / DEER.model, turn: 1.5 };
    boxes.push({ x0: x - beside * 2.2, x1: x + beside * 2.2, y0: y - h * 1.1, y1: y + h * 0.35 });
  }
  let groups = 0;
  const most = upright ? 20 : GROUPS.most;
  for (let i = 0; i < GROUPS.tries && groups < most; i++) {
    const x = 0.04 + 0.92 * next();
    const y = 0.2 + 0.74 * next() ** 0.9;
    const h = tall(y) * (0.86 + 0.28 * next());
    const room = held.some(
      (g) => Math.hypot((g.x - x) * aspect, (g.y - y) * 1.35) < 1.02 * (g.h + h),
    );
    if (room || !stand(x, y, h)) continue;
    held.push({ x, y, h });
    groups += 1;
    // One or two smaller ones beside it, a little further up or down the slope
    const others = 1 + Math.floor(next() * 3.2);
    for (let k = 0; k < others; k++) {
      const side = k % 2 ? -1 : 1;
      const off = (0.34 + 0.2 * k + 0.12 * next()) * h * (next() > 0.5 ? side : -side);
      stand(x + off / aspect, y + (next() - 0.35) * h * 0.24, h * (0.78 - 0.16 * k) * (0.86 + 0.2 * next()));
    }
  }
  // Along the shoulders the wood ends in rows of small trees
  for (const side of [-1, 1]) {
    for (let g = 0; g < 3; g++) {
      const u0 = side * (0.36 + 0.24 * g + 0.06 * next());
      const v0 = 0.015 + 0.075 * next();
      const count = 4 + Math.floor(next() * 5);
      for (let k = 0; k < count; k++) {
        const u = u0 + ((k - count / 2) * 0.021 + 0.006 * next()) * (upright ? 2.2 : 1);
        if (Math.abs(u) > 0.95) continue;
        const [x, y] = frame.project(frame.place(u, v0 + 0.012 * next()));
        stand(x, y, tall(0.12) * (0.55 + 0.4 * next()));
      }
    }
  }
  trees.sort((a, b) => b.at.z - a.at.z);
  return { trees, huts, towers, chairs, stations, ropes, deer };
}
