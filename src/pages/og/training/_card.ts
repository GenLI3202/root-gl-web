import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";
import {
  loadWoff2,
  MODULES,
  readWenkaiSlices,
  ROOT,
  wenkaiFilesFor,
  type SatoriFont,
  type SatoriNode,
} from "../_render";
import type { ShareArt, ShareCard, ShareGround } from "@/data/training-share";
import { MUSCLE_MAP } from "@/data/training-moves";
import CLIMB from "@/training/climb.json";

/**
 * The share picture of a training page (1200 × 630 PNG), drawn at build time on the ground of its
 * course: the course's name and the title in Chinese and English, and the page's own drawing. A
 * lesson's still and the muscle map stand beside the words, a painted picture above them.
 */

const WIDTH = 1200;
const HEIGHT = 630;
const FOOTER = "root-ligen.vercel.app";
/** The square a still or the muscle map stands in, to the right of the words */
const BOX = { x: 590, y: 32, size: 558, radius: 30 };
/** The room a painted picture has above the words */
const BAND = 438;
/** A picture past this is redrawn with a palette of its own, to send quickly */
const HEAVY = 250_000;

interface Colours {
  ground: string;
  ink: string;
  muted: string;
  accent: string;
}

/* the colours of the pages themselves: global.css, SnowPage.astro, ClimbPage.astro */
const GROUNDS: Record<ShareGround, Colours> = {
  room: { ground: "#d4ff3f", ink: "#1b1330", muted: "#4d4a3c", accent: "#1b1330" },
  snow: { ground: "#eaf4ff", ink: "#13264a", muted: "#46618c", accent: "#b03c00" },
  climb: { ground: "#fff3e0", ink: "#1b1330", muted: "#665d80", accent: "#a83e00" },
};
const CREAM = "#fff3e0";
const ORANGE = "#ff7a2d";
/* the atlas's two paler tones, lavender and orange mixed into cream */
const REST = "#e9dbe9";
const HELPS = "#ffbd8f";

const REGULAR = path.join(MODULES, "lxgw-wenkai-webfont/lxgwwenkai-regular.css");
const BOLD = path.join(MODULES, "lxgw-wenkai-webfont/lxgwwenkai-bold.css");
const INTER = path.join(
  MODULES,
  "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
);

/** The WenKai slices that hold these characters, each under a family name of its own */
async function cjkFonts(text: string, sheet: string, prefix: string): Promise<SatoriFont[]> {
  const fonts: SatoriFont[] = [];
  /* one after another: wawoff2 hands out its own memory, which a second call overwrites */
  for (const [i, file] of wenkaiFilesFor(text, readWenkaiSlices(sheet)).entries()) {
    fonts.push({ name: `${prefix} ${i}`, data: await loadWoff2(file), weight: 400, style: "normal" });
  }
  return fonts;
}

const written = new Map<string, Promise<string>>();

/** A WOFF2 file as a TTF on disk: resvg reads fonts from files only */
function ttfFile(woff2: string): Promise<string> {
  let file = written.get(woff2);
  if (!file) {
    file = loadWoff2(woff2).then((data) => {
      const folder = path.join(tmpdir(), `gen-web-share-fonts-${process.pid}`);
      mkdirSync(folder, { recursive: true });
      const out = path.join(folder, `${path.basename(woff2, ".woff2")}.ttf`);
      writeFileSync(out, new Uint8Array(data));
      return out;
    });
    written.set(woff2, file);
  }
  return file;
}

let words: Map<string, string> | undefined;

/** The climbing player's words in Chinese, by key, read from its own script */
function climbWords(): Map<string, string> {
  if (words) return words;
  const script = readFileSync(path.join(ROOT, "public", CLIMB.runtime.js), "utf8");
  words = new Map(
    [...script.matchAll(/"([A-Za-z]+)":\["([^"]*)","[^"]*","[^"]*"\]/g)].map((m) => [m[1], m[2]]),
  );
  return words;
}

/** A line's width in ems: a Chinese sign takes one, a Latin letter about half */
const ems = (text: string): number =>
  [...text].reduce((sum, c) => sum + ((c.codePointAt(0) ?? 0) >= 0x2e80 ? 1 : 0.55), 0);

/* a pill and the word in its middle, as the player writes them */
const PILL = new RegExp(
  '<rect x="([-\\d.]+)"( y="[-\\d.]+") width="([\\d.]+)"([^>]*/>)' +
    '(<text x="([-\\d.]+)"[^>]*text-anchor="middle" font-size="([\\d.]+)"[^>]*>)([^<]*)</text>',
  "g",
);

/** A pill too narrow for its word grows round it */
const fitted = (svg: string): string =>
  svg.replace(PILL, (pill, x, y, width, rest, open, middle, size, word) => {
    const needed = ems(word) * Number(size) + Number(size);
    const centred = Math.abs(Number(x) + Number(width) / 2 - Number(middle)) < 1;
    if (!centred || needed <= Number(width)) return pill;
    const left = (Number(middle) - needed / 2).toFixed(1);
    return `<rect x="${left}"${y} width="${needed.toFixed(1)}"${rest}${open}${word}</text>`;
  });

/**
 * The stills are written before the player has its words: some labels still say their key
 * (`hoursAfter`, `rowGrip`). They get the player's Chinese; the hours are those of its recovery
 * scene, in the order it writes them.
 */
export function withWords(svg: string, known: Map<string, string> = climbWords()): string {
  const hours = [0, 24, 48, 72];
  let hour = 0;
  const said = svg.replace(/(<text\b[^>]*>)([a-z]+[A-Z][A-Za-z]*)(<\/text>)/g, (_, open, key, close) => {
    const word = known.get(key);
    if (!word) throw new Error(`share card: a still says "${key}", which the player has no word for`);
    return `${open}${word.replace("{n}", () => String(hours[hour++ % hours.length]))}${close}`;
  });
  return said === svg ? svg : fitted(said);
}

/** A drawing as PNG bytes at this width, with fonts for the words it holds */
async function raster(svg: string, width: number): Promise<Buffer> {
  const said = [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join("");
  const files: string[] = [];
  if (said) {
    for (const font of [INTER, ...wenkaiFilesFor(said, readWenkaiSlices(BOLD))]) {
      files.push(await ttfFile(font));
    }
  }
  return new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: {
      loadSystemFonts: false,
      fontFiles: files,
      defaultFontFamily: "Inter",
      sansSerifFamily: "Inter",
    },
  })
    .render()
    .asPng();
}

/**
 * A lesson's still as a picture that fills the box. It is drawn on its own first: resvg 2.6 aborts
 * on a drawing nested in another when a shape reaches far outside it, as the climbing stills'
 * backdrops do.
 */
async function stillMarkup(src: string): Promise<string> {
  const source = withWords(readFileSync(path.join(ROOT, "public", src), "utf8"));
  const png = await raster(source, BOX.size);
  const { x, y, size } = BOX;
  return (
    `<image x="${x}" y="${y}" width="${size}" height="${size}" ` +
    `href="data:image/png;base64,${png.toString("base64")}"/>`
  );
}

/** The front and back muscle map (TrainingMuscleMap.astro) with these regions lit */
function muscleMarkup(main: string[], also: string[], ink: string): string {
  const [w, h] = MUSCLE_MAP.box;
  const mirror = `matrix(-1 0 0 1 ${w} 0)`;
  const both = (d: string, attributes: string): string =>
    `<path d="${d}" ${attributes}/><path d="${d}" ${attributes} transform="${mirror}"/>`;
  const [cx, cy, r] = MUSCLE_MAP.head;
  const tone = (id: string): string => (main.includes(id) ? ORANGE : also.includes(id) ? HELPS : REST);
  const sides = [
    { key: "front" as const, dx: 0, name: "正面" },
    { key: "back" as const, dx: w + 10, name: "背面" },
  ];
  const figures = sides
    .map(({ key, dx, name }) => {
      const regions = MUSCLE_MAP.regions
        .map((region) => {
          const d = region[key];
          return d ? both(d, `fill="${tone(region.id)}"`) : "";
        })
        .join("");
      return (
        `<g transform="translate(${dx} 0)">` +
        both(MUSCLE_MAP.outline, `fill="${CREAM}" stroke="${ink}" stroke-width="3.6"`) +
        both(MUSCLE_MAP.outline, `fill="${CREAM}" stroke="${CREAM}" stroke-width="2"`) +
        `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${CREAM}" stroke="${ink}" stroke-width="1.6"/>` +
        regions +
        `<text x="${w / 2}" y="${h + 13}" text-anchor="middle" font-size="9" fill="${ink}">${name}</text>` +
        `</g>`
      );
    })
    .join("");
  const { x, y, size } = BOX;
  return (
    `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${CREAM}"/>` +
    `<svg x="${x}" y="${y + 20}" width="${size}" height="${size - 34}" ` +
    `viewBox="-4 0 ${2 * w + 14} ${h + 16}">${figures}</svg>`
  );
}

/** The drawing on its card: rounded, inked round and set on a drop of ink */
function boxed(drawing: string, ink: string): string {
  const { x, y, size, radius } = BOX;
  const frame = `x="${x}" y="${y}" width="${size}" height="${size}" rx="${radius}"`;
  return (
    `<rect x="${x}" y="${y + 9}" width="${size}" height="${size}" rx="${radius}" fill="${ink}"/>` +
    `<clipPath id="share-box"><rect ${frame}/></clipPath>` +
    `<g clip-path="url(#share-box)">${drawing}</g>` +
    `<rect ${frame} fill="none" stroke="${ink}" stroke-width="5"/>`
  );
}

/** A painted picture, cut from its middle to fill a frame */
async function pictureMarkup(
  file: string,
  { x, y, width, height }: { x: number; y: number; width: number; height: number },
): Promise<string> {
  const { default: sharp } = await import("sharp");
  const jpeg = await sharp(path.join(ROOT, file))
    .resize(width, height, { fit: "cover" })
    .jpeg({ quality: 92 })
    .toBuffer();
  return (
    `<image x="${x}" y="${y}" width="${width}" height="${height}" ` +
    `href="data:image/jpeg;base64,${jpeg.toString("base64")}"/>`
  );
}

/** Whether a card's picture runs across it, with the words underneath */
const across = (art: ShareArt): boolean => art.kind === "picture" && !art.framed;

/**
 * A long Chinese title breaks after its comma or colon, not wherever the column ends, and its
 * lines are as large as the column allows.
 */
export function titleLines(title: string): { lines: string[]; size: number } {
  const whole = ems(title) * 52 <= 500 ? [title] : (title.match(/[^，：]+[，：]?/g) ?? [title]);
  const size = Math.floor(500 / Math.max(...whole.map(ems)));
  return { lines: whole, size: Math.max(52, Math.min(80, size)) };
}

function el(style: Record<string, unknown>, children?: unknown): SatoriNode {
  return { type: "div", props: { style: { display: "flex", ...style }, children } };
}

/** The words of a card: beside the drawing, or in the band under a painted picture */
function layout(card: ShareCard, cjk: string, bold: string): SatoriNode {
  const { ink, muted, accent, ground } = GROUNDS[card.ground];
  const { title, course } = card;
  const zh = (size: number, text: string): SatoriNode =>
    el({ fontFamily: bold, fontSize: size, lineHeight: 1.22 }, text);
  const latin = (size: number, colour: string, text: string): SatoriNode =>
    el({ fontFamily: `Inter, ${cjk}`, fontSize: size, lineHeight: 1.25, color: colour }, text);
  const where = (align: string): SatoriNode =>
    el({ flexDirection: "column", alignItems: align }, [
      el({ fontFamily: cjk, fontSize: 30, color: accent }, course.zh),
      latin(23, accent, course.en),
    ]);
  const page = {
    width: WIDTH,
    height: HEIGHT,
    background: ground,
    color: ink,
    fontFamily: `Inter, ${cjk}`,
  };
  if (across(card.art)) {
    return el({ ...page, flexDirection: "column", justifyContent: "flex-end" }, [
      el(
        {
          height: HEIGHT - BAND,
          padding: "0 56px",
          alignItems: "center",
          justifyContent: "space-between",
        },
        [
          el({ flexDirection: "column" }, [zh(78, title.zh), latin(34, muted, title.en)]),
          where("flex-end"),
        ],
      ),
    ]);
  }
  const { lines, size } = titleLines(title.zh);
  return el({ ...page, flexDirection: "column", padding: "46px 0 34px 56px" }, [
    where("flex-start"),
    el({ flexDirection: "column", width: 500, flexGrow: 1, justifyContent: "center" }, [
      ...lines.map((line) => zh(size, line)),
      el({ marginTop: 18 }, [latin(title.en.length > 30 ? 34 : 40, muted, title.en)]),
    ]),
    latin(22, muted, FOOTER),
  ]);
}

async function drawingOf(art: ShareArt, ink: string): Promise<string> {
  if (art.kind === "still") return boxed(await stillMarkup(art.src), ink);
  if (art.kind === "picture" && art.framed) {
    const { x, y, size } = BOX;
    return boxed(await pictureMarkup(art.file, { x, y, width: size, height: size }), ink);
  }
  if (art.kind === "picture") {
    const picture = await pictureMarkup(art.file, { x: 0, y: 0, width: WIDTH, height: BAND });
    return `${picture}<rect x="0" y="${BAND}" width="${WIDTH}" height="5" fill="${ink}"/>`;
  }
  return boxed(muscleMarkup(art.main, art.also, ink), ink);
}

/** Renders one training card to PNG bytes */
export async function renderTrainingCard(card: ShareCard): Promise<Uint8Array> {
  const { title, course } = card;
  const small = `${course.zh}${course.en}${title.en}`;
  const regular = await cjkFonts(small, REGULAR, "WenKai");
  const heavy = await cjkFonts(title.zh, BOLD, "WenKai Bold");
  const inter = await loadWoff2(INTER);
  const fonts: SatoriFont[] = [
    { name: "Inter", data: inter, weight: 400, style: "normal" },
    ...regular,
    ...heavy,
  ];
  const names = (list: SatoriFont[]): string => list.map((f) => f.name).join(", ") || "Inter";
  const text = await satori(
    layout(card, names(regular), names(heavy)) as unknown as Parameters<typeof satori>[0],
    { width: WIDTH, height: HEIGHT, fonts },
  );
  const drawing = await drawingOf(card.art, GROUNDS[card.ground].ink);
  const svg = text.replace(/<\/svg>\s*$/, () => `${drawing}</svg>`);
  const png = await raster(svg, WIDTH);
  if (card.art.kind !== "picture" && png.length <= HEAVY) return png;
  const { default: sharp } = await import("sharp");
  return sharp(png).png({ palette: true, quality: 90, effort: 4 }).toBuffer();
}
