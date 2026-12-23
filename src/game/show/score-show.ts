import {
  type Camera,
  InstancedMesh,
  Matrix4,
  type Object3D,
  OrthographicCamera,
  PerspectiveCamera,
  Quaternion,
  type Scene,
  type ShaderMaterial,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import { Figure } from "../render/figure";
import type { Universe } from "../play/universes";
import { FallLines } from "../render/fall-lines";
import { CanvasLayer, Spike } from "../render/layers";
import { drawSeal } from "../render/lettering";
import { blendLook, cloneLook, drained, type Look, LOOKS } from "../render/look";
import { FLAT_ID, type IdAllocator, toonMaterial } from "../render/materials";
import { INK, rgb } from "../render/palette";
import type { FrameParams, PanelPlacement } from "../render/pipeline";
import type { FigurePose } from "../render/poses";
import type { SuitModel } from "../render/suit";
import {
  DRAIN,
  FlashGovernor,
  impactAt,
  phaseAt,
  type PhaseName,
  phaseProgress,
  pictureRateAt,
  planShow,
  poseRateAt,
  REDUCED_FADE,
  type ShowKind,
  type ShowOptions,
  type ShowPlan,
  timeScaleAt,
} from "./plan";
import { BoomSheet } from "./boom-sheet";
import { type BeyondView, staged, tearingIn, tornPrint } from "./crossing";
import { HeroStage, type HeroTime, type ShowCast } from "./hero-stage";
import { PRINT_PAINT } from "./print-paint";
import { crossTear, FIGURE_RADIUS, planPrint, spikePlaces } from "./print-plan";
import { outsideWall, type ShowRoom, wallAhead } from "./room";

const WIDE_FOV = 55;
const LONG_FOV = 8;
const GHOSTS = 4;
const PATH_DOTS = 22;
/** How far behind the figure's middle a layer that would cover it stands: clear of its back. */
const FIGURE_CLEAR = 0.6;
/** The middle and the corners of a flat layer, in halves of its size. */
const LAYER_CORNERS: readonly (readonly [number, number])[] = [
  [0, 0],
  [-0.5, -0.5],
  [0.5, -0.5],
  [-0.5, 0.5],
  [0.5, 0.5],
];

export interface TrailPoint {
  position: Vector3;
  quaternion: Quaternion;
}

/** Everything the show needs to know about the shot it celebrates. All vectors in world space. */
export interface ShowSetup {
  kind: ShowKind;
  options: ShowOptions;
  /** Sound-effect lettering; empty for none. */
  word: string;
  hoopCenter: Vector3;
  hoopNormal: Vector3;
  hoopRadius: number;
  /** Pelvis of the figure. */
  figurePos: Vector3;
  figureUp: Vector3;
  figureFacing: Vector3;
  /** Path of the ball from the hand to the hoop. */
  path: Vector3[];
  /** Where the figure was just before, oldest first. */
  trail: TrailPoint[];
  /** Pose the afterimages are drawn in. */
  pose: FigurePose;
  /** Width over height of the screen. */
  aspect: number;
  /** Look the game was in when the show began. */
  fromLook: Look;
  /** Look of the print when the shot went into another universe; the kind decides otherwise. */
  printLook?: Look;
  /** Size of the screen in CSS pixels. */
  screen: Vector2;
  /** The room the figure stands in, if any: the walls the camera stands outside of come out. */
  room?: ShowRoom;
  /** Who acts out the picture of a dunk; without them it is taken from where they are. */
  cast?: ShowCast;
  /** Which picture of a dunk to make; otherwise they take turns. */
  take?: number;
  /** What is seen past the tear of a throw through a door, when it can be staged. */
  beyond?: BeyondView;
  /** The universe whose inks the flat layers are printed in; home when there is none. */
  universe?: Universe;
}

/** What to draw this frame. */
export interface ShowFrame {
  camera: Camera;
  look: Look;
  frame: FrameParams;
  phase: PhaseName;
  /** Simulation seconds per real second. */
  timeScale: number;
  /** True when the picture on screen should stay as it is. */
  hold: boolean;
  /** Counter that ticks whenever the figure may change pose. */
  beat: number;
  /** The captured panel to draw over the picture, if any. */
  panel: PanelPlacement | null;
  /** True on the one frame after whose render the panel must be captured. */
  capture: boolean;
  /** True on the one frame a dunk comes to hang still at the top of its leap. */
  hangs: boolean;
  done: boolean;
}

/**
 * Parts of the world the print replaces by flat layers. `always` is hidden in every print (the
 * sun, the flames of the hoop); `loud` only in a "boom" print (the ring, which a burst replaces).
 */
export interface ShowProps {
  always: Object3D[];
  loud: Object3D[];
}

export interface Vantage {
  target: Vector3;
  right: Vector3;
  up: Vector3;
  forward: Vector3;
  /** World units visible from top to bottom in the plane of the target. */
  height: number;
  quaternion: Quaternion;
  /** How far the target is from the eye of a print kept in perspective; none when flattened. */
  eyeAway?: number;
}

const ease = (t: number): number => t * t * (3 - 2 * t);
const clamp01 = (t: number): number => Math.min(1, Math.max(0, t));

/** Where the light set for the picture of a dunk comes from, as the eye has it. */
const STAGE_KEY = new Vector3(-0.4, 0.6, 0.7);
/** Drawings a second of what a dunk moves. */
const DRAWINGS = 12;
/** Share of the leap after which the world makes room for what is beyond a tear. */
const SET_ASIDE = 0.5;

/** Progress `p` through something `seconds` long, as far as its last drawing shows it. */
function onTwos(p: number, seconds: number): number {
  const drawings = Math.max(1, Math.round(seconds * DRAWINGS));
  return Math.ceil(p * drawings - 1e-6) / drawings;
}

/** How far the parts of a dunk are at `t` seconds into its show. */
function heroTime(plan: ShowPlan, t: number): HeroTime {
  return {
    leap: clamp01(t / plan.leap),
    freeze: phaseProgress(plan, "freeze", t),
    slam: phaseProgress(plan, "flatten", t),
    still: plan.options.reducedMotion,
  };
}

/**
 * How deep a layer of the print stands, along the view from the figure's plane: `k` back behind
 * the hoop, and in a room still in front of the walls seen behind it, in the same order. The
 * layer is `width` by `height` in heights of the picture, its middle at `x` (in widths of the
 * picture) and `y` (in heights) from the picture's middle. Where it would cover the figure it
 * stays behind it, even when a wall nearer than the figure then hides an edge of it.
 */
export function layerDepth(
  setup: ShowSetup,
  vantage: Vantage,
  k: number,
  x: number,
  y: number,
  width: number,
  height: number,
): number {
  const h = vantage.height;
  const hoopDepth = setup.hoopCenter.clone().sub(vantage.target).dot(vantage.forward);
  let wall = Infinity;
  if (setup.room) {
    const corner = new Vector3();
    for (const [cx, cy] of LAYER_CORNERS) {
      corner
        .copy(vantage.target)
        .addScaledVector(vantage.right, (x * setup.aspect + cx * width) * h)
        .addScaledVector(vantage.up, (y + cy * height) * h);
      wall = Math.min(wall, wallAhead(setup.room, corner, vantage.forward));
    }
  }
  const depth = Math.min(hoopDepth + k, wall - 0.3 - (8.5 - k) * 0.15);
  if (depth < FIGURE_CLEAR && coversFigure(setup, vantage, x, y, width, height)) return FIGURE_CLEAR;
  return depth;
}

/** True when a layer placed as for `layerDepth` overlaps the figure's disk on the picture. */
function coversFigure(
  setup: ShowSetup,
  vantage: Vantage,
  x: number,
  y: number,
  width: number,
  height: number,
): boolean {
  const h = vantage.height;
  const figure = setup.figurePos.clone().addScaledVector(setup.figureUp, 0.2).sub(vantage.target);
  const fx = figure.dot(vantage.right);
  const fy = figure.dot(vantage.up);
  const cx = x * setup.aspect * h;
  const cy = y * h;
  const nearX = Math.max(cx - (width * h) / 2, Math.min(fx, cx + (width * h) / 2));
  const nearY = Math.max(cy - (height * h) / 2, Math.min(fy, cy + (height * h) / 2));
  return Math.hypot(nearX - fx, nearY - fy) <= FIGURE_RADIUS;
}


/**
 * Plays the scoring show: the frozen moment, the flattening, the impact frames, the print and
 * the tearing off. It owns the cameras used during the show, the afterimages and the flat
 * layers of the print; the caller renders what `update` returns.
 */
export class ScoreShow {
  private readonly scene: Scene;
  private readonly perspective = new PerspectiveCamera(WIDE_FOV, 1, 0.1, 4000);
  private readonly ortho = new OrthographicCamera(-1, 1, 1, -1, 0.1, 4000);
  private readonly ghosts: Figure[] = [];
  /** The word, the clouds and the splinters of a dunk print. */
  private readonly boom: BoomSheet;
  private readonly fall = new FallLines();
  private readonly spikes: Spike[] = [];
  /** Which thorns have room in this print before the ring. */
  private spikeRoom: boolean[] = [];
  private readonly seal: CanvasLayer;
  private readonly dots: InstancedMesh;
  private readonly governor = new FlashGovernor();
  private readonly look: Look = LOOKS.cruise();
  private readonly scratch: Look = LOOKS.cruise();
  private readonly frame: FrameParams = {
    seed: 0,
    impact: 0,
    focus: new Vector2(0.5, 0.5),
    misregAngle: 0.6,
  };
  private readonly hidden: Object3D[] = [];
  /** Walls of the room taken out because the camera stands outside them. */
  private readonly cut: Object3D[] = [];
  private plan: ShowPlan | null = null;
  private setup: ShowSetup | null = null;
  private vantage: Vantage | null = null;
  /** The staging of a dunk, while one is shown. */
  private hero: HeroStage | null = null;
  /** Dunks shown so far: each is a different picture from the last. */
  private takes = 0;
  private hung = false;
  /** The throw went through a door, and its picture is staged across the tear. */
  private crossing = false;
  private printLook: Look = LOOKS.boom();
  private fromLook: Look = LOOKS.cruise();
  private startPos = new Vector3();
  private startQuat = new Quaternion();
  private startFov = WIDE_FOV;
  private lastPicture = -1;
  private captured = false;
  private impactsAllowed = true;
  private wallClock = 0;

  private readonly props: ShowProps;

  constructor(scene: Scene, ids: IdAllocator, props: ShowProps) {
    this.scene = scene;
    this.props = props;
    const colors = [INK.cyan, INK.magenta, INK.cyan, INK.magenta];
    for (let i = 0; i < GHOSTS; i++) {
      const ghost = new Figure(ids, { ghostColor: colors[i] });
      ghost.group.visible = false;
      scene.add(ghost.group);
      this.ghosts.push(ghost);
    }
    this.boom = new BoomSheet(scene);
    scene.add(this.fall.mesh);
    for (let i = 0; i < 3; i++) {
      const spike = new Spike(INK.burgundy);
      spike.mesh.visible = false;
      scene.add(spike.mesh);
      this.spikes.push(spike);
    }
    this.seal = new CanvasLayer(drawSeal(INK.sealRed));
    // The seal is stamped on the print: over everything in it
    (this.seal.mesh.material as ShaderMaterial).depthTest = false;
    this.seal.mesh.renderOrder = 1;
    this.seal.mesh.visible = false;
    scene.add(this.seal.mesh);
    this.dots = new InstancedMesh(
      new SphereGeometry(1, 8, 6),
      toonMaterial({ color: INK.black, id: FLAT_ID, lit: false }),
      PATH_DOTS,
    );
    this.dots.visible = false;
    this.dots.frustumCulled = false;
    scene.add(this.dots);
  }

  /** Puts the modelled suit on the afterimages. */
  dress(model: SuitModel): void {
    for (const ghost of this.ghosts) ghost.dress(model);
  }

  get active(): boolean {
    return this.plan !== null;
  }

  /** Simulated seconds the show must start before the ball crosses the hoop. */
  static lead(kind: ShowKind, options: ShowOptions): number {
    return planShow(kind, options).lead;
  }

  begin(setup: ShowSetup, camera: PerspectiveCamera): void {
    this.plan = planShow(setup.kind, setup.options);
    this.setup = setup;
    this.hero?.release();
    this.hero = this.staged(setup, camera);
    if (this.hero) {
      this.vantage = this.hero.vantage;
      this.printLook = setup.printLook ?? (setup.kind === "boom" ? LOOKS.boom() : LOOKS.swish());
      if (this.crossing) this.printLook = crossTear(staged(this.printLook), this.hero.shot, setup.aspect);
    } else {
      const plan = planPrint(setup);
      this.vantage = plan.vantage;
      this.printLook = plan.look;
    }
    this.fromLook = cloneLook(setup.fromLook);
    camera.getWorldPosition(this.startPos);
    camera.getWorldQuaternion(this.startQuat);
    this.startFov = camera.fov;
    this.lastPicture = -1;
    this.captured = false;
    this.impactsAllowed = true;
    // In front of a wide lens the afterimages would hide the figure
    this.placeGhosts(this.hero ? { ...setup, trail: [] } : setup);
    this.placeLayers(setup, this.vantage);
  }

  /**
   * The staged picture of a basket, when there is a cast to play it. In a room, and through a
   * door that nothing can be shown beyond of, the picture is taken from where everything is.
   */
  private staged(setup: ShowSetup, camera: PerspectiveCamera): HeroStage | null {
    this.crossing = Boolean(setup.cast && setup.beyond && setup.printLook?.split);
    if (setup.cast && this.crossing) return new HeroStage(setup, setup.cast, camera, this.fall, 0, "crossing");
    if (setup.room || !setup.cast || setup.printLook?.split) return null;
    const take = setup.kind === "boom" ? (setup.take ?? this.takes++) : 0;
    const picture = setup.kind === "swish" ? "far" : "dunk";
    return new HeroStage(setup, setup.cast, camera, this.fall, take, picture);
  }

  /** Ends the show at once and puts the world back. */
  cancel(): void {
    this.plan = null;
    if (this.crossing) this.setup?.beyond?.end();
    this.crossing = false;
    this.hero?.release();
    this.hero = null;
    this.cutAway(undefined, null);
    this.setLayersVisible(false);
    for (const ghost of this.ghosts) ghost.group.visible = false;
    this.restoreWorld();
  }

  /**
   * Advances to `t` seconds into the show. `live` is the camera the game would use right now;
   * the show hands the view back to it while the panel is torn off.
   */
  update(t: number, dt: number, live: PerspectiveCamera): ShowFrame {
    const plan = this.plan;
    const setup = this.setup;
    const vantage = this.vantage;
    if (!plan || !setup || !vantage) throw new Error("ScoreShow.update called while idle");
    this.wallClock += dt;
    const phase = phaseAt(plan, t);
    const name = phase.name;
    const reduced = plan.options.reducedFlash;
    const printStart = plan.phases.find((p) => p.name === "print")?.start ?? 0;
    const tearP = phaseProgress(plan, "tear", t);

    const printed = name === "print" || (name === "tear" && tearP <= 0.3);
    this.perspective.aspect = setup.aspect;
    const camera = this.hero
      ? this.stageHero(this.hero, plan, t, live)
      : this.flattenCamera(plan, setup, vantage, t, live);
    this.perspective.updateProjectionMatrix();
    camera.updateMatrixWorld();
    this.cutAway(setup.room, camera.position);

    // Look
    const bullet = LOOKS.bullet();
    const flat = LOOKS.flat();
    let impact = impactAt(plan, t);
    // Half a second of nothing but lines, unless the screen is to change as little as it can
    const drains = this.drains(plan);
    const inks = PRINT_PAINT[setup.universe ?? "home"].drained;
    const handing = name === "tear" && tearP > 0.3;
    if (this.crossing && !handing) {
      impact = 0;
      this.crossingLook(plan, t, t - printStart);
    } else if (name === "freeze") {
      // A dunk leaps with speed lines; anything else grows calm
      const leapt = this.leapLook(setup, flat, bullet);
      blendLook(this.fromLook, leapt, ease(clamp01(t / plan.leap)), this.look);
      const gone = drains ? clamp01((t - plan.leap) / DRAIN) : 0;
      if (gone > 0) blendLook(leapt, drained(0, inks), ease(gone), this.look);
    } else if (name === "flatten") {
      const p = phaseProgress(plan, "flatten", t);
      // Still without colour: the print is the first to have it back
      if (drains) blendLook(drained(0, inks), drained(1, inks), p, this.look);
      else blendLook(this.leapLook(setup, flat, bullet), flat, p, this.look);
    } else if (name === "impact") {
      blendLook(flat, flat, 0, this.look);
      if (impact !== 0 && this.impactsAllowed && !this.governor.request(this.wallClock)) {
        this.impactsAllowed = false;
      }
      if (!this.impactsAllowed) impact = 0;
    } else if (name === "print" || (name === "tear" && tearP <= 0.3)) {
      const since = t - printStart;
      if (reduced) {
        blendLook(flat, this.printLook, ease(clamp01(since / REDUCED_FADE)), this.look);
      } else {
        blendLook(this.printLook, this.printLook, 0, this.look);
        // The plates start apart and snap into register in three beats
        const beatsIn = Math.floor(since * 12);
        this.look.misreg = [11, 5, 2][beatsIn] ?? 0;
      }
    } else {
      const q = (tearP - 0.3) / 0.7;
      blendLook(flat, this.fromLook, ease(clamp01(q * 1.3)), this.scratch);
      blendLook(this.scratch, this.scratch, 0, this.look);
      this.look.lines = flat.lines * (1 - clamp01(q * 2));
    }

    // World props and flat layers
    const bare = this.crossing && !handing && t > plan.leap * SET_ASIDE;
    if (this.crossing) this.placeBeyond(setup, bare);
    if (printed || bare) this.hideWorld(this.hero ? "boom" : setup.kind);
    else this.restoreWorld();
    this.setLayersVisible(printed);
    if (printed) this.animateLayers(setup, t - printStart);
    const showGhosts = name === "freeze" || name === "flatten";
    for (const ghost of this.ghosts) ghost.group.visible = showGhosts && ghost.group.userData.used;

    // Beats: boil of lines and pose changes
    const poseBeat = Math.floor(t * poseRateAt(plan, t));
    this.frame.seed = Math.floor(t * 12);
    this.frame.impact = impact;
    this.frame.penReach = this.hero?.shot.figureAway;
    this.frame.key = this.hero && { way: STAGE_KEY, share: this.hero.lit };
    const focus = setup.hoopCenter.clone().project(camera);
    this.frame.focus.set(focus.x * 0.5 + 0.5, focus.y * 0.5 + 0.5);

    // Frame stepping
    const rate = pictureRateAt(plan, t);
    let hold = false;
    if (rate > 0) {
      const index = Math.floor(t * rate);
      hold = index === this.lastPicture;
      this.lastPicture = index;
    } else {
      this.lastPicture = -1;
    }

    // Tearing the panel off
    let panel: PanelPlacement | null = null;
    let capture = false;
    if (name === "tear") {
      if (!this.captured) {
        capture = true;
        this.captured = true;
      } else {
        panel = this.panelPlacement(setup, tearP);
      }
    }

    const hanging = this.hero !== null && name === "freeze" && t >= plan.leap;
    const hangs = hanging && !this.hung;
    this.hung = hanging;
    const done = t >= plan.total;
    if (done) this.cancel();
    return {
      camera,
      look: this.look,
      frame: this.frame,
      phase: name,
      timeScale: timeScaleAt(plan, t),
      hold,
      beat: poseBeat,
      panel,
      capture,
      hangs,
      done,
    };
  }

  dispose(): void {
    this.cancel();
    for (const ghost of this.ghosts) ghost.dispose();
    this.boom.dispose();
    this.fall.dispose();
    for (const spike of this.spikes) spike.dispose();
    this.seal.dispose();
    this.dots.geometry.dispose();
    (this.dots.material as ShaderMaterial).dispose();
    this.dots.removeFromParent();
  }

  /** The tear runs in with the leap; from the print on, the plates snap into register. */
  private crossingLook(plan: ShowPlan, t: number, since: number): void {
    const p = plan.options.reducedMotion ? 1 : ease(clamp01(t / plan.leap));
    if (p < 1 || plan.options.reducedFlash) {
      const slow = plan.options.reducedFlash ? ease(clamp01(t / REDUCED_FADE)) : p;
      tearingIn(this.fromLook, this.printLook, slow, this.look);
      return;
    }
    const slip = since < 0 ? 0 : ([9, 4, 2][Math.floor(since * 12)] ?? 0);
    tornPrint(this.printLook, slip, this.look);
  }

  /** Puts up what is beyond the tear once the world has gone aside for it. */
  private placeBeyond(setup: ShowSetup, bare: boolean): void {
    const { hero } = this;
    if (!hero || !setup.beyond) return;
    const { center, radius } = hero.shot.hoop;
    if (bare) setup.beyond.show(setup.universe ?? "home", this.perspective, center, radius);
    else setup.beyond.end();
  }

  /** Whether the colours run out of this show at the top of the leap. */
  private drains(plan: ShowPlan): boolean {
    return this.hero !== null && !this.crossing && !plan.options.reducedFlash && !plan.options.reducedMotion;
  }

  /** The look of the leap: speed lines over the way of drawing of the universe one is in. */
  private leapLook(setup: ShowSetup, flat: Look, bullet: Look): Look {
    if (!this.hero) return bullet;
    if ((setup.universe ?? "home") === "home") return flat;
    const away = cloneLook(this.fromLook);
    away.lines = Math.max(away.lines, 0.8);
    return away;
  }

  /** The camera of a show that flattens the picture: a dolly back behind an ever longer lens. */
  private flattenCamera(
    plan: ShowPlan,
    setup: ShowSetup,
    vantage: Vantage,
    t: number,
    live: PerspectiveCamera,
  ): Camera {
    const name = phaseAt(plan, t).name;
    const tearP = phaseProgress(plan, "tear", t);
    const halfHeight = vantage.height / 2;
    const dolly = (fov: number): void => {
      const distance = halfHeight / Math.tan((fov * Math.PI) / 360);
      this.perspective.fov = fov;
      this.perspective.position.copy(vantage.target).addScaledVector(vantage.forward, -distance);
      this.perspective.quaternion.copy(vantage.quaternion);
    };
    if (name === "freeze") {
      const p = ease(phaseProgress(plan, "freeze", t));
      dolly(WIDE_FOV);
      this.perspective.position.lerpVectors(this.startPos, this.perspective.position, p);
      this.perspective.quaternion.slerpQuaternions(this.startQuat, vantage.quaternion, p);
      this.perspective.fov = this.startFov + (WIDE_FOV - this.startFov) * p;
      return this.perspective;
    }
    if (name === "flatten") {
      // Narrow the lens evenly in size on screen: interpolate the tangent, not the angle
      const wide = Math.tan((WIDE_FOV * Math.PI) / 360);
      const long = Math.tan((LONG_FOV * Math.PI) / 360);
      const tan = wide * Math.pow(long / wide, ease(phaseProgress(plan, "flatten", t)));
      dolly((Math.atan(tan) * 360) / Math.PI);
      return this.perspective;
    }
    if (name === "tear" && tearP > 0.3) {
      const q = (tearP - 0.3) / 0.7;
      dolly(LONG_FOV + (WIDE_FOV - LONG_FOV) * ease(clamp01(q * 1.6)));
      this.handBack(live, q);
      return this.perspective;
    }
    const halfWidth = halfHeight * setup.aspect;
    this.ortho.left = -halfWidth;
    this.ortho.right = halfWidth;
    this.ortho.top = halfHeight;
    this.ortho.bottom = -halfHeight;
    this.ortho.position.copy(vantage.target).addScaledVector(vantage.forward, -400);
    this.ortho.quaternion.copy(vantage.quaternion);
    this.ortho.updateProjectionMatrix();
    return this.ortho;
  }

  /** The camera and the cast of a dunk: one picture, held from the freeze to the print. */
  private stageHero(hero: HeroStage, plan: ShowPlan, t: number, live: PerspectiveCamera): Camera {
    const name = phaseAt(plan, t).name;
    const tearP = phaseProgress(plan, "tear", t);
    const start = { position: this.startPos, quaternion: this.startQuat, fov: this.startFov };
    const time = heroTime(plan, t);
    hero.aim(this.perspective, start, time);
    if (name === "tear" && tearP > 0.3) {
      hero.release();
      this.handBack(live, (tearP - 0.3) / 0.7);
    } else if (name === "print" || name === "tear") {
      hero.print();
    } else {
      hero.act({
        ...time,
        leap: onTwos(time.leap, plan.leap),
        slam: onTwos(time.slam, 0.36),
        drained: this.drains(plan) && t > plan.leap,
      });
    }
    return this.perspective;
  }

  /** Moves the camera of the show over to the game's own, `q` (0..1) of the way through. */
  private handBack(live: PerspectiveCamera, q: number): void {
    const back = ease(clamp01((q - 0.15) / 0.85));
    this.perspective.position.lerp(live.getWorldPosition(new Vector3()), back);
    this.perspective.quaternion.slerp(live.getWorldQuaternion(new Quaternion()), back);
    this.perspective.fov += (live.fov - this.perspective.fov) * back;
  }

  private panelPlacement(setup: ShowSetup, p: number): PanelPlacement {
    const w = setup.screen.x;
    const h = setup.screen.y;
    if (p <= 0.3) {
      const grow = ease(p / 0.3);
      return { x: w / 2, y: h / 2, width: w, height: h, angle: 0, margin: 18 * grow, tear: 0, alpha: 1 };
    }
    const q = ease((p - 0.3) / 0.7);
    const endWidth = Math.min(168, w * 0.3);
    const width = w + (endWidth - w) * q;
    const height = width / setup.aspect;
    const endX = w - endWidth / 2 - 22;
    const endY = height / 2 + 26;
    // A small hop on the way to the corner, as if flicked there
    const hop = Math.sin(q * Math.PI) * h * 0.06;
    return {
      x: w / 2 + (endX - w / 2) * q,
      y: h / 2 + (endY - h / 2) * q + hop,
      width,
      height,
      angle: -0.09 * q + Math.sin(q * Math.PI) * 0.05,
      margin: 18 * (width / w) + 3 * q,
      tear: 7 * Math.min(1, q * 3) * (0.35 + 0.65 * (width / w)),
      alpha: 1,
    };
  }

  private hideWorld(kind: ShowKind): void {
    if (this.hidden.length > 0) return;
    const props = kind === "boom" ? [...this.props.always, ...this.props.loud] : this.props.always;
    for (const prop of props) {
      if (prop.visible) {
        prop.visible = false;
        this.hidden.push(prop);
      }
    }
  }

  private restoreWorld(): void {
    for (const prop of this.hidden) prop.visible = true;
    this.hidden.length = 0;
  }

  /**
   * Takes out the walls of `room` the camera at `eye` stands outside of, as a film set's walls
   * come out for the camera, and puts back the others. With no room, puts them all back.
   */
  private cutAway(room: ShowRoom | undefined, eye: Vector3 | null): void {
    for (const wall of this.cut) wall.visible = true;
    this.cut.length = 0;
    if (!room || !eye) return;
    for (const wall of room.walls) {
      if (wall.object.visible && outsideWall(room, wall.out, eye)) {
        wall.object.visible = false;
        this.cut.push(wall.object);
      }
    }
  }

  private setLayersVisible(visible: boolean): void {
    if (!visible) {
      this.boom.hide();
      for (const spike of this.spikes) spike.mesh.visible = false;
      this.seal.mesh.visible = false;
      this.dots.visible = false;
    }
  }

  private placeGhosts(setup: ShowSetup): void {
    this.ghosts.forEach((ghost, i) => {
      const point = setup.trail[setup.trail.length - GHOSTS + i];
      ghost.group.userData.used = point !== undefined;
      if (!point) return;
      ghost.group.position.copy(point.position);
      ghost.group.quaternion.copy(point.quaternion);
      ghost.setPose(setup.pose);
    });
  }

  /** Puts a flat layer on the print: x and y in screen fractions from the centre, depth in world units. */
  private place(
    mesh: Object3D,
    vantage: Vantage,
    aspect: number,
    x: number,
    y: number,
    depth: number,
    width: number,
    height: number,
    angle = 0,
  ): void {
    // In perspective a layer further off has to be bigger to look the same
    const h = vantage.height * (vantage.eyeAway ? 1 + depth / vantage.eyeAway : 1);
    mesh.position
      .copy(vantage.target)
      .addScaledVector(vantage.right, x * h * aspect)
      .addScaledVector(vantage.up, y * h)
      .addScaledVector(vantage.forward, depth);
    mesh.quaternion.copy(vantage.quaternion);
    mesh.rotateZ(angle);
    mesh.scale.set(width * h, height * h, 1);
    mesh.userData.size = [width * h, height * h];
  }

  private placeLayers(setup: ShowSetup, vantage: Vantage): void {
    const aspect = setup.aspect;
    const rel = setup.hoopCenter.clone().sub(vantage.target);
    const ringDepth = rel.dot(vantage.forward);
    // The height of the picture where the ring is: in perspective it grows with the distance
    const h = vantage.height * (vantage.eyeAway ? 1 + ringDepth / vantage.eyeAway : 1);
    const hx = rel.dot(vantage.right) / (h * aspect);
    const hy = rel.dot(vantage.up) / h;
    const ringRadius = this.hero ? this.hero.shot.hoop.radius : setup.hoopRadius;
    const ring = (ringRadius * 2) / h;
    // Behind the ring and the ball in it, one after the other
    const behind = ringDepth + ringRadius * 1.6;
    const deep = (k: number, x: number, y: number, width: number, height: number): number =>
      vantage.eyeAway ? behind + k * 0.05 : layerDepth(setup, vantage, k, x, y, width, height);
    const top = vantage.eyeAway ? 0 : -12;

    if (setup.kind === "boom" && !this.crossing) {
      this.boom.begin(setup.word, {
        aspect,
        hoop: { x: hx, y: hy, ring },
        put: (mesh, { x, y, width, height, angle }, k) =>
          this.place(mesh, vantage, aspect, x, y, deep(k, x, y, width, height), width, height, angle),
      }, PRINT_PAINT[setup.universe ?? "home"]);
      this.place(this.seal.mesh, vantage, aspect, 0.5 - 0.085 / aspect, -0.37, top, 0.12, 0.12, -0.05);
    } else {
      const places = this.hero ? [] : spikePlaces(setup, vantage);
      // No room before the ring: the thorn stays out of the picture
      this.spikeRoom = places.map((place) => place.length > 0);
      places.forEach(({ x, y, length, angle }, i) => {
        const spike = this.spikes[i];
        if (!spike || length <= 0) return;
        const depth = deep(6, x, y, length, 0.028);
        this.place(spike.mesh, vantage, aspect, x, y, depth, length, 0.028, angle);
      });
      this.place(this.seal.mesh, vantage, aspect, 0.5 - 0.085 / aspect, -0.31, top, 0.12, 0.12, -0.05);
      this.dotPath(this.hero ? this.hero.shot.flight : setup.path, vantage);
      const { uniforms } = this.dots.material as ShaderMaterial;
      (uniforms.uColor.value as Vector3).copy(rgb(PRINT_PAINT[setup.universe ?? "home"].path));
    }
  }

  /** The path of the ball as a row of ink dots, each as big on the picture as the next. */
  private dotPath(path: readonly Vector3[], vantage: Vantage): void {
    const m = new Matrix4();
    const count = Math.min(PATH_DOTS, path.length);
    for (let i = 0; i < PATH_DOTS; i++) {
      const at = path[Math.floor((i / Math.max(1, count - 1)) * (path.length - 1))];
      const depth = at ? at.clone().sub(vantage.target).dot(vantage.forward) : 0;
      const grow = vantage.eyeAway ? 1 + depth / vantage.eyeAway : 1;
      const dot = i < count ? vantage.height * 0.0052 * grow : 0;
      m.makeScale(dot, dot, dot);
      if (at) m.setPosition(at);
      this.dots.setMatrixAt(i, m);
    }
    this.dots.instanceMatrix.needsUpdate = true;
  }

  private animateLayers(setup: ShowSetup, since: number): void {
    const still = setup.options.reducedMotion;
    const t = still ? since : Math.floor(since * 12) / 12;
    const size = (mesh: Object3D, factor: number): void => {
      const [w, h] = mesh.userData.size as [number, number];
      mesh.scale.set(w * factor, h * factor, 1);
    };
    if (setup.kind === "boom" && !this.crossing) {
      this.boom.animate(t, still);
      const stamp = (t - 0.4) / 0.09;
      this.seal.mesh.visible = stamp > 0;
      size(this.seal.mesh, still ? 1 : 1 + 0.7 * (1 - clamp01(stamp)) ** 2);
    } else {
      this.dots.visible = true;
      this.dots.count = still ? PATH_DOTS : Math.min(PATH_DOTS, Math.floor((t / 0.3) * PATH_DOTS));
      this.spikes.forEach((spike, i) => {
        const growth = still ? 1 : clamp01((t - 0.08 - i * 0.05) / 0.18);
        spike.setGrowth(this.spikeRoom[i] ? growth : 0);
      });
      const stamp = (t - 0.36) / 0.09;
      this.seal.mesh.visible = stamp > 0;
      size(this.seal.mesh, still ? 1 : 1 + 0.7 * (1 - clamp01(stamp)) ** 2);
    }
  }
}
