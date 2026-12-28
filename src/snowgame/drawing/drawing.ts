/**
 * The end of a day. The eye swings round the mountain and up over the valley, and while it rises
 * the mountain itself becomes the picture: the slope unfolds to the sides, most trees go and the
 * others grow, the windows light up, and the tracks of the day swell into four broad pencil
 * lines. Nothing is exchanged for another picture; it is the same snow all the way.
 */
import { Vector2, Vector3 } from "three";
import type { DeerMesh } from "../render/deer";
import type { Mountainside } from "../play/scene";
import { PICTURE, PENCILS, WOOD, blendTones } from "../render/tones";
import type { Tones } from "../render/tones";
import { FIELD } from "../sim/map";
import type { Mountain } from "../sim/mountain";
import { MARK, RUNS } from "../sim/prints";
import type { Prints } from "../sim/prints";
import type { Posed } from "../render/forest";
import type { Spruce, Wood } from "../sim/wood";
import { drawRun } from "./bends";
import type { Dot, Run, Spot } from "./bends";
import { Frame, HILL, unfolded } from "./hill";
import { rim, sign } from "./paper";
import type { Caption } from "./paper";
import type { Line } from "./pencil";
import { DOORS, layOut } from "./plan";
import type { Plan, Standing } from "./plan";

export interface Fallen extends Spot {
  run: number;
}

/** Seconds: when a thing begins, and how long it takes */
const TIMES = {
  eye: [0, 4],
  unfold: [0.55, 3.35],
  night: [0.3, 3.2],
  thin: [0.8, 1.9],
  grow: [1.5, 2.3],
  lines: [1.2, 2.7],
  rim: [2.7, 1.4],
  words: [4, 0.6],
  seal: [4.6, 0.22],
} as const;
export const DRAWING_SECONDS = 5;
/** A line's width: shares of the sheet's width and height, whichever is more */
const WIDTH = [0.0098, 0.0082] as const;
/** The finished sheet as a file: pixels as if on a screen of this height */
const FILE = { wide: 940, upright: 1180 } as const;
/** Pixels kept free under an upright drawing at least */
const FOOT = 132;
/** … and in the lower left corner of a wide one */
const CORNER = 150;
/** How far below the level the eye looks halfway, so that it sees the slope unfold */
const DIVE = 0.62;

const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));
const ease = (t: number): number => t * t * t * (t * (6 * t - 15) + 10);
const part = (t: number, [from, long]: readonly [number, number]): number =>
  clamp01(ease(clamp01((t - from) / long)));
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

interface Tree extends Spruce {
  /** Where it goes in the picture, if it stays */
  to: Standing | null;
  /** When it is rubbed out, 0 … 1 */
  last: number;
}

export class Drawing {
  t = 0;
  private frame: Frame;
  private plan: Plan;
  private lines: Dot[][] = [];
  private runs: number[] = [];
  private readonly trees: Tree[];
  private readonly falls: readonly Fallen[];
  private readonly pen: CanvasRenderingContext2D;
  /** Where the eye was when the day ended: round what it turned, and how */
  private readonly from: { yaw: number; pitch: number; far: number; fov: number; round: Vector3 };
  private readonly points: Vector3[] = [];
  /** The rider, for as long as he can be seen */
  readonly at = new Vector3();
  private css = { w: 1, h: 1, foot: 0, side: 0 };

  constructor(
    private readonly view: Mountainside,
    private readonly sheet: HTMLCanvasElement,
    private readonly mountain: Mountain,
    wood: Wood,
    prints: Prints,
    falls: readonly Fallen[],
    private readonly tones: Tones,
    private readonly caption: Caption,
    rider: { x: number; y: number; z: number },
    /** The white deer, if somebody rode after it today */
    private readonly deer: DeerMesh | null = null,
  ) {
    const pen = sheet.getContext("2d");
    if (!pen) throw new Error("no 2D canvas for the last picture");
    this.pen = pen;
    this.falls = [...falls];
    this.trees = wood.trees.map((tree, i) => ({ ...tree, to: null, last: (i * 0.618034) % 1 }));
    this.gather(prints);
    this.frame = new Frame(16 / 10);
    this.plan = layOut(this.frame, this.lines, [], undefined, deer !== null);

    const { camera } = view;
    const way = camera.getWorldDirection(new Vector3());
    const far = Math.max(4, camera.position.distanceTo(new Vector3(rider.x, rider.y + 1, rider.z)));
    this.from = {
      yaw: Math.atan2(way.x, way.z),
      pitch: Math.asin(way.y),
      far,
      fov: camera.fov,
      // What it turns round, beside the rider's own place, which moves as the mountain unfolds
      round: camera.position.clone().addScaledVector(way, far).sub(rider as Vector3),
    };
    this.start.set(rider.x, rider.y, rider.z);
    this.write();
    for (const stock of view.props.all) stock.keep();
    for (let z = 30; z >= FIELD.north; z -= 40) {
      for (let x = -135; x <= 135; x += 27) this.points.push(new Vector3(x, 0, z));
    }
  }

  private readonly start = new Vector3();

  /** The hand's font may still be on its way: once it is there the words are written again */
  private write(): void {
    const { title, line } = this.caption;
    const font = getComputedStyle(this.sheet).fontFamily;
    const loads = [700, 500].map((weight) => document.fonts.load(`${weight} 24px ${font}`, title + line));
    void Promise.all(loads).then(
      () => this.done && this.paper(this.t),
      () => undefined,
    );
  }

  /** The lines of the day, one for each run that left a track */
  private gather(prints: Prints): void {
    const before: Run[] = [];
    for (let run = 0; run < RUNS; run++) {
      const marks: Spot[] = [];
      for (let i = 0; i < prints.count; i++) {
        const at = i * MARK;
        const [x, z, pencil] = [prints.data[at], prints.data[at + 1], prints.data[at + 8]];
        if (Math.floor(pencil) === run) marks.push({ x, z, stars: pencil % 1 > 0 });
      }
      const fell = this.falls.filter((f) => f.run === run);
      const drawn = drawRun(marks, fell, run, before, [DOORS.summit, DOORS.lodge]);
      if (!drawn) continue;
      before.push(drawn);
      this.lines.push(drawn.dots);
      this.runs.push(run);
    }
  }

  /**
   * Lays the picture out for a sheet of this size; `foot`: pixels kept free at the lower edge,
   * `side`: pixels kept free in the lower left corner for the buttons
   */
  fit(w: number, h: number, ratio: number, foot: number, side: number): void {
    this.css = { w, h, foot, side };
    this.frame = new Frame(w / h, foot / h);
    const upright = w < h;
    const kept = [{ x0: upright ? 0.3 : 0.7, x1: 1, y0: 1 - (foot + 84) / h, y1: 1 }];
    if (side) kept.push({ x0: 0, x1: 0.36, y0: 1 - side / h, y1: 1 });
    if (foot) kept.push({ x0: 0, x1: 1, y0: 1 - foot / h, y1: 1 });
    this.plan = layOut(this.frame, this.lines, kept, undefined, this.deer !== null);
    this.settle();
    const shoulder = this.frame.place(0.8, 0);
    this.view.peaks.lay(this.frame, this.frame.project(shoulder)[1]);
    this.view.size(w, h, ratio);
    this.sheet.width = Math.round(w * ratio);
    this.sheet.height = Math.round(h * ratio);
  }

  /** Fits it to the window; `pace`: how sharp the screen may be drawn while it still moves; `under`:
   *  pixels the words and buttons take up at the lower edge */
  hang(surface: HTMLElement, pace: number, under: number): void {
    const [w, h] = [Math.max(1, surface.clientWidth), Math.max(1, surface.clientHeight)];
    const upright = w < h;
    const sharp = this.done ? Math.min(2, window.devicePixelRatio || 1) : pace;
    // On an upright screen the buttons stand below the drawing
    this.fit(w, h, sharp, upright ? Math.max(FOOT, under + 10) : 0, upright ? 0 : Math.max(CORNER, under));
    this.show();
  }

  /** Every tree of the picture is a real one: the nearest that is still free grows into it */
  private settle(): void {
    for (const tree of this.trees) tree.to = null;
    const { spread } = this.frame;
    for (const to of this.plan.trees) {
      let best: Tree | null = null;
      let least = Infinity;
      for (const tree of this.trees) {
        if (tree.to) continue;
        const far = Math.hypot(tree.x - to.at.x / spread, (tree.z - to.at.z) * 0.4);
        if (far < least) [best, least] = [tree, far];
      }
      if (best) best.to = to;
    }
  }

  /** Lines are being drawn, and the seal is on the paper */
  get drawing(): boolean {
    return this.t > TIMES.lines[0] && this.t < TIMES.lines[0] + TIMES.lines[1];
  }

  get sealed(): boolean {
    return this.t > TIMES.seal[0] + 0.1;
  }

  get done(): boolean {
    return this.t >= DRAWING_SECONDS;
  }

  /** One step on, and the picture as it is then */
  step(dt: number): void {
    this.t = Math.min(DRAWING_SECONDS, this.t + dt);
    this.show();
  }

  /** Straight to the finished picture */
  finish(): void {
    this.t = DRAWING_SECONDS;
  }

  show(): void {
    const { view, t, frame } = this;
    const m = part(t, TIMES.unfold);
    view.setTones(blendTones(this.tones, PICTURE, part(t, TIMES.night)));
    this.light(m);
    this.look(m);
    this.stand(m, t);
    unfolded(this.at, m, frame.spread, this.start.x, this.start.y, this.start.z);
    const lines = this.pencils(m, t);
    const fit = this.points.flatMap((p) => {
      const low = unfolded(new Vector3(), m, frame.spread, p.x, this.mountain.height(p.x, p.z), p.z);
      return [low, new Vector3(low.x, low.y + 10 + 70 * m, low.z)];
    });
    view.paint({ morph: m, ink: 1 - part(t, [0.9, 1.6]), lines, fit });
    this.paper(t);
  }

  /** What the shaders have to know about the picture */
  private light(m: number): void {
    const { shared } = this.view;
    const { frame, plan } = this;
    shared.uMorph.value = m;
    shared.uSpread.value = frame.spread;
    shared.uWide.value = new Vector2(frame.half(HILL.summit), frame.half(HILL.lodge));
    shared.uAir.value = 1 - 0.9 * m;
    // The towers' lamps go out; the windows of both huts throw their light on the snow
    shared.uLampFar.value = 190 + 5200 * m;
    shared.uLamps.value.forEach((lamp, i) => {
      const hut = plan.huts[i];
      if (m <= 0.35) return;
      if (hut) lamp.set(hut.at.x, hut.at.y + 9, hut.at.z - hut.size * (i ? 7 : 6));
      else lamp.set(0, -9999, 0);
    });
    if (m <= 0) return;
    // The moon to the upper right, whatever shape the sheet has
    const upright = frame.aspect < 1;
    const moon = frame.ray(upright ? 0.8 : 0.86, upright ? 0.07 : 0.085);
    const disc = shared.uDisc.value;
    const size = 0.0265 * Math.min(1, 0.25 + 0.5 * frame.aspect) * (frame.fov / 34);
    disc.set(
      disc.x + (moon.x - disc.x) * m,
      disc.y + (moon.y - disc.y) * m,
      disc.z + (moon.z - disc.z) * m,
      disc.w + (size - disc.w) * m,
    );
  }

  /** The eye: round the rider first, then round the middle of the slope */
  private look(m: number): void {
    const { frame, from, mountain } = this;
    const { camera } = this.view;
    const u = part(this.t, TIMES.eye);
    const away = 820;
    const way = (yaw: number, pitch: number): Vector3 =>
      new Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    const middle = frame.eye.clone().addScaledVector(way(0, frame.pitch), away);
    const round = unfolded(new Vector3(), m, frame.spread, this.start.x, this.start.y, this.start.z);
    round.add(from.round).lerp(middle, ease(clamp01(u * 1.08)));
    const yaw = from.yaw + wrap(-from.yaw) * u;
    const pitch = from.pitch + (frame.pitch - from.pitch) * u - DIVE * Math.max(0, Math.sin(Math.PI * u)) ** 1.3;
    const far = Math.exp(Math.log(from.far) + (Math.log(away) - Math.log(from.far)) * u ** 0.8);
    const dir = way(yaw, pitch);
    camera.position.copy(round).addScaledVector(dir, -far);
    // Never into the snow, which rises under it
    const { x, z } = camera.position;
    const [ox, oz] = [x / (1 + (frame.spread - 1) * m), z];
    const snow = unfolded(new Vector3(), m, frame.spread, ox, mountain.height(ox, oz), oz);
    const least = snow.y + 1.5 + 60 * u * (1 - u);
    if (u < 0.98) camera.position.y = Math.max(camera.position.y, least);
    camera.fov = from.fov + (frame.fov - from.fov) * u;
    camera.aspect = this.css.w / this.css.h;
    camera.updateProjectionMatrix();
    camera.lookAt(camera.position.clone().add(dir));
    camera.updateMatrixWorld();
  }

  /** Trees, huts, the lift: what goes shrinks into the snow, what stays grows into its place */
  private stand(m: number, t: number): void {
    const { view, frame, plan } = this;
    const { spread } = frame;
    const p = new Vector3();
    const gone = clamp01((t - TIMES.thin[0]) / TIMES.thin[1]);
    const trees: Posed[] = [];
    for (const tree of this.trees) {
      unfolded(p, m, spread, tree.x, tree.y, tree.z);
      if (tree.to) {
        p.lerp(tree.to.at, m);
        const size = tree.size + (tree.to.size - tree.size) * m;
        trees.push({ ...tree, x: p.x, y: p.y, z: p.z, size, fine: true, broad: 0.42 * m });
        continue;
      }
      const left = 1 - ease(clamp01((gone * 1.35 - tree.last) / 0.35));
      if (left > 0.01) trees.push({ ...tree, x: p.x, y: p.y, z: p.z, size: tree.size * left, fine: false });
    }
    view.forest.pose(trees);

    const { stocks } = view.props;
    const old = 1 - part(t, TIMES.thin);
    const fresh = part(t, TIMES.grow);
    const carry = (out: Vector3, x: number, y: number, z: number): Vector3 =>
      unfolded(out, m, spread, x, y, z);
    for (const stock of view.props.all) stock.carry(carry, old);
    view.props.rope.visible = t < TIMES.lines[0];
    const [summit, lodge] = plan.huts;
    stocks.hut.count = 0;
    for (const [to, [x, z, , width]] of [
      [summit, view.props.huts[0]],
      [lodge, view.props.huts[2]],
    ] as const) {
      unfolded(p, m, spread, x, this.mountain.height(x, z) - 0.2, z).lerp(to.at, m);
      stocks.hut.put(p.x, p.y, p.z, to.turn, width / 12 + (to.size - width / 12) * m);
    }
    if (fresh > 0) {
      for (const { at, size, turn } of plan.towers) {
        stocks["lift-tower"].put(at.x, at.y, at.z, turn, size * fresh);
      }
      for (const { at, size, turn } of plan.chairs) {
        stocks["lift-chair"].put(at.x, at.y, at.z, turn, size * fresh, WOOD.flag);
      }
      for (const { at, size, turn } of plan.stations) {
        stocks["lift-station"].put(at.x, at.y, at.z, turn, size * fresh);
      }
      const first = this.lines[0]?.[0];
      // The first line of a day begins halfway down, at a flag
      if (first && first.v > 0.1) {
        const at = frame.place(first.u, first.v);
        const size = (frame.high(at.z) * 0.05) / 2;
        stocks.flag.put(at.x + size * 0.7, at.y, at.z, 0, size * fresh, WOOD.flag);
      }
    }
    for (const stock of view.props.all) stock.done();
    this.graze(fresh);
  }

  /** The deer stands on the slope and looks out of the picture */
  private graze(fresh: number): void {
    const { deer, plan } = this;
    if (!deer) return;
    deer.group.visible = fresh > 0 && plan.deer !== null;
    if (!deer.group.visible || !plan.deer) return;
    const { at, size, turn } = plan.deer;
    const stance = { x: at.x, z: at.z, yaw: turn, gallop: 0, stride: 0, bound: 1, lift: 0, pitch: 0, gaze: 0.9, gone: 0 };
    deer.place(stance, { y: at.y, gx: 0, gz: 0 }, 0, size * fresh);
  }

  private pencils(m: number, t: number): Line[] {
    const { frame, css } = this;
    const width = Math.max(WIDTH[0] * css.w, WIDTH[1] * css.h);
    const lines: Line[] = this.lines.map((dots, n) => {
      const u = part(t, [TIMES.lines[0] + n * 0.12, TIMES.lines[1] - n * 0.12]);
      return {
        points: dots.map(({ u: across, v, from }) => {
          const y = this.mountain.height(from.x, from.z);
          return unfolded(new Vector3(), m, frame.spread, from.x, y, from.z).lerp(frame.place(across, v), u);
        }),
        aside: dots.map(({ dx, dy, thick, stars }) => ({ dx: dx * u, dy: dy * u, thick, stars })),
        colour: PENCILS[this.runs[n]],
        width: 2 + (width - 2) * u,
        shown: part(t, [0.9, 1.1]),
        lift: 26 * m + 0.3,
      };
    });
    const fresh = part(t, TIMES.grow);
    for (const rope of this.plan.ropes) {
      lines.push({
        points: rope,
        colour: WOOD.pole,
        width: Math.max(1.1, 0.0016 * css.h),
        shown: fresh * 0.85,
        plain: true,
        lift: 0,
      });
    }
    return lines;
  }

  /** The sheet over the picture: its rim, the words, the seal */
  private paper(t: number): void {
    const { pen, sheet, css } = this;
    const ratio = sheet.width / css.w;
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, css.w, css.h);
    rim(pen, css.w, css.h, 15 + 0.012 * Math.min(css.w, css.h * 1.6), part(t, TIMES.rim));
    const k = Math.min(css.h / 900, css.w / 700, 1.4) ** 0.6;
    const edge = 26 + 26 * k;
    const place = { x: css.w - edge - 6, y: css.h - css.foot - edge, k };
    const font = getComputedStyle(sheet).fontFamily;
    sign(pen, this.caption, font, place, part(t, TIMES.words), clamp01((t - TIMES.seal[0]) / TIMES.seal[1]));
  }

  /** The finished sheet as a file, in a size and a shape of its own */
  async file(width: number, height: number): Promise<Blob | null> {
    const { css } = this;
    const ratio = this.sheet.width / css.w;
    const high = width > height ? FILE.wide : FILE.upright;
    const out = document.createElement("canvas");
    [out.width, out.height] = [width, height];
    const pen = out.getContext("2d");
    if (!pen) return null;
    this.finish();
    this.fit((width / height) * high, high, height / high, 0, 0);
    this.show();
    // At once, as long as the graphics card still holds the frame
    pen.drawImage(this.view.renderer.domElement, 0, 0, width, height);
    pen.drawImage(this.sheet, 0, 0, width, height);
    this.fit(css.w, css.h, ratio, css.foot, css.side);
    this.show();
    return new Promise((done) => out.toBlob(done, "image/png"));
  }

  /** Folds the mountain up again for the next day */
  close(): void {
    const { shared, props, forest } = this.view;
    shared.uMorph.value = 0;
    shared.uAir.value = 1;
    for (const stock of props.all) stock.putBack();
    props.rope.visible = true;
    forest.putBack();
    if (this.deer) this.deer.group.visible = false;
    this.view.fold();
  }
}
