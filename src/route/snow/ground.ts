/** The snow: the groomed run, the banks and hills on both sides of it, the line down the middle and the far mountains */
import { BufferGeometry, Group, Mesh, ShapeUtils, Vector2 } from "three";
import type { BufferAttribute } from "three";
import type { Inks } from "../ink";
import { Kit, smooth, withRim } from "../kit";
import type { Ink, P2, P3 } from "../kit";
import { DECK, FACE, ramp } from "./land";
import type { Land } from "./land";

const FRONT = 24;
const OFFS = [0.45, 1.05, 1.8, 2.6, 3.6, 4.8, 6.4, 8.6, 11.5, 15, 20, 27, 37, 52, 72, 100, 145, 210];
/** the snow is cut into lengths, so that only those in the picture are drawn */
const LENGTH = 48;

/** which way the snow faces; near the run it is painted as if it lay flat, so that no patch of shade looks like a hole */
const normalAt = (land: Land, x: number, z: number): P3 => {
  const e = 0.25;
  const off = Math.abs(x - land.middle(z)) - land.half(z);
  const k = ramp(3, 13, off);
  if (k === 0) return [0, 1, 0];
  const dx = (k * (land.height(x + e, z) - land.height(x - e, z))) / (2 * e);
  const dz = (k * (land.height(x, z + e) - land.height(x, z - e))) / (2 * e);
  const l = Math.hypot(dx, 1, dz);
  return [-dx / l, 1 / l, -dz / l];
};

/** a sheet over rows of points that share their normals */
function sheet(kit: Kit, rows: readonly (readonly P3[])[], land: Land, ink: Ink, turned: boolean): void {
  const width = rows[0].length;
  const tris: number[] = [];
  for (let r = 0; r < rows.length - 1; r += 1)
    for (let c = 0; c < width - 1; c += 1) {
      const [a, b, d, e] = [r * width + c, r * width + c + 1, (r + 1) * width + c, (r + 1) * width + c + 1];
      if (turned) tris.push(a, d, b, b, d, e);
      else tris.push(a, b, d, b, e, d);
    }
  const points = rows.flat();
  kit.mesh(points, points.map(([x, , z]) => normalAt(land, x, z)), tris, ink);
}

/**
 * where the snow is cut off beside the run: a white lip along the top, under it a narrow blue face in facets, darker
 * toward its foot. It tapers out where the bend ends
 */
function cutFace(kit: Kit, land: Land, zs: readonly number[], s: -1 | 1): void {
  const at = (z: number, share: number): P3 => {
    const x = land.middle(z) + s * (land.half(z) + widthOf(land, z, s) * share);
    return [x, land.run(z) - land.cut(z, s) * share, z];
  };
  const quad = (a: P3, b: P3, c: P3, d: P3, tone: 0 | 1 | 2): void => {
    kit.mesh([a, b, c, d], [a, b, c, d].map((): P3 => [0, 1, 0]), [0, 1, 2, 0, 2, 3], ["cut", tone]);
  };
  for (let i = 1; i < zs.length; i += 1) {
    const [a, b] = [zs[i - 1], zs[i]];
    if (land.cut(a, s) + land.cut(b, s) < 0.12) continue;
    const facet = Math.floor(i / 3);
    const foot = 0.62 + 0.14 * Math.sin(facet * 2.3) + 0.1 * ((i % 3) - 1);
    const next = 0.62 + 0.14 * Math.sin(Math.floor((i + 1) / 3) * 2.3) + 0.1 * (((i + 1) % 3) - 1);
    const lip = 0.14;
    kit.mesh([at(a, 0), at(b, 0), at(b, lip), at(a, lip)], [a, b, b, a].map((): P3 => [0, 1, 0]), [0, 1, 2, 0, 2, 3], ["snow", 0]);
    quad(at(a, lip), at(b, lip), at(b, next), at(a, foot), facet % 2 ? 0 : 1);
    quad(at(a, foot), at(b, next), at(b, 1), at(a, 1), facet % 2 ? 1 : 2);
  }
}
const widthOf = (land: Land, z: number, s: -1 | 1): number => FACE * ramp(0, 0.5, land.cut(z, s));

export interface Ground {
  group: Group;
  /** paints a stop's stretch of the line down the run: edges ridden once it is ticked off */
  mark(stop: number, done: boolean, edge: "heel" | "toe"): void;
}

export function makeGround(inks: Inks, land: Land): Ground {
  const group = new Group();
  const rim = inks.rim("soft", 0.045, 1.8);
  const back = land.end - 70;
  for (let top = FRONT; top > back; top -= LENGTH) {
    const low = Math.max(back, top - LENGTH);
    const run = new Kit(inks);
    const banks = new Kit(inks);
    const cuts = new Kit(inks);
    const zs: number[] = [];
    for (let z = top; z > low; z -= z > land.end ? 0.6 : 3) zs.push(z);
    zs.push(low);
    const edge = (z: number, s: -1 | 1): P3 => {
      const x = land.middle(z) + s * land.half(z);
      return [x, land.run(z), z];
    };
    sheet(
      run,
      zs.map((z) => [-1, -0.5, 0, 0.5, 1].map((k): P3 => [land.middle(z) + k * land.half(z), land.run(z), z])),
      land,
      "piste",
      false,
    );
    for (const s of [-1, 1] as const) {
      const rows = zs.map((z) =>
        [widthOf(land, z, s), ...OFFS.map((off) => off + 0.1)].map((off, i): P3 => {
          const x = land.middle(z) + s * (land.half(z) + off);
          return [x, i ? land.height(x, z) : land.run(z) - land.cut(z, s), z];
        }),
      );
      sheet(banks, rows, land, "bank", s < 0);
      if (top <= FRONT - LENGTH + 1 || low < DECK) {
        const line = zs.filter((z) => z < DECK - 1);
        /* no line where the run opens out into the valley */
        banks.path(line.filter((z) => z > land.end + 24).map((z): P3 => edge(z, s)), false, "soft", 0.05);
        cutFace(cuts, land, line, s);
      }
    }
    group.add(run.build(), cuts.build());
    const sides = banks.build();
    const face = sides.children[0];
    if (face instanceof Mesh && face.geometry instanceof BufferGeometry) group.add(withRim(face.geometry, rim, true));
    group.add(sides);
  }
  const line = makeLine(inks, land);
  group.add(line.mesh);
  return { group, mark: line.mark };
}

/** two thin grooves down the run, one stretch for each stop */
function makeLine(inks: Inks, land: Land): { mesh: Group; mark: Ground["mark"] } {
  const kit = new Kit(inks);
  const spans: [number, number][] = [];
  let count = 0;
  const lay = (from: number, to: number): void => {
    const start = count;
    for (const [side, wide] of [[-0.32, 0.1], [0.32, 0.1]] as const) {
      const left: P3[] = [];
      const right: P3[] = [];
      const n = Math.max(2, Math.ceil((from - to) / 0.6));
      for (let i = 0; i <= n; i += 1) {
        const z = from + ((to - from) * i) / n;
        /* the line passes behind each rider, on the inside of the bend */
        const [path, mid] = [land.path(z), land.middle(z)];
        const lean = Math.hypot(1, land.middle(z + 0.5) - land.middle(z - 0.5));
        const x = path + (mid - path) * 0.72 + side * lean;
        const y = land.run(z) + 0.03;
        left.push([x - (wide * lean) / 2, y, z]);
        right.push([x + (wide * lean) / 2, y, z]);
      }
      kit.ribbon(left, right, "track");
      count += left.length * 2;
    }
    spans.push([start, count]);
  };
  const stops = land.places.filter((p) => p.kind === "stop");
  let z = DECK - 0.9;
  for (const [i, stop] of stops.entries()) {
    const next = stops[i + 1];
    const to = next ? (stop.z + next.z) / 2 : land.end + 6;
    lay(z, to);
    z = to;
  }
  const mesh = kit.build(inks.lying);
  const surface = mesh.children[0];
  const paint = surface instanceof Mesh ? (surface.geometry.getAttribute("paint") as BufferAttribute) : null;
  return {
    mesh,
    mark(stop, done, edge) {
      const span = spans[stop];
      if (!paint || !span) return;
      const ink = inks.names.get(done ? edge : "track") ?? 0;
      for (let i = span[0]; i < span[1]; i += 1) paint.setX(i, ink);
      paint.needsUpdate = true;
    },
  };
}

/** a shape lying on the snow: shadows, ice, the packed snow a stop stands on */
export function lay(kit: Kit, land: Land, shape: readonly P2[], ink: Ink, lift = 0.02, pen = ""): void {
  const tris = ShapeUtils.triangulateShape(shape.map(([x, z]) => new Vector2(x, z)), []).flat();
  const points = shape.map(([x, z]): P3 => [x, land.height(x, z) + lift, z]);
  kit.mesh(points, points.map((): P3 => [0, 1, 0]), tris, ink);
  if (pen) kit.path(points, true, pen, 0.03);
}

/** mountains round the valley: cut-outs in rows, one behind the other */
export function makeMountains(inks: Inks, land: Land): Group {
  const kit = new Kit(inks);
  const base = land.run(land.end);
  const noise = (i: number): number => {
    const v = Math.sin(i * 91.7 + 3.1) * 43758.5453;
    return v - Math.floor(v);
  };
  const row = (z: number, wide: number, low: number, high: number, step: number, seed: number): void => {
    const top: P2[] = [];
    const n = Math.round((wide * 2) / step);
    for (let i = 0; i <= n; i += 1) {
      const x = -wide + i * step;
      const tall = i % 2 === 0 ? low + (high - low) * (0.35 + 0.65 * noise(i + seed)) : low * (0.75 + 0.3 * noise(i + seed));
      /* the valley stays open in the middle */
      top.push([x + (noise(i * 3 + seed) - 0.5) * step * 0.5, tall * (0.55 + 0.45 * ramp(10, 110, Math.abs(x)))]);
    }
    const deep: P2[] = [[-wide, -60], [wide, -60]];
    kit.at([0, base, z], () => {
      kit.cut([...deep, ...[...top].reverse()], 0, ["mountain", 3], "mountain", "");
      for (let i = 2; i < top.length - 1; i += 2) {
        const [[ax, ay], [px, py], [bx, by]] = [top[i - 1], top[i], top[i + 1]];
        const at = (k: number, from: P2): P2 => [px + (from[0] - px) * k, py + (from[1] - py) * k];
        const [l, r] = [at(0.52, [ax, ay]), at(0.44, [bx, by])];
        const w = r[0] - l[0];
        const cap: P2[] = [
          [px, py],
          l,
          [l[0] + w * 0.22, l[1] + 2.5],
          [l[0] + w * 0.36, l[1] - 5],
          [l[0] + w * 0.55, l[1] + 3],
          [l[0] + w * 0.74, r[1] - 6],
          r,
        ];
        kit.at([0, 0, 0.6], () => {
          /* the side away from the sun */
          kit.cut([[px, py], [px + (bx - px) * 0.2, py - (py - by) * 0.62], [bx, by]], 0, ["mountain", 5], "mountain", "");
          kit.at([0, 0, 0.3], () => kit.cut(cap, 0, ["peak", 3], "peak", ""));
        });
      }
    });
  };
  row(land.end - 330, 820, 46, 128, 74, 1);
  /* across the valley, right behind the hut's two doors when one stands in front of them: a white slope with a run in bends */
  const far = (z: number): void => {
    const crest = smooth([[-190, 0], [-130, 26], [-78, 38], [-34, 56], [4, 63], [38, 58], [84, 40], [140, 30], [200, 0]], false, 6);
    kit.at([0, base, z], () => {
      kit.cut([[-190, -40], [200, -40], ...[...crest].reverse()], 0, ["far", 3], "far", "");
      const left: P3[] = [];
      const right: P3[] = [];
      for (let i = 0; i <= 40; i += 1) {
        const k = i / 40;
        const x = 3 + 15 * (1 - 0.62 * k) * Math.sin(k * 8.2 + 0.4);
        const wide = 8.5 - 6.4 * k;
        left.push([x - wide, 61 * k, 0.6]);
        right.push([x + wide, 61 * k, 0.6]);
      }
      kit.ribbon(left, right, ["piste", 3]);
      for (const side of [left, right]) kit.path(side.map(([x, y]): P3 => [x, y, 0.9]), false, "soft", 0.5);
      for (const [x, y, n] of [[-30, 34, 4], [27, 40, 3], [-46, 20, 6], [30, 14, 5], [-22, 50, 2], [46, 30, 5]] as const)
        for (let i = 0; i < n; i += 1) {
          const [u, v, h] = [x + (i - n / 2) * 4.4, y - (i % 2) * 2.4, 8 + 2.5 * noise(i + x)];
          kit.at([0, 0, 1.2], () => kit.cut([[u - 2.4, v], [u + 2.4, v], [u, v + h]], 0, ["forest", 3], "forest", ""));
        }
    });
  };
  /* wooded hills in front of them, white where nothing grows */
  const hills = (z: number, wide: number, tall: number, seed: number, trees: number): void => {
    const crest = smooth(Array.from({ length: 21 }, (_, i): P2 => {
      const x = -wide + (i / 20) * wide * 2;
      return [x, tall * (0.45 + 0.55 * noise(i * 2 + seed)) * (0.3 + 0.7 * ramp(10, 120, Math.abs(x)))];
    }), false, 6);
    kit.at([0, base, z], () => {
      kit.cut([[-wide, -60], [wide, -60], ...[...crest].reverse()], 0, ["peak", 4], "peak", "");
      const step = 3.4;
      const comb: P2[] = [];
      for (let x = -wide; x < wide; x += step) {
        const i = Math.round((x + wide) / step);
        const [, top] = crest.reduce((a, b) => (Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a));
        const line = top * trees - 4 + 5 * Math.sin(x * 0.045 + seed);
        const high = 5 + 4 * noise(i + seed * 3);
        comb.push([x, line], [x + step * 0.5, line + high], [x + step, line]);
      }
      const below = comb.map(([x, y]): P2 => [x, y - 14 - 7 * Math.sin(x * 0.03 + seed * 2)]).reverse();
      kit.at([0, 0, 0.6], () => kit.cut([...comb, ...below], 0, ["forest", 3], "forest", ""));
    });
  };
  far(land.end - 290);
  hills(land.end - 210, 620, 66, 5, 0.72);
  hills(land.end - 130, 520, 40, 21, 0.62);
  return kit.build();
}
