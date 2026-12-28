/**
 * The moves of the snow school as the game knows them. All of them are there from the first metre on:
 * a move is ridden, not unlocked. The book ticks what has been ridden and what has been practised;
 * it is kept in this browser, apart from the course's own ticks. No three.js, no page.
 */
export const SKILLS = [
  "slip",
  "turn",
  "carve",
  "ollie",
  "carve-link",
  "drift",
  "hop-half",
  "switch",
  "shape",
  "ice",
  "leaf",
  "traverse",
  "slipToe",
  "leafToe",
  "fall",
  "rise",
  "lift",
] as const;
export type Skill = (typeof SKILLS)[number];

/** The lesson of the course behind each skill, by the name it has on the skill tree; some are not
 *  written yet, and the drift has none of its own */
export const LESSON: Record<Skill, string | null> = {
  slip: "slip-heel",
  leaf: "leaf-heel",
  turn: "turn-toe",
  fall: "fall",
  rise: "get-up",
  lift: "chairlift",
  slipToe: "slip-toe",
  leafToe: "leaf-toe",
  traverse: "traverse",
  shape: "shape",
  ice: "snow",
  carve: "carve",
  switch: "switch",
  "carve-link": "carve-link",
  ollie: "ollie",
  "hop-half": "hop-half",
  drift: null,
};

/** Lessons that share the ground of another one */
const ALSO: Record<string, Skill> = { "turn-heel": "turn", "edge-catch": "turn", link: "turn" };

/** The training ground where a lesson of the course is practised, if it has one */
export const groundOf = (lesson: string): Skill | null =>
  SKILLS.find((skill) => LESSON[skill] === lesson) ?? ALSO[lesson] ?? null;

/** The moves as the player's book lists them, by what the body does for them */
export const TIERS = [
  { id: "arrows", skills: ["turn", "shape", "traverse", "ice"] },
  { id: "low", skills: ["carve", "carve-link"] },
  { id: "spring", skills: ["ollie", "hop-half", "switch"] },
  { id: "across", skills: ["slip", "slipToe", "drift", "leaf", "leafToe"] },
  { id: "always", skills: ["fall", "rise", "lift"] },
] as const satisfies readonly { id: string; skills: readonly Skill[] }[];
export type Tier = (typeof TIERS)[number]["id"];

/** What the body can do, once each: the four things to practise for whoever wants that before riding */
export const FIRST: readonly Skill[] = ["turn", "carve", "ollie", "slip"];

export interface Learned {
  /** Done out on the mountain, and practised to the end */
  ridden: boolean;
  passed: boolean;
}

/** How somebody has chosen to begin: riding at once, or with the first four moves */
export type Way = "all" | "learn";
/** What the game has explained on the way, by how often it was then done */
export type Used = Partial<Record<string, number>>;

export interface SkillBook {
  v: 2;
  skills: Partial<Record<Skill, Learned>>;
  way?: Way;
  used?: Used;
  /** Moments that were answered well, by how often */
  right?: Used;
  /** So many times the player has begun from nothing: an older book has no say in the skills */
  begun?: number;
  games: number;
  coins: number;
  /** Evenings on which the white deer was there */
  deer?: number;
}

export const SKILL_KEY = "snow-skills";

export const emptyBook = (): SkillBook => ({ v: 2, skills: {}, games: 0, coins: 0 });

/** What the first book counted as used, back when every move had a key of its own */
const KEYS: Record<string, Skill> = {
  ...{ slip: "slip", leaf: "leaf", turn: "turn", carve: "carve", switch: "switch", link: "carve-link", log: "ollie", half: "hop-half" },
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

const counts = (value: unknown): Used | null => {
  if (!isObject(value)) return null;
  const found = Object.entries(value).filter(([, n]) => typeof n === "number" && n > 0);
  return found.length ? (Object.fromEntries(found) as Used) : null;
};

/** Reads what was stored; anything that is not a book of skills counts as an empty one. From the first
 *  book the ticks, the days and the coins come along; what it had explained was about other keys */
export function parseBook(raw: string | null): SkillBook {
  const book = emptyBook();
  if (!raw) return book;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isObject(value)) return book;
    const { v, games, coins, deer, way, begun } = value;
    if (typeof games === "number" && games >= 0) book.games = Math.floor(games);
    if (typeof coins === "number" && coins >= 0) book.coins = Math.floor(coins);
    if (typeof deer === "number" && deer > 0) book.deer = Math.floor(deer);
    if (typeof begun === "number" && begun > 0) book.begun = Math.floor(begun);
    const [used, right] = [counts(value.used), counts(value.right)];
    const skills = isObject(value.skills) ? value.skills : {};
    const old = v !== 2;
    const did = new Set(old && used ? Object.keys(used).map((what) => KEYS[what]) : []);
    for (const skill of SKILLS) {
      const one = skills[skill];
      const passed = isObject(one) && one.passed === true;
      const ridden = did.has(skill) || (isObject(one) && one.ridden === true);
      if (passed || ridden) book.skills[skill] = { ridden, passed };
    }
    // The keys are other ones now: whoever knew the old ones is asked and told once more
    if (old) return book;
    if (way === "all" || way === "learn") book.way = way;
    if (used) book.used = used;
    if (right) book.right = right;
    return book;
  } catch {
    return book;
  }
}

export const ridden = (book: SkillBook, skill: Skill): boolean => book.skills[skill]?.ridden === true;

/** It has been practised to the end */
export const practised = (book: SkillBook, skill: Skill): boolean => book.skills[skill]?.passed === true;

/** Ticked: ridden, on the mountain or where it is practised */
export const ticked = (book: SkillBook, skill: Skill): boolean => ridden(book, skill) || practised(book, skill);

export const count = (book: SkillBook): number => SKILLS.filter((skill) => ticked(book, skill)).length;

export function mark(book: SkillBook, skill: Skill, what: Partial<Learned>): SkillBook {
  const now = book.skills[skill] ?? { ridden: false, passed: false };
  return { ...book, skills: { ...book.skills, [skill]: { ...now, ...what } } };
}

/** Back to nothing, as on the first day; the best day stays */
export function startOver(book: SkillBook): SkillBook {
  const { games, coins, deer, begun = 0 } = book;
  return { ...emptyBook(), games, coins, begun: begun + 1, ...(deer && { deer }) };
}

/** Whether to ask how somebody wants to begin: once with these keys */
export const undecided = (book: SkillBook): boolean => !book.way;

/** Counts that something explained was then done; beyond a few nobody counts */
export function use(book: SkillBook, what: string): SkillBook {
  const now = book.used?.[what] ?? 0;
  return now >= KNOWN ? book : { ...book, used: { ...book.used, [what]: now + 1 } };
}
/** After so many times something needs no hint any more */
export const KNOWN = 2;

/** A moment that was answered well so often needs no help any more */
export const ENOUGH = 3;
export const timesRight = (book: SkillBook, moment: string): number => book.right?.[moment] ?? 0;
export function answer(book: SkillBook, moment: string): SkillBook {
  const now = timesRight(book, moment);
  return now >= ENOUGH ? book : { ...book, right: { ...book.right, [moment]: now + 1 } };
}

/** Two books as one: what either of them has ticked is ticked, unless one has begun anew since */
export function merge(a: SkillBook, b: SkillBook): SkillBook {
  const [x, y] = [a.begun ?? 0, b.begun ?? 0];
  const from = x === y ? [a, b] : [x > y ? a : b];
  const skills: SkillBook["skills"] = {};
  for (const skill of SKILLS) {
    const both = from.flatMap((book) => book.skills[skill] ?? []);
    if (both.length) skills[skill] = { ridden: both.some((one) => one.ridden), passed: both.some((one) => one.passed) };
  }
  const most = (name: "used" | "right"): Used => {
    const all: Used = {};
    for (const [what, n = 0] of from.flatMap((book) => Object.entries(book[name] ?? {}))) {
      all[what] = Math.max(all[what] ?? 0, n);
    }
    return all;
  };
  const [used, right] = [most("used"), most("right")];
  const way = from.map((book) => book.way).find(Boolean);
  const deer = Math.max(a.deer ?? 0, b.deer ?? 0);
  const begun = Math.max(x, y);
  return {
    v: 2,
    skills,
    games: Math.max(a.games, b.games),
    coins: Math.max(a.coins, b.coins),
    ...(way && { way }),
    ...(Object.keys(used).length > 0 && { used }),
    ...(Object.keys(right).length > 0 && { right }),
    ...(begun > 0 && { begun }),
    ...(deer > 0 && { deer }),
  };
}
