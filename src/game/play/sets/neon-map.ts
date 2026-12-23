/** The plan of neon city: where its towers and signs stand. Plain numbers. */
import { FIRST_HEADING, inRoom, ROOM } from "./room";

/** Height of the streets. */
export const STREET = -640;
/** From one street to the next, and how wide the avenue under the first view is. */
export const BLOCK = 128;
export const AVENUE = 74;
/** The city ends here, far in the haze. */
const CITY_EDGE = 1500;
/** No roof under the room of play comes nearer to it than this. */
const ROOF_CLEAR = 24;

/** A box of a building, in the plan of the city: x along the avenue, z across it. */
export interface Tower {
  x: number;
  z: number;
  /** Breadth along x and z. */
  wide: number;
  deep: number;
  /** Where it begins and ends. */
  foot: number;
  top: number;
  /** A number of its own, 0..1. */
  seed: number;
}

/** A sign on a wall that looks toward the middle of the city. */
export interface Sign {
  x: number;
  z: number;
  /** Middle of its height. */
  y: number;
  /** Unit normal of the wall. */
  nx: number;
  nz: number;
  wide: number;
  tall: number;
  /** Glyphs under each other. */
  glyphs: number;
  seed: number;
}

/** A place in the plan of the city as a place in the world. */
export function inWorld(x: number, z: number): { x: number; z: number } {
  const c = Math.cos(FIRST_HEADING);
  const s = Math.sin(FIRST_HEADING);
  return { x: x * c - z * s, z: x * s + z * c };
}

/** How high a roof may reach `r` from the middle, before chance has its say. */
function skyline(r: number): number {
  if (r < ROOM.radius + BLOCK) return ROOM.low - ROOF_CLEAR - Math.max(0, 230 - r) * 1.1;
  // A wall of towers round the room, sinking toward the edge of the city
  return 175 - Math.max(0, r - 520) * 0.24;
}

/** True when no part of a box stands in the room of play. */
export function clearOfRoom(t: Tower): boolean {
  if (t.top < ROOM.low) return true;
  const near = Math.hypot(
    Math.max(0, Math.abs(t.x) - t.wide / 2),
    Math.max(0, Math.abs(t.z) - t.deep / 2),
  );
  return !inRoom({ x: near, y: 0, z: 0 });
}

/**
 * How awake the quarter round a place is, 0..1: the lights lie in a few crowds with sleeping
 * quarters between them, and are thinnest under the room of play.
 */
export function awakeAt(x: number, z: number): number {
  const wave = Math.sin(x / 170 + 0.9) * Math.cos(z / 210 - 0.7) + 0.5 * Math.sin((x - z) / 120 + 2);
  const crowd = Math.min(1, Math.max(0, (wave + 0.1) / 0.8));
  const out = Math.min(1, Math.max(0, (Math.hypot(x, z) - 180) / 240));
  return crowd * (0.35 + 0.65 * out);
}

/** The buildings, nearest first: one to three boxes on every other block. */
export function cityPlan(random: () => number, share = 1): Tower[] {
  const towers: Tower[] = [];
  const reach = Math.ceil(CITY_EDGE / BLOCK);
  for (let i = -reach; i <= reach; i++) {
    for (let k = -reach; k <= reach; k++) {
      const x = (i + 0.5) * BLOCK;
      const side = k < 0 ? -1 : 1;
      const z = (k + 0.5) * BLOCK + side * (AVENUE - 26) * 0.5;
      const r = Math.hypot(x, z);
      const luck = random();
      const seed = random();
      const wide = 58 + 34 * random();
      const deep = 58 + 34 * random();
      const setback = random();
      if (r > CITY_EDGE || luck > (r > 900 ? 0.84 * share : r < 300 ? 0.66 : 0.8)) continue;
      const rise = 0.34 + 0.66 * random() ** 1.5;
      const top = STREET + (skyline(r) - STREET) * rise;
      const base: Tower = { x, z, wide, deep, foot: STREET, top, seed };
      const body = clearOfRoom(base) ? base : { ...base, top: Math.min(top, ROOM.low - ROOF_CLEAR) };
      towers.push(body);
      // The taller ones step back twice on the way up
      if (rise < 0.6 || r > 1100) continue;
      const step = 0.62 - 0.2 * setback;
      const mid = body.foot + (body.top - body.foot) * (0.55 + 0.3 * setback);
      towers[towers.length - 1] = { ...body, top: mid };
      towers.push({ ...body, wide: wide * step, deep: deep * step, foot: mid, seed: (seed * 7) % 1 });
    }
  }
  return towers.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
}

/** Signs on the walls of some towers, on the side that looks toward the middle. */
export function signPlan(towers: readonly Tower[], random: () => number): Sign[] {
  const signs: Sign[] = [];
  for (const t of towers) {
    const r = Math.hypot(t.x, t.z);
    const luck = random();
    const across = random() - 0.5;
    const up = random();
    const seed = random();
    const tall = t.top - t.foot;
    if (r < 200 || r > 900 || luck > 0.2 || tall < 120) continue;
    const alongX = Math.abs(t.x) > Math.abs(t.z);
    const nx = alongX ? -Math.sign(t.x) : 0;
    const nz = alongX ? 0 : -Math.sign(t.z);
    const glyphs = 2 + Math.floor(seed * 4);
    const wide = 15 + 9 * across + 9;
    const breadth = (alongX ? t.deep : t.wide) - wide;
    signs.push({
      x: t.x + nx * (t.wide / 2 + 1.5) + (alongX ? 0 : across * breadth),
      z: t.z + nz * (t.deep / 2 + 1.5) + (alongX ? across * breadth : 0),
      y: t.top - wide * glyphs * 0.6 - up * Math.max(0, Math.min(220, tall) - wide * glyphs * 1.2),
      nx,
      nz,
      wide,
      tall: wide * glyphs * 1.08,
      glyphs,
      seed,
    });
  }
  return signs;
}
