import { t } from "@/data/climb/text";
import type { Look, Scene } from "./draw";
import { dice, evenly, f, type Point } from "./geometry";
import type { Link } from "./links";
import { sizeOf } from "./names";
import { layPanels, polygon, polyline, type Panels } from "./panels";
import { away, type Shape, type ShapeKind, type Solid, type TreeMap } from "./place";
import { outline, strips } from "./tape";

/**
 * The climbing course's ground: a gym wall seen straight on, folded into big flat faces and painted
 * in one colour for every branch, with holds and volumes where nothing else is. The lines are tape.
 * One reads it from the start tag down, so there is no floor in the picture and no sky. The colours
 * are in `styles/tree-climb.css`.
 */
const LAST = 10.9;
const START = t("起点", "Start", "Start");

function shape(kind: ShapeKind): Shape {
  if (kind === "wide") {
    const W = 1280;
    const H = 676;
    const top = 88;
    const step = (W - 104) / LAST;
    const lane = (H - top - 68) / 4;
    return { kind, W, H, least: 1100, bleed: 260, at: ([c, r]) => [50 + r * step, top + c * lane] };
  }
  const W = 390;
  const side = 6;
  const col = (W - side * 2) / 5;
  const step = 108;
  const top = 92;
  return { kind, W, H: top + LAST * step + 88, least: 360, bleed: 0, at: ([c, r]) => [side + (c + 0.5) * col, top + r * step] };
}

/** the tag over the first hold, stuck on a little askew */
const startAt = ({ spots }: TreeMap): Point => {
  const first = spots.get("ground-gear")!;
  return [first.x + 1, first.y - 51];
};

function solids(map: TreeMap): Solid[] {
  const [x, y] = startAt(map);
  const half = Math.max(30, (sizeOf(START, Infinity).width * 14 * map.shape.W) / map.shape.least / 2 + 8);
  return [{ owner: "start", x0: x - half, x1: x + half, y0: y - 14, y1: y + 14 }];
}

/** the strips are written once, under the first layer; the layers over it use them again */
function strokes(link: Link, open: boolean, line: string): string[] {
  const at = `data-branch="${link.branch}"`;
  if (!open) return [`<path class="to-come" ${at} d="${outline(link)}"/>`];
  const tape = strips(link);
  const id = (i: number): string => `${line.slice(1)}-${i}`;
  const again = (more: (i: number) => string = () => ""): string => tape.map((_, i) => `<use href="#${id(i)}"${more(i)}/>`).join("");
  return [
    `<g class="under" transform="translate(1 2.4)">${tape.map((d, i) => `<path id="${id(i)}" d="${d}"/>`).join("")}</g>`,
    `<g class="tape" ${at}>${again()}</g>`,
    `<g class="tape stuck" ${at} data-done="${link.id}">${again((i) => ` style="--i:${i}"`)}</g><use href="${line}" class="way" data-way="${link.id}" stroke-width="${f(link.width)}"/>`,
  ];
}

/* ---------- the wall ---------- */

/** the wall's folds: big flat faces, some a little lighter or darker than the rest */
function folds({ kind, W, H, bleed }: Shape): string {
  const roll = dice(kind === "wide" ? 41 : 7);
  const [w, h] = kind === "wide" ? [172, 176] : [130, 196];
  const cols = Math.ceil((W + 2 * bleed) / w) + 1;
  const rows = Math.ceil(H / h) + 1;
  const pts = Array.from({ length: (cols + 1) * (rows + 1) }, (_, k): Point => {
    const j = Math.floor(k / (cols + 1));
    return [((k % (cols + 1)) - 0.4 + (j % 2) * 0.35 + (roll() - 0.5) * 0.4) * w - bleed, (j - 0.45 + (roll() - 0.5) * 0.5) * h];
  });
  let [light, dark, edges] = ["", "", ""];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = j * (cols + 1) + i;
      const [a, b, c, d] = [k, k + 1, k + cols + 2, k + cols + 1].map((n) => pts[n]);
      const halves = roll() < 0.5 ? [[a, b, c], [a, d, c]] : [[b, a, d], [b, c, d]];
      for (const face of halves) {
        const v = roll();
        if (v < 0.36) light += polygon(face);
        else if (v > 0.7) dark += polygon(face);
        edges += polyline(face);
      }
      edges += polyline([halves[0][0], halves[0][2]]);
    }
  return `<path class="fold-light" d="${light}"/><path class="fold-dark" d="${dark}"/><path class="fold-line" d="${edges}"/>`;
}

/** what the holds are screwed into */
function bores({ shape: { W, H, bleed }, solids: taken }: TreeMap): string {
  const gap = 38;
  let d = "";
  for (let y = 16, j = 0; y < H; y += gap, j++)
    for (let x = 12 + ((j % 2) * gap) / 2 - bleed; x < W + bleed; x += gap)
      if (taken.every((s) => away(s, x, y) > 4)) d += `M${f(x)} ${y}h.01`;
  return `<path class="bore" d="${d}"/>`;
}

/* ---------- holds and volumes ---------- */

/* a rule for a shape that is used again and again may name nothing outside the shape */
const HOLDS: Record<string, string> = {
  jug: `<path class="climb-soft" d="M-9 2C-9 9 -4 11 1 11C7 11 11 8 11 3Z"/><path class="climb-hold" d="M-10 -3C-10 -7 -5 -8 0 -8C5 -8 10 -7 10 -3C10 4 5 8 0 8C-5 8 -10 4 -10 -3Z"/><path class="climb-lip" d="M-7 -3.6C-5 -5.6 5 -5.6 7 -3.6C5 -1.4 -5 -1.4 -7 -3.6Z"/><path class="climb-screw" d="M0 3h.01"/>`,
  crimp: `<path class="climb-soft" d="M-10 1L10 1L8 6L-7 6Z"/><path class="climb-hold" d="M-10 -1L-7 -4L8 -4.4L10 -1L7 3.4L-7 3.4Z"/><path class="climb-gleam" d="M-6.4 -2.4H7"/>`,
  sloper: `<path class="climb-soft" d="M-8 3A10 9 0 0 0 11 4Z"/><circle class="climb-hold" r="9"/><path class="climb-gleam" d="M-5.4 -3A6 6 0 0 1 0 -6.2"/><path class="climb-screw" d="M1 1h.01"/>`,
  pinch: `<path class="climb-soft" d="M-3 10C2 13 7 11 7 6L6 -6Z"/><path class="climb-hold" d="M-4 -10C0 -12 5 -10 5 -6C5 -3 3 -1 4 3C5 7 3 11 -1 11C-6 11 -7 7 -6 3C-5 0 -7 -2 -7 -5C-7 -8 -6 -9 -4 -10Z"/><path class="climb-screw" d="M-1 -4h.01M-1 5h.01"/>`,
  pocket: `<path class="climb-soft" d="M-8 3A10 9 0 0 0 11 4Z"/><path class="climb-hold" d="M-9 0C-9 -6 -5 -8 0 -8C6 -8 9 -5 9 0C9 5 5 8 0 8C-5 8 -9 6 -9 0Z"/><ellipse class="climb-lip" cx="-.4" cy="-.6" rx="4.2" ry="3.4"/>`,
  foot: `<path class="climb-soft" d="M-4 2L6 2L5 7L-3 6Z"/><path class="climb-hold" d="M-5 3L-3 -4L3 -5L6 2L1 4.6Z"/>`,
  horn: `<path class="climb-soft" d="M-7 6C0 12 9 9 10 1Z"/><path class="climb-hold" d="M-9 5C-10 -2 -5 -9 2 -9C8 -9 11 -4 9 1C7 -2 3 -3 0 -1C-3 1 -3 6 -6 7C-8 7.4 -9 6.6 -9 5Z"/><path class="climb-screw" d="M-4 -2h.01"/>`,
};
const MIX = ["jug", "crimp", "sloper", "pinch", "pocket", "foot", "foot", "horn", "crimp"];

interface Volume {
  x: number;
  y: number;
  r: number;
  sides: number;
  turn: number;
  flat: number;
}

/** a volume: three or four faces that meet in a point, or more of them round a flat top */
function volume({ x, y, r, sides, turn, flat }: Volume): string {
  const base = Array.from({ length: sides }, (_, i): Point => {
    const a = turn + (i / sides) * Math.PI * 2;
    const k = sides === 4 && i % 2 ? r * flat : r;
    return [x + Math.cos(a) * k, y + Math.sin(a) * k];
  });
  const [tx, ty] = [x - r * 0.12, y - r * 0.16];
  const top = sides > 4 ? base.map(([px, py]): Point => [tx + (px - x) * 0.42, ty + (py - y) * 0.42]) : null;
  const next = (i: number): number => (i + 1) % sides;
  const faces = base.map((p, i) => {
    const q = base[next(i)];
    const [mx, my] = [(p[0] + q[0]) / 2 - x, (p[1] + q[1]) / 2 - y];
    /* the light comes from above, a little from the left */
    const light = (-mx * 0.45 - my * 0.9) / Math.hypot(mx, my);
    return `<path class="${light > 0.35 ? "lit" : light > -0.45 ? "side" : "dim"}" d="${polygon(top ? [p, q, top[next(i)], top[i]] : [p, q, [tx, ty]])}"/>`;
  });
  const shadow = polygon(base.map(([px, py]): Point => [px + r * 0.09, py + r * 0.16]));
  return `<path class="soft" d="${shadow}"/>${faces.join("")}${top ? `<path class="top" d="${polygon(top)}"/>` : ""}<path class="rim" d="${polygon(base)}"/>`;
}

/** volumes and loose groups of holds, away from the tape, the signs and the names */
function furniture({ tree, map, links, name }: Scene, { branchAt }: Panels): string {
  const { W, H, bleed, kind } = map.shape;
  const roll = dice(kind === "wide" ? 19 : 31);
  const across = W + 2 * bleed;
  /* the tape, and the ticks at the signs' shoulders */
  const taken = links.flatMap((l) => evenly(l.pts, 7).map(([x, y]): [number, number, number] => [x, y, l.width / 2 + 2]));
  for (const s of map.spots.values()) taken.push([s.x + 19, s.y - 18, 11]);
  const free = (x: number, y: number): number => {
    let d = 70;
    for (const s of map.solids) d = Math.min(d, away(s, x, y));
    for (const [px, py, r] of taken) d = Math.min(d, Math.hypot(px - x, py - y) - r);
    return d;
  };
  const spot = (): Point => [roll() * across - bleed, roll() * H];

  /* volumes are landmarks, not a pattern: few, and never two together */
  const big: Volume[] = [];
  for (let n = Math.round((across * H) / 24000); n > 0; n--) {
    let best: { x: number; y: number; d: number } | null = null;
    for (let k = 0; k < 120; k++) {
      const [x, y] = spot();
      if (big.some((v) => Math.hypot(v.x - x, v.y - y) < 130)) continue;
      const d = free(x, y);
      if (!best || d > best.d) best = { x, y, d };
    }
    if (!best || best.d < 21) break;
    const r = Math.min(best.d - 6, 26 + roll() * 30);
    big.push({ x: best.x, y: best.y, r, sides: [3, 4, 5, 6, 3, 4][Math.floor(roll() * 6)], turn: roll() * Math.PI * 2, flat: 0.55 + roll() * 0.3 });
  }

  const small: { x: number; y: number; r: number; use: string }[] = [];
  for (let n = Math.round((across * H) / 640); n > 0; n--) {
    const [x, y] = spot();
    const size = 0.55 + roll() * 0.6;
    const r = 10.5 * size;
    const [shapeOf, turn, set] = [MIX[Math.floor(roll() * MIX.length)], Math.floor(roll() * 24) * 15, 1 + Math.floor(roll() * (tree.branches.length - 1))];
    if (Math.sin(x * 0.021 + 1.3) + Math.sin(y * 0.026) + Math.sin((x + y) * 0.013) < -0.2) continue;
    if (free(x, y) < r + 1.5 || big.some((v) => Math.hypot(v.x - x, v.y - y) < v.r + r + 2)) continue;
    if (small.some((h) => Math.hypot(h.x - x, h.y - y) < h.r + r + 2.5)) continue;
    /* every colour hangs on the plain wood; a painted part keeps to its own */
    const here = branchAt(x, y);
    const branch = here === tree.branches[0].id ? tree.branches[set].id : here;
    small.push({ x, y, r, use: `<use href="#${name}-${shapeOf}" data-branch="${branch}" transform="translate(${f(x)} ${f(y)})rotate(${turn})scale(${size.toFixed(2)})"/>` });
  }
  return `<g class="volumes">${big.map((v) => `<g data-branch="${branchAt(v.x, v.y)}">${volume(v)}</g>`).join("")}</g><g class="holds">${small.map((h) => h.use).join("")}</g>`;
}

/** two torn strips that point at the first hold, and the tag over them */
function start(map: TreeMap): string {
  const [x, y] = startAt(map);
  return `<g class="start" transform="translate(${f(x)} ${f(y)})"><path class="soft" transform="translate(1 2.4)" d="M-14 10L-3.4 27L2.6 24L-7.6 7ZM10 7L-1 24L4.6 27.6L16.4 10.6ZM-26 -11L27 -13L28 9L-25 12Z"/><path d="M-14 10L-3.4 27L2.6 24L-7.6 7ZM10 7L-1 24L4.6 27.6L16.4 10.6Z"/><path d="M-26 -11L-24 -7.4L-26.6 -4L-24.4 0L-26.4 4L-24.6 7.4L-25.4 11L27 8.6L25.4 5L27.6 1.4L25.6 -2.6L27.4 -6L25.8 -9.6L26.6 -13.4Z"/></g>`;
}

function ground(scene: Scene): { defs: string; back: string; front: string } {
  const { map, name } = scene;
  const { W, H, bleed } = map.shape;
  const panels = layPanels(scene.tree, map);
  /* a little more than the picture on every side, so that its edge is cut clean */
  const whole = `x="${-bleed}" width="${W + 2 * bleed}"`;
  return {
    defs: `<linearGradient id="${name}-top" x1="0" y1="0" x2="0" y2="1"><stop class="top1" offset=".15"/><stop class="top2" offset="1"/></linearGradient><linearGradient id="${name}-end" x1="0" y1="1" x2="0" y2="0"><stop class="top1" offset=".2"/><stop class="top2" offset="1"/></linearGradient><radialGradient id="${name}-lamp" cx="50%" cy="0%" r="100%"><stop class="lamp1" offset="0"/><stop class="lamp2" offset="1"/></radialGradient>${Object.entries(HOLDS).map(([id, d]) => `<g id="${name}-${id}">${d}</g>`).join("")}`,
    back: `<rect class="wood" ${whole} y="-9" height="${f(H + 18)}"/><g class="panels">${panels.panels.map((p) => `<path data-branch="${p.branch}" d="${p.d}"/>`).join("")}</g>${folds(map.shape)}<path class="seam-light" transform="translate(1.2 1.4)" d="${panels.seams}"/><path class="seam" d="${panels.seams}"/>${bores(map)}${furniture(scene, panels)}<rect class="lamp" ${whole} y="-9" height="${f(H + 18)}" fill="url(#${name}-lamp)"/><rect ${whole} y="-9" height="73" fill="url(#${name}-top)"/><rect ${whole} y="${f(H - 40)}" height="49" fill="url(#${name}-end)"/>`,
    front: start(map),
  };
}

export const CLIMB_LOOK: Look = {
  shape,
  links: { main: 10, side: 8, sway: 0 },
  solids,
  words: (map) => [{ id: "start", text: START, at: startAt(map) }],
  strokes,
  ground,
};
