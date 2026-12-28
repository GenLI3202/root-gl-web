import type { TrainingText } from "@/data/training-sessions";
import { HYPHEN } from "@/data/tree/types";

/**
 * How much room a name takes on its sign, reckoned while the picture is built: there is no page to
 * measure in yet. Widths of Inter's semi-bold letters in hundredths of the type size, on the safe side.
 */
const WIDE = 100;
const LETTERS: [string, number][] = [
  ["il.,:'’|", 30],
  ["jftrI()-/", 42],
  ["csz", 57],
  ["mwM", 92],
  ["W", 104],
  ["GOQDNH", 79],
  ["ABCEFJKLPRSTUVXYZÄÜÖ&", 70],
];
const width = (c: string): number => {
  if (c > "\u2fff") return WIDE;
  if (c === " ") return 28;
  return LETTERS.find(([set]) => set.includes(c))?.[1] ?? 62;
};
/** how long a line is, in type sizes */
const long = (text: string): number => [...text].reduce((w, c) => w + width(c), 0) / 100;

/** as much as a sign holds on one line, in type sizes: five Chinese characters */
const ROOM = 5.1;

/** Every way to break a name once: after a space or a hyphen, at a soft one, between Chinese characters */
function breaks(text: string): [string, string][] {
  const found: [string, string][] = [];
  for (let i = 1; i < text.length; i++) {
    const [before, after] = [text.slice(0, i), text.slice(i)];
    const last = text[i - 1];
    if (last === " ") found.push([before.trimEnd(), after]);
    else if (last === HYPHEN) found.push([`${before.slice(0, -1)}-`, after]);
    else if (last === "-" || (last > "\u2fff" && text[i] > "\u2fff")) found.push([before, after]);
  }
  return found;
}

const bare = (text: string): string => text.replaceAll(HYPHEN, "");

/** The lines of a name on its sign: one if it fits, or else the two that are most alike */
export function linesOf(text: string, room = ROOM): string[] {
  if (text.includes("\n")) return text.split("\n").map(bare);
  if (long(bare(text)) <= room) return [bare(text)];
  const longest = (lines: string[]): number => Math.max(...lines.map(long));
  return breaks(text)
    .map((lines) => lines.map(bare))
    .reduce((best, lines) => (longest(lines) < longest(best) ? lines : best), [bare(text)]);
}

/** A name written out, in a sentence or a list */
export const plainName = (text: string): string => bare(text).replace(/(?<=[\u3000-\uffff])\n/g, "").replaceAll("\n", " ");

/** A name's sign, as large as the longest of its three languages makes it; in type sizes */
export function sizeOf(name: TrainingText, room = ROOM): { width: number; lines: number } {
  const all = [name.zh, name.en, name.de].map((text) => linesOf(text, room));
  return { width: Math.max(...all.flat().map(long)), lines: Math.max(...all.map((l) => l.length)) };
}

/** too long for a sign, whichever way it is broken */
export const isTooLong = (text: string): boolean => linesOf(text).some((line) => long(line) > ROOM);
