/**
 * The moves of the snow school as skills of the game. A skill is the player's as soon as they ask
 * for it; whether it has also been practised is a mark of its own. Both are kept in this browser,
 * apart from the course's own ticks. No three.js, no page.
 */
export const SKILLS = [
  "slip",
  "leaf",
  "turn",
  "fall",
  "rise",
  "lift",
  "slipToe",
  "leafToe",
  "traverse",
  "shape",
  "ice",
  "carve",
  "switch",
  "carve-link",
  "ollie",
  "hop-half",
  "slide-half",
  "butter",
] as const;
export type Skill = (typeof SKILLS)[number];

/** The lesson of the course behind each skill, by the name it has on the skill tree; some are not
 *  written yet */
export const LESSON: Record<Skill, string> = {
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
  "slide-half": "slide-half",
  butter: "butter",
};

/** Lessons that share the ground of another one */
const ALSO: Record<string, Skill> = { "turn-heel": "turn", "edge-catch": "turn", link: "turn" };

/** The training ground where a lesson of the course is practised, if it has one */
export const groundOf = (lesson: string): Skill | null =>
  SKILLS.find((skill) => LESSON[skill] === lesson) ?? ALSO[lesson] ?? null;

/** The moves as the player's book lists them: the way the course goes, in steps a beginner knows */
export const TIERS = [
  { id: "stop", skills: ["slip", "slipToe"] },
  { id: "go", skills: ["leaf", "leafToe", "traverse"] },
  { id: "bend", skills: ["turn", "shape", "ice"] },
  { id: "play", skills: ["switch", "carve"] },
  { id: "chain", skills: ["carve-link", "ollie", "hop-half", "slide-half", "butter"] },
  { id: "always", skills: ["fall", "rise", "lift"] },
] as const satisfies readonly { id: string; skills: readonly Skill[] }[];
export type Tier = (typeof TIERS)[number]["id"];

/** Everybody can stop: the first move is there from the start */
const GIVEN: readonly Skill[] = ["slip"];
/** Moves that nobody can use without another one, which then comes along */
const NEEDS: Partial<Record<Skill, readonly Skill[]>> = {
  leafToe: ["leaf", "turn"],
  shape: ["turn"],
  carve: ["turn"],
  switch: ["turn"],
  "carve-link": ["carve", "turn"],
  ollie: ["turn"],
  "hop-half": ["ollie", "switch", "turn"],
  "slide-half": ["switch", "turn"],
  butter: ["slide-half", "switch", "turn"],
};
/** The moves there were before one could lead on to the next: whoever had all of them, or had asked
 *  for all there are, has the later ones as well */
const FIRST_MOVES: readonly Skill[] = SKILLS.slice(0, SKILLS.indexOf("carve-link"));

export interface Learned {
  seen: boolean;
  passed: boolean;
  /** Taken without practising */
  own?: boolean;
}

/** How somebody has chosen to begin: with every move, or one after the other */
export type Way = "all" | "learn";
/** What the game has explained on the way, by how often it was then done */
export type Used = Partial<Record<string, number>>;

export interface SkillBook {
  v: 1;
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

export const emptyBook = (): SkillBook => ({ v: 1, skills: {}, games: 0, coins: 0 });

/** Reads what was stored; anything that is not a book of skills counts as an empty one */
export function parseBook(raw: string | null): SkillBook {
  const book = emptyBook();
  if (!raw) return book;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return book;
    const { skills, games, coins, deer, way, used, right, begun } = value as Record<string, unknown>;
    if (typeof games === "number" && games >= 0) book.games = Math.floor(games);
    if (typeof coins === "number" && coins >= 0) book.coins = Math.floor(coins);
    if (typeof deer === "number" && deer > 0) book.deer = Math.floor(deer);
    if (way === "all" || way === "learn") book.way = way;
    if (typeof begun === "number" && begun > 0) book.begun = Math.floor(begun);
    for (const [name, value] of [["used", used], ["right", right]] as const) {
      if (!value || typeof value !== "object") continue;
      const counts = Object.entries(value).filter(([, n]) => typeof n === "number" && n > 0);
      if (counts.length) book[name] = Object.fromEntries(counts) as Used;
    }
    if (!skills || typeof skills !== "object") return book;
    for (const skill of SKILLS) {
      const one = (skills as Record<string, unknown>)[skill];
      if (!one || typeof one !== "object") continue;
      const { seen, passed, own } = one as Record<string, unknown>;
      book.skills[skill] = { seen: seen === true, passed: passed === true, ...(own === true && { own }) };
    }
    return grown(book);
  } catch {
    return book;
  }
}

function grown(book: SkillBook): SkillBook {
  const all = book.way === "all" || FIRST_MOVES.every((skill) => has(book, skill));
  return all ? take(book, SKILLS) : book;
}

/** The move is the player's: taken, or learned on its training ground */
export const has = (book: SkillBook, skill: Skill): boolean => {
  const one = book.skills[skill];
  return GIVEN.includes(skill) || one?.own === true || (one?.seen === true && one.passed);
};

/** It has been practised to the end */
export const practised = (book: SkillBook, skill: Skill): boolean => book.skills[skill]?.passed === true;

export const owned = (book: SkillBook): number => SKILLS.filter((skill) => has(book, skill)).length;

export function mark(book: SkillBook, skill: Skill, what: Partial<Learned>): SkillBook {
  const now = book.skills[skill] ?? { seen: false, passed: false };
  return { ...book, skills: { ...book.skills, [skill]: { ...now, ...what } } };
}

/** Takes moves without practising them, each with what it cannot do without */
export function take(book: SkillBook, skills: readonly Skill[]): SkillBook {
  const all = skills.flatMap((skill) => [skill, ...(NEEDS[skill] ?? [])]);
  return all.reduce((now, skill) => (has(now, skill) ? now : mark(now, skill, { own: true })), book);
}

/** Back to nothing, as on the first day; the best day stays */
export function startOver(book: SkillBook): SkillBook {
  const { games, coins, deer, begun = 0 } = book;
  return { v: 1, skills: {}, way: "learn", games, coins, begun: begun + 1, ...(deer && { deer }) };
}

/** Whether to ask how somebody wants to begin: once, and nobody who can turn already */
export const undecided = (book: SkillBook): boolean => !book.way && !has(book, "turn");

/** Counts that something explained was then done; beyond a few nobody counts */
export function use(book: SkillBook, what: string): SkillBook {
  const now = book.used?.[what] ?? 0;
  return now >= KNOWN ? book : { ...book, used: { ...book.used, [what]: now + 1 } };
}
/** After so many times a move needs no hint any more */
export const KNOWN = 2;

/** A moment that was answered well so often needs no help any more */
export const ENOUGH = 3;
export const timesRight = (book: SkillBook, moment: string): number => book.right?.[moment] ?? 0;
export function answer(book: SkillBook, moment: string): SkillBook {
  const now = timesRight(book, moment);
  return now >= ENOUGH ? book : { ...book, right: { ...book.right, [moment]: now + 1 } };
}

/** Two books as one: what either of them has learned is learned, unless one has begun anew since */
export function merge(a: SkillBook, b: SkillBook): SkillBook {
  const [x, y] = [a.begun ?? 0, b.begun ?? 0];
  const from = x === y ? [a, b] : [x > y ? a : b];
  const skills: SkillBook["skills"] = {};
  for (const skill of SKILLS) {
    const both = from.flatMap((book) => book.skills[skill] ?? []);
    if (!both.length) continue;
    skills[skill] = {
      seen: both.some((one) => one.seen),
      passed: both.some((one) => one.passed),
      ...(both.some((one) => one.own) && { own: true }),
    };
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
    v: 1,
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

/** What the chair shows next: the edge change first, then falling well, getting up, the lift; then
 *  the course from its first slope on */
const ORDER: readonly Skill[] = [
  ...["turn", "fall", "rise", "slip", "leaf", "lift"],
  ...["carve", "shape", "switch", "ice", "traverse", "slipToe", "leafToe"],
  // The chair shows lessons: the moves that lead on from these come as soon as theirs are written
] as Skill[];
export const nextSkill = (book: SkillBook, offered: readonly Skill[] = []): Skill | null =>
  ORDER.find((skill) => !has(book, skill) && !offered.includes(skill)) ?? null;
