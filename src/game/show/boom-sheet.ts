/**
 * The flat layers that make the print of a dunk loud: the word, a ring of yellow cloud behind the
 * hoop, white splinters flying off it, and banks of pale cloud along the foot of the picture.
 */
import type { Object3D, Scene } from "three";
import { Cloud, Flash, heap, wreath } from "../render/boom-layers";
import { CanvasLayer } from "../render/layers";
import { drawLetter, loadLetteringFonts } from "../render/lettering";
import { PRINT_PAINT, type PrintPaint } from "./print-paint";

/** Where one layer goes: x in widths of the picture, y and the sizes in heights, from its middle. */
export interface Spot {
  x: number;
  y: number;
  width: number;
  height: number;
  angle?: number;
}

/** What the layers are laid out round. */
export interface SheetPlace {
  /** Width over height of the picture. */
  aspect: number;
  /** The middle of the hoop, x in widths and y in heights, and its diameter in heights. */
  hoop: { x: number; y: number; ring: number };
  /** Puts `mesh` at `spot`, `k` layers behind the hoop: the larger, the further back. */
  put: (mesh: Object3D, spot: Spot, k: number) => void;
}

/** Order of the layers behind the hoop. */
const DEPTH = { sparks: 3, wreath: 4, bank: 5, letters: 6, flash: 8 } as const;
/** Upright pictures give the word the whole width; on wide ones it shares it with the hoop. */
const UPRIGHT = 0.8;
const LETTER_GAP = 0.7;

const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
const overshoot = (t: number): number => {
  const c = clamp01(t);
  return 1 + 0.35 * Math.sin(c * Math.PI) * (1 - c);
};

interface Letter {
  layer: CanvasLayer;
  advance: number;
}

/** Where each letter of a word goes: a line that climbs to the right over the figure. */
export function letterSpots(
  advances: readonly number[],
  aspects: readonly number[],
  aspect: number,
): Spot[] {
  const upright = aspect < UPRIGHT;
  const tilt = upright ? 0.16 : 0.19;
  const total = advances.reduce((sum, a) => sum + a, 0) * LETTER_GAP;
  const room = aspect * (upright ? 0.8 : 0.51);
  const size = Math.min(upright ? 0.3 : 0.5, room / Math.max(0.01, total));
  const left = -aspect / 2 + aspect * (upright ? 0.05 : 0.025);
  // The foot of the line at its left end
  const foot = upright ? 0.3 : 0.17;
  let cursor = 0;
  return advances.map((advance, i) => {
    const step = advance * size * LETTER_GAP;
    const along = cursor + step / 2;
    cursor += step;
    return {
      x: (left + along * Math.cos(tilt)) / aspect,
      y: foot + along * Math.sin(tilt),
      width: size * aspects[i],
      height: size,
      angle: tilt + (i % 2 === 0 ? 0.02 : -0.02),
    };
  });
}

export class BoomSheet {
  private readonly flash = new Flash(5);
  private readonly sparks = new Flash(17);
  private readonly wreath = new Cloud(wreath(8), 3);
  private readonly banks = [new Cloud(heap(21), 5), new Cloud(heap(47), 9)];
  private letters: Letter[] = [];
  private word = "";
  private paint: PrintPaint = PRINT_PAINT.home;
  private place: SheetPlace | null = null;

  constructor(private readonly scene: Scene) {
    for (const layer of [this.flash, this.sparks, this.wreath, ...this.banks]) scene.add(layer.mesh);
    void loadLetteringFonts().then(() => {
      this.makeLetters(this.word);
      this.layOut();
    });
  }

  /** Lays the print out for `word` round a hoop, in the inks of a universe. */
  begin(word: string, place: SheetPlace, paint: PrintPaint): void {
    if (word !== this.word || paint !== this.paint) {
      this.paint = paint;
      this.makeLetters(word);
    }
    this.wreath.setPaint(paint.cloud, paint.cloudInk);
    for (const bank of this.banks) bank.setPaint(paint.bank, paint.cloudInk);
    this.flash.setPaint(paint.light, paint.lightInk);
    this.sparks.setPaint(paint.light, paint.lightInk);
    this.place = place;
    this.layOut();
  }

  /** Grows the layers `t` seconds into the print; `still` shows them all at once. */
  animate(t: number, still: boolean): void {
    this.flash.setGrowth(still ? 1 : overshoot(t / 0.16) * clamp01(t / 0.08));
    this.sparks.setGrowth(still ? 1 : overshoot((t - 0.04) / 0.18) * clamp01((t - 0.04) / 0.08));
    this.wreath.setGrowth(still ? 1 : clamp01((t + 0.04) / 0.36));
    this.banks.forEach((bank, i) => bank.setGrowth(still ? 1 : clamp01((t - 0.06 * (i + 1)) / 0.36)));
    this.letters.forEach(({ layer }, i) => {
      const local = (t - 0.05 - i * 0.045) / 0.14;
      const slam = 1.3 * (1 - clamp01(local)) ** 2 + 0.12 * Math.sin(clamp01(local) * Math.PI);
      layer.mesh.visible = still || local > 0;
      const [w, h] = layer.mesh.userData.size as [number, number];
      const factor = still ? 1 : 1 + slam;
      layer.mesh.scale.set(w * factor, h * factor, 1);
    });
  }

  hide(): void {
    for (const layer of [this.flash, this.sparks, this.wreath, ...this.banks]) {
      layer.mesh.visible = false;
    }
    for (const { layer } of this.letters) layer.mesh.visible = false;
  }

  dispose(): void {
    for (const layer of [this.flash, this.sparks, this.wreath, ...this.banks]) layer.dispose();
    for (const { layer } of this.letters) layer.dispose();
  }

  private makeLetters(word: string): void {
    for (const { layer } of this.letters) layer.dispose();
    this.word = word;
    this.letters = [...word].map((char) => {
      const art = drawLetter(char, this.paint.letter);
      const layer = new CanvasLayer(art.canvas);
      layer.mesh.visible = false;
      this.scene.add(layer.mesh);
      return { layer, advance: art.advance };
    });
  }

  private layOut(): void {
    if (!this.place) return;
    const { aspect, hoop, put } = this.place;
    const { ring } = hoop;
    const upright = aspect < UPRIGHT;
    const square = (layer: Cloud | Flash, x: number, y: number, size: number, k: number): void => {
      layer.setSize(size);
      put(layer.mesh, { x, y, width: size, height: size }, k);
    };
    this.flash.setShape({ count: 17, inner: ring * 0.6, reach: 1.15, width: upright ? 0.026 : 0.038 });
    square(this.flash, hoop.x, hoop.y, 3.4, DEPTH.flash);
    this.sparks.setShape({ count: 13, inner: ring * 0.44, reach: ring * 0.4, width: ring * 0.04 });
    square(this.sparks, hoop.x, hoop.y, ring * 3, DEPTH.sparks);
    square(this.wreath, hoop.x + (0.08 * ring) / aspect, hoop.y - 0.12 * ring, ring * 1.75, DEPTH.wreath);
    const [right, left] = this.banks;
    square(right, 0.5 - 0.1 / aspect, -0.52, upright ? 0.42 : 0.62, DEPTH.bank);
    square(left, -0.5 + 0.02 / aspect, -0.56, upright ? 0.34 : 0.5, DEPTH.bank);
    const spots = letterSpots(
      this.letters.map((letter) => letter.advance),
      this.letters.map((letter) => letter.layer.aspect),
      aspect,
    );
    this.letters.forEach(({ layer }, i) => put(layer.mesh, spots[i], DEPTH.letters + i * 0.05));
  }
}
