/**
 * Craquelure on the water, as in the glaze of old Ge ware: where a pointer passes, a few long
 * lines open, gently bent and now and then kinked; from them shorter ones branch off nearly
 * square and run until they meet another crack, so that the lines close into small panes. They
 * open one order after the other, stay a moment, and heal the way they came. A held press draws
 * the same lines in from around, toward the finger. Pure arithmetic; no three.js here.
 */
import { rng } from "./noise";

type Point = readonly [number, number];

/** One straight piece of a crack on the water, in metres */
export interface CrackPiece {
  a: Point;
  b: Point;
  /** When the crack reaches either end, and when it has healed there, in seconds */
  bornA: number;
  bornB: number;
  goneA: number;
  goneB: number;
  /** At either end, in CSS pixels: toward its tip every crack runs out finer */
  widthA: number;
  widthB: number;
  /** 0 a main line, 1 one that branches off it, 2 the finest */
  order: number;
}

/** How the water lies under the pointer */
export interface Footing {
  /** Metres one CSS pixel covers there, across the view */
  metres: number;
  /** The way the eye looks over the ground, a unit vector */
  away: Point;
  /** How strongly the water is foreshortened there: 1 seen from above, toward 0 edge-on */
  slant: number;
}

/** How far the cracks reach about the pointer, in CSS pixels */
export const CRACK_REACH = 150;
/** Seconds until a crack has opened, stays as it is, and has healed */
export const CRACK_OPENS = 0.5;
export const CRACK_STAYS = 1;
export const CRACK_HEALS = 3.4;
const LIFE = CRACK_OPENS + CRACK_STAYS + CRACK_HEALS;
/** At the end of the healing a crack only fades; this share of it, in seconds */
export const CRACK_FADES = 0.9;

const WIDTHS = [1.12, 0.9, 0.75] as const;
/** The share of a line in which it runs out to its tip, and what is left of its width there */
const TAPER = 0.45;
const TIP = 0.3;
/** The pointer has to have come this far, in CSS pixels, and this long, for the next lines */
const STRIDE = 46;
const PAUSE = 0.11;
/** Farther than this between two looks the pointer has jumped, not passed over */
const LEAP = 420;
/** All the cracks there are, laid end to end, stay below this many CSS pixels */
export const CRACK_LENGTH = 5200;
/** As many pieces as can be drawn at once */
export const CRACK_PIECES = 4096;
/** CSS pixels from one bend to the next */
const STEP = 8;

const distance = (a: Point, b: Point): number => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** How far along a→b the piece c→d is crossed, 0..1, or null */
function crossing(a: Point, b: Point, c: Point, d: Point): number | null {
  const [rx, ry] = [b[0] - a[0], b[1] - a[1]];
  const [sx, sy] = [d[0] - c[0], d[1] - c[1]];
  const det = rx * sy - ry * sx;
  if (Math.abs(det) < 1e-9) return null;
  const [qx, qy] = [c[0] - a[0], c[1] - a[1]];
  const t = (qx * sy - qy * sx) / det;
  const u = (qx * ry - qy * rx) / det;
  return t > 0 && t <= 1 && u >= 0 && u <= 1 ? t : null;
}

/** A place on the page about the pointer, in CSS pixels right and away, as a place on the water */
type Lay = (right: number, away: number) => Point;

interface Trace {
  points: Point[];
  /** The heading at each point, in radians on the page */
  headings: number[];
  /** CSS pixels from the start to each point */
  along: number[];
  /** Places on the page, for branching off */
  page: Point[];
}

/** The same line with a point more between every two, on a smooth curve through them all */
function rounded({ points, along }: Trace): Pick<Trace, "points" | "along"> {
  const fine: Point[] = [points[0]];
  const far = [along[0]];
  for (let i = 1; i < points.length; i += 1) {
    const [a, b, c, d] = [i - 2, i - 1, i, i + 1].map(
      (k) => points[Math.min(points.length - 1, Math.max(0, k))]
    );
    const half = (axis: 0 | 1): number => (9 * (b[axis] + c[axis]) - a[axis] - d[axis]) / 16;
    fine.push([half(0), half(1)], c);
    far.push((along[i - 1] + along[i]) / 2, along[i]);
  }
  return { points: fine, along: far };
}

export class Craquelure {
  private pieces: CrackPiece[] = [];
  private held: CrackPiece[] = [];
  private readonly random: () => number;
  private last: { page: Point; at: Point; when: number } | null = null;
  private metres = 1;
  /** Changes whenever there are other pieces to draw than before */
  version = 0;

  constructor(seed = 731) {
    this.random = rng(seed);
  }

  /** Every piece there is at a moment, the ones of a held press last */
  at(now: number): readonly CrackPiece[] {
    if (this.pieces.some((piece) => Math.max(piece.goneA, piece.goneB) <= now)) {
      this.pieces = this.pieces.filter((piece) => Math.max(piece.goneA, piece.goneB) > now);
      this.version += 1;
    }
    if (this.held.length > 0 && this.held.every((p) => Math.max(p.goneA, p.goneB) <= now)) {
      this.held = [];
      this.version += 1;
    }
    return [...this.pieces, ...this.held];
  }

  /** Length of all the pointer's cracks laid end to end, in CSS pixels */
  length(): number {
    return this.pieces.reduce((sum, { a, b }) => sum + distance(a, b), 0) / this.metres;
  }

  /**
   * The pointer is over the water: `page` its place in CSS pixels, `at` the point of the lake
   * under it. Returns whether new cracks open.
   */
  touch(page: Point, at: Point, footing: Footing, now: number): boolean {
    const { last } = this;
    const gone = last ? distance(last.page, page) : 0;
    const fresh = !last || now - last.when > LIFE || gone > LEAP;
    if (!fresh && (gone < STRIDE || now - last.when < PAUSE)) return false;
    this.metres = footing.metres;
    // The main line goes on for as long as the pointer does; the more there is already, the fewer
    // branches it has, and with all there may be none at all
    const room = Math.min(1, Math.max(0, 1 - this.length() / CRACK_LENGTH));
    this.last = { page, at, when: now };
    const lay = this.layAbout(at, footing);
    if (fresh || !last) {
      // Where it first comes down three lines part, no two of a length
      const turn = this.random() * Math.PI * 2;
      for (let i = 0; i < 3; i += 1) {
        const heading = turn + (i * Math.PI * 2) / 3 + (this.random() - 0.5) * 0.7;
        this.main(lay, this.trace(lay, [0, 0], heading, 46 + 52 * this.random()), now, room);
      }
    } else {
      const from: Point = [last.page[0] - page[0], last.page[1] - page[1]];
      // The page counts downward, the water away from the eye
      this.main(lay, this.path(lay, [from[0], -from[1] / this.stand(footing)]), now, room);
    }
    this.version += 1;
    return true;
  }

  /** The pointer has left the water: the next touch starts anew */
  lift(): void {
    this.last = null;
  }

  /**
   * A press is held on the water: lines come in from `reach` metres around toward `target`, all
   * the while it is held, close to it in `seconds`; between them the panes close.
   */
  gather(target: Point, reach: number, seconds: number, now: number): void {
    const lay: Lay = (right, away) => [target[0] + right, target[1] + away];
    const unit = reach / CRACK_REACH;
    const scaled: Lay = (right, away) => lay(right * unit, away * unit);
    const spokes = 11;
    const turn = this.random() * Math.PI * 2;
    const before = this.pieces;
    this.pieces = [];
    const lines: { trace: Trace; from: number; until: number }[] = [];
    for (let i = 0; i < spokes; i += 1) {
      const angle = turn + ((i + (this.random() - 0.5) * 0.55) / spokes) * Math.PI * 2;
      const far = CRACK_REACH * (0.72 + 0.42 * this.random());
      const start: Point = [Math.cos(angle) * far, Math.sin(angle) * far];
      const near = CRACK_REACH * (0.03 + 0.1 * this.random());
      const trace = this.path(scaled, start, [Math.cos(angle) * near, Math.sin(angle) * near]);
      const from = now + seconds * (0.02 + 0.2 * this.random());
      const until = now + seconds * (0.82 + 0.1 * this.random());
      this.lay(trace, 0, from, until, Infinity);
      lines.push({ trace, from, until });
    }
    // Panes close behind the lines' tips, the wide ones first
    for (const { trace, from, until } of lines) {
      const whole = trace.along[trace.along.length - 1];
      let side = this.random() < 0.5 ? 1 : -1;
      for (let s = 6 + 10 * this.random(); s < whole - 6; s += 9 + 17 * this.random()) {
        const i = trace.along.findIndex((d) => d >= s);
        if (i < 1) continue;
        side = -side;
        const born = from + ((until - from) * s) / whole + 0.25;
        const branch = this.trace(scaled, trace.page[i], trace.headings[i] + side * this.square(), 90);
        const done = Math.min(born + 0.9, now + seconds * 0.95);
        this.lay(branch, 1, born, done, Infinity);
        const extent = branch.along[branch.along.length - 1];
        if (extent < 24 || this.random() < 0.35) continue;
        const j = branch.along.findIndex((d) => d >= extent * (0.35 + 0.35 * this.random()));
        const twig = this.trace(scaled, branch.page[j], branch.headings[j] + side * this.square(), 60);
        this.lay(twig, 2, done, Math.min(done + 0.7, now + seconds * 0.97), Infinity);
      }
    }
    this.held = this.pieces;
    this.pieces = before;
    this.version += 1;
  }

  /** The press is let go: its cracks go back the way they came, all within `seconds` */
  release(now: number, seconds: number): void {
    const first = Math.min(...this.held.map((piece) => piece.bornA));
    const back = (born: number): number =>
      now + seconds * Math.min(1, Math.max(0.05, (now - born) / Math.max(now - first, 0.01)));
    this.held = this.held
      .filter((piece) => piece.bornA < now)
      .map((piece) => ({
        ...piece,
        goneA: Math.max(back(piece.bornA), now + 0.02),
        goneB: back(Math.min(piece.bornB, now)),
      }));
    this.version += 1;
  }

  /** The press has run its course: nothing of it stays behind */
  clear(): void {
    this.held = [];
    this.pieces = [];
    this.last = null;
    this.version += 1;
  }

  /** How much taller than its foreshortened self the pattern is drawn, to be read as panes */
  private stand({ slant }: Footing): number {
    return Math.max(slant, 0.08) ** 0.45;
  }

  private layAbout(at: Point, footing: Footing): Lay {
    const { metres, away, slant } = footing;
    const across: Point = [-away[1], away[0]];
    const deep = (metres * this.stand(footing)) / Math.max(slant, 0.08);
    return (right, ahead) => [
      at[0] + across[0] * right * metres + away[0] * ahead * deep,
      at[1] + across[1] * right * metres + away[1] * ahead * deep,
    ];
  }

  /** The angle at which a crack leaves another: nearly a right one */
  private square(): number {
    return Math.PI / 2 + (this.random() - 0.5) * 0.62;
  }

  /** A line that wanders off from `start` until it meets another crack or has run its length */
  private trace(lay: Lay, start: Point, heading: number, length: number): Trace {
    const out: Trace = { points: [lay(...start)], headings: [heading], along: [0], page: [start] };
    let [x, y] = start;
    let bend = (this.random() < 0.5 ? -1 : 1) * (0.04 + 0.06 * this.random());
    let angle = heading;
    for (let gone = 0; gone < length; gone += STEP) {
      // A line hardly ever runs quite straight: it keeps its bow, and changes it slowly
      bend = bend * 0.9 + (this.random() - 0.5) * 0.1;
      angle += bend;
      // Now and then it breaks off at a corner and goes on another way
      if (gone > STEP && this.random() < 0.09) {
        angle += (this.random() < 0.5 ? -1 : 1) * (0.35 + 0.4 * this.random());
      }
      const next: Point = [x + Math.cos(angle) * STEP, y + Math.sin(angle) * STEP];
      if (Math.hypot(...next) > CRACK_REACH) break;
      const a = lay(x, y);
      const b = lay(...next);
      const hit = this.firstCrossing(a, b, gone === 0);
      [x, y] = hit === null ? next : [x + (next[0] - x) * hit, y + (next[1] - y) * hit];
      out.points.push(lay(x, y));
      out.headings.push(angle);
      out.along.push(gone + STEP * (hit ?? 1));
      out.page.push([x, y]);
      if (hit !== null) break;
    }
    return out;
  }

  /** The nearest crack across the way from a to b; right after a branching its own stem does not count */
  private firstCrossing(a: Point, b: Point, leaving: boolean): number | null {
    let first: number | null = null;
    for (const piece of this.pieces) {
      const t = crossing(a, b, piece.a, piece.b);
      if (t === null || (leaving && t < 0.5)) continue;
      if (first === null || t < first) first = t;
    }
    return first;
  }

  /** A line from one place to another by way of a few soft bends */
  private path(lay: Lay, from: Point, to: Point = [0, 0]): Trace {
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
    const length = Math.hypot(dx, dy);
    const steps = Math.max(2, Math.round(length / STEP));
    const swing = Math.min(15, length * 0.11);
    const phases = [this.random() * 6.3, this.random() * 6.3, this.random() * 6.3];
    const page: Point[] = [];
    let jog = 0;
    for (let i = 0; i <= steps; i += 1) {
      const u = i / steps;
      if (i > 1 && i < steps - 1 && this.random() < 0.1) jog = (this.random() - 0.5) * 7;
      const off =
        (Math.sin(u * 4.1 + phases[0]) * 0.6 + Math.sin(u * 9.7 + phases[1]) * 0.3 +
          Math.sin(u * 19 + phases[2]) * 0.12) * swing * Math.sin(Math.PI * u) ** 0.5 +
        jog * Math.sin(Math.PI * u);
      page.push([
        from[0] + dx * u - (dy / length) * off,
        from[1] + dy * u + (dx / length) * off,
      ]);
    }
    const headings = page.map((_, i) => {
      const next = page[Math.min(i + 1, steps)];
      const back = page[Math.max(i - 1, 0)];
      return Math.atan2(next[1] - back[1], next[0] - back[0]);
    });
    const along = [0];
    for (let i = 1; i <= steps; i += 1) along.push(along[i - 1] + distance(page[i - 1], page[i]));
    return { points: page.map((point) => lay(...point)), headings, along, page };
  }

  /** A main line with what branches off it, and off that */
  private main(lay: Lay, trace: Trace, now: number, room: number): void {
    const heals = now + LIFE;
    this.lay(trace, 0, now, now + CRACK_OPENS * 0.55, heals);
    if (room < 0.05) return;
    const whole = trace.along[trace.along.length - 1];
    let side = this.random() < 0.5 ? 1 : -1;
    // Never at even distances: here two close together, there a wide pane
    for (let s = 8 + 22 * this.random(); s < whole; s += (12 + 34 * this.random()) / Math.max(room, 0.35)) {
      const i = trace.along.findIndex((d) => d >= s);
      if (i < 0) break;
      side = this.random() < 0.8 ? -side : side;
      const born = now + CRACK_OPENS * (0.22 + 0.33 * (s / whole));
      const branch = this.trace(
        lay, trace.page[i], trace.headings[i] + side * this.square(), 34 + 84 * this.random() * room
      );
      this.lay(branch, 1, born, now + CRACK_OPENS * 0.86, heals - 0.5);
      const reach = branch.along[branch.along.length - 1];
      for (let t = 14 + 14 * this.random(); t < reach && room > 0.2; t += 15 + 24 * this.random()) {
        const j = branch.along.findIndex((d) => d >= t);
        if (j < 0) break;
        const twig = this.trace(
          lay, branch.page[j], branch.headings[j] + (this.random() < 0.5 ? 1 : -1) * this.square(),
          26 + 50 * this.random()
        );
        this.lay(twig, 2, now + CRACK_OPENS * 0.6, now + CRACK_OPENS, heals - 1.1);
      }
    }
  }

  /** Put a traced line on the water: it opens from its start to its end, and heals back */
  private lay(line: Trace, order: number, from: number, until: number, heals: number): void {
    const { points, along } = rounded(line);
    const whole = along[along.length - 1] || 1;
    const spread = Number.isFinite(heals) ? CRACK_HEALS * 0.4 : 0;
    const width = (s: number): number =>
      WIDTHS[order] * (1 - (1 - TIP) * Math.max(0, (s - (1 - TAPER)) / TAPER) ** 1.4);
    for (let i = 1; i < points.length; i += 1) {
      if (this.pieces.length >= CRACK_PIECES / 2) return;
      const [s, t] = [along[i - 1] / whole, along[i] / whole];
      this.pieces.push({
        a: points[i - 1],
        b: points[i],
        bornA: from + (until - from) * s,
        bornB: from + (until - from) * t,
        goneA: heals - spread * s,
        goneB: heals - spread * t,
        widthA: width(s),
        widthB: width(t),
        order,
      });
    }
  }
}
