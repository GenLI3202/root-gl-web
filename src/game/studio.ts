import { Matrix4, PerspectiveCamera, Quaternion, Vector2, Vector3 } from "three";
import { LOOKS } from "./render/look";
import type { ComicPipeline } from "./render/pipeline";
import { POSES } from "./render/poses";
import { loadSuit } from "./render/wardrobe";
import { cruiseLookOf, printLookOf, type Universe } from "./play/universes";
import { planShow, type ShowKind, type ShowOptions } from "./show/plan";
import { ScoreShow, type ShowSetup, type TrailPoint } from "./show/score-show";
import { Stage } from "./stage";

/** Times inside the show that have a name, for stills. */
export type StudioMoment = "cruise" | "freeze" | "flatten" | "impact" | "print" | "tear" | "fly";

export interface StudioOptions {
  kind: ShowKind;
  /** Freezes the show at this moment or this many seconds in; undefined loops it. */
  at?: StudioMoment | number;
  show: ShowOptions;
  /** Which picture of a dunk; undefined takes them in turn. */
  take?: number;
  /** The universe it is played in; home when there is none. */
  universe?: Universe;
}

const HOOP = {
  center: new Vector3(Math.sin((35 * Math.PI) / 180), Math.cos((35 * Math.PI) / 180), 0).multiplyScalar(26),
  normal: new Vector3(Math.sin((35 * Math.PI) / 180), Math.cos((35 * Math.PI) / 180), 0),
  radius: 2.2,
  tube: 0.2,
};

function orientation(up: Vector3, facing: Vector3): Quaternion {
  const y = up.clone().normalize();
  const z = facing.clone().addScaledVector(y, -facing.dot(y)).normalize();
  const x = new Vector3().crossVectors(y, z);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, z));
}

/**
 * The studio: a posed astronaut, a ball and the hoop of fire, with no game attached. It plays
 * the scoring show in a loop or holds it at one moment, so the show can be judged and
 * photographed on its own.
 */
export class Studio {
  private readonly stage: Stage;
  private readonly show: ScoreShow;
  private readonly live = new PerspectiveCamera(55, 1, 0.1, 4000);
  private options: StudioOptions;
  private readonly setupBase: Omit<ShowSetup, "aspect" | "screen">;
  private readonly screen = new Vector2(1, 1);
  private clock = -0.8;
  private primed = false;
  private lastBeat = -1;

  constructor(private readonly pipeline: ComicPipeline, options: StudioOptions) {
    this.options = options;
    this.stage = new Stage(12, HOOP);
    this.stage.setUniverse(options.universe ?? "home");
    this.pipeline.subject = this.stage.figure.group;
    this.pipeline.sun = this.stage.sun.group;
    this.show = new ScoreShow(this.stage.scene, this.stage.ids, this.stage.showProps());
    void loadSuit().then((suit) => {
      if (!suit) return;
      this.stage.figure.dress(suit);
      this.show.dress(suit);
    });
    const n = HOOP.normal;
    const lateral = new Vector3(0, 0, 1);
    const ball = this.stage.ball("saturn");
    ball.group.scale.setScalar(0.38);
    ball.group.rotation.set(0.5, 0.2, 0.35);

    const figure = this.stage.figure;
    const trail: TrailPoint[] = [];
    const path: Vector3[] = [];
    let up: Vector3;
    let facing: Vector3;
    let pelvis: Vector3;
    if (options.kind === "boom") {
      // A dunk: rising toward the sun, right hand through the ring
      up = n.clone().multiplyScalar(-1);
      facing = lateral.clone().applyAxisAngle(n, 0.5);
      const pose = POSES.dunk();
      figure.setPose(pose);
      const q = orientation(up, facing);
      const hand = new Vector3(-0.24, 1.78, 0.38).applyQuaternion(q);
      pelvis = HOOP.center.clone().sub(hand).addScaledVector(n, 0.25);
      figure.group.quaternion.copy(q);
      ball.group.position.copy(HOOP.center).addScaledVector(n, -0.15);
      for (let i = 4; i >= 1; i--) {
        const back = pelvis.clone().addScaledVector(up, -1.5 * i).addScaledVector(facing, -1.3 * i);
        trail.push({ position: back.addScaledVector(lateral, 0.2 * i * i), quaternion: q.clone() });
      }
      path.push(pelvis.clone(), HOOP.center.clone());
      this.setupBase = this.baseSetup(options, "BOOM!", pelvis, up, facing, path, trail, pose);
    } else {
      // A jump shot from range: the figure far out, the ball arriving in the middle of the ring
      const away = n.clone().applyAxisAngle(lateral, 0.42).normalize();
      pelvis = HOOP.center.clone().addScaledVector(away, 48);
      facing = away.clone().multiplyScalar(-1);
      up = new Vector3().crossVectors(lateral, facing).normalize();
      const pose = POSES.release();
      figure.setPose(pose);
      const q = orientation(up, facing);
      figure.group.quaternion.copy(q);
      ball.group.position.copy(HOOP.center).addScaledVector(n, -0.1);
      const hand = pelvis.clone().addScaledVector(up, 1.6).addScaledVector(facing, 0.85);
      const control = hand.clone().lerp(HOOP.center, 0.5).addScaledVector(up, 9);
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const a = hand.clone().lerp(control, t);
        const b = control.clone().lerp(HOOP.center, t);
        path.push(a.lerp(b, t));
      }
      for (let i = 4; i >= 1; i--) {
        const back = pelvis.clone().addScaledVector(up, -0.9 * i).addScaledVector(facing, -1.6 * i);
        trail.push({ position: back, quaternion: q.clone() });
      }
      this.setupBase = this.baseSetup(options, "", pelvis, up, facing, path, trail, pose);
    }
    figure.group.position.copy(pelvis);
    figure.group.updateMatrixWorld(true);

    // The game's chase camera would be about here: behind and above the figure
    this.live.position.copy(pelvis).addScaledVector(facing, -7.5).addScaledVector(up, 2.4);
    this.live.up.copy(up);
    this.live.lookAt(pelvis.clone().addScaledVector(facing, 6).addScaledVector(up, 1.2));
  }

  resize(width: number, height: number): void {
    this.screen.set(width, height);
    this.live.aspect = width / height;
    this.live.updateProjectionMatrix();
    this.primed = false;
  }

  /** Holds the show at `at`, in the `take`th of its pictures: for photographs. */
  hold(at: StudioMoment | number, take?: number): void {
    if (take !== this.options.take) this.show.cancel();
    this.options = { ...this.options, at, take };
    this.primed = false;
  }

  /** Seconds into the show the picture is at; negative while cruising before it. */
  get time(): number {
    return this.clock;
  }

  frame(dt: number): void {
    const plan = planShow(this.options.kind, this.options.show);
    const tearStart = plan.phases.find((p) => p.name === "tear")?.start ?? 0;
    const at = this.options.at;
    let t: number;
    if (at === undefined) {
      this.clock += dt;
      if (this.clock > plan.total + 0.9) {
        this.clock = -0.8;
        this.show.cancel();
      }
      t = this.clock;
    } else {
      t = this.momentTime(at, plan.total, tearStart);
      this.clock = t;
    }

    if (t < 0 || at === "cruise") {
      this.stage.setBeat(Math.floor(performance.now() / 83));
      this.stage.sun.face(this.live);
      this.pipeline.render(this.stage.scene, this.live, LOOKS.cruise(), {
        seed: Math.floor(performance.now() / 83),
        impact: 0,
        focus: new Vector2(0.5, 0.5),
        misregAngle: 0.6,
      });
      return;
    }

    if (!this.show.active) {
      this.show.begin(this.currentSetup(), this.live);
      this.primed = false;
    }
    // A still inside the tear needs the panel captured first
    if (at !== undefined && t > tearStart && !this.primed) {
      this.renderShow(tearStart + 0.001, 0);
      this.primed = true;
    }
    this.renderShow(Math.min(t, plan.total - 0.0001), dt);
  }

  dispose(): void {
    this.show.dispose();
    this.stage.dispose();
  }

  private renderShow(t: number, dt: number): void {
    const result = this.show.update(t, dt, this.live);
    if (result.beat !== this.lastBeat) {
      this.lastBeat = result.beat;
      this.stage.setBeat(result.beat);
    }
    if (result.hold && this.options.at === undefined) return;
    this.stage.sun.face(result.camera);
    this.stage.mirror({ group: this.stage.ball("saturn").group, body: "saturn" });
    this.pipeline.render(this.stage.scene, result.camera, result.look, result.frame);
    if (result.capture) this.pipeline.capturePanel();
    if (result.panel) this.pipeline.drawPanel(result.panel);
  }

  private momentTime(at: StudioMoment | number, total: number, tearStart: number): number {
    if (typeof at === "number") return at;
    const plan = planShow(this.options.kind, this.options.show);
    const start = (name: string): number => plan.phases.find((p) => p.name === name)?.start ?? 0;
    switch (at) {
      case "cruise":
        return -1;
      case "freeze":
        return start("flatten") - 0.02;
      case "flatten":
        return start("impact") - 0.01;
      case "impact":
        return start("impact") + 0.01;
      case "print":
        return tearStart - 0.02;
      case "tear":
        return tearStart + (total - tearStart) * 0.29;
      case "fly":
        return tearStart + (total - tearStart) * 0.72;
    }
  }

  private currentSetup(): ShowSetup {
    return { ...this.setupBase, take: this.options.take, aspect: this.screen.x / this.screen.y, screen: this.screen.clone() };
  }

  private baseSetup(
    options: StudioOptions,
    word: string,
    pelvis: Vector3,
    up: Vector3,
    facing: Vector3,
    path: Vector3[],
    trail: TrailPoint[],
    pose: ShowSetup["pose"],
  ): Omit<ShowSetup, "aspect" | "screen"> {
    return {
      kind: options.kind,
      options: options.show,
      word,
      hoopCenter: HOOP.center.clone(),
      hoopNormal: HOOP.normal.clone(),
      hoopRadius: HOOP.radius,
      figurePos: pelvis.clone(),
      figureUp: up.clone(),
      figureFacing: facing.clone(),
      path,
      trail,
      pose,
      fromLook: cruiseLookOf(options.universe ?? "home") ?? LOOKS.cruise(),
      universe: options.universe,
      printLook: printLookOf(options.universe ?? "home") ?? undefined,
      cast: this.stage.cast(this.stage.ball("saturn").group),
    };
  }
}
