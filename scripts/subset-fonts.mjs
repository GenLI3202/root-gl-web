// Cut the Chinese display fonts down to the characters this site draws in them.
//
// LXGW WenKai (Chinese headings, navigation and hand-written notes) ships as 97 unicode-range
// slices of 35-60 kB each, and a Chinese page needs a few hundred characters spread over most
// of them. This script collects those characters from the sources, cuts each slice that holds
// some of them down to just those glyphs, and writes a stylesheet whose @font-face rules list
// the exact code points. A character that is not in the subset is outside every unicode-range,
// so the browser draws it in the next font of the stack (the system Kaiti or CJK font).
//
// Output: src/styles/fonts/subset/ (generated and git-ignored; the folder carries its own
// .gitignore). Runs from "predev" and "prebuild", and skips the work when nothing changed.
// Both fonts are SIL OFL 1.1 without a Reserved Font Name; the licence is copied beside the
// subsets and the copyright and licence fields stay in each file's name table.

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";
import {
  CJK,
  displayCodePoints,
  groupBySlice,
  jsonStrings,
  noteDisplayText,
  parseFontFaces,
  shortStrings,
  stripComments,
  toUnicodeRange,
} from "./lib/font-subset.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/styles/fonts/subset");

/**
 * Strings in components longer than this many Chinese characters are paragraphs, drawn in
 * the system body font; shorter ones are labels, headings and hand-written notes.
 */
const MAX_LABEL = 24;

/** Latin letters and punctuation that may sit inside a Chinese heading */
const LATIN = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`" +
  "abcdefghijklmnopqrstuvwxyz{|}~·×–—‘’“”…";

/** name table entries kept in each subset: copyright, names, version, licence and its URL */
const NAME_IDS = [0, 1, 2, 3, 4, 5, 6, 13, 14];

/**
 * @param {string} dir
 * @param {(name: string) => boolean} keep
 * @returns {string[]}
 */
function walk(dir, keep) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full, keep);
    return keep(entry.name) ? [full] : [];
  });
}

/** @param {string} file */
const read = (file) => fs.readFileSync(file, "utf8");

/** Text drawn in LXGW WenKai: everything Chinese a page can show outside body text */
function wenkaiText() {
  const parts = [LATIN, jsonStrings(JSON.parse(read(path.join(ROOT, "src/i18n/zh.json"))))];
  for (const file of walk(path.join(ROOT, "src/content/posts/zh"), (n) => /\.mdx?$/.test(n))) {
    parts.push(noteDisplayText(read(file)));
  }
  const code = (/** @type {string} */ n) => /\.(astro|ts)$/.test(n) && !/\.test\.ts$/.test(n);
  // The snow game writes its title, its calls and the words under its last picture by hand
  const dirs = ["src/components", "src/layouts", "src/pages", "src/utils", "src/world", "src/snowgame/play"];
  for (const dir of dirs) {
    for (const file of walk(path.join(ROOT, dir), code)) {
      parts.push(shortStrings(stripComments(read(file)), MAX_LABEL).join("\n"));
    }
  }
  // Lines written by hand and headings held as { en, zh } pairs, of any length: everything here
  const written = [
    "src/data/book-card.ts",
    "src/data/cycling-highlights.ts",
    "src/data/characters.ts",
    "src/data/projects.ts",
    "src/data/skills.ts",
    "src/world/i18n.ts",
  ];
  for (const file of written) parts.push(stripComments(read(path.join(ROOT, file))));
  // Book and project names are headings; their descriptions are body text and are left out
  const named = /"?(?:title|name|label|seal|category)"?\s*:\s*"([^"]*)"/g;
  for (const file of walk(path.join(ROOT, "src/data"), (n) => /\.(ts|json)$/.test(n))) {
    parts.push([...read(file).matchAll(named)].map((m) => m[1]).join("\n"));
  }
  return parts;
}

/** Text drawn in Long Cang: the brush title of the reading room */
function longCangText() {
  const source = read(path.join(ROOT, "src/components/StudyHeader.astro"));
  return [...source.matchAll(/\btitle:\s*"([^"]*)"/g)].map((m) => m[1]);
}

const FONTS = [
  {
    id: "wenkai",
    family: "LXGW WenKai",
    weight: 400,
    css: "node_modules/lxgw-wenkai-webfont/lxgwwenkai-regular.css",
    licence: "node_modules/lxgw-wenkai-webfont/OFL.txt",
    text: wenkaiText,
  },
  {
    id: "long-cang",
    family: "Long Cang",
    weight: 400,
    css: "node_modules/@fontsource/long-cang/400.css",
    licence: "node_modules/@fontsource/long-cang/LICENSE",
    text: longCangText,
  },
];

async function main() {
  const keep = (/** @type {string} */ ch) => CJK.test(ch) || LATIN.includes(ch);
  const plans = FONTS.map((font) => ({ font, codePoints: displayCodePoints(font.text(), keep) }));
  const stamp = createHash("sha1")
    .update(read(fileURLToPath(import.meta.url)))
    .update(read(path.join(ROOT, "scripts/lib/font-subset.mjs")))
    .update(JSON.stringify(plans.map((p) => [p.font.id, p.codePoints])))
    .digest("hex");
  const stampFile = path.join(OUT, ".stamp");
  const complete = FONTS.every((f) => fs.existsSync(path.join(OUT, `${f.id}.css`)));
  if (complete && fs.existsSync(stampFile) && read(stampFile) === stamp) return;

  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, "files"), { recursive: true });
  fs.writeFileSync(path.join(OUT, ".gitignore"), "# Generated by scripts/subset-fonts.mjs\n*\n");

  for (const { font, codePoints } of plans) {
    const cssPath = path.join(ROOT, font.css);
    const groups = groupBySlice(codePoints, parseFontFaces(read(cssPath)));
    const rules = [`/* ${font.family}: ${codePoints.length} characters, generated by ` +
      "scripts/subset-fonts.mjs. SIL OFL 1.1, see the licence file beside this one. */"];
    let bytes = 0;
    let index = 0;
    for (const [slice, points] of groups) {
      const source = fs.readFileSync(path.resolve(path.dirname(cssPath), slice.file));
      const woff2 = await subsetFont(source, String.fromCodePoint(...points), {
        targetFormat: "woff2",
        preserveNameIds: NAME_IDS,
      });
      const name = `${font.id}-${index}.woff2`;
      index += 1;
      bytes += woff2.length;
      fs.writeFileSync(path.join(OUT, "files", name), woff2);
      rules.push(
        [
          "@font-face {",
          `  font-family: "${font.family}";`,
          "  font-style: normal;",
          `  font-weight: ${font.weight};`,
          "  font-display: swap;",
          `  src: url("./files/${name}") format("woff2");`,
          `  unicode-range: ${toUnicodeRange(points)};`,
          "}",
        ].join("\n"),
      );
    }
    fs.writeFileSync(path.join(OUT, `${font.id}.css`), `${rules.join("\n\n")}\n`);
    fs.copyFileSync(path.join(ROOT, font.licence), path.join(OUT, `${font.id}-OFL.txt`));
    console.log(
      `subset-fonts: ${font.family}, ${codePoints.length} characters in ${index} files, ` +
        `${(bytes / 1024).toFixed(1)} kB`,
    );
  }
  fs.writeFileSync(stampFile, stamp);
}

await main();
