import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { clipText } from "../../utils/og-clip";

/**
 * Share images (1200 × 630 PNG) drawn at build time: warm paper, the title in the site's
 * heading font (LXGW WenKai for Chinese), a kicker in pixel type, the valley line along the
 * bottom and the red seal. Fonts come from the self-hosted WOFF2 files, decompressed for
 * satori, which reads TrueType only.
 */

interface ShareCard {
  title: string;
  kicker: string;
  description?: string;
  footer: string;
  locale: "en" | "zh" | "de";
}

interface SatoriFont {
  name: string;
  data: ArrayBuffer;
  weight: 400 | 700;
  style: "normal";
}

interface SatoriNode {
  type: string;
  props: Record<string, unknown>;
}

const require = createRequire(import.meta.url);
const { decompress } = require("wawoff2") as {
  decompress: (input: Uint8Array) => Promise<Uint8Array>;
};

const ROOT = process.cwd();
const MODULES = path.join(ROOT, "node_modules");
const WENKAI_CSS = path.join(MODULES, "lxgw-wenkai-webfont/lxgwwenkai-regular.css");

const PAPER = "#FBF9F4";
const INK = "#1F1D1A";
const MUTED = "#6E6A62";
const RED = "#C8402F";

const fontCache = new Map<string, Promise<ArrayBuffer>>();

/** WOFF2 file → TrueType bytes, cached across images */
function loadWoff2(file: string): Promise<ArrayBuffer> {
  const cached = fontCache.get(file);
  if (cached) return cached;
  const loading = decompress(readFileSync(file)).then((ttf) => {
    const copy = new Uint8Array(ttf.byteLength);
    copy.set(ttf);
    return copy.buffer;
  });
  fontCache.set(file, loading);
  return loading;
}

interface Slice {
  file: string;
  ranges: [number, number][];
}

const wenkaiSlices = new Map<string, Slice[]>();

/** The unicode-range slices of LXGW WenKai in one weight, read from the package's CSS */
function readWenkaiSlices(sheet: string = WENKAI_CSS): Slice[] {
  const cached = wenkaiSlices.get(sheet);
  if (cached) return cached;
  const css = readFileSync(sheet, "utf8");
  const faces = css.split("@font-face").slice(1);
  const slices = faces.map((face) => {
    const url = face.match(/url\('\.\/([^']+)'\)/)?.[1] ?? "";
    const rangeText = face.match(/unicode-range:\s*([^;}]+)/)?.[1] ?? "";
    const ranges = rangeText.split(",").map((part): [number, number] => {
      const [from, to] = part.trim().replace(/^U\+/i, "").split("-");
      const start = parseInt(from, 16);
      return [start, to ? parseInt(to, 16) : start];
    });
    return { file: path.join(path.dirname(sheet), url), ranges };
  });
  wenkaiSlices.set(sheet, slices);
  return slices;
}

/** Only the WenKai slices that hold the characters of this card */
export function wenkaiFilesFor(text: string, slices: Slice[] = readWenkaiSlices()): string[] {
  const needed = new Set<string>();
  for (const char of new Set(text)) {
    const code = char.codePointAt(0) ?? 0;
    if (code < 0x2e80) continue;
    const slice = slices.find((s) => s.ranges.some(([a, b]) => code >= a && code <= b));
    if (slice) needed.add(slice.file);
  }
  return [...needed];
}

interface CardFonts {
  fonts: SatoriFont[];
  /** Family names of the WenKai slices, in fallback order (satori uses one file per name) */
  cjk: string[];
}

async function fontsFor(card: ShareCard): Promise<CardFonts> {
  const latin = (pkg: string, file: string): string =>
    path.join(MODULES, pkg, "files", file);
  const fonts: SatoriFont[] = [
    {
      name: "Playfair Display",
      data: await loadWoff2(latin("@fontsource-variable/playfair-display",
        "playfair-display-latin-wght-normal.woff2")),
      weight: 700,
      style: "normal",
    },
    {
      name: "Inter",
      data: await loadWoff2(latin("@fontsource-variable/inter", "inter-latin-wght-normal.woff2")),
      weight: 400,
      style: "normal",
    },
    {
      name: "Ark Pixel",
      data: await loadWoff2(path.join(ROOT, "src/styles/fonts/ark-pixel/ark-pixel-10px-latin.woff2")),
      weight: 400,
      style: "normal",
    },
  ];
  const text = `${card.title} ${card.kicker} ${card.description ?? ""} ${card.footer}`;
  const cjk: string[] = [];
  for (const [index, file] of wenkaiFilesFor(text).entries()) {
    const name = `WenKai ${index}`;
    cjk.push(name);
    fonts.push({ name, data: await loadWoff2(file), weight: 400, style: "normal" });
  }
  return { fonts, cjk };
}

/** The valley line along the bottom edge, in the footer's colours on light paper */
const HORIZON = `<g transform="translate(0 560)">
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="M0 62 L60 40 L92 50 L150 18 L176 30 L214 12 L262 44 L300 34 L348 56 L380 50 L420 62" stroke="#2E4A66" stroke-width="1.6" opacity=".55"/>
<path d="M70 58 l14 -10 M96 60 l16 -12 M122 60 l18 -14 M150 60 l20 -16 M182 60 l18 -14 M210 60 l20 -16 M240 60 l16 -12" stroke="#3D8A68" opacity=".45"/>
<path d="M770 62 C 800 60, 812 30, 828 22 C 842 30, 846 50, 862 54 C 880 40, 890 14, 906 8 C 920 18, 926 44, 948 50 C 968 44, 980 30, 996 28 C 1010 36, 1020 56, 1046 60 L1200 62" stroke="#1F1D1A" stroke-width="1.8" opacity=".5"/>
</g>
<g fill="#2F76B0" opacity=".35"><rect x="430" y="58" width="6" height="3"/><rect x="472" y="57" width="6" height="3"/><rect x="500" y="60" width="12" height="3"/><rect x="560" y="58" width="6" height="3"/><rect x="640" y="58" width="6" height="3"/><rect x="668" y="60" width="12" height="3"/><rect x="716" y="57" width="6" height="3"/></g>
<rect x="612" y="54" width="6" height="6" fill="#E63946"/>
</g>`;

/** Gen's name seal (public/images/seal-ligen.svg) as a nested SVG, ids renamed */
function sealMarkup(x: number, y: number, width: number): string {
  const source = readFileSync(path.join(ROOT, "public/images/seal-ligen.svg"), "utf8");
  const viewBox = source.match(/viewBox="([^"]+)"/)?.[1] ?? "0 0 100 150";
  const [, , w, h] = viewBox.split(/\s+/).map(Number);
  const inner = source
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/id="([^"]+)"/g, 'id="seal-$1"')
    .replace(/url\(#([^)]+)\)/g, "url(#seal-$1)");
  const height = (width * h) / w;
  return `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="${viewBox}">${inner}</svg>`;
}

function el(type: string, style: Record<string, unknown>, children?: unknown): SatoriNode {
  return { type, props: { style, children } };
}

/** The description's box: its width, type and the lines it may take */
const DESCRIPTION = { maxWidth: 940, fontSize: 30, lineHeight: 1.45 };
const DESCRIPTION_LINES = 3;

/** The description as far as three lines hold it, measured by the engine that draws it */
function clipDescription(card: ShareCard, { fonts, cjk }: CardFonts): Promise<string> {
  const room = DESCRIPTION_LINES * DESCRIPTION.fontSize * DESCRIPTION.lineHeight + 1;
  const fontFamily = ["Inter", ...cjk].join(", ");
  return clipText(card.description ?? "", card.locale, async (candidate) => {
    const block = el("div", { ...DESCRIPTION, display: "flex", fontFamily }, candidate);
    const svg = await satori(block as unknown as Parameters<typeof satori>[0], {
      width: DESCRIPTION.maxWidth,
      fonts,
    });
    return Number(svg.match(/height="([\d.]+)"/)?.[1]) <= room;
  });
}

function layout(card: ShareCard, cjk: string[]): SatoriNode {
  const zh = card.locale === "zh";
  const withCjk = (latin: string): string => [latin, ...cjk].join(", ");
  const long = card.title.length > (zh ? 22 : 48);
  const titleSize = long ? (zh ? 64 : 62) : 76;
  return el(
    "div",
    {
      width: 1200,
      height: 630,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      background: PAPER,
      padding: "64px 72px 0",
      fontFamily: "Inter",
      color: INK,
    },
    [
      el("div", { display: "flex", flexDirection: "column" }, [
        el("div", { fontFamily: withCjk("Ark Pixel"), fontSize: 26, color: RED, letterSpacing: 2 },
          card.kicker.toUpperCase()),
        el(
          "div",
          {
            marginTop: 26,
            fontFamily: zh ? [...cjk, "Playfair Display"].join(", ") : withCjk("Playfair Display"),
            fontSize: titleSize,
            lineHeight: zh ? 1.28 : 1.08,
            maxWidth: 1000,
          },
          card.title,
        ),
        card.description
          ? el(
              "div",
              { marginTop: 26, fontFamily: withCjk("Inter"), color: MUTED, ...DESCRIPTION },
              card.description,
            )
          : el("div", {}, ""),
      ]),
      el("div", { fontFamily: withCjk("Inter"), fontSize: 26, color: MUTED, marginBottom: 118 },
        card.footer),
    ],
  );
}

/** Renders one share card to PNG bytes */
export async function renderShareCard(card: ShareCard): Promise<Uint8Array> {
  const loaded = await fontsFor(card);
  const { fonts, cjk } = loaded;
  const description = card.description && (await clipDescription(card, loaded));
  const drawn = layout({ ...card, description }, cjk);
  const text = await satori(drawn as unknown as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts,
  });
  // satori drops data-URI SVG images, so the drawings are spliced in before rasterising
  const svg = text.replace(/<\/svg>\s*$/, `${HORIZON}${sealMarkup(1072, 470, 52)}</svg>`);
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}

export { loadWoff2, MODULES, readWenkaiSlices, ROOT };
export type { SatoriFont, SatoriNode, ShareCard };
