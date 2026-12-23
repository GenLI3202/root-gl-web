/** The climbing hall around the route: the wall in its panels, volumes, mats, the skylight, the platform on top */
import {
  AddEquation, BufferGeometry, Color, CustomBlending, Group, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry,
  ShaderMaterial, Vector3,
} from "three";
import type { Inks } from "../ink";
import { Kit, oval, withRim } from "../kit";
import type { Ink, P2, P3 } from "../kit";
import { breathe } from "../page";
import { bolt, footing, lump } from "./holds";
import type { CoreHold } from "./climber-core.js";
import { SUN } from "./palette";
import { HALF, spot, stretchAt, STRETCHES, TOP } from "./wall";

/** a place on the wall that has to stay free: x, v, half its width, its height */
export type Taken = readonly [number, number, number, number];

export interface Hall {
  group: Group;
  glow: Mesh;
  /** the light stands over the wall for whoever is on the mat, and behind the platform for whoever is up there */
  light(high: boolean): void;
  shine(css: string): void;
  dispose(): void;
}

const WALL_INK = ["wall", "wall", "steep", "roof", "wall", "wall"] as const;
const LINE = 0.022;
const SEAM = 0.012;

/** the same numbers every time, or the wall would look different at each visit */
function dice(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function panels(kit: Kit): void {
  STRETCHES.forEach((s, i) => {
    const end = s.v + s.long - 1e-4;
    kit.face([spot(-HALF, s.v), spot(HALF, s.v), spot(HALF, end), spot(-HALF, end)], [WALL_INK[i], 0]);
    kit.line(spot(-HALF, end), spot(HALF, end), "line", LINE);
    for (let v = s.v + 1.22; v < end - 0.3; v += 1.22) kit.line(spot(-HALF, v, 0.002), spot(HALF, v, 0.002), "seam", SEAM);
    let row = 0;
    for (let v = s.v; v < end - 0.05; v += 1.22, row += 1)
      for (let x = -HALF + (row % 2 ? 1.22 : 2.44); x < HALF; x += 2.44) kit.line(spot(x, v, 0.002), spot(x, Math.min(end, v + 1.22), 0.002), "seam", SEAM);
    /* the holes for the bolts */
    let n = 0;
    for (let v = s.v + 0.3; v < end - 0.1; v += 0.61, n += 1)
      for (let x = -HALF + (n % 2 ? 0.3 : 0.65); x < HALF; x += 0.71) {
        const ring = Array.from({ length: 6 }, (_, k): P3 => spot(x + Math.cos((k / 6) * 6.283) * 0.02, v + Math.sin((k / 6) * 6.283) * 0.02, 0.004));
        kit.face(ring, ["dot", 0]);
      }
  });
  /* its ends, seen where it leans out */
  for (const x of [-HALF, HALF])
    kit.at([x, 0, 0], () => {
      const edge: P2[] = [[-1.2, 0], ...STRETCHES.map((s): P2 => [s.z, s.y]), [TOP.z, TOP.y], [-1.2, TOP.y]];
      kit.cut(edge, 0, ["side", 0], ["side", 0], "line", LINE);
    }, [-90, 0, 0]);
}

/** the walls on either side, turned toward the middle of the hall */
function bays(kit: Kit, lumps: Kit): void {
  for (const [side, high] of [[-1, 13.5], [1, 16]] as const) {
    const at = (k: number, y: number): P3 => [side * (HALF + 7 * k), y, -0.2 + 7.5 * k];
    kit.face([at(0, 0), at(1, 0), at(1, high - 2), at(0, high)], "bay");
    kit.line(at(0, high), at(1, high - 2), "line", LINE);
    for (let y = 2.44; y < high; y += 2.44) kit.line(at(0, y), at(1, (y * (high - 2)) / high), "seam", SEAM);
    for (const k of [0.33, 0.66]) kit.line(at(k, 0), at(k, high - 2 * k), "seam", SEAM);
    /* the same wood as in the middle: holes, a few volumes, routes for another day */
    const turn: P3 = [side * -47, 0, 0];
    const put = (k: number, y: number): P3 => {
      const [x, , z] = at(k, y);
      return [x - side * 0.006, y, z + 0.006];
    };
    for (let y = 0.5, row = 0; y < high - 2.4; y += 0.82, row += 1)
      for (let k = row % 2 ? 0.05 : 0.1; k < 0.98; k += 0.1) kit.at(put(k, y), () => kit.cut(oval(0, 0, 0.022, 0.022, 6), 0, ["dot", 0], "dot", ""), turn);
    for (const [k, y, r, spin] of BAY_VOLUMES[side]) kit.at(put(k, y), () => pyramid(kit, r), [side * -47, 0, spin]);
    const roll = dice(side < 0 ? 311 : 907);
    for (let i = 0; i < 26; i += 1) {
      const [k, y, size, spin, tone] = [0.06 + roll() * 0.88, 0.8 + roll() * (high - 4), 1.1 + roll() * 0.8, roll() * 360, roll()];
      if (BAY_VOLUMES[side].some(([a, b, r]) => Math.hypot((k - a) * 10, y - b) < r * 1.4 + 0.3)) continue;
      /* the title stands before the left one */
      if (side < 0 && y < 9.5) continue;
      const hold = { kind: "sloper", w: 0.26, d: 0.18, deep: 0.09, size } as const;
      const own: P3 = [side * -47, 0, spin];
      lumps.at(put(k, y), () => lump(lumps, hold, tone < 0.45 ? "plain" : tone < 0.75 ? "rose" : "blue"), own);
      kit.at(put(k, y), () => footing(kit, hold, "line"), own);
    }
  }
}

/** by side: how far along the bay, how high, how big, how it is turned */
const BAY_VOLUMES: Readonly<Record<-1 | 1, readonly (readonly [number, number, number, number])[]>> = {
  [-1]: [[0.15, 10.7, 1, 64]],
  1: [[0.7, 4.4, 2.1, 100], [0.3, 9.4, 1.5, 10], [0.24, 3.2, 0.9, 200]],
};

/** a pyramid on the kit's own xy plane */
function pyramid(kit: Kit, r: number): void {
  const base = [1.25, 0.95, 1.05].map((k, i): P3 => {
    const a = ((i * 120 + (i === 1 ? 18 : 0)) * Math.PI) / 180;
    return [Math.cos(a) * k * r, Math.sin(a) * k * r, 0];
  });
  const tip: P3 = [r * 0.12, r * 0.1, r * 0.5];
  base.forEach((p, i) => {
    kit.face([p, base[(i + 1) % 3], tip], "volume");
    kit.line(p, base[(i + 1) % 3], "line", LINE);
    kit.line(p, tip, "line", LINE);
  });
}

/** pyramids of wood screwed to the wall: x, v, how big, how it is turned, how far out */
const VOLUMES: readonly (readonly [number, number, number, number, number])[] = [
  [7.1, 5.3, 2, 170, 1], [5.1, 7.6, 1.15, 60, 0.6], [-6.6, 12.4, 1.2, 200, 0.6],
  [4.5, 12.6, 1.6, 20, 0.8], [-4.3, 13.1, 1.35, 140, 0.7], [-2.95, 11.9, 0.6, 30, 0.34], [2.9, 11.7, 0.62, 95, 0.36],
  [0.5, 14.7, 0.42, 200, 0.26], [-0.9, 15, 0.36, 40, 0.22], [7.2, 10.3, 0.9, 75, 0.5], [7.4, 6, 0.7, 100, 0.4],
  [3.9, 22.4, 1, 10, 0.5], [-4.2, 22.6, 1.15, 130, 0.55],
];

function volume(kit: Kit, [x, v, r, turn, out]: (typeof VOLUMES)[number]): void {
  const corner = [1.25, 0.95, 1.05].map((k, i): [number, number] => {
    const a = ((turn + i * 120 + (i === 1 ? 18 : 0)) * Math.PI) / 180;
    return [x + Math.cos(a) * k * r, v + Math.sin(a) * k * r];
  });
  const base = corner.map(([a, b]) => spot(a, b, 0.005));
  const tip = spot(x + r * 0.12, v + r * 0.1, out);
  /* its shadow: the tip laid on the wood along the light */
  const s = stretchAt(v);
  const normal = new Vector3(0, -Math.sin((s.over * Math.PI) / 180), Math.cos((s.over * Math.PI) / 180));
  const light = SUN.clone().addScaledVector(normal, 0.6);
  const fall = new Vector3(...tip).addScaledVector(light, -(out - 0.008) / light.dot(normal));
  const dark: P3 = [fall.x, fall.y, fall.z];
  const lift = (p: P3): P3 => [p[0] + normal.x * 0.004, p[1] + normal.y * 0.004, p[2] + normal.z * 0.004];
  for (let i = 0; i < 3; i += 1) kit.face([lift(base[i]), lift(base[(i + 1) % 3]), dark], ["shade", 0]);
  for (let i = 0; i < 3; i += 1) {
    const [p, q] = [base[i], base[(i + 1) % 3]];
    kit.face([p, q, tip], "volume");
    kit.line(p, q, "line", LINE);
    kit.line(p, tip, "line", LINE);
    for (const [k, l] of [[0.3, 0.3], [0.5, 0.22]] as const) {
      const c = [0, 1, 2].map((j) => p[j] + (q[j] - p[j]) * k + (tip[j] - p[j]) * l) as unknown as P3;
      const n = new Vector3(...q).sub(new Vector3(...p)).cross(new Vector3(...tip).sub(new Vector3(...p))).normalize();
      if (n.dot(normal) < 0) n.negate();
      const u = new Vector3(...q).sub(new Vector3(...p)).normalize();
      const w = n.clone().cross(u);
      kit.face(
        Array.from({ length: 6 }, (_, m): P3 => {
          const [cu, cw] = [Math.cos((m / 6) * 6.283) * 0.022, Math.sin((m / 6) * 6.283) * 0.022];
          return [c[0] + u.x * cu + w.x * cw + n.x * 0.006, c[1] + u.y * cu + w.y * cw + n.y * 0.006, c[2] + u.z * cu + w.z * cw + n.z * 0.006];
        }),
        ["dot", 0],
      );
    }
  }
}

/** holds of other routes, wherever nothing else is */
function others(lumps: Kit, flat: Kit, taken: readonly Taken[]): void {
  const roll = dice(77);
  const placed: [number, number][] = [];
  const kinds: CoreHold["kind"][] = ["jug", "sloper", "edge", "pinch", "sloper"];
  for (let i = 0; i < 420 && placed.length < 74; i += 1) {
    const [x, v] = [(roll() * 2 - 1) * (HALF - 0.6), 0.7 + roll() * (TOP.v - 1.4)];
    const steep = stretchAt(v).over > 30;
    const [size, turn, kind, tone] = [1.1 + roll() * 0.9, roll() * 360, kinds[Math.floor(roll() * kinds.length)], roll()];
    if (steep && Math.abs(x) < 3.4) continue;
    if (taken.some(([a, b, half, high]) => Math.abs(x - a) < half + 0.25 && v > b - 0.25 && v < b + high + 0.25)) continue;
    if (VOLUMES.some(([a, b, r]) => Math.hypot(x - a, v - b) < r * 1.35 + 0.2)) continue;
    if (placed.some(([a, b]) => Math.hypot(x - a, v - b) < 1.15)) continue;
    placed.push([x, v]);
    const hold = { kind, w: 0.24, d: kind === "edge" ? 0.09 : 0.17, deep: 0.09, size };
    const ink = tone < 0.52 ? "rose" : tone < 0.7 ? "blue" : "plain";
    const turned: P3 = [0, stretchAt(v).over, turn];
    lumps.at(spot(x, v), () => lump(lumps, hold, ink), turned);
    flat.at(spot(x, v, 0.005), () => footing(flat, hold, "line"), turned);
    flat.at(spot(x, v), () => bolt(flat, hold, ink), turned);
  }
}

/** a square bar between two points */
function beam(kit: Kit, from: P3, to: P3, wide: number, ink: Ink): void {
  const [p, q] = [new Vector3(...from), new Vector3(...to)];
  const way = q.clone().sub(p).normalize();
  const u = new Vector3(Math.abs(way.x) > 0.8 ? 0 : 1, 0, Math.abs(way.x) > 0.8 ? 1 : 0).cross(way).normalize().multiplyScalar(wide / 2);
  const w = way.clone().cross(u);
  const at = (end: Vector3, a: number, b: number): P3 => {
    const c = end.clone().addScaledVector(u, a).addScaledVector(w, b);
    return [c.x, c.y, c.z];
  };
  const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const;
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % 4];
    kit.face([at(p, a, b), at(p, c, d), at(q, c, d), at(q, a, b)], ink);
    kit.line(at(p, a, b), at(q, a, b), "line", LINE);
  });
}

/** glass over the hall and behind the platform, held by the hall's purple trusses */
function skylight(kit: Kit): void {
  const [high, back, front, half] = [30, -7, 19, 16.5];
  const roofAt = (x: number, z: number): P3 => [x, high + 2.2 - Math.abs(x) * 0.13, z];
  for (let x = -15; x <= 15; x += 5) beam(kit, roofAt(x, back), roofAt(x, front), 0.42, "beam");
  for (let z = back; z <= front; z += 4.3) for (const s of [-1, 1]) beam(kit, roofAt(0, z), roofAt(s * half, z), 0.3, "beam");
  for (let x = -17.5; x <= 17.5; x += 2.5) kit.line(roofAt(x, back), roofAt(x, front), "beam", 0.05);
  /* behind the platform */
  for (let x = -15; x <= 15; x += 3) beam(kit, [x, 12, back], roofAt(x, back), 0.24, "beam");
  for (const y of [21.4, 25.2]) beam(kit, [-half, y, back], [half, y, back], 0.24, "beam");
  for (const s of [-1, 1]) {
    for (let z = back; z <= front; z += 4.3) beam(kit, [s * half, 9, z], roofAt(s * half, z), 0.36, "beam");
    for (let z = back; z < front - 4; z += 4.3) {
      beam(kit, [s * half, 12, z], [s * half, 20.5, z + 4.3], 0.26, "beam");
      beam(kit, [s * half, 20.5, z], roofAt(s * half, z + 4.3), 0.26, "beam");
    }
    for (const y of [12, 20.5]) beam(kit, [s * half, y, back], [s * half, y, front], 0.3, "beam");
  }
}

function clouds(kit: Kit): void {
  const puff = (x: number, y: number, z: number, k: number): void => {
    for (const [dx, dy, rx, ry] of [[0, 0, 3.6, 1.1], [-1.3, 0.8, 1.5, 1.2], [0.7, 1.1, 1.8, 1.6], [2.1, 0.4, 1.2, 0.9]])
      kit.at([x + dx * k, y + dy * k, z], () => kit.cut(oval(0, 0, rx * k, ry * k, 22), 0, ["cloud", 3], "cloud", ""));
  };
  puff(-16, 30, -42, 1.5);
  puff(13, 26, -42, 1.7);
  puff(1, 38, -44, 1.3);
  puff(-34, 24, -40, 1.6);
  puff(36, 34, -40, 1.7);
  /* hills far off, seen only from the top */
  const ridge = Array.from({ length: 25 }, (_, i): P2 => [-72 + i * 6, 14 + Math.sin(i * 1.7) * 2.2 + Math.sin(i * 0.63) * 3.4]);
  kit.at([0, 0, -48], () => kit.cut([[72, -20], ...[...ridge].reverse(), [-72, -20]], 0, ["hill", 3], "hill", ""));
}

function mats(kit: Kit): void {
  const [x0, x1, z1] = [-17, 17, 24];
  kit.face([[x0, 0, z1], [x1, 0, z1], [x1, 0, -0.1], [x0, 0, -0.1]], ["mat", 1]);
  for (const z of [3, 6, 9, 12]) kit.line([x0, 0.004, z], [x1, 0.004, z], "line", LINE);
  for (let x = -16; x <= 16; x += 4) kit.line([x, 0.004, 0], [x, 0.004, z1], "line", LINE);
  kit.line([-HALF, 0.004, 0.01], [HALF, 0.004, 0.01], "line", LINE * 1.3);
}

/** the platform one climbs out on */
function deck(kit: Kit): void {
  const back = -6.6;
  const { y, z } = TOP;
  kit.face([[-HALF, y, z], [HALF, y, z], [HALF, y, back], [-HALF, y, back]], ["deck", 0]);
  kit.line([-HALF, y, z], [HALF, y, z], "line", LINE * 1.4);
  for (const d of [2.4, 4.8, 7.2, 9.6]) kit.line([-HALF, y + 0.004, z - d], [HALF, y + 0.004, z - d], "line", LINE * 0.7);
  for (let x = -6; x <= 6; x += 3) kit.line([x, y + 0.004, z], [x, y + 0.004, back], "line", LINE * 0.7);
}

/** a line across the wall where one part of the course ends */
export function strip(kit: Kit, v: number): void {
  const [a, b] = [v - 0.05, v + 0.05];
  kit.face([spot(-HALF, a, 0.007), spot(HALF, a, 0.007), spot(HALF, b, 0.007), spot(-HALF, b, 0.007)], ["strip", 0]);
  for (const e of [a, b]) kit.line(spot(-HALF, e, 0.009), spot(HALF, e, 0.009), "line", LINE * 0.7);
}

function glowing(): { mesh: Mesh<PlaneGeometry, ShaderMaterial>; shine: (css: string) => void } {
  const tint = new Color();
  const material = new ShaderMaterial({
    uniforms: { uTint: { value: new Vector3(1, 1, 1) } },
    vertexShader: `varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uTint; varying vec2 vAt; void main() { float r = length(vAt); float a = max(smoothstep(0.24, 0.16, r), 0.75 * pow(max(0.0, 1.0 - r), 1.7)); gl_FragColor = vec4(uTint * a, a); }`,
    blending: CustomBlending,
    blendEquation: AddEquation,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new Mesh(new PlaneGeometry(1, 1), material);
  mesh.renderOrder = -9;
  return {
    mesh,
    shine(css) {
      tint.setStyle(css, "");
      material.uniforms.uTint.value.set(tint.r, tint.g, tint.b);
    },
  };
}

export async function makeHall(inks: Inks, taken: readonly Taken[], lines: readonly number[]): Promise<Hall> {
  const kit = new Kit(inks);
  const lumps = new Kit(inks);
  clouds(kit);
  skylight(kit);
  await breathe();
  bays(kit, lumps);
  await breathe();
  mats(kit);
  panels(kit);
  await breathe();
  deck(kit);
  VOLUMES.forEach((v) => volume(kit, v));
  lines.forEach((v) => strip(kit, v));
  await breathe();
  others(lumps, kit, taken);
  await breathe();
  const faces: BufferGeometry = lumps.surfaceGeometry();
  const group = new Group();
  group.add(kit.build(), new Mesh(faces, inks.surface), withRim(faces, inks.rim("line", 0.016, 2.2)));
  const { mesh, shine } = glowing();
  return {
    group,
    glow: mesh,
    light(high) {
      mesh.position.set(...((high ? [6, 62, -34] : [1.5, 61, 0.5]) as [number, number, number]));
      mesh.scale.setScalar(high ? 46 : 74);
      mesh.lookAt(0, high ? 6 : 1, high ? 8 : 11);
    },
    shine,
    dispose() {
      mesh.geometry.dispose();
      mesh.material.dispose();
    },
  };
}
