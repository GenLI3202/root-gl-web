/**
 * Which book stands where: the books of a case in the reading page's order, spread over its boards
 * from the top one down, and beside them nameless volumes, so that no board is bare. Plain
 * arithmetic.
 */
import type { BookCase, Stretch } from "./plan";
import type { StudyBook } from "./library";

/**
 * Metres. A spine is as wide as the time the book was read for, `from` so wide on, and wide enough to
 * be hit; no thinner than `least` when there are so many that they have to move up
 */
export const THICK = { least: 0.034, from: 0.04, most: 0.058, uncounted: 0.044 } as const;
/** So many books share two boards */
const TWO_BOARDS = 8;
const HIGH = { least: 0.218, most: 0.285, headroom: 0.018 } as const;
const DEEP = { least: 0.15, most: 0.178 } as const;
/** Air between two of them */
const APART = 0.0012;

/** Cloths and papers that sit together, as `[red, green, blue]` in 0..255; no two alike side by side */
export const CLOTHS = [
  [86, 100, 112], [184, 140, 80], [156, 86, 64], [66, 66, 68], [226, 210, 176],
  [122, 124, 84], [112, 128, 120], [130, 90, 62], [208, 188, 150], [98, 104, 122],
] as const;

/** A bound book as it is made: its measures and its cloth */
export interface Bound {
  thick: number;
  high: number;
  deep: number;
  cloth: number;
}

export interface Volume extends Bound {
  /** Its place in the library's list of all books, and the stretch of the plan it stands in */
  index: number;
  row: number;
  /** Middle of its foot along the shelf, and the board it stands on, over the floor */
  u: number;
  y: number;
  /** Its title on a slip of paper, not on the cloth itself */
  slip: boolean;
}

/** One without a name, that only fills the board: it stands, leans against the next, or lies */
export interface Nameless extends Bound {
  u: number;
  y: number;
  /** To the right positive, in radians */
  lean: number;
  /** On its side: `u` is then the left end of it */
  lies: boolean;
}

/** The same number for the same book on every visit */
export function hashOf(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i += 1) hash = Math.imul(hash ^ id.charCodeAt(i), 16777619);
  return hash >>> 0;
}
const part = (hash: number, shift: number): number => ((hash >>> shift) & 0xff) / 255;

export const thicknessOf = ({ share }: Pick<StudyBook, "share">): number =>
  share === undefined ? THICK.uncounted : THICK.from + (THICK.most - THICK.from) * Math.sqrt(Math.min(1, share));

const longOf = (stretches: readonly Stretch[]): number =>
  stretches.reduce((sum, { from, to }) => sum + to - from, 0);

/** Fills the stretches in turn with books so thick; how many found a place, and where */
function fill(stretches: readonly Stretch[], thick: readonly number[]): { stretch: number; u: number }[] {
  const places: { stretch: number; u: number }[] = [];
  let stretch = 0;
  let at = stretches[0]?.from ?? 0;
  for (const wide of thick) {
    while (stretch < stretches.length && at + wide > stretches[stretch].to + 1e-9) {
      stretch += 1;
      at = stretches[stretch]?.from ?? 0;
    }
    if (stretch >= stretches.length) break;
    places.push({ stretch, u: at + wide / 2 });
    at += wide + APART;
  }
  return places;
}

/** So many books on each of the boards, by their lengths */
function shared(count: number, boards: readonly Stretch[]): number[] {
  const all = longOf(boards);
  let [length, given] = [0, 0];
  return boards.map(({ from, to }) => {
    length += to - from;
    const upTo = Math.round((count * length) / all);
    const own = upTo - given;
    given = upTo;
    return own;
  });
}

/** Spread over as few boards as hold them, from the top one down; null when even all are too few */
function spread(stretches: readonly Stretch[], thick: readonly number[]): { stretch: number; u: number }[] | null {
  for (let boards = thick.length < TWO_BOARDS ? 1 : 2; boards <= stretches.length; boards += 1) {
    const used = stretches.slice(0, boards).sort((a, b) => b.shelf - a.shelf);
    let done = 0;
    const places = shared(thick.length, used).flatMap((count, n) => {
      const own = thick.slice(done, done + count);
      done += count;
      return fill([used[n]], own).map(({ u }) => ({ stretch: stretches.indexOf(used[n]), u }));
    });
    if (places.length === thick.length) return places;
  }
  return null;
}

export interface Shelved {
  volumes: Volume[];
  /** Books for which there is no room even when all stand as thin as they may: the last of the order */
  left: number[];
}

/**
 * `books` are those of one case with their places in the whole list. When they do not all fit, all
 * get thinner by the same share, down to the least; what then still finds no place stays off the
 * shelves, and is on the plain reading page only
 */
export function shelve(one: BookCase, books: readonly { index: number; book: StudyBook }[]): Shelved {
  const natural = books.map(({ book }) => thicknessOf(book));
  let thick = natural;
  let places = spread(one.stretches, thick) ?? fill(one.stretches, thick);
  for (let squeeze = 0.9; places.length < books.length && squeeze > -0.05; squeeze -= 0.1) {
    thick = natural.map((wide) => THICK.least + (wide - THICK.least) * Math.max(0, squeeze));
    places = fill(one.stretches, thick);
  }
  let last = -1;
  const volumes = places.map(({ stretch, u }, n): Volume => {
    const { index, book } = books[n];
    const hash = hashOf(book.id);
    const { shelf, clear } = one.stretches[stretch];
    let cloth = hash % CLOTHS.length;
    if (cloth === last) cloth = (cloth + 3) % CLOTHS.length;
    last = cloth;
    return {
      index, u, cloth,
      row: stretch,
      y: shelf,
      thick: thick[n],
      high: Math.min(clear - HIGH.headroom, HIGH.least + (HIGH.most - HIGH.least) * part(hash, 8)),
      deep: DEEP.least + (DEEP.most - DEEP.least) * part(hash, 16),
      slip: part(hash, 20) > 0.55,
    };
  });
  return { volumes, left: books.slice(places.length).map(({ index }) => index) };
}

/** Measures of the nameless, in metres: how far one leans, and the room a pile that lies takes at least */
const NAMELESS = { least: 0.024, most: 0.05, lean: [0.1, 0.17], pile: 0.3, apart: 0.02 } as const;

/**
 * What stands on the reserved stretches beside the books: nameless volumes up to the end of each, a
 * leaning one among them and here and there a few that lie. The same ones on every visit
 */
export function fillUp(one: BookCase, volumes: readonly Volume[]): Nameless[] {
  const found: Nameless[] = [];
  one.stretches.forEach(({ shelf, from, to, clear }, row) => {
    const own = volumes.filter((volume) => volume.row === row);
    let at = Math.max(from, ...own.map(({ u, thick }) => u + thick / 2 + APART));
    let cloth = own.length > 0 ? own[own.length - 1].cloth : -1;
    const bind = (n: number): Bound => {
      const hash = hashOf(`${one.id}-${row}-${n}`);
      let next = hash % CLOTHS.length;
      if (next === cloth) next = (next + 3) % CLOTHS.length;
      cloth = next;
      return {
        thick: NAMELESS.least + (NAMELESS.most - NAMELESS.least) * part(hash, 4),
        high: Math.min(clear - HIGH.headroom, HIGH.least + (HIGH.most - HIGH.least) * part(hash, 8)),
        deep: DEEP.least + (DEEP.most - DEEP.least) * part(hash, 16),
        cloth: next,
      };
    };
    // On every other board a pile lies at the end, where there is room for one
    const pile = row % 2 === hashOf(one.id) % 2 && to - at > NAMELESS.pile + 0.12;
    const end = pile ? to - NAMELESS.pile : to;
    let leaning = false;
    for (let n = 0; ; n += 1) {
      const bound = bind(n);
      const lean = NAMELESS.lean[0] + (NAMELESS.lean[1] - NAMELESS.lean[0]) * part(hashOf(`${row}${one.id}${n}`), 8);
      // After a few that stand one leans back against them, once on a board
      const leans: boolean = !leaning && n >= 3 && at + bound.high * Math.sin(lean) + bound.thick < end;
      const wide = leans ? bound.high * Math.sin(lean) + bound.thick * Math.cos(lean) : bound.thick;
      if (at + wide > end) break;
      found.push({ ...bound, y: shelf, lies: false, lean: leans ? -lean : 0, u: leans ? at + wide - bound.thick / 2 : at + bound.thick / 2 });
      leaning ||= leans;
      at += wide + (leans ? NAMELESS.apart : APART);
    }
    if (!pile) return;
    let high = shelf;
    for (let n = 0; n < 3; n += 1) {
      const bound = bind(90 + n);
      found.push({ ...bound, u: to - bound.high - 0.004 * n, y: high, lean: 0, lies: true });
      high += bound.thick + 0.0008;
    }
  });
  return found;
}

/** The length of shelf a case has for real books, in metres */
export const roomIn = (one: BookCase): number => longOf(one.stretches);

/** The book beside another in the order of the case; null past either end */
export function beside(volumes: readonly Volume[], index: number, step: 1 | -1): number | null {
  const at = volumes.findIndex((volume) => volume.index === index);
  return at < 0 ? null : volumes[at + step]?.index ?? null;
}

/** The book above or below on the next board that has any, the nearest one there; null where none is */
export function overOrUnder(volumes: readonly Volume[], index: number, way: "up" | "down"): number | null {
  const from = volumes.find((volume) => volume.index === index);
  if (!from) return null;
  const off = ({ y }: Volume): number => (way === "up" ? y - from.y : from.y - y);
  const others = volumes.filter((volume) => off(volume) > 0.01);
  const next = Math.min(...others.map(off));
  const row = others.filter((volume) => off(volume) < next + 0.01);
  return row.sort((a, b) => Math.abs(a.u - from.u) - Math.abs(b.u - from.u))[0]?.index ?? null;
}
