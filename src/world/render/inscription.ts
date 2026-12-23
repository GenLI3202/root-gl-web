/**
 * Words that come out of a rock face by themselves: two short upright lines, read from the
 * right, as in the inscription they are taken from. They are laid on the stone the way a
 * projector would lay them there from one fixed place, so they follow its relief.
 */
import { CanvasTexture, LinearFilter, Matrix4, PerspectiveCamera } from "three";
import type { Pose, Vec3 } from "../camera";
import { fovForAspect } from "../views";

/** Pixels of one character's square in the texture */
const CELL = 96;
/** From one line to the next, and from one character to the next, in characters */
const LINE = 1.55;
const STEP = 1.16;
/** Clear room about the words, in characters */
const ROOM = 0.35;
/** Height of a character on the screen, as a share of the picture's height */
const SIZE = 0.034;
/** The words' middle lies this far left of the face, in picture heights */
const ASIDE = 0.59;
/** Clear of the drawing's torn edge, in picture widths */
const MARGIN = 0.075;

/** Seconds: a stillness first, then the words come, stay, and go */
const WAIT = 1;
const COME = 3.2;
const STAY = 4.6;
const GO = 3;
export const VERSE_SECONDS = WAIT + COME + STAY + GO;

export interface VerseState {
  /** How far the words have been written, 0..1, in the order they are read */
  written: number;
  /** How clearly they stand on the stone, 0..1 */
  clear: number;
}

const ease = (t: number): number => {
  const k = Math.min(1, Math.max(0, t));
  return k * k * (3 - 2 * k);
};

/** The words `seconds` after the camera has come to rest; without `motion` they simply stand */
export function verseAt(seconds: number, motion = true): VerseState {
  if (seconds < 0) return { written: 0, clear: 0 };
  if (!motion) return { written: 1, clear: 1 };
  return {
    written: Math.min(1, Math.max(0, (seconds - WAIT) / COME)),
    clear: 1 - ease((seconds - WAIT - COME - STAY) / GO),
  };
}

/** Width and height of the words with their room, in characters */
export function verseBox(lines: readonly string[]): { wide: number; high: number } {
  const longest = Math.max(1, ...lines.map((line) => [...line].length));
  return {
    wide: 1 + (lines.length - 1) * LINE + ROOM * 2,
    high: 1 + (longest - 1) * STEP + ROOM * 2,
  };
}

/** Where the words stand on the picture, in its -1..1 coordinates: left, right, bottom, top */
export function verseFrame(
  face: readonly [number, number],
  aspect: number,
  box: { wide: number; high: number }
): [number, number, number, number] {
  const halfWide = (box.wide * SIZE) / aspect;
  const halfHigh = box.high * SIZE;
  const middle = Math.max(face[0] - (ASIDE * 2) / aspect, -1 + MARGIN * 2 + halfWide);
  return [middle - halfWide, middle + halfWide, face[1] - halfHigh, face[1] + halfHigh];
}

/** From a place in the world to a place on the words, both ways 0..1, as seen in `pose` */
export function verseMatrix(
  pose: Pose,
  aspect: number,
  face: Vec3,
  box: { wide: number; high: number }
): Matrix4 {
  const lens = fovForAspect(pose.fov, aspect, pose.widest);
  const camera = new PerspectiveCamera(lens, aspect, 0.1, 1000);
  camera.position.set(...pose.position);
  camera.lookAt(...pose.target);
  camera.updateMatrixWorld();
  const seen = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  const [x, y, z] = face;
  const e = seen.elements;
  const w = e[3] * x + e[7] * y + e[11] * z + e[15];
  const at: [number, number] = [
    (e[0] * x + e[4] * y + e[8] * z + e[12]) / w,
    (e[1] * x + e[5] * y + e[9] * z + e[13]) / w,
  ];
  const [left, right, bottom, top] = verseFrame(at, aspect, box);
  return new Matrix4()
    .makeScale(1 / (right - left), 1 / (top - bottom), 1)
    .multiply(new Matrix4().makeTranslation(-left, -bottom, 0))
    .multiply(seen);
}

/**
 * The words as a picture: how much ink in red, and in green when each is written, 0 to 1. The
 * hand is fetched first, wherever the page has not used it yet.
 */
export async function drawVerse(
  lines: readonly string[],
  family: string
): Promise<CanvasTexture | null> {
  const { wide, high } = verseBox(lines);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(wide * CELL);
  canvas.height = Math.round(high * CELL);
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  const font = `${CELL}px ${family}`;
  await document.fonts.load(font, lines.join("")).catch(() => []);
  pen.fillStyle = "#000";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.font = font;
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.globalCompositeOperation = "lighter";
  const count = lines.reduce((sum, line) => sum + [...line].length, 0);
  let index = 0;
  lines.forEach((line, column) => {
    [...line].forEach((character, row) => {
      const x = canvas.width - (ROOM + 0.5 + column * LINE) * CELL;
      const y = (ROOM + 0.5 + row * STEP) * CELL;
      // The whole square tells when its character comes, so that no edge of it lags behind
      pen.fillStyle = `rgb(0, ${Math.round((255 * index) / Math.max(1, count - 1))}, 0)`;
      pen.fillRect(x - (CELL * LINE) / 2, y - (CELL * STEP) / 2, CELL * LINE, CELL * STEP);
      pen.fillStyle = "#f00";
      pen.fillText(character, x, y);
      index += 1;
    });
  });
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

export interface Verse {
  /** Its lines, the first to be read on the right */
  lines: readonly string[];
  /** The hand it is written in, as a CSS font family */
  family: string;
}

/** What draws the words */
interface Rock {
  setVerse(picture: CanvasTexture, at: Matrix4): void;
  showVerse(state: VerseState): void;
}

/** Seconds in which the words go when the visitor leaves before they have */
const LEAVE = 0.6;

/** Keeps the time of the words: from the moment the camera rests on the face until they go */
export class Inscription {
  private picture: CanvasTexture | null = null;
  private asked = false;
  private disposed = false;
  private seconds = -1;
  private leaving = 0;
  private spot: { pose: Pose; aspect: number } | null = null;

  constructor(
    private readonly rock: Rock,
    private readonly verse: Verse,
    private readonly face: Vec3,
    private readonly motion: boolean
  ) {}

  /** Fetch the hand and draw the words, on the way to the cliff */
  async prepare(): Promise<void> {
    if (this.asked) return;
    this.asked = true;
    const picture = await drawVerse(this.verse.lines, this.verse.family);
    if (this.disposed) picture?.dispose();
    else this.picture = picture;
  }

  /** The camera rests on the face, in this pose */
  begin(pose: Pose, aspect: number): void {
    this.spot = { pose, aspect };
    this.seconds = 0;
    this.leaving = 0;
    if (this.picture) this.lay(this.picture);
  }

  /** The picture has changed its shape */
  reshape(pose: Pose, aspect: number): void {
    if (!this.spot) return;
    this.spot = { pose, aspect };
    if (this.picture) this.lay(this.picture);
  }

  /** The camera leaves */
  end(): void {
    if (this.seconds >= 0 && this.leaving === 0) this.leaving = 1;
  }

  /** Let `delta` seconds pass; tells whether the picture has changed */
  step(delta: number): boolean {
    if (this.seconds < 0 || !this.picture) return false;
    const before = this.seconds;
    if (before === 0) this.lay(this.picture);
    this.seconds += Math.max(delta, 1e-4);
    const state = verseAt(this.seconds, this.motion);
    if (this.leaving > 0) {
      this.leaving = this.motion ? Math.max(0, this.leaving - delta / LEAVE) : 0;
      if (this.leaving === 0) return this.stop();
      this.rock.showVerse({ ...state, clear: state.clear * this.leaving });
      return true;
    }
    if (this.motion && this.seconds > VERSE_SECONDS) return this.stop();
    this.rock.showVerse(state);
    // Standing words need one picture only
    return this.motion || before === 0;
  }

  dispose(): void {
    this.disposed = true;
    this.picture?.dispose();
    this.picture = null;
  }

  private stop(): boolean {
    this.seconds = -1;
    this.leaving = 0;
    this.rock.showVerse({ written: 0, clear: 0 });
    return true;
  }

  private lay(picture: CanvasTexture): void {
    if (!this.spot) return;
    const { pose, aspect } = this.spot;
    this.rock.setVerse(picture, verseMatrix(pose, aspect, this.face, verseBox(this.verse.lines)));
  }
}
