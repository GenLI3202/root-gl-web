/**
 * The eye behind the rider. It follows the way the rider goes, not where the board points, so the
 * board is seen turning: when its nose points straight away from the eye, the time has come to
 * change edges. It looks a little into the bend of the piste, and banks with the board as one does
 * oneself: more the faster it goes, most in a carve, into which it goes down with the rider. Off the
 * snow it stays below, so that one sees how high the jump goes.
 * Sideways it takes its time: the rider swings across the picture, not the mountain.
 */
import type { PerspectiveCamera } from "three";
import { Vector3 } from "three";
import type { Mountain } from "../sim/mountain";
import { wrap } from "../sim/ride";
import type { Ride } from "../sim/ride";

const EYE = {
  back: 4.35,
  tallBack: 4.95,
  high: 1.82,
  /** Upright what is said lies over the rider: from a little higher up there is room for it */
  tallHigh: 2.65,
  /** Further back and wider with speed, and in low over the snow */
  far: 1.35,
  drop: 0.35,
  /** In a carve so much nearer and lower, metres */
  near: 0.45,
  dives: 0.4,
  /** How quickly it follows up and down, per second: on the snow, and off it */
  rises: 12,
  flies: 2.6,
  /** Springing up out of a turn, or off the snow, the picture widens for a moment, degrees */
  kick: 6,
  lens: 60,
  wide: 15,
  tallLens: 74,
  tallWide: 9,
  /** How far it banks with the board, radians: on a full edge at speed, and in a carve; how quickly */
  bank: [0.05, 0.17],
  banks: 4.5,
  /** How far ahead on the piste it looks, metres, and how much that counts */
  ahead: 20,
  bend: 0.42,
  /** How quickly it swings round, per second */
  swing: 3.1,
  low: 1.45,
  /** It sees the body, so high over the board, past whatever rises between: looked for in so many
   *  places on the way, with so much room over the snow there, and never raised by more */
  body: 0.05,
  looks: 8,
  room: 0.1,
  raise: 4,
  /** Somebody who lies there reaches so much further from it, and is looked at from higher up */
  long: 1.2,
  above: 0.2,
  /** How quickly it follows sideways, per second, and how many metres it may lag */
  drift: 2.1,
  lag: 2.1,
  tallLag: 0.7,
  /** Something worth seeing stays within this share of the picture's half width; it turns its head
   *  so far for that, radians, and never so far that the rider would leave it */
  within: 0.6,
  glance: 0.32,
  keeps: 0.95,
} as const;

const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));

export class ChaseCamera {
  private yaw = 0;
  private way = 0;
  private speed = 0;
  private y = 0;
  private lens = 0;
  private dip = 0;
  private shaken = 0;
  private banked = 0;
  private ready = false;
  private readonly at = new Vector3();
  /** How far the eye still lags behind to the side: positive when the rider is on the right */
  private aside = 0;
  /** Metres to the right that the eye should stand beside the rider, and where it stands now */
  lean = 0;
  /** Something worth turning one's head for */
  glance: { x: number; z: number } | null = null;
  private turned = 0;
  private leaned = 0;
  private lastX = 0;
  private lastZ = 0;

  constructor(
    readonly camera: PerspectiveCamera,
    private readonly mountain: Mountain,
    private readonly calm: boolean,
  ) {}

  cut(): void {
    this.ready = false;
  }

  bump(hard: number): void {
    if (!this.calm) this.shaken = Math.min(1, this.shaken + hard);
  }

  /** How far it has to turn its head, to the right, to have in the picture what is worth seeing */
  private toward(): number {
    if (!this.glance || this.calm) return 0;
    const { position, aspect, fov } = this.camera;
    const [dx, dz] = [this.glance.x - position.x, this.glance.z - position.z];
    const off = wrap(Math.atan2(dx, -dz) - this.yaw);
    const half = Math.atan(Math.tan((fov * Math.PI) / 360) * aspect);
    const most = Math.min(EYE.glance, half * EYE.keeps);
    return clamp(Math.sign(off) * Math.max(0, Math.abs(off) - half * EYE.within), -most, most);
  }

  /** How high it has to stand at a place to see over the snow between itself and a body */
  private over(x: number, body: number, z: number, ex: number, ez: number, room: number): number {
    let high = -Infinity;
    for (let i = 1; i <= EYE.looks; i++) {
      const u = i / EYE.looks;
      const snow = this.mountain.height(x + (ex - x) * u, z + (ez - z) * u) + room;
      high = Math.max(high, body + (snow - body) / u);
    }
    return high;
  }

  update(ride: Ride, x: number, y: number, z: number, dt: number): void {
    const ease = (rate: number): number => (this.ready ? 1 - Math.exp(-dt * rate) : 1);
    const lying = ride.mode === "fall" || ride.mode === "rise";
    const pace = lying ? Math.min(ride.speed, this.speed) : ride.speed;
    this.speed += (pace - this.speed) * ease(2.4);
    const piste = this.mountain.piste(x, z);
    // Where the piste goes from here
    const next = this.mountain.piste(
      x + Math.sin(piste.yaw) * EYE.ahead,
      z - Math.cos(piste.yaw) * EYE.ahead,
    );
    const down = piste.yaw + wrap(next.yaw - piste.yaw) * 0.7;
    // At a fork the nearest piste changes from one step to the next: turn over gently
    this.way = this.ready ? this.way + wrap(down - this.way) * ease(2.2) : down;
    const way = this.way;
    const go = ride.speed > 1.2 && !lying ? ride.course : way;
    // Standing or drifting across, it looks down the hill; the faster, the more along the path
    const trust = clamp((this.speed - 2) / 8, 0, 1) * 0.5;
    const want = way + clamp(wrap(go - way), -1.25, 1.25) * (trust * (1 - EYE.bend) + 0.08);
    this.yaw = this.ready ? this.yaw + wrap(want - this.yaw) * ease(EYE.swing) : want;
    this.turned = this.ready ? this.turned + (this.toward() - this.turned) * ease(3) : 0;

    const fast = clamp((this.speed - 5) / 13, 0, 1);
    const { cut = 0, rise = 0 } = ride.stance ?? {};
    const dives = this.calm ? 0 : cut * fast;
    const tall = this.camera.aspect < 0.9;
    const back = (tall ? EYE.tallBack : EYE.back) + EYE.far * fast - (tall ? 0 : EYE.near * dives);
    const sin = Math.sin(this.yaw);
    const cos = -Math.cos(this.yaw);
    if (this.ready) this.aside += (x - this.lastX) * -cos + (z - this.lastZ) * sin;
    else this.aside = 0;
    this.lastX = x;
    this.lastZ = z;
    const lag = tall ? EYE.tallLag : EYE.lag;
    this.aside -= this.aside * ease(EYE.drift * (1 + (this.aside / lag) ** 2));
    this.aside = clamp(this.aside, -lag, lag);
    this.leaned = this.ready ? this.leaned + (this.lean * (tall ? 0.45 : 1) - this.leaned) * ease(1.5) : 0;
    // The place the eye follows: beside the rider, on the way they mostly go
    const beside = this.aside - this.leaned;
    const fx = x + cos * beside;
    const fz = z - sin * beside;
    const flies = ride.mode === "air" && ride.jumped && !this.calm;
    this.y = this.ready ? this.y + (y - this.y) * ease(flies ? EYE.flies : EYE.rises) : y;
    const ex = fx - sin * back;
    const ez = fz - cos * back;
    const under = this.mountain.height(ex, ez);
    const usual = Math.max(this.y + (tall ? EYE.tallHigh : EYE.high) - EYE.drop * fast - EYE.dives * dives, under + EYE.low);
    let clear = this.over(x, y + EYE.body, z, ex, ez, EYE.room);
    if (lying) {
      const [hx, hz] = [x + sin * EYE.long, z + cos * EYE.long];
      const head = this.mountain.height(hx, hz) + EYE.body;
      clear = Math.max(clear, this.over(hx, head, hz, ex, ez, EYE.above));
    }
    const ey = Math.max(usual, Math.min(usual + EYE.raise, clear));
    this.dip += (ey - this.dip) * ease(9);
    if (!this.ready) this.dip = ey;
    this.shaken *= Math.exp(-dt * 6);
    const jolt = this.shaken * 0.12 * Math.sin(ride.time * 60);
    this.camera.position.set(ex, this.dip + jolt, ez);

    // Look past the rider, down the hill; from higher up nearer to them, or they would sink out of
    // the picture
    const up = clamp((this.dip - usual) / EYE.raise, 0, 1);
    const reach = (7 + 5 * fast) * (1 - 0.7 * up);
    const lx = fx + sin * reach;
    const lz = fz + cos * reach;
    const ahead = this.mountain.height(lx, lz);
    const ly = 0.5 * (this.y + 0.75) + 0.5 * (ahead + 1.1);
    // Its head turns, it stays where it is
    this.at.x = ex + (lx - ex) * Math.cos(this.turned) - (lz - ez) * Math.sin(this.turned);
    this.at.z = ez + (lx - ex) * Math.sin(this.turned) + (lz - ez) * Math.cos(this.turned);
    this.at.y = this.ready ? this.at.y + (ly - this.at.y) * ease(8) : ly;
    const level = lying || ride.mode === "air";
    const [some, much] = EYE.bank;
    const lean = this.calm || level ? 0 : ride.edge * fast * (some * 0.5 + (much - some * 0.5) * cut);
    this.banked = this.ready ? this.banked + (lean - this.banked) * ease(EYE.banks) : 0;
    // Its own up leans to the side the board turns to
    this.camera.up.set(-cos * Math.sin(this.banked), Math.cos(this.banked), sin * Math.sin(this.banked));
    this.camera.lookAt(this.at);
    this.camera.up.set(0, 1, 0);

    const lens = (tall ? EYE.tallLens : EYE.lens) + (this.calm ? 0 : (tall ? EYE.tallWide : EYE.wide) * fast + EYE.kick * Math.max(rise, flies ? 1 - Math.min(1, ride.t / 0.5) : 0));
    this.lens = this.ready ? this.lens + (lens - this.lens) * ease(2.5) : lens;
    if (Math.abs(this.camera.fov - this.lens) > 0.01) {
      this.camera.fov = this.lens;
      this.camera.updateProjectionMatrix();
    }
    this.camera.updateMatrixWorld();
    this.ready = true;
  }
}
