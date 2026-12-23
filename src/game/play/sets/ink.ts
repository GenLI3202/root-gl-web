/** The set of the ink pool: mountains on sheets of paper, and the stroke out of the black hole. */
import { BufferGeometry, Group, PlaneGeometry } from "three";
import { INK, rgb } from "../../render/palette";
import {
  HOLE_FRAGMENT,
  HOLE_VERTEX,
  MASSIF_FRAGMENT,
  MASSIF_VERTEX,
  STROKE_FRAGMENT,
  STROKE_VERTEX,
} from "../../render/shaders/set-ink";
import { HOLE_RADIUS, MASSIFS, MIST, strokeAt } from "./ink-map";
import { addPart, setMaterial, type SetPiece, type SetUniforms, SheetBuilder } from "./piece";
import { around } from "./room";

const DEG = Math.PI / 180;
/** Side of the hole's sheet over the hole itself: room for the hairs at its edge. */
const HOLE_SHEET = 1.6;
/** Corners along the stroke, and the breadth of its strip over that of the brush. */
const STROKE_STEPS = 420;
const STROKE_MARGIN = 1.7;
/** Corners along a sheet of mountains. */
const SHEET_STEPS = 10;

/** Every massif in one geometry, nearest first. */
export function massifGeometry(): BufferGeometry {
  const sheets = new SheetBuilder({ position: 3, at: 2, sheet: 4 });
  MASSIFS.forEach((m, n) => {
    let first = -1;
    for (let i = 0; i <= SHEET_STEPS; i++) {
      const x = (i / SHEET_STEPS - 0.5) * m.width * 2;
      for (const rise of [0, 1.12]) {
        const p = around(m.turn * DEG + x / m.radius, m.radius, MIST + rise * m.height);
        const corner = sheets.corner({
          position: [p.x, p.y, p.z],
          at: [x, rise * m.height],
          sheet: [n * 1.37 + 0.5, m.height, m.width, m.near],
        });
        if (first < 0) first = corner;
      }
    }
    sheets.grid(first, SHEET_STEPS + 1, 2);
  });
  return sheets.build(new BufferGeometry());
}

/** The strip the stroke is painted on: it turns its face to the middle of the room. */
export function strokeGeometry(): BufferGeometry {
  const strip = new SheetBuilder({ position: 3, run: 4 });
  let along = 0;
  let before = strokeAt(0);
  for (let i = 0; i <= STROKE_STEPS; i++) {
    const t = i / STROKE_STEPS;
    const p = strokeAt(t);
    const next = strokeAt(Math.min(1, t + 1e-3));
    const last = strokeAt(Math.max(0, t - 1e-3));
    along += Math.hypot(p.x - before.x, p.y - before.y, p.z - before.z) / Math.max(p.half, 1e-3);
    before = p;
    const w = across(p, { x: next.x - last.x, y: next.y - last.y, z: next.z - last.z });
    for (const v of [-1, -0.33, 0.33, 1]) {
      const reach = v * STROKE_MARGIN * p.half;
      strip.corner({
        position: [p.x + w.x * reach, p.y + w.y * reach, p.z + w.z * reach],
        run: [along, t, v * STROKE_MARGIN, p.half],
      });
    }
  }
  strip.grid(0, STROKE_STEPS + 1, 4);
  return strip.build(new BufferGeometry());
}

interface Way {
  x: number;
  y: number;
  z: number;
}

/** Unit vector across the brush at `p`, square to its way and to the line toward the eye. */
function across(p: Way, way: Way): Way {
  // Near the hole it lies flat in the disc; far out it faces who flies over the hole
  const eye = { x: -p.x, y: 90 - p.y + 4e3 / (1 + Math.hypot(p.x, p.z)), z: -p.z };
  const x = way.y * eye.z - way.z * eye.y;
  const y = way.z * eye.x - way.x * eye.z;
  const z = way.x * eye.y - way.y * eye.x;
  const long = Math.max(Math.hypot(x, y, z), 1e-6);
  return { x: x / long, y: y / long, z: z / long };
}

export function inkSet(shared: SetUniforms): SetPiece {
  const group = new Group();
  const uInk = { value: rgb(INK.inkBlack) };
  return {
    group,
    entry: 2.4,
    hidesSun: true,
    loud: 2,
    parts: [
      () => {
        const uniforms = { uInk, uSize: { value: HOLE_RADIUS * HOLE_SHEET }, uEdge: { value: 1 / HOLE_SHEET } };
        addPart(group, new PlaneGeometry(2, 2), setMaterial(shared, HOLE_VERTEX, HOLE_FRAGMENT, uniforms));
      },
      () => {
        const uniforms = { uInk, uFire: { value: rgb(INK.orange) } };
        addPart(group, strokeGeometry(), setMaterial(shared, STROKE_VERTEX, STROKE_FRAGMENT, uniforms));
      },
      () => {
        addPart(group, massifGeometry(), setMaterial(shared, MASSIF_VERTEX, MASSIF_FRAGMENT, { uInk }), 1);
      },
    ],
  };
}
