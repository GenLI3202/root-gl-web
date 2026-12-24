/**
 * The rock under the pavilion. Its platform reaches out over the bank and the water beside it:
 * boulders piled up from the lake's bed and the grass carry it there, struck as those that lean on
 * the platform are, with flat faces and moss on top. World coordinates, metres.
 */
import { BufferAttribute, BufferGeometry } from "three";
import { Geo, MAT, SURFACE } from "../kit";
import type { Vec3 } from "../kit";
import { PLACE, toWorld } from "../layout";
import { rng, smoothstep } from "../noise";
import { C, mix } from "../palette";
import type { Height } from "./planting";

/** How far the platform with its rocks reaches, every fifteen degrees from +x toward +z */
export const REACH: readonly number[] = [
  3.3, 3.9, 3.9, 3.1, 3, 2.9, 2.9, 3, 3.2, 3.3, 3.45, 3.8,
  4.1, 3.7, 3.3, 3.55, 3.15, 2.85, 3.05, 3.35, 3.95, 4.1, 4.2, 3.8,
];
/** The platform's underside, over the pavilion's own zero */
export const UNDERSIDE = -0.22;
/** Boulders are about so tall, and reach so far into the ground and up behind the edge over them */
const TALL = 1.15;
const SUNK = 0.35;
const BEHIND = 0.24;
/** Where the lake's bed is deep they go down so far under the water, no further */
const BED = -0.7;

type Plane = readonly [Vec3, number];

const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 =>
  [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Faces struck off an egg of these half sizes, all round it, on its shoulders and on top */
function struck(half: Vec3, random: () => number): Plane[] {
  const planes: Plane[] = [];
  const strike = (turn: number, rise: number, deep: number): void => {
    const n: Vec3 = [
      Math.cos(turn) * Math.cos(rise), Math.sin(rise), Math.sin(turn) * Math.cos(rise),
    ];
    planes.push([n, Math.hypot(n[0] * half[0], n[1] * half[1], n[2] * half[2]) * deep]);
  };
  const [round, from] = [Math.PI * 2, random() * 6];
  for (let i = 0; i < 6; i += 1) {
    strike(from + ((i + 0.6 * random()) * round) / 6, -0.2 + 0.5 * random(), 0.8 + 0.2 * random());
  }
  for (let i = 0; i < 4; i += 1) {
    strike(from + ((i + 0.8 * random()) * round) / 4, 0.6 + 0.4 * random(), 0.78 + 0.2 * random());
    strike(from + ((i + 0.8 * random()) * round) / 4, -0.9 + 0.3 * random(), 0.85 + 0.1 * random());
  }
  strike(random() * round, 1.35 + 0.2 * random(), 0.95);
  strike(random() * round, -1.45, 1);
  return planes;
}

/** The body that planes cut out, as flat triangles seen from outside */
function carve(planes: readonly Plane[]): BufferGeometry {
  const corners: Vec3[][] = planes.map(() => []);
  for (let i = 0; i < planes.length; i += 1) {
    for (let j = i + 1; j < planes.length; j += 1) {
      const line = cross(planes[i][0], planes[j][0]);
      for (let k = j + 1; k < planes.length; k += 1) {
        const whole = dot(line, planes[k][0]);
        if (Math.abs(whole) < 1e-6) continue;
        const [a, b] = [cross(planes[j][0], planes[k][0]), cross(planes[k][0], planes[i][0])];
        const [da, db, dc] = [planes[i][1], planes[j][1], planes[k][1]];
        const at = [0, 1, 2].map((n) => (a[n] * da + b[n] * db + line[n] * dc) / whole);
        const corner: Vec3 = [at[0], at[1], at[2]];
        if (planes.some(([n, reach]) => dot(n, corner) > reach + 1e-6)) continue;
        for (const face of [i, j, k]) corners[face].push(corner);
      }
    }
  }
  const position: number[] = [];
  const normals: number[] = [];
  corners.forEach((own, face) => {
    if (own.length < 3) return;
    const [normal] = planes[face];
    const middle = [0, 1, 2].map((n) => own.reduce((sum, p) => sum + p[n], 0) / own.length);
    const from = (p: Vec3): Vec3 => [p[0] - middle[0], p[1] - middle[1], p[2] - middle[2]];
    const right = from(own[0]);
    const up = cross(normal, right);
    const turn = (p: Vec3): number => Math.atan2(dot(from(p), up), dot(from(p), right));
    const ring = [...own].sort((p, q) => turn(p) - turn(q));
    for (let n = 1; n < ring.length - 1; n += 1) {
      position.push(...ring[0], ...ring[n], ...ring[n + 1]);
      normals.push(...normal, ...normal, ...normal);
    }
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normals), 3));
  return geometry;
}

/** The boulders, set on the ground as it is drawn */
export function buildPavilionFoot(height: Height): Geo {
  const geo = new Geo();
  const random = rng(1717);
  const top = PLACE.pavilion.y + UNDERSIDE;
  REACH.forEach((reach, n) => {
    const turn = ((n + 0.5) / REACH.length) * Math.PI * 2;
    const spot = (out: number, aside = 0): Vec3 =>
      toWorld(PLACE.pavilion, [Math.cos(turn + aside) * out, 0, Math.sin(turn + aside) * out]);
    const [ex, , ez] = spot(reach);
    const ground = Math.max(height(ex, ez), BED);
    // Where the platform rests on the ground none is due
    if (top - ground < 0.04) return;
    let foot = ground - SUNK;
    const head = top + BEHIND;
    // One on the other, no two columns alike, so that no seam runs along the pile
    for (let layer = 0; foot < head - 0.05; layer += 1) {
      const left = head - foot;
      const tall = left < TALL * 1.45 ? left : TALL * (0.72 + 0.6 * random());
      const [deep, wide] = [0.6 + 0.22 * random(), 0.6 + 0.24 * random()];
      // The pile leans out a little toward its foot
      const out = reach - deep + 0.08 + 0.13 * (left - tall) + 0.2 * (random() - 0.5);
      const [x, , z] = spot(out, (layer % 2 === 0 ? 0 : 0.13) + 0.08 * (random() - 0.5));
      const moss = mix(C.moss, C.mossBlue, random());
      const ochre = mix(C.stoneOchre, C.stoneOchreDeep, 0.8 * random());
      const tone = mix(ochre, C.rockWarm, 0.3 + 0.25 * random());
      // The topmost ends behind the platform's edge, the others reach up under the next
      const more = tall === left ? 0 : 0.3;
      const half: Vec3 = [deep, (tall + more) / 2, wide];
      geo.add(carve(struck(half, random)), {
        at: [x, foot + half[1], z],
        rot: [0, PLACE.pavilion.yaw - turn, 0],
        mat: MAT.rock,
        surface: SURFACE.inkrock,
        // Moss on whatever faces the sky
        tint: (_, normal) => mix(tone, moss, 0.6 * smoothstep(0.5, 0.95, normal.y)),
      });
      foot += tall;
    }
  });
  return geo;
}
