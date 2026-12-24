/** Cutting a description to the room there is for it: between words, or between sentences */

/** A cut at a punctuation mark is taken in Chinese when it keeps this much of the longest one */
const NEARLY = 0.7;

/** Where a text may be cut: the ends of its words, or of its clauses alone */
function cuts(text: string, locale: string, clauses: boolean): number[] {
  if (locale !== "zh") return [...text.matchAll(/\s+/g)].map((space) => space.index);
  if (clauses) return [...text.matchAll(/[、，；：。！？]/g)].map((mark) => mark.index);
  const words = new Intl.Segmenter("zh", { granularity: "word" }).segment(text);
  return [...words].map((part) => part.index + part.segment.length);
}

/**
 * The whole text if it fits, else its longest beginning that ends with a whole word and fits
 * with "…" after it. `fits` says whether a string has room.
 */
export async function clipText(
  text: string,
  locale: string,
  fits: (candidate: string) => Promise<boolean>
): Promise<string> {
  if (await fits(text)) return text;
  const longest = async (ends: number[]): Promise<string | undefined> => {
    for (const end of [...ends].reverse()) {
      const kept = text.slice(0, end).replace(/[\s,;:.、，；：。！？—–-]+$/u, "");
      if (kept && (await fits(`${kept}…`))) return `${kept}…`;
    }
    return undefined;
  };
  const byWord = (await longest(cuts(text, locale, false))) ?? "…";
  if (locale !== "zh") return byWord;
  const byClause = await longest(cuts(text, locale, true));
  return byClause && byClause.length >= byWord.length * NEARLY ? byClause : byWord;
}

/**
 * The first sentences of a text that stay within a length, for a search result, which cuts a
 * longer description off. A first sentence too long on its own is left as it is.
 */
export function wholeSentences(text: string, length: number): string {
  if (text.length <= length) return text;
  // A point between digits is no end: after a Latin mark a space has to follow
  const ends = [...text.matchAll(/[.!?](?=\s)|[。！？]/g)].map((mark) => mark.index + 1);
  const end = ends.filter((at) => at <= length).at(-1) ?? ends[0];
  return end ? text.slice(0, end) : text;
}
