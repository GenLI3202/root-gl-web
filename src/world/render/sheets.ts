/**
 * The hand-drawn pictures that cover the models: grey strokes and grain that repeat, one layer
 * of a texture array each, and one sheet of cut-outs for boughs and leaves. Fetched and
 * unpacked once, with the page given its turns in between.
 */
import {
  DataArrayTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  RepeatWrapping,
  RGBAFormat,
  Texture,
  UnsignedByteType,
} from "three";
import { takeAhead } from "../ahead";
import type { Pace } from "../pace";
import table from "./drawn.json";

/** Where `scripts/world-sheets.mjs` puts the pictures */
const FOLDER = `${import.meta.env.BASE_URL.replace(/\/$/, "")}/world/drawn`;

/** Share of the cut-outs' whole sheet, from its top, that is shipped */
export const CARD_ROWS = table.cardRows;

export interface Sheets {
  layers: DataArrayTexture;
  /** Metres one tile of a layer covers, by surface number */
  sizes: ReadonlyMap<number, number>;
}

async function picture(url: string): Promise<ImageBitmap> {
  let file = await takeAhead(url);
  if (!file) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    file = await response.blob();
  }
  return createImageBitmap(file, { colorSpaceConversion: "none" });
}

/** Every repeating sheet as one texture; half as large for a `small` device */
export async function loadSheets(small: boolean, pace: Pace): Promise<Sheets> {
  /** A layer's side in pixels, as the pictures have it */
  const size = small ? 256 : 512;
  const wanted = Object.entries(table.sheets).map(([name, sheet]) => ({
    ...sheet,
    url: `${FOLDER}/${name}${small ? "-small" : ""}.webp`,
  }));
  const pictures = await Promise.all(wanted.map(({ url }) => picture(url)));
  const depth = Math.max(...wanted.map(({ id }) => id)) + 1;
  const layer = size * size * 4;
  const data = new Uint8Array(layer * depth).fill(128);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("No 2D canvas for the sheets");
  for (let i = 0; i < wanted.length; i += 1) {
    context.drawImage(pictures[i], 0, 0, size, size);
    pictures[i].close();
    data.set(context.getImageData(0, 0, size, size).data, layer * wanted[i].id);
    await pace();
  }
  const layers = new DataArrayTexture(data, size, size, depth);
  layers.format = RGBAFormat;
  layers.type = UnsignedByteType;
  layers.wrapS = RepeatWrapping;
  layers.wrapT = RepeatWrapping;
  layers.magFilter = LinearFilter;
  layers.minFilter = LinearMipmapLinearFilter;
  layers.generateMipmaps = true;
  layers.anisotropy = 4;
  layers.needsUpdate = true;
  return { layers, sizes: new Map(wanted.map(({ id, metres }) => [id, metres])) };
}

/** How the Buddha's stone lies in detail, and its weathered colour */
export interface Carving {
  form: Texture;
  colour: Texture;
}

const CARVING = FOLDER.replace(/drawn$/, "losana");

/** The two pictures for whoever comes near the Buddha; half their size for a `small` device */
export async function loadCarving(small: boolean): Promise<Carving> {
  const [form, colour] = await Promise.all(
    ["form", "colour"].map(async (name) => {
      const texture = new Texture(await picture(`${CARVING}/${name}${small ? "-small" : ""}.webp`));
      texture.flipY = false;
      texture.magFilter = LinearFilter;
      texture.minFilter = LinearMipmapLinearFilter;
      texture.generateMipmaps = true;
      texture.anisotropy = 4;
      texture.needsUpdate = true;
      return texture;
    })
  );
  return { form, colour };
}

/** The sheet of cut-out boughs, leaves, grass and flowers; half its size for a `small` device */
export async function loadCards(small: boolean): Promise<Texture> {
  const cards = new Texture(await picture(`${FOLDER}/cards${small ? "-small" : ""}.webp`));
  cards.flipY = false;
  cards.premultiplyAlpha = false;
  cards.magFilter = LinearFilter;
  cards.minFilter = LinearMipmapLinearFilter;
  cards.generateMipmaps = true;
  cards.anisotropy = 4;
  cards.needsUpdate = true;
  return cards;
}
