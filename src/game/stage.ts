import { type Object3D, Scene, Vector3 } from "three";
import { Planet, PLANET_PAINT } from "./render/bodies";
import { Figure } from "./render/figure";
import { FlameHoop, type SkyPaint, Sun } from "./render/fire";
import { mirror } from "./render/glass";
import { IdAllocator } from "./render/materials";
import { PLANET_INK } from "./render/palette";
import type { ShowCast } from "./show/hero-stage";
import type { ShowProps } from "./show/score-show";

export interface HoopPlacement {
  center: Vector3;
  normal: Vector3;
  radius: number;
  tube: number;
}

/** The one colour a planet is known by from afar. */
function planetInk(body: string): number {
  const inks: Record<string, unknown> = PLANET_INK;
  const ink = inks[body] as { tones?: readonly number[] } | undefined;
  return ink?.tones?.[3] ?? PLANET_INK.saturn.tones[3];
}

/**
 * The cast every mode of the game shares: the scene, the sun, the hoop of fire, the astronaut
 * and the ball in play.
 */
export class Stage {
  readonly scene = new Scene();
  readonly ids = new IdAllocator();
  readonly sun: Sun;
  readonly hoop: FlameHoop;
  readonly figure: Figure;
  readonly hoopPlacement: HoopPlacement;
  private readonly gaze = new Vector3();
  private ballBody = "";
  private ballPlanet: Planet | null = null;

  constructor(private readonly sunRadius: number, hoop: HoopPlacement) {
    this.hoopPlacement = hoop;
    this.sun = new Sun(sunRadius);
    this.scene.add(this.sun.group);
    this.hoop = new FlameHoop(this.ids, hoop.radius, hoop.tube);
    this.hoop.place(hoop.center, hoop.normal);
    this.scene.add(this.hoop.group);
    this.figure = new Figure(this.ids);
    this.scene.add(this.figure.group);
  }

  /** The ball in play, painted as the body it was plucked from. */
  ball(body: string): Planet {
    if (this.ballPlanet && this.ballBody === body) return this.ballPlanet;
    this.ballPlanet?.dispose();
    this.ballBody = body;
    this.ballPlanet = new Planet(this.ids, PLANET_PAINT[body] ?? PLANET_PAINT.saturn, "ball");
    this.scene.add(this.ballPlanet.group);
    return this.ballPlanet;
  }

  /** Sets what the visor mirrors: the sun, the hoop and `ball`; call before each picture. */
  mirror(ball: { group: Object3D; body: string } | null): void {
    this.figure.group.updateWorldMatrix(true, true);
    mirror({
      gaze: this.figure.gazeWorld(this.gaze),
      sun: { group: this.sun.group, radius: this.sunRadius },
      hoop: { group: this.hoop.group, radius: this.hoopPlacement.radius },
      ball: ball && { group: ball.group, paint: planetInk(ball.body) },
    });
  }

  /** Who acts out the picture of a dunk with `ball` as the ball. */
  cast(ball: Object3D): ShowCast {
    return { figure: this.figure, hoop: this.hoop, sun: this.sun.group, ball };
  }

  /** What a scoring print hides and replaces by flat layers. */
  showProps(): ShowProps {
    return { always: [this.sun.group, ...this.hoop.tongues], loud: [this.hoop.ring] };
  }

  /** Paints the sun and the hoop the way the ink pool has them, or the way home has them. */
  setInk(ink: boolean): void {
    this.setUniverse(ink ? "ink" : "home");
  }

  /** Paints the sun and the hoop the way a universe has them. */
  setUniverse(universe: SkyPaint): void {
    this.sun.setPaint(universe);
    this.hoop.setPaint(universe);
  }

  /** Advances everything that flickers on the animation beat. */
  setBeat(beat: number): void {
    this.sun.setBeat(beat);
    this.hoop.setBeat(beat);
    this.figure.setBeat(beat);
  }

  dispose(): void {
    this.ballPlanet?.dispose();
    this.figure.dispose();
    this.hoop.dispose();
    this.sun.dispose();
  }
}
