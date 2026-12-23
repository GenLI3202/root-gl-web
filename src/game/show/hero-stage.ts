/**
 * Acts out the picture of a dunk: while the picture freezes, the figure leaps to the ring, the
 * ring comes to the figure's size, the ball sits in it and the sun moves in behind, as a comic
 * artist would move them. Everything goes back where it was afterwards.
 */
import { MathUtils, type Object3D, type PerspectiveCamera, Quaternion, Vector3 } from "three";
import type { Figure } from "../render/figure";
import type { FallLines } from "../render/fall-lines";
import type { FlameHoop } from "../render/fire";
import { GLASS } from "../render/glass";
import { blendPose, clonePose, type FigurePose } from "../render/poses";
import type { Picture } from "./compositions";
import { type BallPlace, type HeroShot, heroShot } from "./hero";
import type { ShowSetup, Vantage } from "./score-show";

/** Who the picture of a dunk is made with. */
export interface ShowCast {
  figure: Figure;
  hoop: FlameHoop;
  sun: Object3D;
  ball: Object3D;
}

/** How far back the camera starts to creep from, in scene units. */
const CREEP = 0.5;
/** How far the ring's flames reach once it is the size of the figure, so the ball shows. */
const FLAMES = 0.34;
/** How far the fire of the hoop washes over the visor. */
const FLARE = 0.55;

const easeOut = (t: number): number => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

interface Placed {
  position: Vector3;
  quaternion: Quaternion;
  scale: Vector3;
}

const placeOf = (object: Object3D): Placed => ({
  position: object.position.clone(),
  quaternion: object.quaternion.clone(),
  scale: object.scale.clone(),
});

function putBack(object: Object3D, at: Placed): void {
  object.position.copy(at.position);
  object.quaternion.copy(at.quaternion);
  object.scale.copy(at.scale);
}

export class HeroStage {
  readonly shot: HeroShot;
  readonly vantage: Vantage;
  private readonly cast: ShowCast;
  private readonly setup: ShowSetup;
  private readonly before: Record<"figure" | "hoop" | "sun" | "ball", Placed>;
  private readonly pose: FigurePose;
  private readonly drawn: FigurePose;
  private out = false;
  /** How much of the key light is the picture's own right now: it comes up with the leap. */
  lit = 0;

  constructor(
    setup: ShowSetup,
    cast: ShowCast,
    camera: PerspectiveCamera,
    private readonly fall: FallLines,
    take: number,
    private readonly picture: Picture,
  ) {
    this.setup = setup;
    this.cast = cast;
    const right = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    this.shot = heroShot({ ...setup, take, picture }, right);
    this.vantage = vantageOf(this.shot);
    this.before = {
      figure: placeOf(cast.figure.group),
      hoop: placeOf(cast.hoop.group),
      sun: placeOf(cast.sun),
      ball: placeOf(cast.ball),
    };
    this.pose = clonePose(setup.pose);
    this.drawn = clonePose(setup.pose);
  }

  /** Puts the camera where it is in the show; at the end of the freeze it has the picture. */
  aim(camera: PerspectiveCamera, start: PerspectiveView, { leap: p, freeze, still }: HeroTime): void {
    const { eye, turn, fov } = this.shot;
    const leap = still ? 1 : easeOut(p);
    camera.position.lerpVectors(start.position, eye, leap);
    camera.quaternion.slerpQuaternions(start.quaternion, turn, leap);
    camera.position.addScaledVector(this.vantage.forward, still ? 0 : -CREEP * (1 - freeze) * leap);
    camera.fov = MathUtils.lerp(start.fov, fov, leap);
  }

  /** Moves the cast to where it is in the show. */
  act({ leap: p, slam: q, still, drained = false }: HeroTime): void {
    this.out = true;
    const { cast, shot, before } = this;
    const leap = still ? 1 : easeOut(p);
    const slam = still ? 1 : q * q;
    const figure = cast.figure.group;
    figure.position.lerpVectors(before.figure.position, shot.figure.position, leap);
    figure.quaternion.slerpQuaternions(before.figure.quaternion, shot.figure.quaternion, leap);
    if (slam > 0) blendPose(shot.figure.apex, shot.figure.slam, slam, this.drawn);
    else blendPose(this.pose, shot.figure.apex, leap, this.drawn);
    cast.figure.setPose(this.drawn);
    const hoop = cast.hoop.group;
    hoop.position.copy(shot.hoop.center);
    hoop.quaternion.copy(shot.hoop.quaternion);
    hoop.scale.setScalar(MathUtils.lerp(1, shot.hoop.radius / this.setup.hoopRadius, leap));
    // Through a door the ring is drawn on what lies beyond the tear
    if (this.picture === "crossing") hoop.visible = false;
    cast.hoop.setPlain(drained);
    cast.hoop.setReach(MathUtils.lerp(1, FLAMES, leap));
    cast.sun.position.lerpVectors(before.sun.position, shot.sun, leap);
    GLASS.uGlassFlare.value = slam * FLARE;
    this.lit = leap * shot.fill;
    this.throwBall(leap, slam);
  }

  /** The print: the ball big over the net, and the ring drawn as a rim with one. */
  print(): void {
    this.act({ leap: 1, freeze: 1, slam: 1, still: true });
    this.setBall(this.shot.ball.print);
    this.fall.hide();
    // A net that hangs toward the lens would cover the picture: it is drawn shallow
    const toward = -this.setup.hoopNormal.clone().normalize().dot(this.vantage.forward);
    if (this.picture === "crossing") return;
    this.cast.hoop.setPrinted(true, MathUtils.lerp(1, 0.3, MathUtils.smoothstep(toward, 0.45, 0.85)));
  }

  /** Puts everything back where it was. */
  release(): void {
    if (!this.out) return;
    this.out = false;
    this.fall.hide();
    this.lit = 0;
    GLASS.uGlassFlare.value = 0;
    const { cast, before } = this;
    cast.hoop.group.visible = true;
    cast.hoop.setPrinted(false);
    cast.hoop.setPlain(false);
    cast.hoop.setReach(1);
    putBack(cast.figure.group, before.figure);
    putBack(cast.hoop.group, before.hoop);
    putBack(cast.sun, before.sun);
    putBack(cast.ball, before.ball);
    cast.figure.setPose(this.pose);
  }

  /** The ball: out of the player's hand to the top of the leap, and from there through the ring. */
  private throwBall(leap: number, slam: number): void {
    const { ball } = this.shot;
    const from = { at: this.before.ball.position, radius: this.before.ball.scale.x };
    const [a, b, t] = slam > 0 ? [ball.apex, ball.slam, slam] : [from, ball.apex, leap];
    const at = new Vector3().lerpVectors(a.at, b.at, t);
    const radius = MathUtils.lerp(a.radius, b.radius, t);
    this.setBall({ at, radius });
    const way = new Vector3().subVectors(ball.slam.at, ball.apex.at).normalize();
    // Once in, a ball falls the way the net hangs
    way.lerp(this.setup.hoopNormal, this.setup.hoopNormal.dot(way) > 0.3 ? slam : 0).normalize();
    this.fall.place(at, radius, way, slam);
  }

  private setBall({ at, radius }: BallPlace): void {
    const { ball } = this.cast;
    ball.position.copy(at);
    ball.quaternion.copy(this.shot.ballTurn);
    ball.scale.setScalar(radius);
  }
}

/** How far the show of a dunk is, each 0..1 and drawn on twos by whoever counts it. */
export interface HeroTime {
  /** The leap up to the ring. */
  leap: number;
  /** The whole freeze: the leap and the half second of stillness after it. */
  freeze: number;
  /** The ball going in. */
  slam: number;
  /** With reduced motion there is only the picture. */
  still: boolean;
  /** The colours are gone from the picture. */
  drained?: boolean;
}

/** Where a camera is, how it is turned, and its lens. */
export interface PerspectiveView {
  position: Vector3;
  quaternion: Quaternion;
  fov: number;
}

/** The flat layers of the print, seen from the eye of `shot`. */
function vantageOf(shot: HeroShot): Vantage {
  const right = new Vector3(1, 0, 0).applyQuaternion(shot.turn);
  const up = new Vector3(0, 1, 0).applyQuaternion(shot.turn);
  const forward = new Vector3(0, 0, -1).applyQuaternion(shot.turn);
  return {
    target: shot.eye.clone().addScaledVector(forward, shot.figureAway),
    right,
    up,
    forward,
    height: 2 * shot.figureAway * Math.tan((shot.fov * Math.PI) / 360),
    quaternion: shot.turn.clone(),
    eyeAway: shot.figureAway,
  };
}
