/** A maker's hold in ink from straight in front, for the flat picture, and by itself as large as its frame allows */
import type { Placed } from "@/data/boards/models";
import { cornersOf, gripOf } from "@/data/boards/models";
import { WOODS } from "@/data/boards/models/types";
import type { HoldModel } from "@/data/boards/models/types";
import { t } from "@/data/boards/say";
import type { HoldKind } from "@/data/boards/types";
import type { TrainingText } from "@/data/training-sessions";
import { inside, outlineOf, shineOf, slickAt, slickShapes } from "./outline";
import type { P2 } from "./outline";
import { GLOSS, LIGHT_STUFF, TONES } from "./tones";

const f = (n: number): string => n.toFixed(1);
const path = (points: readonly P2[]): string => `M${points.map(([x, y]) => `${f(x)} ${f(-y)}`).join("L")}Z`;

/** a number between 0 and 1 that is always the same for the same place */
const chance = (i: number, j: number): number => {
  const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const dots = (points: readonly P2[]): string => points.map(([x, y]) => `M${f(x)} ${f(-y)}h.01`).join("");

/** what it is made of, as far as a few strokes can tell: grains with their shadows, or rings; chalk where hands pull */
function grainSvg(model: HoldModel, hand: boolean): string {
  const { rim } = outlineOf(model);
  const tones = TONES[model.stuff];
  if (WOODS.includes(model.stuff)) {
    const [low, high] = [Math.min(...rim.map(([, y]) => y)), Math.max(...rim.map(([, y]) => y))];
    const rings = Array.from({ length: 5 }, (_, i) => low + ((high - low) * (i + 0.7)) / 5).flatMap((y, i) => {
      const xs = Array.from({ length: 61 }, (_, k) => k / 2 - 15).filter((x) => inside(rim, [x, y]));
      const [a, b] = [xs[0] + 0.5, xs[xs.length - 1] - 0.5];
      return xs.length > 4 ? [`M${f(a)} ${f(-y)}Q${f((a + b) / 2)} ${f(-y + (i % 2 ? 0.9 : -0.9))} ${f(b)} ${f(-y)}`] : [];
    });
    return `<path class="grain" stroke="${tones.low}" stroke-width=".3" d="${rings.join("")}"/>`;
  }
  const spots = Array.from({ length: 41 * 41 }, (_, i): P2 => {
    const [u, v] = [i % 41, Math.floor(i / 41)];
    return [(u - 20) * 0.62 + chance(u, v) * 0.5, (v - 20) * 0.62 + chance(v + 9, u) * 0.5];
  }).filter((p) => inside(rim, p) && Math.hypot(...p) > 1.2 && !slickAt(model, p));
  const { at, to, wide, kind, thick = 0 } = model.grip;
  const a = (to * Math.PI) / 180;
  const chalk = (p: P2): boolean => {
    const [side, back] = [(p[1] - at[1]) * Math.cos(a) - (p[0] - at[0]) * Math.sin(a), (at[0] - p[0]) * Math.cos(a) + (at[1] - p[1]) * Math.sin(a)];
    if (thick && back > thick - 1.6) return Math.abs(side) < 1.5;
    return Math.abs(side) < Math.min(wide / 2, 3.8) && Math.abs(side / 1.85 - Math.round(side / 1.85)) > 0.16 && back < (kind === "pocket" ? wide / 2 + 2.4 : thick ? 1.6 : 2.6);
  };
  return (
    `<path class="grain" stroke="${tones.low}" stroke-width=".34" d="${dots(spots)}"/><path class="grain" stroke="${tones.lit}" stroke-width=".26" d="${dots(spots.map(([x, y]): P2 => [x - 0.13, y + 0.15]))}"/>` +
    /* on light stuff the grains under the fingers are filled */
    (hand ? `<path class="grain" stroke="${tones.dust}" stroke-width="${LIGHT_STUFF.includes(model.stuff) ? 0.95 : 0.5}" d="${dots(spots.filter(chalk))}"/>` : "")
  );
}

/** round its bolt, turned as it hangs; centimetres, down the page. Large enough, it also shows what it is made of */
export function holdSvg(placed: Placed, [x, y]: P2 = [0, 0], large?: { hand: boolean }): string {
  const { model, turn } = placed;
  /* the flat picture is drawn anew for every moment, and a hold stays what it is */
  const known = drawn.get(model) ?? new Map<string, string>();
  drawn.set(model, known);
  const key = `${turn} ${large?.hand}`;
  const inner = known.get(key) ?? drawHold(placed, large);
  known.set(key, inner);
  return `<g class="hold" transform="translate(${f(x)} ${f(y)})${turn ? ` rotate(${f(-turn)})` : ""}">${inner}</g>`;
}
const drawn = new WeakMap<HoldModel, Map<string, string>>();

function drawHold({ model, turn }: Placed, large?: { hand: boolean }): string {
  const { rim, face, holes } = outlineOf(model);
  const light = shineOf(model, turn);
  const gloss = slickShapes(model).map((shape) => `<path class="gloss" fill="${GLOSS.base}" d="${path(shape)}"/>`).join("");
  const shine = light ? `<path class="shine" stroke="${GLOSS.sky}" d="M${[light[0], light[2]].map(([u, v]) => `${f(u)} ${f(-v)}`).join("L")}"/>` : "";
  const mouths = holes.map((h) => `<path class="hole" d="${path(h)}"/>`).join("");
  const fill = TONES[model.stuff].base;
  /* among all the others it is a few pixels wide: its outline, its colour and where it is smooth are enough */
  if (!large) return `<path class="lump" fill="${fill}" d="${path(rim)}"/>${gloss}${shine}${mouths}`;
  const fixings = (model.screws ?? []).map(([u, v]) => `<circle class="bolt" cx="${f(u)}" cy="${f(-v)}" r=".4"/>`).join("");
  return (
    `<path fill="${fill}" d="${path(rim)}"/>${grainSvg(model, large.hand)}${gloss}${shine}` +
    `<path class="face" d="${path(face)}"/>${mouths}<path class="rim" d="${path(rim)}"/>${fixings}<circle class="bolt" r=".8"/>`
  );
}

/** a small hold stays a little smaller than a large one: the frame is never narrower than this, centimetres */
const LEAST = 11;
const ROOM = 1.5;

/** the frame for `holdSvg`, square, the hold in its middle */
export function tileBox(placed: Placed): string {
  const corners = cornersOf(placed);
  const [xs, ys] = [corners.map(([x]) => x), corners.map(([, y]) => y)];
  const [left, right, low, high] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const side = Math.max(LEAST, right - left, high - low) + 2 * ROOM;
  return [(left + right - side) / 2, -(low + high + side) / 2, side, side].map(f).join(" ");
}

/** one word for what it is */
const KIND: Readonly<Record<HoldKind, TrainingText>> = {
  jug: t("大把手", "Jug", "Henkel"),
  edge: t("边", "Edge", "Leiste"),
  sloper: t("斜面", "Sloper", "Sloper"),
  pinch: t("捏点", "Pinch", "Zange"),
  pocket: t("洞", "Pocket", "Loch"),
  foot: t("脚点", "Foothold", "Tritt"),
};

/** eighths of a turn against the clock from the right */
const SIDES = [
  t("右边", "on the right", "rechts"), t("右上", "top right", "oben rechts"), t("上面", "on top", "oben"), t("左上", "top left", "oben links"),
  t("左边", "on the left", "links"), t("左下", "bottom left", "unten links"), t("下面", "below", "unten"), t("右下", "bottom right", "unten rechts"),
];

/** what it is; on a board whose holds are not rough all over, also where they are */
export function wordOf(placed: Placed): TrainingText {
  const { kind, to } = gripOf(placed);
  const { stuff, slick } = placed.model;
  const { zh, en, de } = KIND[kind];
  if (WOODS.includes(stuff)) return t(`${zh} · 木头`, `${en} · wood`, `${de} · Holz`);
  if (!slick) return KIND[kind];
  if (kind === "pinch") return t(`${zh} · 磨砂在两侧，中间打滑`, `${en} · rough sides, slippery middle`, `${de} · Seiten rau, Mitte glatt`);
  const side = SIDES[Math.round(to / 45) % 8];
  return t(`${zh} · 磨砂在${side.zh}，光面打滑`, `${en} · rough ${side.en}, the rest slips`, `${de} · ${side.de} rau, sonst glatt`);
}
