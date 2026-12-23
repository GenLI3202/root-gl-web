/** The white deer in the game: when it comes, what springs up in its tracks, how it is drawn. */
import { STAG } from "../body/stag";
import { DeerMesh } from "../render/deer";
import { Hooves } from "../render/hooves";
import type { Item } from "../sim/course";
import { DEER, Deer, comes } from "../sim/deer";
import type { Mountain } from "../sim/mountain";
import type { Ride } from "../sim/ride";
import type { Ears } from "./ears";
import type { Mountainside } from "./scene";

/** Snow it throws up where it lands: flakes on the piste, and in the deep snow of the wood */
const PUFF = [5, 11] as const;

export class Stag {
  deer: Deer | null = null;
  /** Somebody has ridden after it today: it is in the picture of the day */
  followed = false;
  readonly mesh: DeerMesh;
  readonly hooves: Hooves;
  private readonly ground = { y: 0, gx: 0, gz: 0 };
  private readonly shade = { y: 0, gx: 0, gz: 0 };

  constructor(
    private readonly view: Mountainside,
    private readonly mountain: Mountain,
    private readonly calm: boolean,
  ) {
    this.mesh = new DeerMesh(view.shared);
    this.hooves = new Hooves(view.shared, mountain);
    view.add(this.mesh.group);
    view.add(this.hooves.mesh);
  }

  /** A new day */
  reset(): void {
    this.rest();
    this.hooves.clear();
    this.hooves.mesh.visible = true;
    this.followed = false;
  }

  /** Not here now */
  rest(): void {
    this.deer = null;
    this.mesh.group.visible = false;
  }

  /** At the beginning of a run; true if it is on the mountain this evening */
  begin(run: number, met: number, roll = Math.random()): boolean {
    this.rest();
    if (!comes(run, met, roll)) return false;
    this.deer = new Deer(this.mountain, this.calm);
    return true;
  }

  /** Runs on; on the hidden way a coin springs up wherever its feet have touched the snow */
  step(dt: number, ride: Ride, ears: Ears): Item[] {
    const { deer, view, mountain } = this;
    if (!deer || deer.part === "gone") return [];
    const was = deer.part;
    deer.ahead = view.camera.aspect < 0.9 ? DEER.upright : DEER.ahead;
    deer.step(dt, ride);
    this.followed ||= deer.followed;
    const sprung: Item[] = [];
    for (const { x, z, yaw, beat, hidden } of deer.landed) {
      this.hooves.press(x, z, yaw);
      if (!beat) continue;
      const y = mountain.height(x, z);
      ears.play("hoof", Math.max(0, 1 - Math.hypot(ride.x - x, ride.z - z) / 45));
      view.spray.puff(x, y, z, PUFF[hidden ? 1 : 0]);
      // One coin a stride, where the first hind foot has been
      if (!hidden || sprung.length) continue;
      sprung.push({ kind: "coin", x, y: y + 0.75, z, yaw: 0, taken: false });
      view.spray.glitter(x, y + 0.7, z, 4);
    }
    if (deer.part !== was && (was === "off" || was === "leaps")) this.burst(deer);
    return sprung;
  }

  /** The snow flies where it leaves the ground for the leap, and where it comes down */
  private burst({ x, y, z }: Deer): void {
    for (const [dx, dz] of [[0, 0], [-0.9, 0.4], [0.9, -0.4]]) this.view.spray.puff(x + dx, y, z + dz, 16);
  }

  /** The deer while somebody rides after it, and while it looks back at them */
  get ahead(): Deer | null {
    return this.deer && ["runs", "looks"].includes(this.deer.part) ? this.deer : null;
  }

  /** It looks at the rider, or leaps over their way: a moment without words */
  get crossing(): boolean {
    return this.deer !== null && ["sees", "off", "leaps"].includes(this.deer.part);
  }

  /** The deer while it is worth turning one's head for */
  get sight(): Deer | null {
    const { deer } = this;
    const landed = deer?.part === "runs" && deer.t < 2.5;
    return this.crossing || landed || (deer && ["stands", "looks"].includes(deer.part)) ? deer : null;
  }

  /** How fast time goes: half as fast while it leaps, a little slower where it looks back */
  get pace(): number {
    return this.deer?.pace ?? 1;
  }

  /** How the snow lies from its feet to the far end of its long shadow */
  private fall({ x, z }: Deer): { y: number; gx: number; gz: number } {
    const { mountain, ground, shade } = this;
    const sun = this.view.shared.uSun.value;
    const flat = Math.hypot(sun.x, sun.z) || 1;
    const [dx, dz] = [-sun.x / flat, -sun.z / flat];
    const long = Math.min(9, (2.4 * flat) / Math.max(0.2, sun.y));
    const along = (mountain.height(x + dx * long, z + dz * long) - ground.y) / long;
    const across = (mountain.height(x - dz * 2, z + dx * 2) - mountain.height(x + dz * 2, z - dx * 2)) / 4;
    shade.y = ground.y;
    shade.gx = dx * along - dz * across;
    shade.gz = dz * along + dx * across;
    return shade;
  }

  show(time: number): void {
    const { deer, mountain, ground } = this;
    this.mesh.group.visible = deer !== null && deer.part !== "gone";
    if (!deer) return;
    mountain.ground(deer.x, deer.z, ground);
    this.mesh.place(deer, ground, time, STAG, this.fall(deer));
  }
}

