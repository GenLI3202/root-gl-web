/** Short ways to write a climb down */
import type { TrainingText } from "@/data/training-sessions";
import type { Beta, BoardHold, Go, Limb, Place, Problem, Role } from "./types";

/** Chinese, English, German */
export const t = (zh: string, en: string, de: string): TrainingText => ({ zh, en, de });
export const go = (limb: Limb, to: Place, how: Omit<Go, "limb" | "to"> = {}): Go => ({ limb, to, ...how });
/** a hold of a problem: what its light says; what it is, the board's own set knows */
export const lit = (role: Role): BoardHold => ({ role });

const other = (limb: Limb): Limb => `${limb[0] === "L" ? "R" : "L"}${limb[1]}` as Limb;
const WORDS: Readonly<Record<string, string>> = { 左: "右", 右: "左", left: "right", right: "left", Left: "Right", Right: "Left" };
/* German: link- and recht- with the same ending, as large as it was */
const otherDe = (w: string): string => (/^l/i.test(w) ? w.replace(/^(l)ink/i, (_, l: string) => (l === "L" ? "Recht" : "recht")) : w.replace(/^(r)echt/i, (_, r: string) => (r === "R" ? "Link" : "link")));
const swapped = (text: TrainingText): TrainingText => {
  const turn = (s: string): string => s.replace(/左|右|\b(?:[Ll]eft|[Rr]ight|[Ll]ink(?:e[rnms]?|s)|[Rr]echt(?:e[rnms]?|s))\b/g, (w) => WORDS[w] ?? otherDe(w));
  return t(turn(text.zh), turn(text.en), turn(text.de));
};

/** the same problem on the other side of a layout that is alike left and right, `columns` wide */
export function mirrored(problem: Problem, beta: Beta, columns: number, id: string): [Problem, Beta] {
  const over = (place: Place): Place => place.replace(/^c([\d.]+)/, (_, c: string) => `c${columns + 1 - Number(c)}`);
  return [
    { ...problem, id, holds: Object.fromEntries(Object.entries(problem.holds).map(([p, h]) => [over(p), h])) },
    {
      start: { LH: over(beta.start.RH), RH: over(beta.start.LH), LF: over(beta.start.RF), RF: over(beta.start.LF) },
      steps: beta.steps.map((s) => ({ say: swapped(s.say), go: s.go.map((g) => ({ ...g, limb: other(g.limb), to: over(g.to), ...(g.swing === undefined ? {} : { swing: g.swing }) })) })),
    },
  ];
}
