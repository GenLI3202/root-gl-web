/** The set of the scrapbook: an open book whose papers stand up when one comes in. */
import {
  BufferGeometry,
  CustomBlending,
  Group,
  PlaneGeometry,
  SrcColorFactor,
  Vector2,
  Vector3,
  ZeroFactor,
} from "three";
import { INK, rgb, SET } from "../../render/palette";
import {
  BIT_FRAGMENT,
  BIT_VERTEX,
  PAGE_FRAGMENT,
  PAGE_VERTEX,
  SHADE_FRAGMENT,
  SHEET_FRAGMENT,
  SHEET_VERTEX,
} from "../../render/shaders/set-scrap";
import { addPart, setMaterial, type SetPiece, type SetUniforms, SheetBuilder } from "./piece";
import { around, FIRST_HEADING } from "./room";
import { type Bit, BIT, bits, BOOK, CUT, PAGE, PRINT, type Sheet, SHEETS, sheetsFor } from "./scrap-map";

const DEG = Math.PI / 180;
/** Marks what lies flat on the page and never stands up. */
const LIES = 2;
/** Share of the entry over which the sheets begin to stand up, one after another. */
const SPREAD = 0.66;
/** How high the strings of a cloud go. */
const STRING = 900;
/** Width over height below which the picture is upright. */
const UPRIGHT_BELOW = 0.8;
/** Half the desk the book lies on. */
const DESK = 1700;

const SIZES = { position: 3, hinge: 4, at: 4, sheet: 4, paper: 3, over: 3 };
const NOWHERE = [0, 0, 0];

/** Where the foot of a sheet is, and when it stands up. */
function hingeOf(sheet: Sheet, n: number): number[] {
  const p = around(sheet.turn * DEG, sheet.radius, PAGE + (sheet.up ?? 0));
  return [p.x, p.z, p.y, (n / (SHEETS.length - 1)) * SPREAD];
}

function inkOf(paper: Sheet["paper"]): number[] {
  return rgb(SET[paper]).toArray();
}

/** Every sheet as one quad; the shader cuts it out. */
export function sheetGeometry(list: readonly Sheet[]): BufferGeometry {
  const quads = new SheetBuilder(SIZES);
  list.forEach((s, n) => {
    const top = s.cut === "cloud" ? STRING : s.tall * 1.2;
    let first = -1;
    for (const x of [-s.half, s.half]) {
      for (const y of [0, top]) {
        const corner = quads.corner({
          position: NOWHERE,
          hinge: hingeOf(s, n),
          at: [x, y, s.half, 0],
          sheet: [CUT[s.cut], s.tall, n * 1.71 + 0.3, PRINT[s.print]],
          paper: inkOf(s.paper),
          over: inkOf(s.over),
        });
        if (first < 0) first = corner;
      }
    }
    quads.grid(first, 2, 2);
  });
  return quads.build(new BufferGeometry());
}

/** The two papers of a small thing. */
function inksOf(bit: Bit, n: number): [number, number] {
  if (bit.kind === "tape") return [SET.tape, SET.tape];
  const stamps: [number, number][] = [[SET.navy, SET.mustard], [SET.brick, SET.pinkPale], [SET.teal, SET.mustard]];
  return stamps[n % stamps.length];
}

function bitGeometry(list: readonly Sheet[], upright: boolean): BufferGeometry {
  const quads = new SheetBuilder(SIZES);
  bits(upright).forEach((bit, n) => {
    const place = around(bit.turn * DEG, bit.radius, PAGE);
    const hinge =
      bit.on === undefined ? [place.x, place.z, PAGE + (bit.kind === "tape" ? 2 : 0), LIES] : hingeOf(list[bit.on], bit.on);
    const [paper, over] = inksOf(bit, n);
    const c = Math.cos(bit.lean);
    const s = Math.sin(bit.lean);
    let first = -1;
    for (const x of [-bit.half, bit.half]) {
      for (const y of [-bit.tall, bit.tall]) {
        const corner = quads.corner({
          position: NOWHERE,
          hinge,
          at: [bit.x + x * c - y * s, bit.y + x * s + y * c, x, y],
          sheet: [0, bit.half, bit.tall, BIT[bit.kind]],
          paper: rgb(paper).toArray(),
          over: rgb(over).toArray(),
        });
        if (first < 0) first = corner;
      }
    }
    quads.grid(first, 2, 2);
  });
  return quads.build(new BufferGeometry());
}

export function scrapSet(shared: SetUniforms): SetPiece {
  const group = new Group();
  const upright = innerWidth / innerHeight < UPRIGHT_BELOW;
  const list = sheetsFor(upright);
  const common = { uFibre: { value: rgb(SET.fibre) }, uLine: { value: rgb(INK.scrapLine) } };
  return {
    group,
    entry: 2.4,
    parts: [
      () => {
        const material = setMaterial(shared, PAGE_VERTEX, PAGE_FRAGMENT, {
          ...common,
          uTurn: { value: new Vector2(Math.cos(FIRST_HEADING), Math.sin(FIRST_HEADING)) },
          uPage: { value: PAGE },
          uBook: { value: new Vector2(BOOK.along, BOOK.across) },
          uDesk: { value: rgb(SET.desk) },
          uDeskDark: { value: rgb(SET.deskDark) },
        });
        addPart(group, new PlaneGeometry(DESK * 2, DESK * 2), material);
      },
      () => {
        const uniforms = { ...common, uShadow: { value: new Vector3() } };
        const sheets = sheetGeometry(list);
        addPart(group, sheets, setMaterial(shared, SHEET_VERTEX, SHEET_FRAGMENT, uniforms));
        const shade = setMaterial(shared, SHEET_VERTEX, SHADE_FRAGMENT, {
          uShadow: { value: new Vector3(13, -11, -5) },
        });
        shade.blending = CustomBlending;
        shade.blendSrc = ZeroFactor;
        shade.blendDst = SrcColorFactor;
        shade.depthWrite = false;
        // Not as a see-through thing: those are drawn last, over the ways into other universes
        shade.transparent = false;
        addPart(group, sheets, shade, 2);
      },
      () => addPart(group, bitGeometry(list, upright), setMaterial(shared, BIT_VERTEX, BIT_FRAGMENT, common), 1),
    ],
  };
}
