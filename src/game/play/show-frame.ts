/**
 * The scoring show as the game plays it: begun as a throw is about to go in, then a frame at a
 * time, with the world stepping on at the show's own speed until the print is on the page.
 */
import { panelCanvas } from "../page/compose";
import type { PanelInfo } from "../page/layout";
import type { ShowKind, ShowOptions } from "../show/plan";
import { BODIES, DT } from "../sim/system";
import type { GameParts, Moment } from "./context";
import type { Shot } from "./shot";
import { type HoopPlacement, showSetupOf } from "./show-setup";
import { insideTunnel } from "./tunnel-map";
import type { Universe } from "./universes";

/** What the show needs of the game that is not one of its parts. */
export interface ShowHost {
  /** Puts the world where the simulation has it; the game's own camera keeps following. */
  placeWorld(dt: number): void;
  /** Answers what the last step of the simulation set off: sounds, words, baskets. */
  afterStep(): void;
  /** Where the hoop a throw is for stands when the ball meets it. */
  hoopOf(shot: Shot): HoopPlacement;
  /** Puts the moving hoop where it is at simulation time `time`. */
  placeHoop(time: number): void;
  /** Opens the page of the round. */
  openPage(): void;
}

/** What the panel of `shot` says on the page, for a basket with ball `body` in `universe`. */
export function panelInfoOf(shot: Shot, body: number, universe: Universe): PanelInfo {
  const from = shot.points;
  const at = shot.crossAt;
  return {
    kind: shot.kind === "boom" ? "dunk" : "swish",
    beyond: shot.place?.universe != null,
    distance: Math.hypot(from[0] - at.x, from[1] - at.y, from[2] - at.z),
    body,
    solver: shot.solver ?? undefined,
    place: shot.place?.caption ?? undefined,
    three: shot.three,
    universe: shot.place?.universe ?? universe,
  };
}

export class ShowFrame {
  private t = 0;
  private beat = -1;
  /** The kinds of show seen once already: seen again, they are short. */
  private readonly seen: Record<ShowKind, boolean> = { boom: false, swish: false };

  constructor(
    private readonly p: GameParts,
    private readonly now: Moment,
    private readonly host: ShowHost,
  ) {}

  /** How a show of `kind` plays: softer with less flashing or motion, short when seen before. */
  options(kind: ShowKind): ShowOptions {
    return {
      reducedFlash: this.p.settings.reduceFlashing,
      reducedMotion: this.p.options.reduced,
      short: this.seen[kind],
    };
  }

  begin(shot: Shot): void {
    const { stage, actor, hud } = this.p;
    // The one who puts an alley-oop in is the echo: the picture is of the player standing there
    if (shot.oopAt) stage.figure.group.position.copy(shot.oopAt);
    // A hoop that moves is shown where the ball will meet it
    if (!shot.place?.universe) this.host.placeHoop(shot.crossStep * DT);
    const ball = this.p.sky.planets[this.p.world.state.ball.body - 1]?.group;
    const setup = showSetupOf(shot, {
      options: this.options(shot.kind),
      hoop: this.host.hoopOf(shot),
      figure: {
        figurePos: stage.figure.group.position.clone(),
        figureUp: actor.up.clone(),
        figureFacing: actor.facing.clone(),
        trail: actor.trail,
        pose: actor.snapshot(),
      },
      ballAt: this.now.ballAt,
      aspect: this.p.screen.x / this.p.screen.y,
      look: this.p.looks.shown,
      screen: this.p.screen,
      universe: this.now.universe,
      room: insideTunnel(stage.figure.group.position) ? this.p.tunnel.room : undefined,
      cast: ball ? stage.cast(ball) : undefined,
      beyond: this.p.beyond,
    });
    this.p.sky.hidePrediction();
    hud.clearPlay();
    hud.setHint(null);
    this.p.sky.setStaged(shot.kind === "boom");
    this.p.show.begin(setup, this.p.rig.camera);
    this.now.activeShot = shot;
    this.now.phase = "show";
    this.t = 0;
    this.beat = -1;
  }

  frame(dt: number): void {
    const { world, pipeline, stage } = this.p;
    this.t += dt;
    // The game's own camera keeps working: the show hands the view back to it at the end
    this.host.placeWorld(dt);
    const f = this.p.show.update(this.t, dt, this.p.rig.camera);
    this.now.timeScale = f.timeScale;
    const input = this.p.stepInput;
    input.thrust.x = 0;
    input.thrust.y = 0;
    input.thrust.z = 0;
    input.boost = false;
    input.brake = true;
    input.pluck = 0;
    input.shootSpeed = 0;
    input.recall = false;
    const steps = this.p.clock.advance(dt, f.timeScale);
    for (let i = 0; i < steps; i++) {
      this.p.events.length = 0;
      world.step(input, this.p.events);
      this.host.afterStep();
    }
    this.now.thrust = 0;
    this.p.audio.update(0, f.timeScale);
    if (f.hangs) this.p.audio.breath();
    if (f.beat !== this.beat) {
      this.beat = f.beat;
      stage.setBeat(f.beat);
    }
    if (!f.hold) {
      stage.sun.face(f.camera);
      const { body } = world.state.ball;
      const ball = this.p.sky.planets[body - 1];
      stage.mirror(ball ? { group: ball.group, body: BODIES[body].id } : null);
      pipeline.render(stage.scene, f.camera, f.look, f.frame);
      if (f.capture) {
        pipeline.capturePanel();
        this.keepPanel();
        // The print is taken: the sky is whole again when the view goes back to the game
        this.p.sky.setStaged(false);
      }
      if (f.panel) pipeline.drawPanel(f.panel);
    }
    if (f.done) {
      this.p.sky.setStaged(false);
      const shot = this.now.activeShot;
      if (shot) {
        shot.shown = true;
        this.seen[shot.kind] = true;
      }
      this.now.activeShot = null;
      if (!shot?.kept) this.p.tally.panels += 1;
      this.now.phase = "play";
      this.p.looks.settle();
      // The page has its eighth panel: it is shown, full
      if (this.p.desk.takeFull()) this.host.openPage();
    }
  }

  /** The print that was just captured joins the page of the round. */
  private keepPanel(): void {
    const shot = this.now.activeShot;
    if (!shot || shot.kept) return;
    const pixels = this.p.pipeline.readPanel();
    shot.panel = panelCanvas(pixels.data, pixels.width, pixels.height);
    this.p.desk.add(shot.panel, panelInfoOf(shot, this.p.world.state.ball.body, this.now.universe));
  }
}
