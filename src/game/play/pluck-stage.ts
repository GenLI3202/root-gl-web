/**
 * The first time a planet is plucked the picture cuts to the hand: the planet comes down its
 * orbit and shrinks into the palm, the fingers close, red bursts out between them and the orbit
 * breaks like a string. The world runs on under it; the camera hangs on the figure.
 */
import { Group, type Object3D, PerspectiveCamera, Quaternion, Vector2, Vector3 } from "three";
import type { Figure } from "../render/figure";
import { blendLook, type Look, LOOKS } from "../render/look";
import { OrbitString } from "../render/orbit-string";
import { PalmGlow } from "../render/palm-glow";
import type { FrameParams } from "../render/pipeline";
import type { FigurePose } from "../render/poses";
import {
  pluckBeat,
  type PluckLayout,
  pluckLayout,
  PLUCK_TIME,
  sizeAt,
  STRING_HAND,
  stringAt,
  wayAt,
} from "../show/pluck-layout";
import { intoFigure, stanceOf } from "../show/staging";

/** The picture to draw instead of the game's own. */
export interface PluckPicture {
  camera: PerspectiveCamera;
  look: Look;
  frame: FrameParams;
  /** True on the one frame the string breaks. */
  broke: boolean;
}

export class PluckStage {
  /** Draws the picture as it is at this second, for a photograph. Development only. */
  held: number | null = null;
  private readonly set = new Group();
  private readonly string = new OrbitString();
  private readonly glow = new PalmGlow();
  private readonly camera = new PerspectiveCamera(80, 1, 0.05, 4000);
  private readonly look: Look = LOOKS.cruise();
  private readonly frame: FrameParams = {
    seed: 0,
    impact: 0,
    focus: new Vector2(0.5, 0.5),
    misregAngle: 0.6,
    penReach: 0.62,
    key: { way: new Vector3(-0.35, 0.5, 0.8), share: 1 },
  };
  private t = -1;
  private readonly at = new Vector3();
  private readonly turn = new Quaternion();
  private readonly seen = new Set<number>();
  /** True when the last picture drawn stood on red. */
  red = false;

  constructor(scene: Object3D, private readonly figure: Figure) {
    this.set.add(this.string.group, this.glow.mesh);
    this.set.visible = false;
    scene.add(this.set);
  }

  get active(): boolean {
    return this.t >= 0;
  }

  /** Begins when `body` has not been plucked before in this visit; true when it does. */
  begin(body: number): boolean {
    if (this.seen.has(body)) return false;
    this.seen.add(body);
    this.t = 0;
    this.red = false;
    return true;
  }

  end(): void {
    this.t = -1;
    this.set.visible = false;
    this.glow.setGrowth(0, 0);
  }

  /**
   * The picture `dt` seconds on, or null once it is over. The figure and the planet are taken
   * from where the game has put them this frame.
   */
  next(dt: number, planet: Object3D, aspect: number): PluckPicture | null {
    if (!this.active) return null;
    const before = this.t;
    this.t = this.held ?? this.t + dt;
    if (this.t >= PLUCK_TIME.total) {
      this.end();
      return null;
    }
    const l = pluckLayout(aspect);
    const beat = pluckBeat(this.t);
    this.red = beat.bloom > 0.5;
    this.hang(l, aspect);
    this.figure.setPose(poseOf(l, beat.closed));
    this.placePlanet(l, beat.way, planet);
    this.string.draw({ at: (s, out) => stringAt(l, s, out), hand: STRING_HAND }, beat.since);
    this.placeGlow(l, beat.way, beat.bloom);
    this.set.visible = true;
    blendLook(LOOKS.cruise(), LOOKS.flat(), 0.45, this.look);
    this.look.nebula = 0;
    this.look.lineWidth = 2;
    this.look.lines = 0.5 * (1 - beat.bloom);
    this.look.fringe = 4;
    this.look.bloom = beat.bloom;
    this.frame.seed = Math.floor(this.t * 12);
    const broke = before < PLUCK_TIME.fly && this.t >= PLUCK_TIME.fly;
    return { camera: this.camera, look: this.look, frame: this.frame, broke };
  }

  dispose(): void {
    this.string.dispose();
    this.glow.dispose();
    this.set.removeFromParent();
  }

  /** Hangs the camera and the set on the figure, however it is turned. */
  private hang(l: PluckLayout, aspect: number): void {
    const { group } = this.figure;
    this.turn.copy(stanceOf(l.up, l.front)).invert().premultiply(group.quaternion);
    this.at.set(...l.pelvis).applyQuaternion(this.turn);
    this.camera.position.copy(group.position).sub(this.at);
    this.camera.quaternion.copy(this.turn);
    this.camera.fov = l.fov;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    this.set.position.copy(this.camera.position);
    this.set.quaternion.copy(this.turn);
  }

  private placePlanet(l: PluckLayout, way: number, planet: Object3D): void {
    wayAt(l, way, this.at).applyQuaternion(this.turn).add(this.camera.position);
    planet.position.copy(this.at);
    planet.scale.setScalar(sizeAt(l, way));
    this.at.project(this.camera);
    this.frame.focus.set(this.at.x * 0.5 + 0.5, this.at.y * 0.5 + 0.5);
  }

  private placeGlow(l: PluckLayout, way: number, bloom: number): void {
    const near = Math.max(0, way * 3 - 2);
    this.glow.setGrowth(near * (1 - bloom * 0.35), Math.floor(this.t * 12));
    // Behind the figure, and as much larger as it is further off
    wayAt(l, 1, this.glow.mesh.position);
    const back = (Math.abs(l.pelvis[2]) + 0.9) / Math.abs(this.glow.mesh.position.z);
    this.glow.mesh.position.multiplyScalar(back);
    this.glow.mesh.scale.setScalar(l.small * 9 * back);
  }
}

function poseOf(l: PluckLayout, closed: boolean): FigurePose {
  const { point, way } = intoFigure(l.pelvis, stanceOf(l.up, l.front));
  return {
    pelvis: new Vector3(),
    spine: new Vector3(0, 1, 0.05).normalize(),
    twist: l.twist,
    head: way(l.head),
    handL: point(l.handL),
    handR: point(l.wrist),
    elbowL: way([-0.5, -0.3, -0.8]),
    elbowR: way(l.elbowR),
    footL: point(l.footL),
    footR: point(l.footR),
    kneeL: way(l.kneeL),
    kneeR: way(l.kneeR),
    toeL: way(l.toeL),
    toeR: way(l.toeR),
    palmR: way(l.palm),
    graspL: "open",
    graspR: closed ? "grip" : "open",
    jet: 1.1,
  };
}
