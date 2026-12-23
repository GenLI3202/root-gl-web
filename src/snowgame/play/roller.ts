/** The snowball in the game: where it lies, what comes out of it, how it sounds and is drawn. */
import { SnowballMesh } from "../render/snowball";
import type { Item } from "../sim/course";
import type { Mountain } from "../sim/mountain";
import type { Ride, Tree } from "../sim/ride";
import { BALL, Snowball } from "../sim/snowball";
import type { Ears } from "./ears";
import type { Mountainside } from "./scene";

/** Radians between two dull thuds as it rolls */
const THUD = Math.PI;

export class Roller {
  ball: Snowball | null = null;
  private readonly mesh: SnowballMesh;
  private readonly ground = { y: 0, gx: 0, gz: 0 };
  private thuds = 0;

  constructor(
    private readonly view: Mountainside,
    private readonly mountain: Mountain,
    private readonly trees: (x: number, z: number) => readonly Tree[],
  ) {
    this.mesh = new SnowballMesh(view.shared);
    view.add(this.mesh.group);
  }

  begin(run: number): void {
    this.ball = run === BALL.run ? new Snowball(this.mountain) : null;
    this.thuds = 0;
  }

  rest(): void {
    this.ball = null;
    this.mesh.place(null, this.ground);
  }

  /** Rolls on; the coins that fly out of it when it bursts */
  step(dt: number, ride: Ride, ears: Ears): Item[] {
    const { ball, mountain, view } = this;
    if (!ball) return [];
    const event = ball.step(dt, ride, this.trees);
    const near = Math.max(0, 1 - Math.hypot(ride.x - ball.x, ride.z - ball.z) / 40);
    if (ball.part === "rolls" && Math.floor(ball.turned / THUD) > this.thuds) {
      this.thuds = Math.floor(ball.turned / THUD);
      ears.play("hoof", near * Math.min(1, ball.size));
      view.spray.puff(ball.x, ball.y - ball.size * 0.8, ball.z, 2);
    }
    if (event === "off") ears.play("land", 0.5);
    if (event !== "burst") return [];
    view.spray.puff(ball.x, ball.y, ball.z, Math.round(16 + 26 * ball.size));
    ears.play("burst", near);
    return ball.coins().map(({ x, z }) => ({
      kind: "coin",
      x,
      y: mountain.height(x, z) + 0.75,
      z,
      yaw: 0,
      taken: false,
    }));
  }

  /** The ball while it rolls */
  get ahead(): Snowball | null {
    return this.ball?.part === "rolls" ? this.ball : null;
  }

  show(): void {
    const { ball, mountain, ground } = this;
    this.mesh.place(ball, ball ? mountain.ground(ball.x, ball.z, ground) : ground);
  }
}
