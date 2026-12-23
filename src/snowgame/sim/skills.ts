/**
 * The moves of the snow school as skills of the game. A skill is the player's once its lesson has
 * been watched and its training ground passed; both are kept in this browser, apart from the
 * course's own ticks. No three.js, no page.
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
] as const;
export type Skill = (typeof SKILLS)[number];

/** The lesson of the course behind each skill */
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
};

/** Lessons that share the ground of another one */
const ALSO: Record<string, Skill> = { "turn-heel": "turn", "edge-catch": "turn", link: "turn" };

/** The training ground where a lesson of the course is practised, if it has one */
export const groundOf = (lesson: string): Skill | null =>
  SKILLS.find((skill) => LESSON[skill] === lesson) ?? ALSO[lesson] ?? null;

export interface Learned {
  seen: boolean;
  passed: boolean;
}

export interface SkillBook {
  v: 1;
  skills: Partial<Record<Skill, Learned>>;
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
    const { skills, games, coins, deer } = value as Record<string, unknown>;
    if (typeof games === "number" && games >= 0) book.games = Math.floor(games);
    if (typeof coins === "number" && coins >= 0) book.coins = Math.floor(coins);
    if (typeof deer === "number" && deer > 0) book.deer = Math.floor(deer);
    if (!skills || typeof skills !== "object") return book;
    for (const skill of SKILLS) {
      const one = (skills as Record<string, unknown>)[skill];
      if (!one || typeof one !== "object") continue;
      const { seen, passed } = one as Record<string, unknown>;
      book.skills[skill] = { seen: seen === true, passed: passed === true };
    }
    return book;
  } catch {
    return book;
  }
}

export const has = (book: SkillBook, skill: Skill): boolean => {
  const one = book.skills[skill];
  return one?.seen === true && one.passed;
};

export function mark(book: SkillBook, skill: Skill, what: Partial<Learned>): SkillBook {
  const now = book.skills[skill] ?? { seen: false, passed: false };
  return { ...book, skills: { ...book.skills, [skill]: { ...now, ...what } } };
}

/** Two books as one: what either of them has learned is learned */
export function merge(a: SkillBook, b: SkillBook): SkillBook {
  const skills: SkillBook["skills"] = {};
  for (const skill of SKILLS) {
    const [x, y] = [a.skills[skill], b.skills[skill]];
    if (!x && !y) continue;
    skills[skill] = { seen: !!(x?.seen || y?.seen), passed: !!(x?.passed || y?.passed) };
  }
  const deer = Math.max(a.deer ?? 0, b.deer ?? 0);
  return {
    v: 1,
    skills,
    games: Math.max(a.games, b.games),
    coins: Math.max(a.coins, b.coins),
    ...(deer > 0 && { deer }),
  };
}

/** What the chair shows next: the edge change first, then falling well, getting up, the lift; then
 *  the course from its first slope on */
const ORDER: readonly Skill[] = [
  ...["turn", "fall", "rise", "slip", "leaf", "lift"],
  ...["carve", "shape", "switch", "ice", "traverse", "slipToe", "leafToe"],
] as Skill[];
export const nextSkill = (book: SkillBook, offered: readonly Skill[] = []): Skill | null =>
  ORDER.find((skill) => !has(book, skill) && !offered.includes(skill)) ?? null;
