/**
 * The way back to the valley: a round with a made shot first shows its last ball rising to the
 * lake overhead; then the page of the round is kept and the valley loads.
 */
import { Quaternion, Vector2, Vector3 } from "three";
import { FallLines } from "../render/fall-lines";
import { blendLook, cloneLook, type Look, LOOKS } from "../render/look";
import type { FrameParams } from "../render/pipeline";
import { blendPose, clonePose, type FigurePose, POSES } from "../render/poses";
import { ballRadiusOf, BODIES } from "../sim/system";
import type { Vec3 } from "../sim/types";
import type { GameParts, Moment, Phase } from "./context";
import { cruiseLookOf } from "./universes";

/** What the way home needs of the game that is not one of its parts. */
export interface WayHomeHost {
  /** Takes the pause off. */
  resume(): void;
  /** Writes the game's state on the page. */
  publish(): void;
}

/**
 * How the way home goes from `phase`: not at all when it is already under way, straight with
 * reduced motion, from anywhere but play, or with nothing made; with the farewell shot otherwise.
 */
export function wayHomeOf(phase: Phase, lastMade: number, reduced: boolean): "none" | "direct" | "shot" {
  if (phase === "farewell" || phase === "leaving") return "none";
  if (phase !== "play" || lastMade === 0 || reduced) return "direct";
  return "shot";
}

/** The ball grows back into planet `body` on its way up, so it can still be seen at the water. */
export function risingRadius(body: number, progress: number): number {
  const small = ballRadiusOf(body);
  return small + (BODIES[body].radius - small) * progress;
}

export class WayHome {
  private readonly point: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly lines = new FallLines();
  private readonly turn = new Quaternion();
  private readonly projected = new Vector3();
  private pose: FigurePose = POSES.hover();
  private readonly drawn: FigurePose = POSES.hover();
  private readonly send: FigurePose = POSES.send();
  private look: Look = LOOKS.cruise();
  private readonly shown: Look = LOOKS.cruise();
  private readonly picture: FrameParams = {
    seed: 0,
    impact: 0,
    focus: new Vector2(0.5, 0.5),
    misregAngle: 0.6,
    // Lit from the lake overhead
    key: { way: new Vector3(-0.3, 0.7, 0.62), share: 0 },
  };

  constructor(
    private readonly p: GameParts,
    private readonly now: Moment,
    private readonly host: WayHomeHost,
  ) {}

  /** The visitor asked for the valley. */
  go(): void {
    const how = wayHomeOf(this.now.phase, this.p.tally.lastMade, this.p.options.reduced);
    if (how === "none") return;
    if (how === "direct") {
      this.leave();
      return;
    }
    this.p.input.release();
    document.exitPointerLock?.();
    // Asked for while paused: the pause panel must not lie over the shot
    if (this.now.paused) this.host.resume();
    this.now.phase = "farewell";
    const { rig, stage, screen, audio, actor } = this.p;
    const { position, quaternion, fov } = rig.camera;
    this.p.farewell.start(this.now.playerAt, this.now.aim, { position, quaternion, fov }, screen.x / screen.y);
    this.turn.copy(stage.figure.group.quaternion);
    this.pose = clonePose(actor.pose);
    this.look = cloneLook(cruiseLookOf(this.now.universe) ?? LOOKS.cruise());
    stage.scene.add(this.lines.mesh);
    this.p.sky.hidePrediction();
    audio.update(0, 1);
    audio.shoot(0.6);
  }

  /** One frame of the farewell shot; at its end the game leaves. */
  frame(dt: number): void {
    const { farewell: shot, world, rig, stage } = this.p;
    const over = shot.update(dt);
    const body = this.p.tally.lastMade;
    this.point.x = shot.ball.x;
    this.point.y = shot.ball.y;
    this.point.z = shot.ball.z;
    this.p.sky.update(world.time, dt, body, this.point, risingRadius(body, shot.progress));
    this.p.portal.update(dt);
    this.p.tunnel.update(dt);
    this.p.ringCourt.update(world.time);
    this.p.dance.update(world.time, rig.camera);
    rig.camera.position.copy(shot.cameraPosition);
    rig.camera.quaternion.copy(shot.cameraTurn);
    rig.camera.fov = shot.cameraFov;
    rig.camera.updateProjectionMatrix();
    rig.camera.updateMatrixWorld();
    stage.figure.group.quaternion.slerpQuaternions(this.turn, shot.stance, shot.raised);
    // On twos, as everything the figure does
    const beat = Math.floor(this.now.wall * 12);
    if (beat !== this.picture.seed) {
      this.picture.seed = beat;
      stage.setBeat(beat);
      stage.figure.setPose(blendPose(this.pose, this.send, shot.raised, this.drawn));
    }
    // It grows into the hand as the shot begins
    const radius = risingRadius(body, shot.progress) * Math.min(1, 0.15 + shot.raised * 4);
    this.p.sky.planets[body - 1]?.group.scale.setScalar(radius);
    this.lines.place(shot.ball, radius, shot.up, Math.min(1, shot.progress * 14), true);
    this.draw(body);
    if (over) this.leave();
  }

  /** The picture of the shot: speed lines away from the lake, light from its water. */
  private draw(body: number): void {
    const { farewell: shot, rig, stage, pipeline, sky } = this.p;
    blendLook(this.look, this.look, 0, this.shown);
    const rush = Math.min(1, shot.progress * 3);
    this.shown.lines = Math.max(this.shown.lines, 0.75 * rush);
    this.shown.misreg += 1.2 * rush;
    this.projected.copy(sky.lake.position).project(rig.camera);
    this.picture.focus.set(this.projected.x * 0.5 + 0.5, this.projected.y * 0.5 + 0.5);
    if (this.picture.key) this.picture.key.share = 0.75 * shot.raised;
    stage.sun.face(rig.camera);
    const planet = sky.planets[body - 1];
    stage.mirror(planet ? { group: planet.group, body: BODIES[body].id } : null);
    pipeline.render(stage.scene, rig.camera, this.shown, this.picture);
  }

  dispose(): void {
    this.lines.dispose();
  }

  /** Keeps the page of the round and goes to the valley; the way out does not wait long. */
  leave(): void {
    this.now.phase = "leaving";
    this.host.publish();
    this.p.audio.setEnabled(false);
    const { exit, leave } = this.p.options;
    const go = leave ?? ((): void => window.location.assign(exit));
    const timer = window.setTimeout(go, 700);
    void this.p.desk
      .keep()
      .catch(() => undefined)
      .then(() => {
        window.clearTimeout(timer);
        go();
      });
  }
}
