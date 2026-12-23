/**
 * How a round becomes one page of a comic: which made shots get a panel, how big each panel is
 * and where it goes. Pure arithmetic; the drawing is in `compose.ts`.
 */

/** What is known about one made shot besides its picture. */
export interface PanelInfo {
  /** "dunk": released next to the hoop. "swish": a clean shot from range. */
  kind: "dunk" | "swish";
  /** True when the shot went through the torn-paper door into another universe's hoop. */
  beyond: boolean;
  /** Distance from the release to the hoop, in units of the sky. */
  distance: number;
  /** Body that was thrown, 1..9. */
  body: number;
  /** Width over height of its picture; the wide print of a laptop when not said. */
  aspect?: number;
  /** The place of the home sky whose hoop took the ball, when it was not the sun's. */
  place?: "dipper" | "court" | "dance";
  /** On the ring court: thrown from beyond the line. */
  three?: boolean;
  /** The universe the basket was made in; a throw through the door lands in the ink pool. */
  universe?: "home" | "ink" | "pixel" | "neon" | "scrap";
  /**
   * For a throw the solver made: the miss of each step it showed, the last one the throw that
   * went in. The panel carries the curve of their convergence.
   */
  solver?: number[];
}

/** The words a caption has for how a ball went in. */
export interface PanelWords {
  dunk: string;
  swish: string;
  /** Through the torn-paper door into the ink pool. */
  beyond: string;
  /** Through the hoops in the tunnel's walls, into the universes beyond them. */
  wallPixel: string;
  wallNeon: string;
  wallScrap: string;
  /** How a throw the solver made is named. */
  solver: string;
  dipper: string;
  court: string;
  /** A basket on the ring court from beyond the line. */
  three: string;
  dance: string;
}

/** How the caption of a panel says the ball went in: the door first, then the place, then the throw. */
export function howOf(panel: PanelInfo, words: PanelWords): string {
  if (panel.beyond) {
    if (panel.universe === "pixel") return words.wallPixel;
    if (panel.universe === "neon") return words.wallNeon;
    if (panel.universe === "scrap") return words.wallScrap;
    return words.beyond;
  }
  if (panel.place === "court") return panel.three ? words.three : words.court;
  if (panel.place) return words[panel.place];
  if (panel.solver) return words.solver;
  return panel.kind === "dunk" ? words.dunk : words.swish;
}

/**
 * How a panel sits on the page: framed in ink at home, and in the way of its own universe
 * elsewhere: a scrap torn off the ink pool's paper for a throw through the door, a brush line in
 * the ink pool itself, a frame of blocks in eight bits, tubes of light in the neon city, a card
 * taped in the scrapbook. A throw through a wall of the tunnel is framed the way of the
 * universe it went into.
 */
export type PanelFrame = "plain" | "torn" | "brush" | "pixel" | "neon" | "scrap";

export function frameOf(panel: PanelInfo): PanelFrame {
  if (panel.beyond && (panel.universe ?? "ink") === "ink") return "torn";
  switch (panel.universe) {
    case "ink":
      return "brush";
    case "pixel":
    case "neon":
    case "scrap":
      return panel.universe;
    default:
      return "plain";
  }
}

/** One panel on the page, in fractions of the area the panels share. */
export interface Cell {
  /** Index into the panels the layout was asked for. */
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Drawn without a border, as a scrap of torn paper pasted on: the one panel from elsewhere. */
  torn: boolean;
}

/** A page holds at most this many panels. */
export const PAGE_PANELS = 8;

/** Says once that the page of the round has just become full, so that it is shown for it. */
export class FullPage {
  private told = false;

  /** With `count` panels on the page: true on the first call after it filled up. */
  take(count: number): boolean {
    this.changed(count);
    if (this.told || count < PAGE_PANELS) return false;
    this.told = true;
    return true;
  }

  /** The page now has `count` panels: one that lost a panel may fill up and be shown again. */
  changed(count: number): void {
    if (count < PAGE_PANELS) this.told = false;
  }
}
/** A release from at least this far away is a long shot. */
export const LONG_SHOT = 60;
/** Panels this heavy get a row of their own. */
const BIG = 2;

/** How much of the page a made shot deserves. */
export function weightOf(panel: PanelInfo): number {
  return (panel.kind === "dunk" ? 2 : 1) + (panel.beyond ? 2 : 0) + (panel.distance >= LONG_SHOT ? 1 : 0);
}

/**
 * The panels of a page, as indices in the order they were made: at most one from another
 * universe (the heaviest, the earliest of equals), and at most `PAGE_PANELS` in all, the
 * lightest of the early ones making way.
 */
export function choosePanels(panels: readonly PanelInfo[]): number[] {
  let beyond = -1;
  for (let i = 0; i < panels.length; i++) {
    if (panels[i].beyond && (beyond < 0 || weightOf(panels[i]) > weightOf(panels[beyond]))) beyond = i;
  }
  const kept: number[] = [];
  for (let i = 0; i < panels.length; i++) if (!panels[i].beyond || i === beyond) kept.push(i);
  while (kept.length > PAGE_PANELS) {
    let drop = 0;
    for (let k = 1; k < kept.length; k++) {
      if (weightOf(panels[kept[k]]) < weightOf(panels[kept[drop]])) drop = k;
    }
    kept.splice(drop, 1);
  }
  return kept;
}

/** Width over height a row is drawn at when the page has room: the pictures are 16:9. */
const HEAVY_ALONE = 1.9;
const LIGHT_ALONE = 3.2;
const PAIRED = 1.5;
/** A picture narrower than this for its height is upright: it is never cut to a wide panel. */
const UPRIGHT = 0.9;
/** The shape a picture is taken to have when its panel does not say. */
const WIDE = 16 / 9;
/** A page this much too tall is squeezed; beyond it, rows are joined two by two instead. */
const SQUEEZE = 1.15;

/** Every way to break `count` panels, in order, into rows, as the count in each row. */
function rowings(count: number): number[][] {
  if (count === 0) return [[]];
  const all: number[][] = [];
  for (let first = 1; first <= count; first++) {
    for (const rest of rowings(count - first)) all.push([first, ...rest]);
  }
  return all;
}

/**
 * Lays out a page with upright pictures in it, each whole: rows whose panels are of one height
 * and as wide as their pictures, broken where the pictures cover most of the page. A row that
 * does not fill the width stands in the middle.
 */
function layoutWhole(panels: readonly PanelInfo[], chosen: readonly number[], aspect: number, gutter: number): Cell[] {
  const shape = (index: number): number => panels[index].aspect ?? WIDE;
  const gap = gutter * aspect;
  let best = { rows: [] as { of: number[]; height: number }[], covered: -1 };
  for (const counts of rowings(chosen.length)) {
    let at = 0;
    const rows = counts.map((count) => {
      const of = chosen.slice(at, (at += count));
      const across = of.reduce((sum, index) => sum + shape(index), 0);
      return { of, height: ((1 - gutter * (count - 1)) * aspect) / across };
    });
    const tall = rows.reduce((sum, row) => sum + row.height, 0);
    const scale = Math.min(1, (1 - gap * (rows.length - 1)) / tall);
    const covered = scale * scale * tall;
    if (covered <= best.covered) continue;
    best = { rows: rows.map((row) => ({ of: row.of, height: row.height * scale })), covered };
  }
  const cells: Cell[] = [];
  let y = 0;
  for (const { of, height } of best.rows) {
    const widths = of.map((index) => (height * shape(index)) / aspect);
    let x = (1 - widths.reduce((sum, width) => sum + width, 0) - gutter * (of.length - 1)) / 2;
    of.forEach((index, i) => {
      cells.push({ index, x, y, width: widths[i], height, torn: panels[index].beyond });
      x += widths[i] + gutter;
    });
    y += height + gap;
  }
  return cells;
}

/**
 * Lays the chosen panels out in rows, in order: a heavy panel has a row to itself and the
 * height to show its picture, light ones share a row two by two. When the rows do not fit,
 * neighbouring rows of one are joined; what is left over is squeezed. A page with few panels
 * leaves white below them. A page with an upright picture keeps every picture whole. `aspect` is width over height of the area, `gutter` the gap between
 * panels as a fraction of the width.
 */
export function layoutPage(panels: readonly PanelInfo[], aspect: number, gutter: number): Cell[] {
  const chosen = choosePanels(panels);
  if (chosen.some((index) => (panels[index].aspect ?? WIDE) < UPRIGHT)) {
    return layoutWhole(panels, chosen, aspect, gutter);
  }
  const heavy = (index: number): boolean => weightOf(panels[index]) >= BIG;
  const rows: number[][] = [];
  for (let k = 0; k < chosen.length; k++) {
    const next = chosen[k + 1];
    if (!heavy(chosen[k]) && next !== undefined && !heavy(next)) {
      rows.push([chosen[k], next]);
      k += 1;
    } else {
      rows.push([chosen[k]]);
    }
  }
  if (rows.length === 0) return [];

  const gap = gutter * aspect;
  const split = (r: number): number[] => (rows[r].length === 1 ? [1] : r % 2 === 0 ? [0.56, 0.44] : [0.44, 0.56]);
  // Heights in fractions of the area's height
  const natural = (r: number): number => {
    const row = rows[r];
    if (row.length === 2) return (0.56 * (1 - gutter) * aspect) / PAIRED;
    return aspect / (heavy(row[0]) || rows.length <= 2 ? HEAVY_ALONE : LIGHT_ALONE);
  };
  const needed = (): number => rows.reduce((sum, _, r) => sum + natural(r), 0) + gap * (rows.length - 1);
  // Too tall by far: the last two neighbouring rows of one become a row of two
  while (needed() > SQUEEZE) {
    let at = -1;
    for (let r = rows.length - 2; r >= 0; r--) {
      if (rows[r].length === 1 && rows[r + 1].length === 1) {
        at = r;
        break;
      }
    }
    if (at < 0) break;
    rows.splice(at, 2, [rows[at][0], rows[at + 1][0]]);
  }
  const room = 1 - gap * (rows.length - 1);
  const tall = needed() - gap * (rows.length - 1);
  const squeeze = Math.min(1, room / tall);

  const cells: Cell[] = [];
  let y = 0;
  rows.forEach((row, r) => {
    const widths = split(r);
    const inner = 1 - gutter * (row.length - 1);
    const height = natural(r) * squeeze;
    let x = 0;
    row.forEach((index, c) => {
      const width = widths[c] * inner;
      cells.push({ index, x, y, width, height, torn: panels[index].beyond });
      x += width + gutter;
    });
    y += height + gap;
  });
  return cells;
}

/** Ids of stored pages to delete so that only the newest `limit` stay; ids grow with time. */
export function pagesToDrop(ids: readonly number[], limit: number): number[] {
  const sorted = [...ids].sort((a, b) => a - b);
  return sorted.slice(0, Math.max(0, sorted.length - limit));
}
