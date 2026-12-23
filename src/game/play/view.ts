/**
 * The picture of play and what is drawn over it: where the figure, the ball, the planets and the
 * camera are each frame, the comic render, and the marks, lines and beacons of the interface.
 */
import { type Object3D, Quaternion, Vector3 } from "three";
import type { Look } from "../render/look";
import type { PoseName } from "../render/poses";
import { gravitySign } from "../sim/flight";
import { standsOnRings } from "../sim/ringcourt";
import { ballRadiusOf, BODIES, bodyPosition, DT } from "../sim/system";
import { BALL_MODE, type BallState, type Vec3 } from "../sim/types";
import { TUNING } from "../sim/world";
import { drawAim } from "./aim";
import { AimInset } from "./aim-inset";
import { echoAt } from "./alleyoop";
import { partUniverse } from "./across";
import { BallFinder } from "./ball-finder";
import { feedBeacons, hoopArrow } from "./beacons";
import type { GameParts, Moment } from "./context";
import { CourtStride } from "./court-stride";
import { apart, edgeFrame, type EdgeFrame } from "./edge";
import { handFree } from "./free-hand";
import type { HintKey } from "./hud";
import { hintOf } from "./hint";
import { followOf, placeAhead } from "./picture";
import { onScreen, type ScreenPoint } from "./screen";
import { LAKE } from "./sky";
import { type Target, targetOf } from "./target";
import { timedLabel } from "./timed";
import { insideTunnel } from "./tunnel-map";
import { BEAT_STEPS, cruiseLookOf, type Universe } from "./universes";

/** Steps after a pass out of the tunnel through a wall that a part may still be in the tube. */
const WALL_PASS_STEPS = 240;

const NO_TARGET: Target = { body: 0, arrow: null };
/** How far apart two arrows at the edge stand, in CSS pixels. */
const ARROW_GAP = 56;

/** What placing the world needs of the game that is not one of its parts. */
export interface ViewHost {
  /** Notes a pass through the torn-paper door or a wall of the tunnel since the last frame. */
  passDoor(): void;
  /** Puts the moving hoop where it is at simulation time `time`. */
  placeHoop(time: number): void;
}

/** Size the ball is drawn at: a planet shrinks into the palm in three steps, and grows back. */
export function drawnRadius(ball: Pick<BallState, "mode" | "body" | "clock">): number {
  if (ball.mode === BALL_MODE.orbit) return 1;
  const small = ballRadiusOf(ball.body);
  const big = BODIES[ball.body].radius;
  if (ball.mode === BALL_MODE.pull) {
    const u = ball.clock / TUNING.pullSteps;
    const k = u < 1 / 3 ? 0 : u < 2 / 3 ? 0.55 : 0.88;
    return big + (small - big) * k;
  }
  if (ball.mode === BALL_MODE.home) {
    const u = ball.clock / TUNING.homeSteps;
    return small + (big - small) * (Math.floor(u * 4) / 4);
  }
  return small;
}

/** The pose of the figure for the ball in `ball`, a wind-up running or not, and the thrust. */
export function poseOf(ball: Pick<BallState, "mode" | "clock">, charging: boolean, thrust: number): PoseName {
  if (ball.mode === BALL_MODE.pull) return "reach";
  if (ball.mode === BALL_MODE.held) return charging ? "windup" : "hold";
  if (ball.mode === BALL_MODE.flight && ball.clock < 70) return "release";
  return thrust > 0.1 ? "fly" : "hover";
}

export class PlayView {
  private beat = -1;
  private readonly inset: AimInset;
  private readonly finder: BallFinder;
  private readonly side = new Vector3();
  private readonly scratch = new Vector3();
  private readonly point: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly ghostPos: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly markPoint: ScreenPoint = { x: 0, y: 0, away: false };
  /** How the figure stands and runs on Saturn's rings. */
  private readonly stride = new CourtStride();
  private readonly courtTurn = new Quaternion();

  constructor(
    private readonly p: GameParts,
    private readonly now: Moment,
    private readonly host: ViewHost,
  ) {
    this.inset = new AimInset(p.stage.figure);
    this.finder = new BallFinder(p.stage.scene);
  }

  /** Puts the figure, the ball, the planets and the camera where the simulation has them. */
  place(dt: number): void {
    const { world, sky } = this.p;
    const now = this.now;
    this.host.passDoor();
    if (world.hoop.swing) this.host.placeHoop(world.time);
    const state = world.state;
    if (now.ghost) {
      const shown = echoAt(now.ghost, state.step, this.ghostPos);
      const standIn = now.phase !== "play" && now.activeShot?.oopAt;
      sky.setGhost(shown && !standIn ? this.ghostPos : null);
      if (state.step >= now.ghost.start + now.ghost.count) now.ghost = null;
    }
    const ball = state.ball;
    const ahead = now.timeScale > 0 ? this.p.clock.alpha * DT : 0;
    const p = state.player;
    placeAhead(state, ahead, now.playerAt, now.ballAt);
    // A bounce takes the ball from the hand to the orbit line and back
    if (ball.mode === BALL_MODE.held) this.p.skills.placeBall(now.ballAt);
    const ballBody = ball.mode === BALL_MODE.orbit ? 0 : ball.body;
    this.point.x = now.ballAt.x;
    this.point.y = now.ballAt.y;
    this.point.z = now.ballAt.z;
    sky.update(world.time + ahead, dt, ballBody, this.point, drawnRadius(ball));
    this.p.portal.update(dt);
    this.p.tunnel.update(dt);
    this.p.ringCourt.update(world.time + ahead);
    this.p.dance.update(world.time + ahead, this.p.rig.camera);
    now.onCourt = standsOnRings(p.p, world.time);
    if (this.p.tally.dipperDue && now.phase === "play") {
      this.p.tally.dipperDue = false;
      this.p.dipper.lightUp();
    }
    // Each star of the Dipper sounds as it lights: seven notes up the scale
    const star = this.p.dipper.update(dt);
    if (star >= 0) this.p.audio.pluck(star + 1);

    const held = ball.mode === BALL_MODE.held;
    if (now.phase === "play") {
      const base = poseOf(ball, this.p.controls.charging, now.thrust);
      // Near Saturn's rings the figure stands up from them, and runs on them with its jets off
      const worldDt = dt * Math.abs(now.timeScale);
      const court = this.stride.update(worldDt, p.p, p.v, world.time, now.aim, base, this.courtTurn);
      this.p.actor.update(
        dt,
        {
          position: now.playerAt,
          aim: now.aim,
          pose: court ?? base,
          thrust: court ? 0 : now.thrust,
          hand: held ? now.ballAt : null,
        },
        court ? this.courtTurn : undefined,
      );
    } else {
      // In the picture of an alley-oop the one at the hoop is the echo: the player a while ago
      this.p.stage.figure.group.position.copy(now.activeShot?.oopAt ?? now.playerAt);
    }
    const speed = Math.hypot(p.v.x, p.v.y, p.v.z);
    const follow = followOf(state, now.shot, now.ballAt, held ? this.p.skills.viewLean : null);
    this.p.rig.update(dt, now.playerAt, now.aim, follow.mode, follow.lean, speed);
    if (sky.echoCount > 0) sky.faceEchoes(this.p.rig.camera.position);
    sky.sets.update(dt, this.p.rig.camera.position);
    this.p.passage.update(dt, now.playerAt, this.p.rig.camera, this.p.screen.x / this.p.screen.y);
  }

  /** Renders the picture of play from the game's camera. */
  draw(dt = 0): void {
    const world = this.p.world;
    const now = this.now;
    now.dirty = false;
    this.tickBeat();
    // Gravity turned over: said once, and the scrapbook's sheet turns
    const sign = gravitySign(world.hoop, world.state.step);
    if (sign !== now.gravity) {
      now.gravity = sign;
      if (!now.rewinding) {
        this.p.hud.popWord("FLIP!", this.p.screen.x * 0.5, this.p.screen.y * 0.3);
        this.p.audio.swish();
      }
    }
    if (this.drawPluck(dt)) return;
    const v = world.state.player.v;
    const look = this.p.looks.compose(dt, {
      rewinding: now.rewinding,
      aiming: this.p.controls.charging || this.p.solver.solving !== null,
      slow: this.p.skills.slow,
      reduced: this.p.options.reduced,
      reduceFlashing: this.p.settings.reduceFlashing,
      speed: Math.hypot(v.x, v.y, v.z),
      echoes: this.p.sky.echoCount > 0,
      away: now.universe !== "home",
      flipped: sign < 0,
      timeScale: now.timeScale,
    });
    const frame = this.p.frameParams;
    frame.focus.set(0.5, 0.5);
    frame.seed = Math.floor(now.wall * 12);
    const { scale } = this.p.pipeline;
    this.p.sky.sets.follow(look, this.p.screen.y * scale, scale);
    this.p.stage.sun.face(this.p.rig.camera);
    this.p.stage.mirror(this.mirrored());
    this.p.pipeline.render(this.p.stage.scene, this.p.rig.camera, look, frame, this.acrossLook());
    // A second picture of who is aiming, while a throw is wound up in the game at home
    const calm = this.p.settings.reduceFlashing || this.p.options.reduced;
    const aiming = this.p.controls.charging && now.universe === "home" && !calm;
    this.inset.draw(dt, aiming, this.p.pipeline, this.p.stage.scene, this.p.screen);
  }

  /** Clears the way for a show: nothing let into the picture is left over from the aim. */
  clear(): void {
    this.inset.clear();
    this.finder.hide();
    this.p.hud.setBallRing(null);
  }

  dispose(): void {
    this.finder.dispose();
  }

  /** Keeps the ball in the air in sight, with its trail and its ring. */
  private followBall(): void {
    const { world, hud, screen } = this.p;
    const { shot, ballAt, rewinding } = this.now;
    const { ball, step } = world.state;
    if (!shot || ball.mode !== BALL_MODE.flight || rewinding) {
      this.finder.hide();
      hud.setBallRing(null);
      return;
    }
    hud.setBallRing(
      this.finder.update(shot, step, ballAt, drawnRadius(ball), this.p.rig.camera, screen, this.side),
    );
  }

  /** Draws the close picture of a pluck while there is one; false when the game's own is due. */
  private drawPluck(dt: number): boolean {
    const { pluck, stage, pipeline, screen } = this.p;
    if (!pluck.active) return false;
    const { body, mode } = this.p.world.state.ball;
    const planet = this.p.sky.planets[body - 1];
    const taken = this.p.controls.charging || this.p.solver.solving !== null || this.now.rewinding;
    const busy = taken || this.now.universe !== "home";
    const inHand = mode === BALL_MODE.pull || mode === BALL_MODE.held;
    if (!planet || busy || !inHand) {
      pluck.end();
    }
    const picture = planet ? pluck.next(dt, planet.group, screen.x / screen.y) : null;
    if (!picture) {
      // The game's own picture takes up the red it was cut from, and lets it fade
      if (pluck.red) this.p.looks.fromRed();
      // Back to what the figure was doing, without waiting for the beat
      stage.figure.setPose(this.p.actor.pose);
      return false;
    }
    if (picture.broke) {
      this.p.audio.pluck(body);
      this.p.hud.popWord("PLUCK!", screen.x * 0.74, screen.y * 0.2);
    }
    stage.sun.face(picture.camera);
    stage.mirror(this.mirrored());
    pipeline.render(stage.scene, picture.camera, picture.look, picture.frame);
    return true;
  }

  /** What the visor shows besides the sun and the hoop: the ball, or the planet within reach. */
  private mirrored(): { group: Object3D; body: string } | null {
    const body = this.p.world.state.ball.body || this.now.target;
    const planet = this.p.sky.planets[body - 1];
    return planet ? { group: planet.group, body: BODIES[body].id } : null;
  }

  /**
   * Half through a wall of the tunnel or the torn-paper door, the figure is redrawn limb by
   * limb: the parts already through are drawn the way of the universe beyond, the others the way
   * of the one being left. Marks those parts and returns their look; null when none is across.
   */
  private acrossLook(): Look | null {
    const now = this.now;
    const figure = this.p.stage.figure;
    const step = this.p.world.state.step;
    const pass = now.wallPass;
    const recent = pass && step >= pass.step && step - pass.step < WALL_PASS_STEPS;
    const cameFrom = recent ? pass.from : null;
    let other: Universe | "" = "";
    if (now.phase === "play") {
      this.p.tunnel.openNear(now.playerAt);
      figure.group.updateMatrixWorld(true);
      figure.markAcross((middle) => {
        const universe = partUniverse(middle, now.playerAt, now.universe, cameFrom);
        if (universe === now.universe) return false;
        other = universe;
        return true;
      });
    } else {
      figure.markAcross(null);
    }
    now.across = other;
    return other === "" ? null : this.p.looks.across(cruiseLookOf(other));
  }

  /** The figure is drawn on twos: twelve poses a second, eight in bullet time. */
  tickBeat(): void {
    const beat = Math.floor(this.now.wall * (this.p.skills.slow ? 8 : 12));
    if (beat === this.beat) return;
    this.beat = beat;
    this.p.stage.setBeat(beat);
  }

  /** Updates what is drawn over the picture: the planet's mark, the aim, the hint, the beacons. */
  updateInterface(): void {
    const { world, hud, skills, solver, controls, screen } = this.p;
    const now = this.now;
    const ball = world.state.ball;
    const camera = this.p.rig.camera;
    const frame = edgeFrame(screen.x, screen.y, hud.touch);
    hud.setHolding(ball.mode === BALL_MODE.held);
    this.followBall();
    hud.setTouchSkills(ball.mode === BALL_MODE.held, skills.nearString, skills.ink.total > 0.02);

    if (this.p.pluck.active) {
      // The close picture has the screen to itself
      now.target = 0;
      now.lineIn = false;
      hud.clearPlay();
      hud.setHint(null);
      this.p.sky.hidePrediction();
      return;
    }
    now.handFree = handFree(ball, now.shot?.counted === true) && !now.rewinding;
    this.markTarget(frame);

    // Nothing is aimed while the ball is bounced: the line of the throw and the ring stay away
    now.lineIn = drawAim(
      { world, sky: this.p.sky, hud, arrows: hud.arrows, frame, hoop: this.p.stage.hoop, camera, screen },
      {
        solving: solver.solving !== null,
        aiming: ball.mode === BALL_MODE.held && !now.rewinding && !this.p.rig.leaning,
        flying: ball.mode === BALL_MODE.flight && !now.rewinding,
        dunk: now.canDunk,
        charging: controls.charging,
        charge: controls.charge,
        inRing: solver.inRing,
        inZone: solver.inZone(controls.charge),
        assistFound: solver.found,
        assistAim: solver.aim,
        assistSpeed: solver.speed,
        zone: solver.zone,
        aim: this.p.stepInput.aim,
        onCourt: now.onCourt,
        ballRadius: drawnRadius(ball),
        wall: now.wall,
        shot: now.shot,
      },
    );
    hud.setHint(this.hint());
    skills.draw(camera, screen, ball.mode === BALL_MODE.held && !now.rewinding, controls.charging);

    const { portal, tunnel, dipper, dance, ringCourt, stage, timed } = this.p;
    feedBeacons(hud, { camera, screen, project: this.side }, {
      hoop: stage.hoopPlacement,
      orbiting: ball.mode === BALL_MODE.orbit,
      universe: now.universe,
      door: portal.center,
      tunnel: tunnel.center,
      inTunnel: insideTunnel(world.state.player.p),
      dipper: dipper.placement.center,
      dance: dance.placement.center,
      court: ringCourt.placement.center,
      starsLit: dipper.lit,
      starAt: (index, out) => dipper.starAt(index, out),
    });
    // The way back to the hoop, beside whatever else is pointed at
    const back = hoopArrow({ camera, screen, project: this.side }, stage.hoopPlacement.center, frame);
    const other = hud.arrows.at.aim ?? hud.arrows.at.planet ?? null;
    hud.arrows.set("hoop", back && apart(back, other, ARROW_GAP, frame), this.p.options.text.hoop);
    hud.setTimed(timedLabel(timed, now.timedNote > 0, now.timedBest, this.p.options.text), timed.running);
    hud.setBeat(now.universe === "pixel" ? world.state.step % BEAT_STEPS < 14 : null);
  }

  private hint(): HintKey | null {
    const { world, skills, solver } = this.p;
    const now = this.now;
    const ball = world.state.ball;
    return hintOf({
      rewinding: now.rewinding,
      ball: ball.mode,
      ballClock: ball.clock,
      free: now.handFree,
      nearLake: world.state.player.p.y > LAKE.y - 45,
      target: now.target > 0,
      targetAway: now.targetAway,
      wall: now.wall,
      charging: this.p.controls.charging,
      inRing: solver.inRing,
      dunk: now.canDunk,
      onCourt: now.onCourt,
      echo: now.ghost !== null,
      dribbling: skills.dribble.bouncing || skills.dribble.combo > 0,
      wantsString: skills.wantsString,
      nearString: skills.nearString,
      assistFound: solver.found,
      heldFor: now.heldFor,
      made: this.p.tally.score,
      dunks: this.p.tally.dunks,
      missed: now.shot !== null && !now.shot.scored,
      refused: skills.refused,
      solving: solver.solving !== null,
    });
  }

  /** Finds the planet a press plucks and rings it, or points at it when it is off screen. */
  private markTarget(frame: EdgeFrame): void {
    const { world, hud, screen } = this.p;
    const now = this.now;
    const camera = this.p.rig.camera;
    const { ball } = world.state;
    const view = { camera, screen, frame, player: now.playerAt };
    const out = ball.mode === BALL_MODE.orbit ? 0 : ball.body;
    const target = now.handFree ? targetOf(view, world.time, out) : NO_TARGET;
    now.target = target.body;
    now.targetAway = target.arrow !== null;
    const name = this.p.options.text.planets[target.body - 1] ?? "";
    hud.arrows.set("planet", target.arrow, name);
    if (target.body === 0 || target.arrow) {
      hud.setMark(null);
      return;
    }
    bodyPosition(target.body, world.time, this.point);
    const toward = this.scratch.set(this.point.x, this.point.y, this.point.z).sub(camera.position);
    const pixelsPerRadian = screen.y / (2 * Math.tan((camera.fov * Math.PI) / 360));
    const size = (BODIES[target.body].radius / toward.length()) * pixelsPerRadian * 2 + 18;
    const at = onScreen(camera, toward, screen, this.side, this.markPoint);
    hud.setMark({ x: at.x, y: at.y, size, name });
  }
}
