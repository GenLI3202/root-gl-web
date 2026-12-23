/**
 * While a throw is wound up on a wide screen, a second picture is let in on the right: the helmet
 * from close by, with the hoop and the line of the throw in its visor.
 */
import { PerspectiveCamera, type Scene, Vector2, Vector3 } from "three";
import type { Figure } from "../render/figure";
import { blendLook, type Look, LOOKS } from "../render/look";
import type { ComicPipeline, FrameParams } from "../render/pipeline";

/** Narrower pictures than this have no room for a second one. */
const NARROWEST = 1.25;
/** Its breadth as a share of the screen's, and how far its edge leans. */
const SHARE = 0.29;
const LEAN = 0.16;
/** Seconds it takes to slide in, and out again. */
const SLIDE_IN = 0.18;
const SLIDE_OUT = 0.1;
/**
 * Seconds a wind-up lasts before the picture comes, and the least between two of them: it is
 * bright, and quick taps on the button must not make it flicker.
 */
const HELD = 0.12;
const REST = 0.7;
/** Where the camera is and what it looks at, in the space of the figure, in scene units. */
const EYE = new Vector3(0.34, 1.2, 1.36);
const AT = new Vector3(-0.09, 0.92, 0.1);
const FOV = 43;

/** How far in the picture is, `dt` seconds on from `shown` (0..1), and whether it is wanted. */
export function slide(shown: number, dt: number, wanted: boolean): number {
  const next = shown + (wanted ? dt / SLIDE_IN : -dt / SLIDE_OUT);
  return Math.min(1, Math.max(0, next));
}

/**
 * Whether the picture may be in: `held` seconds into a wind-up, `since` seconds after the last
 * one went. A picture that is in already stays.
 */
export function mayShow(shown: number, held: number, since: number): boolean {
  return held >= HELD && (shown > 0 || since >= REST);
}

/** True when a picture `aspect` wide for its height has room for the inset. */
export function hasRoom(aspect: number): boolean {
  return aspect >= NARROWEST;
}

export class AimInset {
  private shown = 0;
  /** Seconds the wind-up has lasted, and since the picture was last in. */
  private held = 0;
  private since = REST;
  private leaving = false;
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.05, 4000);
  private readonly look: Look = LOOKS.aim();
  private readonly from: Look = LOOKS.flat();
  private readonly target = new Vector3();
  private readonly frame: FrameParams = {
    seed: 0,
    impact: 0,
    focus: new Vector2(0.4, 0.6),
    misregAngle: 0.6,
    penReach: 1.5,
    key: { way: new Vector3(0.45, 0.55, 0.7), share: 1 },
  };

  constructor(private readonly figure: Figure) {
    // Flat cyan behind, as a panel of one colour, with straight streaks of speed
    blendLook(this.look, this.from, 0.35, this.look);
    this.look.bgTop.copy(LOOKS.cruise().rimA);
    this.look.bgBottom.copy(this.look.bgTop);
    this.look.bgDotAmount = 0;
    this.look.stars = 0;
    this.look.lines = 0;
    this.look.nebula = 0;
    this.look.fringe = 0;
    this.look.misreg = 0.8;
    this.look.lineWidth = 2.2;
    this.look.tint.set(1, 1, 1);
  }

  /** Takes the picture away at once, as when a show takes the whole screen. */
  clear(): void {
    this.shown = 0;
    this.held = 0;
    this.leaving = false;
  }

  /** Slides the picture in or out and draws it over the one just drawn. */
  draw(dt: number, wanted: boolean, pipeline: ComicPipeline, scene: Scene, screen: Vector2): void {
    this.held = wanted ? this.held + dt : 0;
    this.since = this.shown > 0 ? 0 : this.since + dt;
    // Once on its way out it goes all the way
    const may = !this.leaving && mayShow(this.shown, this.held, this.since);
    this.shown = slide(this.shown, dt, may && hasRoom(screen.x / screen.y));
    this.leaving = this.shown > 0 && !may;
    if (this.shown <= 0) return;
    const width = screen.x * SHARE;
    const eased = 1 - (1 - this.shown) ** 2;
    const { group } = this.figure;
    this.camera.position.copy(EYE).applyQuaternion(group.quaternion).add(group.position);
    this.camera.up.set(0, 1, 0).applyQuaternion(group.quaternion);
    this.camera.lookAt(this.target.copy(AT).applyQuaternion(group.quaternion).add(group.position));
    this.camera.aspect = width / screen.y;
    this.camera.updateProjectionMatrix();
    this.frame.seed += 1;
    pipeline.renderInset(scene, this.camera, this.look, this.frame, { width, shown: eased, lean: LEAN });
  }
}
