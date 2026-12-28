/**
 * The ride with keys that move the body, and nothing but the body. Steering tips the board onto an
 * edge, low presses that edge in, across puts the board over the way, and letting go of low springs
 * up. No key does a move: a carve is a turn pressed in until nothing slides any more, a giant slalom
 * is carves sprung from one into the next, a drift is steering with the board across.
 *
 * The snow is the same as under `Ride`, and so are its rules for changing edges and for falling.
 */
import { airLeft } from "./air";
import { FEEL } from "./feel";
import { ICE, iceLeft } from "./ice";
import type { Mountain } from "./mountain";
import { Ride, wrap } from "./ride";
import type { Controls, RideOptions, Side, Stance } from "./riding";
import { AIR, RIDE, STEP } from "./tuning";

const DEG = Math.PI / 180;
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
const smooth = (lo: number, hi: number, x: number): number => {
  const t = clamp((x - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
};
const toward = (from: number, to: number, by: number): number =>
  from < to ? Math.min(to, from + by) : Math.max(to, from - by);

/** What the keys ask of the body: `crouch` is the board put across, `low` the knees and the edge */
export interface Limbs extends Controls {
  /** 0 or 1 */
  low: number;
}

/** What has been ridden, each told once as it is done */
export type Did = "carve" | "slalom" | "ollie" | "half" | "leaf" | "drift" | "switch";

/** Everything a rider can do is there from the first metre on */
export const ALL = { save: true, rise: true, toe: true, across: true, ice: true } as const satisfies RideOptions;

export class StanceRide extends Ride {
  override readonly stance: Stance = { cut: 0, across: 0, low: 0, rise: 0 };
  readonly did: Did[] = [];
  /** Carves sprung from one into the next, in a row */
  chain = 0;
  /** Seconds that low has been held on the snow, and steered meanwhile; this press has done its work */
  private held = false;
  private pressed = 0;
  private steers = 0;
  private spent = false;
  /** Seconds left in which the spring out of a turn carries into the next */
  private spring = 0;
  private sprung = false;
  /** Seconds this edge has cut all the way; it has been told */
  private cuts = 0;
  private told = false;
  /** The edge the board is put across on, while it is */
  private braced: Side | 0 = 0;
  private drifts = 0;
  private leafs = 0;
  private other = 0;
  /** An arrow held since long before the jump does not turn one round: which one, and for how long
   *  the one that is down has been */
  private wasHeld = 0;
  private arrow = { side: 0, since: 0 };
  /** Something to get over lies right ahead: letting go jumps, whatever else one is doing */
  leaps = false;
  /** Across is asked for now */
  private puts = false;
  private leapt = 0;

  constructor(mountain: Mountain, options: RideOptions = {}) {
    super(mountain, { ...ALL, ...options });
  }

  /** The bend is round, and the edge still bites: now up, and over onto the other one */
  get linkable(): boolean {
    return this.held && this.stance.cut > 0.5 && this.side * this.heading > FEEL.link.round * DEG;
  }

  /** What staying low has brought so far, 0 … 1: in a turn how deep the edge bites, going straight how high
   *  one would jump */
  get pressure(): number {
    if (!this.held || this.mode !== "ride") return 0;
    return this.steers > FEEL.low.turned ? this.stance.cut : smooth(0, FEEL.jump.full, this.pressed);
  }

  /** Seconds left in which the other edge still belongs to the turn just left */
  get springing(): number {
    return this.held ? 0 : this.spring;
  }

  override put(x: number, z: number, speed = 0): void {
    super.put(x, z, speed);
    this.rest();
  }

  /** Goes on from where another ride is just now, bent as deep as that one if it is of the same kind */
  override follow(other: Ride): void {
    const { did, arrow } = this;
    super.follow(other);
    Object.assign(this, { did, arrow });
    if (!(other instanceof StanceRide)) {
      this.rest();
      return;
    }
    Object.assign(this.stance, other.stance);
    Object.assign(arrow, other.arrow);
    did.length = 0;
  }

  /** Low, or with the board across, nobody is standing up into the wind */
  override get idle(): number {
    return this.stance.low > 0 || this.braced !== 0 ? 0 : super.idle;
  }

  /** Nothing pressed, nothing begun */
  private rest(): void {
    Object.assign(this.stance, { cut: 0, across: 0, low: 0, rise: 0 });
    [this.held, this.spent, this.sprung, this.told] = [false, false, false, false];
    [this.pressed, this.steers, this.spring, this.cuts, this.braced] = [0, 0, 0, 0, 0];
    [this.drifts, this.leafs, this.other, this.chain] = [0, 0, 0, 0];
    Object.assign(this.arrow, { side: 0, since: 0 });
    this.did.length = 0;
    this.crouch = 0;
  }

  /** The hands were taken away: what they held is over, and that is no letting go */
  forget(): void {
    [this.held, this.spent, this.pressed, this.steers] = [false, false, 0, 0];
  }

  override step(controls: Limbs): void {
    const { stance } = this;
    const low = controls.low > 0.5;
    this.takes(controls.steer);
    if (low && !this.held) this.down();
    if (!low && this.held) this.up(controls.steer);
    this.held = low;
    if (low && this.mode === "ride") {
      this.pressed += STEP;
      if (Math.abs(controls.steer) > FEEL.steers) this.steers += STEP;
    }
    const lies = this.mode === "fall" || this.mode === "rise";
    stance.low = toward(stance.low, low && !lies ? 1 : 0, STEP * (low ? FEEL.low.down : FEEL.low.up));
    this.puts = controls.crouch > 0.3;
    const { side, mode } = this;
    super.step(controls);
    // Off a roll of the snow, not off one's own legs
    if (mode === "ride" && this.mode === "air" && !this.jumped) this.wasHeld = this.winds;
    if (this.mode !== "ride") this.braced = 0;
    stance.across = toward(stance.across, this.braced === 0 ? 0 : 1, STEP * FEEL.across.kick);
    this.springs(side);
    this.notice(controls.steer);
  }

  private takes(steer: number): void {
    const side = Math.abs(steer) > FEEL.steers ? Math.sign(steer) : 0;
    if (side === this.arrow.side) this.arrow.since += STEP;
    else Object.assign(this.arrow, { side, since: 0 });
  }

  /** The arrow that belongs to the turn one is in. One taken up just before the jump winds one up for
   *  it, and turns one round in the air */
  private get winds(): number {
    return this.arrow.since > FEEL.jump.winds ? this.arrow.side : 0;
  }

  // ── low, and up again ──

  /** The first moment of the press: whoever falls rolls off, whoever lies gets up */
  private down(): void {
    [this.pressed, this.steers] = [0, 0];
    this.spent = this.mode === "fall" || this.mode === "rise";
    if (this.spent) this.help();
  }

  private up(steer: number): void {
    if (this.spent || this.mode !== "ride") return;
    const { tap, turned } = FEEL.low;
    // Gone low going straight, whether or not one winds up for a turn in the air at the last moment
    const winding = this.arrow.side !== 0 && this.arrow.since <= FEEL.jump.winds ? this.arrow.since : 0;
    const straight = this.steers - winding <= turned && (Math.abs(steer) <= FEEL.steers || winding > 0);
    if (this.leaps || this.pressed <= tap || straight) this.leap();
    else if (this.stance.cut > 0.5 && this.side * this.heading > FEEL.link.round * DEG) {
      this.spring = FEEL.link.stays;
      // Only a carve that was one all the way is the first of a row
      this.sprung = this.told;
    }
  }

  private leap(): void {
    const { tap, most, full } = FEEL.jump;
    const u = smooth(FEEL.low.tap, full, this.pressed);
    this.leapt = u;
    this.wasHeld = this.winds;
    this.braced = 0;
    this.hop(this.moon ? this.moon.hop : mix(tap, most, u));
  }

  /** In the air an arrow turns one round; let go, the board comes to lie along the way again */
  protected override fly(steer: number, dt: number): void {
    const { spin, settles, answer, lands } = FEEL.jump;
    if (Math.abs(steer) <= FEEL.steers || Math.sign(steer) !== this.wasHeld) this.wasHeld = 0;
    this.vy -= AIR.gravity * (this.moon?.pull ?? 1) * dt;
    const askew = wrap(this.yaw - this.course);
    const near = askew - Math.PI * Math.round(askew / Math.PI);
    // As the snow comes the legs look for it: whoever still holds the arrow is brought round as well
    const turns = this.wasHeld === 0 && Math.abs(steer) > FEEL.steers && airLeft(this) > lands;
    const want = turns ? steer * spin : clamp(-near * 9, -settles, settles);
    this.yawRate += (want - this.yawRate) * (1 - Math.exp(-dt / answer));
    this.yaw = wrap(this.yaw + this.yawRate * dt);
    this.edge = toward(this.edge, 0, dt * 4);
  }

  /** Pressed in, the legs swallow what rises under the board */
  protected override get glued(): boolean {
    return this.stance.low > 0.3 || this.braced !== 0;
  }

  protected override move(dt: number): void {
    const [flew, jumped] = [this.mode === "air", this.jumped];
    super.move(dt);
    if (!flew || this.mode === "air") return;
    const askew = Math.abs(wrap(this.yaw - this.course)) / DEG;
    const { round, clean } = FEEL.jump;
    this.yawRate = 0;
    if (this.mode !== "ride") return;
    const lands = Math.min(askew, 180 - askew) <= clean;
    if (askew > round) {
      this.switched = !this.switched;
      this.yaw = wrap(this.yaw + Math.PI);
      this.other = 0;
      if (lands) this.did.push("half");
    } else if (lands && jumped && this.leapt > 0.05) this.did.push("ollie");
  }

  // ── on the edge ──

  /** On ice nothing holds: turning only slides wide, and an edge pressed in shoots away */
  protected override slip(controls: Controls, dt: number): void {
    this.icy = this.mode === "ride" && this.sheets.length ? iceLeft(this.sheets, this.x, this.z) : null;
    const steers = Math.abs(controls.steer) > 0.3;
    if (this.icy === null || !steers || this.speed < ICE.calm || this.safe > 0) {
      this.slipping = Math.max(0, this.slipping - dt * ICE.over);
      return;
    }
    if (!this.held || this.braced !== 0) {
      this.slipping = Math.max(0, this.slipping - dt * ICE.over);
      this.shake = Math.max(this.shake, 0.35);
      return;
    }
    if (this.slipping === 0) this.events.push({ kind: "slips" });
    const { shakes, falls } = FEEL.ice;
    this.slipping += dt / falls;
    this.shake = Math.max(this.shake, shakes + (1 - shakes) * this.slipping);
    if (this.slipping >= 1) this.topple(this.side === this.heel ? "back" : "front", "ice");
  }

  protected override turnOn(steer: number, dt: number): void {
    if (this.puts) {
      this.scrub(steer, dt);
      return;
    }
    if (this.braced !== 0) {
      this.braced = 0;
      this.safe = Math.max(this.safe, FEEL.across.safe);
    }
    super.turnOn(steer, dt);
  }

  /** How deep the edge bites now: deeper with every moment one stays low on it */
  private bite(dt: number): number {
    const { low, edge, speed, slick, grows, ends } = FEEL.cut;
    const { stance } = this;
    const firm = this.icy === null ? 1 - slick * this.mountain.ice(this.x, this.z) : 0;
    const goal =
      smooth(low[0], low[1], stance.low) * smooth(edge[0], edge[1], Math.abs(this.edge)) *
      smooth(speed[0], speed[1], this.speed) * firm;
    stance.cut = toward(stance.cut, goal, dt * (goal > stance.cut ? grows : ends));
    return stance.cut;
  }

  /** The nose: pushed ahead of the way in a plain turn, drawn round by the board's own shape in a cut one */
  protected override swingNose(swing: number, dt: number): void {
    const cut = this.bite(dt);
    const e = this.edge;
    const side = Math.sign(e) || this.side;
    const turned = (side * this.heading) / DEG;
    const { ahead, rate, stop, walk, droops } = FEEL.turn;
    const gain = clamp(1.25 - (side * this.skid) / DEG / ahead, -0.4, 1.25);
    const slow = 1 - smooth(walk[0], walk[1], this.speed);
    const past = smooth(stop[0], stop[1], turned + droops * slow);
    const quick = 0.55 + 0.45 * smooth(1, 6, this.speed);
    const pushed = e * (rate * quick * gain * (gain > 0 ? 1 - past : 1) - slow * past);
    const { radius, stop: ends } = FEEL.cut;
    const drawn = ((e * this.speed) / mix(radius[0], radius[1], cut)) * (1 - smooth(ends[0], ends[1], turned));
    const steep = Math.min(1, this.grade / 0.16);
    const fall = -clamp(this.heading / (24 * DEG), -1, 1) * RIDE.fall * (0.35 + 0.65 * steep);
    const slack = swing ? swing * RIDE.swing * smooth(-8, 20, this.left(swing as Side)) : fall;
    const set = Math.min(1, Math.abs(e) * 1.6);
    const want = mix(pushed, drawn, cut) * set + slack * (1 - set);
    this.yawRate += (want - this.yawRate) * (1 - Math.exp(-dt / (RIDE.answer * (1 + RIDE.lazy * this.soft))));
    this.yaw = wrap(this.yaw + this.yawRate * dt);
  }

  /** The snow's forces as ever; the deeper the edge bites, the less slides aside, and what no longer
   *  slides costs no speed: a board that runs along its edge is only led round */
  protected override slide(dt: number, edge: number): void {
    const { cut } = this.stance;
    const [nx, nz] = [Math.sin(this.yaw), -Math.cos(this.yaw)];
    const aside = (): number => this.vx * -nz + this.vz * nx;
    const before = aside();
    super.slide(dt, edge);
    const { drags, brakes, walk } = FEEL.turn;
    const { speed } = this;
    const round = smooth(drags[0], drags[1], (this.side * this.heading) / DEG) * smooth(walk[0], walk[1], speed) * edge * (1 - cut);
    const slows = Math.max(0, 1 - ((round * brakes * (this.icy === null ? 1 : ICE.holds)) / Math.max(speed, 0.5) + FEEL.air * speed) * dt);
    this.vx *= slows;
    this.vz *= slows;
    // Not everything that slides aside is lost in a turn: a part of it goes on, the way one is going.
    // Only the board across eats it all
    if (this.braced === 0) {
      const fast = this.speed ** 2;
      const lost = Math.max(0, before * before - aside() ** 2) * FEEL.turn.keeps * edge * (1 - cut);
      const more = fast > 1 ? Math.sqrt(1 + lost / fast) : 1;
      [this.vx, this.vz] = [this.vx * more, this.vz * more];
    }
    if (cut === 0) return;
    const along = this.vx * nx + this.vz * nz;
    const left = aside() * Math.exp(-dt * FEEL.cut.holds * cut * cut);
    const kept = Math.sqrt(along * along + Math.max(0, before * before - left * left) * cut);
    const on = along < 0 ? -kept : kept;
    this.vx = nx * on - nz * left;
    this.vz = nz * on + nx * left;
  }

  // ── from one turn into the next ──

  private springs(was: Side): void {
    const { stance } = this;
    const { stays, gift, grows, most, fastest, head } = FEEL.link;
    this.spring = Math.max(0, this.spring - STEP);
    stance.rise = this.spring > 0 && !this.held ? Math.min(1, stance.rise + STEP * 9) : Math.max(0, stance.rise - STEP * 5);
    if (this.mode !== "ride" || this.braced !== 0) this.unlink();
    if (this.side !== was) {
      [this.cuts, this.told] = [0, false];
      if (this.spring > 0) {
        // Quickly over: the spring still carries
        const u = this.spring / stays;
        const more = Math.min(most, gift + grows * this.chain) * (0.5 + 0.5 * u);
        if (this.speed < fastest) {
          this.vx += Math.sin(this.yaw) * more;
          this.vz -= Math.cos(this.yaw) * more;
        }
        stance.cut = Math.max(stance.cut, head);
        this.spring = Math.min(this.spring, 0.25);
      } else this.sprung = false;
    }
    if (this.spring === 0 && !this.held && stance.cut === 0) this.unlink();
  }

  private unlink(): void {
    [this.sprung, this.chain] = [false, 0];
  }

  // ── the board across ──

  /** Put across the way, the board scrapes: alone it stops, steered it drifts aside, and once it is
   *  slow it falls like a leaf. It never quickens but from standing */
  private scrub(steer: number, dt: number): void {
    const { across } = FEEL;
    if (this.braced === 0) {
      const turned = this.heading / DEG;
      const own = Math.abs(turned) > 25 ? Math.sign(turned) : Math.abs(steer) > FEEL.steers ? Math.sign(steer) : this.side;
      this.braced = own as Side;
      this.drift = steer;
    }
    this.side = this.braced;
    this.change = null;
    this.rashly = 0;
    this.round = Math.abs(this.heading) / DEG;
    this.settled = 0;
    const hold = this.icy === null ? 1 - 0.3 * this.mountain.ice(this.x, this.z) : across.ice;
    this.drift += (steer - this.drift) * (1 - Math.exp(-dt / 0.14));
    this.edge = toward(this.edge, this.braced, dt * RIDE.set * 1.4);
    this.stance.cut = toward(this.stance.cut, 0, dt * FEEL.cut.ends);
    if (this.speed > across.slow) this.scrape(hold, dt);
    else this.fallLikeLeaf(hold, dt);

    const fast = smooth(across.slow, across.slow + 3, this.speed);
    const way = this.downhill + wrap(this.course - this.downhill) * fast;
    const angle = mix(90, across.angle, fast) - this.braced * this.drift * across.dip * (1 - fast);
    const want = clamp(wrap(way + this.braced * angle * DEG - this.yaw) * 10, -across.kick, across.kick);
    this.yawRate += (want - this.yawRate) * (1 - Math.exp(-dt / 0.045));
    this.yaw = wrap(this.yaw + this.yawRate * dt);
  }

  private scrape(hold: number, dt: number): void {
    const { stops, drifts, bends, most } = FEEL.across;
    const { speed } = this;
    const off = wrap(this.course - this.downhill);
    const room = 1 - smooth(most - 24, most, (Math.sign(this.drift) * off) / DEG);
    const turn = this.drift * bends * room * hold * dt;
    const lost = mix(stops, drifts, Math.min(1, Math.abs(this.drift))) * hold;
    // What holds nothing slides on down the hill
    const pull = RIDE.pull * Math.sin(Math.atan(this.grade)) * Math.cos(off) * (1 - hold);
    const next = Math.max(0, speed + (pull - lost) * dt);
    const way = this.course + turn;
    this.vx = Math.sin(way) * next;
    this.vz = -Math.cos(way) * next;
  }

  private fallLikeLeaf(hold: number, dt: number): void {
    const { aside, down, gather } = FEEL.across.leaf;
    const [dx, dz] = [Math.sin(this.downhill), -Math.cos(this.downhill)];
    const steep = 0.5 + 0.5 * Math.min(1, this.grade / 0.2);
    const by = gather * Math.max(hold, 0.3) * dt;
    const fore = toward(this.vx * dx + this.vz * dz, down * Math.abs(this.drift) * steep, by);
    const over = toward(this.vx * -dz + this.vz * dx, aside * this.drift * steep, by);
    this.vx = dx * fore - dz * over;
    this.vz = dz * fore + dx * over;
  }

  // ── what has been ridden ──

  private notice(steer: number): void {
    const { full, lasts } = FEEL.cut;
    const { drift, fast, leaf, switched } = FEEL.named;
    const rides = this.mode === "ride";
    this.cuts = rides && this.stance.cut >= full ? this.cuts + STEP : 0;
    if (this.cuts > lasts && !this.told) {
      this.told = true;
      this.chain = this.sprung ? this.chain + 1 : 0;
      this.did.push(this.chain > 0 ? "slalom" : "carve");
      this.sprung = false;
    }
    const steered = rides && this.braced !== 0 && Math.abs(steer) > 0.4;
    const quick = this.speed > fast;
    this.drifts = this.once(this.drifts, steered && quick, drift, "drift", !steered);
    this.leafs = this.once(this.leafs, steered && this.speed < FEEL.across.slow + 0.4, leaf, "leaf", !steered);
    this.other = this.once(this.other, rides && this.switched && this.speed > 2, switched, "switch", !this.switched);
  }

  /** Counts while it is so, and tells it once when it has lasted; `ends`: it may be told again */
  private once(count: number, on: boolean, lasts: number, what: Did, ends: boolean): number {
    if (ends) return 0;
    if (!on || count < 0) return count;
    if (count + STEP < lasts) return count + STEP;
    this.did.push(what);
    return -1;
  }
}
