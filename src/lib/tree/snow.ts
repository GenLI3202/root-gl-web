import { t } from "@/data/snow/text";
import { curve, dice, evenly, f, shift, type Point } from "./geometry";
import type { Look, Scene } from "./draw";
import type { Link } from "./links";
import { away, type Shape, type ShapeKind, type Solid, type TreeMap } from "./place";
import { sizeOf } from "./names";

/**
 * The snow school's ground: a mountain seen from its ridge down, with the hut on top, a lift, spruces
 * between the runs, a coloured snow field for every branch, and the rope round the ski area. The
 * colours are in `styles/tree-snow.css`.
 */
const LAST = 13.55;
/** past this line one is outside the ski area */
const BORDER = 13;
const BORDER_NAME = t("雪场边界", "Resort boundary", "Pistengrenze");

/** how far down the ridge lies, and how much the mountain leans */
const RIDGE: Record<ShapeKind, number> = { tall: 112, wide: 58 };
const LEAN = 46;
const slope = (shape: Shape, x: number): number => (shape.kind === "wide" ? (x / shape.W) * LEAN : 0);

function shape(kind: ShapeKind): Shape {
  if (kind === "wide") {
    const W = 1280;
    const H = 676;
    const step = (W - 90) / LAST;
    const top = 114;
    const lane = (H - top - LEAN - 68) / 4;
    return { kind, W, H, least: 1100, bleed: 260, at: ([c, r]) => [45 + r * step, top + c * lane + ((45 + r * step) / W) * LEAN] };
  }
  const W = 390;
  const side = 6;
  const col = (W - side * 2) / 5;
  const step = 98;
  const top = 176;
  return { kind, W, H: top + LAST * step + 88, least: 360, bleed: 0, at: ([c, r]) => [side + (c + 0.5) * col, top + r * step] };
}

const hutAt = ({ shape: s, spots }: TreeMap): Point => {
  const first = spots.get("gear")!;
  return s.kind === "wide" ? [first.x + 4, first.y - 36] : [first.x + 6, first.y - 40];
};

const borderNameAt = (s: Shape): Point => {
  if (s.kind === "wide") return s.at([3.4, BORDER - 0.75]);
  const [x, y] = s.at([4, BORDER]);
  return [x - 22, y - 25];
};

function solids(map: TreeMap): Solid[] {
  const [hx, hy] = hutAt(map);
  const [bx, by] = borderNameAt(map.shape);
  const half = (sizeOf(BORDER_NAME, Infinity).width * 12 * map.shape.W) / map.shape.least / 2;
  return [
    { owner: "hut", x0: hx - 32, x1: hx + 32, y0: hy - 44, y1: hy },
    { owner: "border", x0: bx - half, x1: bx + half, y0: by - 9, y1: by + 9 },
  ];
}

/** the line an edge leaves in the snow: it weaves down the middle of the run */
const carved = (run: Link): string => curve(shift(evenly(run.pts, 8), (i) => Math.sin(i * 1.44) * (run.main ? 3 : 1.3)));

function strokes(run: Link, open: boolean, way: string): string[] {
  const line = (cls: string, more: number, extra = ""): string =>
    `<use href="${way}" class="${cls}" data-branch="${run.branch}" stroke-width="${f(run.width + more)}"${extra}/>`;
  if (!open) return [line("edge", 2.4), line("run", 0)];
  return [
    line("under", 2, ' transform="translate(0 3)"'),
    line("edge", 2.6),
    line("run", 0, ` data-way="${run.id}"`),
    `<path class="carved" data-done="${run.id}" pathLength="1" d="${carved(run)}"/>`,
  ];
}

/* ---------- the ground ---------- */

interface Ridge {
  y(x: number): number;
  pts: Point[];
}

function ridgeOf({ kind, W, bleed }: Shape): Ridge {
  const waves = kind === "wide" ? 5.2 : 2.1;
  const y = (x: number): number =>
    RIDGE[kind] + (kind === "wide" ? (x / W) * LEAN : 0) + Math.sin((x / W) * Math.PI * waves + 0.9) * (kind === "wide" ? 9 : 13) + Math.sin((x / W) * 17) * 2.5;
  const gap = W / 24;
  const from = -Math.ceil(bleed / gap) - 1;
  return { y, pts: Array.from({ length: 27 - (from + 1) * 2 }, (_, i): Point => [(from + i) * gap, y((from + i) * gap)]) };
}

/** far peaks behind the ridge: a white face in the light, a blue one in the shade */
function peaks({ kind, W }: Shape, ridge: Ridge): string {
  const wide = kind === "wide";
  const table = wide
    ? [[-0.17, 52], [-0.08, 70], [0.02, 40], [0.13, 62], [0.27, 44], [0.41, 74], [0.52, 50], [0.66, 86], [0.8, 60], [0.93, 92], [1.06, 58], [1.16, 80]]
    : [[0, 46], [0.24, 40], [0.47, 74], [0.7, 50], [0.94, 80]];
  return table
    .map(([u, h], i) => {
      const x = u * W;
      const base = ridge.y(x) + 26;
      const top = Math.max(8, base - 26 - h * (wide ? 0.62 : 0.86));
      const w = (h * 0.95 + 26) * (wide ? 1.5 : 1);
      const jag = i % 2 ? 5 : -4;
      const y = (v: number): string => f(top + (base - top) * v);
      const left = `M${f(x - w)} ${f(base)}L${f(x - w * 0.45)} ${y(0.42)}L${f(x)} ${f(top)}`;
      const right = `L${f(x + w * 0.38)} ${y(0.36)}L${f(x + w)} ${f(base)}`;
      return `<path class="peak" d="${left}${right}Z"/><path class="peak-shade" d="M${f(x)} ${f(top)}${right}H${f(x + jag)}L${f(x + 9)} ${y(0.62)}L${f(x - 4 + jag)} ${y(0.34)}Z"/><path class="peak-line" d="${left}${right}"/>`;
    })
    .join("");
}

/** low swells in the snow, light on the crest and a little blue at the foot */
function hills(s: Shape, ridge: Ridge): string {
  const roll = dice(11);
  const out: [number, string][] = [];
  const [gapX, gapY] = s.kind === "wide" ? [210, 92] : [150, 104];
  for (let y = RIDGE[s.kind] + 60; y < s.H + 40; y += gapY)
    for (let x = (out.length % 2) * gapX * 0.5 - 40 - s.bleed; x < s.W + 60 + s.bleed; x += gapX) {
      const cx = x + roll() * 70;
      const cy = y + roll() * 44 + slope(s, cx);
      const w = 74 + roll() * 62;
      const h = 20 + roll() * 16;
      if (cy - h < ridge.y(cx) + 8) continue;
      out.push([cy, `<path d="M${f(cx - w)} ${f(cy + h * 1.6)}C${f(cx - w * 0.62)} ${f(cy + h * 0.5)} ${f(cx - w * 0.4)} ${f(cy - h)} ${f(cx - w * 0.04)} ${f(cy - h)}S${f(cx + w * 0.7)} ${f(cy + h * 0.6)} ${f(cx + w)} ${f(cy + h * 1.6)}Z"/>`]);
    }
  return out.sort((a, b) => a[0] - b[0]).map((h) => h[1]).join("");
}

/** a place trees keep off, and by how much */
type Taken = [x: number, y: number, r: number];

/** the rope round the ski area, with a gap where the guided run goes out */
function border({ map, links }: Scene): { taken: Taken[]; svg: string } {
  const wide = map.shape.kind === "wide";
  const gate = links.find((l) => l.to === "guide")?.pts ?? [];
  const [x0, y0] = map.shape.at([wide ? -0.2 : -0.55, BORDER]);
  const [x1, y1] = map.shape.at([wide ? 3.8 : 4.6, BORDER]);
  const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 27);
  const posts = Array.from({ length: n + 1 }, (_, i): Point => {
    const v = i / n;
    const bend = Math.sin(v * 9) * 3;
    return [x0 + (x1 - x0) * v + (wide ? bend : 0), y0 + (y1 - y0) * v + (wide ? 0 : bend)];
  }).filter(([x, y]) => gate.every(([gx, gy]) => Math.hypot(gx - x, gy - y) > 13) && map.solids.every((s) => away(s, x, y) > 3));
  const cord = posts
    .map(([x, y], i) => {
      const b = posts[i + 1];
      return b && Math.hypot(b[0] - x, b[1] - y) < 34 ? `M${f(x)} ${f(y - 9)}Q${f((x + b[0]) / 2)} ${f((y + b[1]) / 2 - 4)} ${f(b[0])} ${f(b[1] - 9)}` : "";
    })
    .join("");
  const pole = (cls: string): string => `<path class="${cls}" d="${posts.map(([x, y]) => `M${f(x)} ${f(y + 1)}V${f(y - 11)}`).join("")}"/>`;
  return {
    taken: posts.map(([x, y]): Taken => [x, y - 5, 8]),
    svg: `<g class="border"><path class="cord" d="${cord}"/>${pole("pole-line")}${pole("pole")}</g>`,
  };
}

/** the chairlift from its lesson back up to the hut */
function lift({ map }: Scene): { taken: Taken[]; svg: string } {
  const wide = map.shape.kind === "wide";
  const [x0, y0] = map.shape.at([0, 0.8]);
  const [x1, y1] = map.shape.at([0, 2.86]);
  const on = (v: number, side = 0): Point => [x0 + (x1 - x0) * v + (wide ? 0 : side * 7), y0 + (y1 - y0) * v + (wide ? side * 4 - 14 : 0)];
  const cable = (side: number): string => `M${on(0, side).map(f).join(" ")}L${on(1, side).map(f).join(" ")}`;
  const pylons = [0.02, 0.5, 0.98].map((v) => on(v));
  const chairs = [[0.16, -1], [0.37, -1], [0.82, -1], [0.27, 1], [0.64, 1], [0.88, 1]].map(([v, side]) => on(v, side));
  return {
    taken: Array.from({ length: 24 }, (_, i) => on(i / 23)).flatMap(([x, y]): Taken[] => [[x, y, 16], [x, y + 14, 16]]),
    svg: `<g><path class="soft" d="${pylons.map(([x, y]) => `M${f(x - 7)} ${f(y + 24)}h17v3h-17z`).join("")}"/><path class="pylon" d="${pylons.map(([x, y]) => `M${f(x)} ${f(y + 25)}V${f(y)}M${f(x - 9)} ${f(y)}H${f(x + 9)}`).join("")}"/><path class="cable" d="${cable(-1)}${cable(1)}${chairs.map(([x, y]) => `M${f(x)} ${f(y)}v5`).join("")}"/><path class="chair" d="${chairs.map(([x, y]) => `M${f(x - 4.5)} ${f(y + 5)}h9v5h-9z`).join("")}"/></g>`,
  };
}

/* a rule for a shape that is used again and again may name nothing outside the shape */
const SPRUCE = `<ellipse class="snow-soft" cx="3" cy="0" rx="10" ry="2.6"/><path class="snow-stem" d="M0 1V-6"/><path class="snow-spruce" d="M0 -33L6.4 -21.5H3.8L8.2 -13H5L10 -4H-10L-5 -13H-8.2L-3.8 -21.5H-6.4Z"/><path class="snow-spruce-shade" d="M0 -33L6.4 -21.5H3.8L8.2 -13H5L10 -4H2Q4 -18 0 -33Z"/><path class="snow-spruce-snow" d="M0 -33L4 -25.8Q1.6 -27.6 -.6 -24.6Q-2.4 -26.4 -4 -25.8ZM-3.8 -21.5L-6.6 -16.2Q-4 -18 -2 -15.4Q-1 -19.6 -3.8 -21.5ZM-5 -13L-8.4 -6.8Q-5.6 -9 -3 -6Q-2.4 -11 -5 -13Z"/>`;

/** spruces stand in clumps where nothing else is: away from the runs, the signs and the names */
function forest({ map, links, name }: Scene, ridge: Ridge, more: Taken[]): string {
  const { W, H, bleed, kind } = map.shape;
  const roll = dice(5);
  const taken: Taken[] = [...links.flatMap((r) => r.pts.map((p): Taken => [p[0], p[1], r.width / 2])), ...more];
  const free = (x: number, y: number): number => {
    let d = Math.min(x + bleed + 6, W + bleed + 6 - x, y - ridge.y(x) - 2, H + 8 - y);
    for (const s of map.solids) d = Math.min(d, away(s, x, y));
    for (const [px, py, r] of taken) d = Math.min(d, Math.hypot(px - x, py - y) - r);
    return d;
  };
  const trees: { x: number; y: number; s: number }[] = [];
  const plant = (x: number, y: number, s: number): void => {
    if (free(x, y) < s * 0.42 || free(x, y - s) < s * 0.36 || free(x, y - s * 1.7) < 2) return;
    if (trees.some((o) => Math.abs(o.x - x) < (o.s + s) * 0.33 && Math.abs(o.y - y) < 5)) return;
    trees.push({ x, y, s });
  };
  for (let n = Math.round(((W + 2 * bleed) * H) / 7600); n > 0; n--) {
    let best: { x: number; y: number; d: number } | null = null;
    for (let k = 0; k < 7; k++) {
      const x = roll() * (W + 2 * bleed) - bleed;
      const y = RIDGE[kind] + 20 + roll() * (H - RIDGE[kind] - 10);
      const d = free(x, y);
      if (!best || d > best.d) best = { x, y, d };
    }
    if (!best || best.d < 8) continue;
    const wide = Math.min(best.d * 0.95, 20 + roll() * 22);
    for (let k = 2 + Math.floor(wide / 6); k > 0; k--) {
      const a = roll() * Math.PI * 2;
      const r = Math.sqrt(roll()) * wide;
      plant(best.x + Math.cos(a) * r * 1.2, best.y + Math.sin(a) * r * 0.8, 13 + roll() * 8);
    }
  }
  return trees
    .sort((a, b) => a.y - b.y)
    .map(({ x, y, s }) => `<use href="#${name}-spruce" transform="translate(${f(x)} ${f(y)}) scale(${(s / 20).toFixed(2)})"/>`)
    .join("");
}

const hut = ([x, y]: Point): string =>
  `<g transform="translate(${f(x)} ${f(y)})"><ellipse class="soft" cx="2" cy="1" rx="38" ry="5"/><path class="wood" d="M-23 0V-22H23V0Z"/><path class="wood-line" d="M-23 -7H23M-23 -14H23"/><path class="door" d="M5 0V-16H15V0Z"/><path class="window" d="M-16 -17H-4V-7H-16ZM-10 -17V-7"/><path class="chimney" d="M10 -36H17V-26H10Z"/><path class="roof" d="M-31 -19L0 -42L31 -19L27 -15L0 -34L-27 -15Z"/><path class="roof-snow" d="M-31 -21C-20 -31 -9 -38 0 -44C9 -38 20 -31 31 -21C27 -18 24 -23 20 -21C14 -26 8 -27 0 -35C-8 -28 -13 -26 -19 -22C-23 -24 -27 -18 -31 -21Z"/></g>`;

function ground(scene: Scene): { defs: string; back: string; front: string } {
  const { map, fields, name } = scene;
  const s = map.shape;
  const ridge = ridgeOf(s);
  const edge = curve(ridge.pts);
  const snow = `${edge}V${f(s.H)}H${f(ridge.pts[0][0])}Z`;
  const rope = border(scene);
  const chairs = lift(scene);
  const roll = dice(3);
  const across = s.W + 2 * s.bleed;
  const stars = Array.from({ length: Math.round(across / 18) }, () => `<circle cx="${f(roll() * across - s.bleed)}" cy="${f(roll() * RIDGE[s.kind])}" r="${f(0.6 + roll() * 0.8)}"/>`).join("");
  /* from the hut's door to the first sign */
  const [hx, hy] = hutAt(map);
  const first = map.spots.get("gear")!;
  const step = curve([[hx + 10, hy - 2], [(hx + 10 + first.x) / 2 + 3, (hy + first.y) / 2], [first.x, first.y]]);
  const low = RIDGE[s.kind] + slope(s, s.W + s.bleed);
  return {
    defs: `<linearGradient id="${name}-sky" x1="0" y1="0" x2="0" y2="${f(low + 40)}" gradientUnits="userSpaceOnUse"><stop class="sky1" offset="0"/><stop class="sky2" offset="1"/></linearGradient><linearGradient id="${name}-hill" x1="0" y1="0" x2="0" y2="1"><stop class="hill1" offset="0"/><stop class="hill2" offset=".45"/><stop class="hill3" offset="1"/></linearGradient><clipPath id="${name}-land"><path d="${snow}"/></clipPath><g id="${name}-spruce">${SPRUCE}</g>`,
    back: `<rect x="${-s.bleed}" width="${across}" height="${f(low + 60)}" fill="url(#${name}-sky)"/><g class="stars">${stars}</g>${peaks(s, ridge)}<path class="snow" d="${snow}"/><g clip-path="url(#${name}-land)"><g class="fields">${fields.map((x) => `<path data-branch="${x.branch}" d="${x.d}"/>`).join("")}</g><g fill="url(#${name}-hill)">${hills(s, ridge)}</g></g><path class="ridge" d="${edge}"/>${rope.svg}<path class="edge" d="${step}" stroke-width="13.6"/><path class="run" d="${step}" stroke-width="11"/>`,
    front: `${forest(scene, ridge, [...rope.taken, ...chairs.taken])}${chairs.svg}${hut([hx, hy])}`,
  };
}

export const SNOW_LOOK: Look = {
  shape,
  links: { main: 11, side: 6, sway: 5 },
  solids,
  beyond: () => [0, 1, 2, 3, 4].flatMap((c) => [BORDER + 0.35, LAST + 0.3].map((r) => ({ branch: "powder", at: [c, r] as [number, number] }))),
  words: (map) => [{ id: "border", text: BORDER_NAME, at: borderNameAt(map.shape) }],
  strokes,
  ground,
};
