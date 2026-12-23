// Pure helpers for scripts/subset-fonts.mjs: read the @font-face slices of a sliced web font,
// collect the characters the site draws in that font, and write unicode-range lists.

/**
 * @typedef {object} FontSlice
 * @property {string} file   woff2 path relative to the stylesheet, e.g. "./files/a-1.woff2"
 * @property {Array<[number, number]>} ranges  inclusive code point ranges of the slice
 */

/**
 * Parse a CSS unicode-range value such as "U+20-7e, U+4e00" into inclusive ranges.
 * @param {string} value
 * @returns {Array<[number, number]>}
 */
export function parseUnicodeRange(value) {
  /** @type {Array<[number, number]>} */
  const ranges = [];
  for (const part of value.split(",")) {
    const token = part.trim().replace(/^U\+/i, "");
    if (!token) continue;
    if (token.includes("?")) {
      const low = parseInt(token.replace(/\?/g, "0"), 16);
      ranges.push([low, parseInt(token.replace(/\?/g, "f"), 16)]);
      continue;
    }
    const [start, end] = token.split("-");
    const a = parseInt(start, 16);
    ranges.push([a, end ? parseInt(end, 16) : a]);
  }
  return ranges;
}

/**
 * Every @font-face block of a sliced stylesheet that has a woff2 source and a unicode-range.
 * @param {string} css
 * @returns {FontSlice[]}
 */
export function parseFontFaces(css) {
  /** @type {FontSlice[]} */
  const slices = [];
  for (const block of css.match(/@font-face\s*{[^}]*}/g) ?? []) {
    const file = block.match(/url\(\s*['"]?([^'")]+\.woff2)['"]?\s*\)/)?.[1];
    const range = block.match(/unicode-range:\s*([^;}]+)/)?.[1];
    if (file && range) slices.push({ file, ranges: parseUnicodeRange(range) });
  }
  return slices;
}

/**
 * Format sorted, distinct code points as a compact unicode-range value.
 * @param {number[]} codePoints
 * @returns {string}
 */
export function toUnicodeRange(codePoints) {
  const sorted = [...new Set(codePoints)].sort((a, b) => a - b);
  /** @type {string[]} */
  const parts = [];
  let i = 0;
  while (i < sorted.length) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j += 1;
    const hex = (/** @type {number} */ n) => n.toString(16);
    parts.push(i === j ? `U+${hex(sorted[i])}` : `U+${hex(sorted[i])}-${hex(sorted[j])}`);
    i = j + 1;
  }
  return parts.join(", ");
}

/**
 * Split code points by the slice that holds them; code points outside every slice are dropped.
 * @param {Iterable<number>} codePoints
 * @param {FontSlice[]} slices
 * @returns {Map<FontSlice, number[]>}
 */
export function groupBySlice(codePoints, slices) {
  /** @type {Map<FontSlice, number[]>} */
  const groups = new Map();
  for (const cp of codePoints) {
    const slice = slices.find((s) => s.ranges.some(([a, b]) => cp >= a && cp <= b));
    if (!slice) continue;
    const list = groups.get(slice) ?? [];
    list.push(cp);
    groups.set(slice, list);
  }
  for (const list of groups.values()) list.sort((a, b) => a - b);
  return groups;
}

/** Han ideographs, CJK punctuation and full-width forms */
export const CJK = /[　-〿㐀-䶿一-鿿豈-﫿＀-￯]/u;

/**
 * Remove block, line and HTML comments from source code, so characters that only appear in
 * comments are not collected. A "//" right after ":" (a URL) is kept.
 * @param {string} source
 * @returns {string}
 */
export function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
}

/**
 * The pieces of source text between quotes, tags, braces and line breaks that hold at least
 * one and at most `max` Chinese characters.
 * @param {string} source
 * @param {number} max
 * @returns {string[]}
 */
export function shortStrings(source, max) {
  return source.split(/["'`<>{}\n]/).filter((piece) => {
    const count = [...piece].filter((ch) => CJK.test(ch)).length;
    return count > 0 && count <= max;
  });
}

/**
 * The text a Markdown/MDX note shows in its display fonts: the title and tags from the
 * frontmatter, the headings, and the hand-written margin notes.
 * @param {string} source
 * @returns {string}
 */
export function noteDisplayText(source) {
  const parts = [];
  const front = source.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? "";
  const title = front.match(/^title:\s*(.+)$/m)?.[1];
  if (title) parts.push(title);
  const tags = front.match(/^tags:\s*(.+)$/m)?.[1];
  if (tags) parts.push(tags);
  for (const m of source.matchAll(/^#{1,6}\s+(.+)$/gm)) parts.push(m[1]);
  for (const m of source.matchAll(/<Margin>([\s\S]*?)<\/Margin>/g)) parts.push(m[1]);
  return parts.join("\n");
}

/**
 * Every string value in a JSON document, joined.
 * @param {unknown} value
 * @returns {string}
 */
export function jsonStrings(value) {
  if (typeof value === "string") return value;
  const children = Array.isArray(value)
    ? value
    : value && typeof value === "object"
      ? Object.values(value)
      : [];
  return children.map(jsonStrings).filter(Boolean).join("\n");
}

/**
 * The distinct characters of some texts that pass `keep`, as sorted code points.
 * @param {string[]} texts
 * @param {(ch: string) => boolean} keep
 * @returns {number[]}
 */
export function displayCodePoints(texts, keep) {
  /** @type {Set<number>} */
  const out = new Set();
  for (const text of texts) {
    for (const ch of text) if (keep(ch)) out.add(/** @type {number} */ (ch.codePointAt(0)));
  }
  return [...out].sort((a, b) => a - b);
}
