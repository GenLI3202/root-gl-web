/**
 * The deterministic world: the player, the ball and the fixed step that advances them. Every bit
 * of state lives in `WorldState`, so a snapshot restores the world exactly and replaying the same
 * inputs reproduces it bit for bit. Planets need no state: they are analytic in time.
 */
import { createFlightResult, gravitySign, stepBallFlight } from "./flight";
import { type FlightPrediction, predictFlight } from "./predict";
import { ringFloor, ringPull } from "./ringcourt";
import { BODIES, BODY_COUNT, bodyPosition, bodyVelocity, DT, gravityAt, SUN_HOOP } from "./system";
import { TUNING } from "./tuning";
import { BALL_MODE } from "./types";
import type { BallMode, CourtDef, SimEvent, StepInput, Vec3, WorldState } from "./types";

export { gravitySign, hoopCenterAt, stepBallFlight, verletStep } from "./flight";
export { TUNING } from "./tuning";

/**
 * Snapshot layout: step; player p, v, aim (3 each), charge; ball mode, body, p, v (3 each),
 * clock, scored.
 */
export const SNAPSHOT_LENGTH = 21;

export interface WorldStart {
  p: Vec3;
  v: Vec3;
}

const DEFAULT_START: WorldStart = { p: { x: 0, y: 40, z: 120 }, v: { x: 0, y: 0, z: 0 } };
const BRAKE_DAMP = Math.exp(-DT / TUNING.brakeTau);

/** Unit aim; a zero aim faces -z. */
function unitAim(aim: Vec3, out: Vec3): Vec3 {
  const l = Math.sqrt(aim.x * aim.x + aim.y * aim.y + aim.z * aim.z);
  if (l === 0) {
    out.x = 0;
    out.y = 0;
    out.z = -1;
    return out;
  }
  out.x = aim.x / l;
  out.y = aim.y / l;
  out.z = aim.z / l;
  return out;
}

const handAim: Vec3 = { x: 0, y: 0, z: 0 };

/**
 * Where a held ball sits for a player at `playerP` facing `aim`: forward along aim, to the right
 * (right = normalize(aim x Y), X when aiming straight up or down) and up (right x aim).
 */
export function handPoint(playerP: Vec3, aim: Vec3, out: Vec3): Vec3 {
  const a = unitAim(aim, handAim);
  let rx = -a.z;
  let rz = a.x;
  const rl = Math.sqrt(rx * rx + rz * rz);
  if (rl < 1e-9) {
    rx = 1;
    rz = 0;
  } else {
    rx /= rl;
    rz /= rl;
  }
  const ux = -rz * a.y;
  const uy = rz * a.x - rx * a.z;
  const uz = rx * a.y;
  const { forward, right, up } = TUNING.hand;
  out.x = playerP.x + a.x * forward + rx * right + ux * up;
  out.y = playerP.y + a.y * forward + uy * up;
  out.z = playerP.z + a.z * forward + rz * right + uz * up;
  return out;
}

const releaseAim: Vec3 = { x: 0, y: 0, z: 0 };

/** Release state of a throw: from the hand, at the player's velocity plus `speed` along aim. */
export function releaseBall(
  playerP: Vec3,
  playerV: Vec3,
  aim: Vec3,
  speed: number,
  outP: Vec3,
  outV: Vec3,
): void {
  const a = unitAim(aim, releaseAim);
  handPoint(playerP, a, outP);
  outV.x = playerV.x + a.x * speed;
  outV.y = playerV.y + a.y * speed;
  outV.z = playerV.z + a.z * speed;
}

function smooth(u: number): number {
  return u * u * (3 - 2 * u);
}

export class World {
  readonly state: WorldState;
  /**
   * The hoop and the rules round it. It is not part of the state: whoever changes universe
   * sets it, also when time is run backward through the change.
   */
  hoop: CourtDef;
  private readonly history: Float64Array;
  private head = 0;
  private size = 0;
  private readonly flight = createFlightResult();
  private readonly g: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly bp: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly bv: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly hand: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly shotP: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly shotV: Vec3 = { x: 0, y: 0, z: 0 };

  constructor(start: WorldStart = DEFAULT_START, hoop: CourtDef = SUN_HOOP) {
    this.hoop = hoop;
    const p = start.p;
    const aim = unitAim({ x: -p.x, y: -p.y, z: -p.z }, { x: 0, y: 0, z: 0 });
    this.state = {
      step: 0,
      player: { p: { ...p }, v: { ...start.v }, aim, charge: 0 },
      ball: {
        mode: BALL_MODE.orbit,
        body: 0,
        p: { x: 0, y: 0, z: 0 },
        v: { x: 0, y: 0, z: 0 },
        clock: 0,
        scored: 0,
      },
    };
    this.history = new Float64Array(TUNING.rewindSteps * SNAPSHOT_LENGTH);
  }

  /** Simulation time in seconds, always `step * DT`. */
  get time(): number {
    return this.state.step * DT;
  }

  /**
   * Advances one fixed step. Order: record the state; move a flying ball (or release a held one
   * from the hand of the player as it stands at the start of the step, then move it); move the
   * player; count the step; then the kinematic ball modes, which follow the moved player.
   */
  step(input: StepInput, events?: SimEvent[]): void {
    this.record();
    const s = this.state;
    const ball = s.ball;
    const t0 = s.step;
    const startMode = ball.mode;
    if (startMode === BALL_MODE.flight) {
      if (input.recall) {
        this.beginHome();
        events?.push({ type: "return", body: ball.body });
      } else {
        this.fly(t0, events);
      }
    } else if (startMode === BALL_MODE.held && input.shootSpeed > 0) {
      releaseBall(s.player.p, s.player.v, input.aim, input.shootSpeed, ball.p, ball.v);
      ball.mode = BALL_MODE.flight;
      ball.clock = 0;
      ball.scored = 0;
      events?.push({ type: "shot", body: ball.body, speed: input.shootSpeed });
      this.fly(t0, events);
    }
    this.movePlayer(input, t0);
    s.player.aim.x = input.aim.x;
    s.player.aim.y = input.aim.y;
    s.player.aim.z = input.aim.z;
    s.player.charge = input.charge;
    s.step = t0 + 1;
    this.moveKinematicBall(input, startMode, events);
  }

  /** Steps that `rewind()` can still undo. */
  rewindAvailable(): number {
    return this.size;
  }

  /** Restores the state before the last step; false when the buffer is used up. */
  rewind(): boolean {
    if (this.size === 0) return false;
    const n = TUNING.rewindSteps;
    this.head = (this.head - 1 + n) % n;
    this.size -= 1;
    this.read(this.history, this.head * SNAPSHOT_LENGTH);
    return true;
  }

  snapshot(out: Float64Array = new Float64Array(SNAPSHOT_LENGTH)): Float64Array {
    this.write(out, 0);
    return out;
  }

  /** Sets the state from a snapshot; the rewind buffer is left as it is. */
  restore(snap: Float64Array): void {
    this.read(snap, 0);
  }

  /** Where the held ball sits, for the current player state. */
  handPosition(out: Vec3): Vec3 {
    return handPoint(this.state.player.p, this.state.player.aim, out);
  }

  /**
   * Copies of the latest states, oldest first, ending with the current state: at most `maxSteps`
   * snapshots, at most one more than `rewindAvailable()`.
   */
  exportTrack(maxSteps: number): Float64Array[] {
    const count = Math.min(Math.max(0, Math.floor(maxSteps)), this.size + 1);
    const track: Float64Array[] = [];
    const n = TUNING.rewindSteps;
    for (let k = count - 1; k >= 1; k--) {
      const at = ((this.head - k + n) % n) * SNAPSHOT_LENGTH;
      track.push(this.history.slice(at, at + SNAPSHOT_LENGTH));
    }
    if (count > 0) track.push(this.snapshot());
    return track;
  }

  /**
   * What the ball would do if released during the next step with this aim and speed: the same
   * release and the same per-step function as `step`, so the samples equal the flown positions.
   * Another `hoop` asks what the same throw would do with that hoop in the sky instead.
   */
  predictShot(aim: Vec3, speed: number, maxSteps: number, stride: number,
    hoop: CourtDef = this.hoop): FlightPrediction {
    const s = this.state;
    releaseBall(s.player.p, s.player.v, aim, speed, this.shotP, this.shotV);
    return predictFlight(this.shotP, this.shotV, s.step, s.ball.body, hoop, maxSteps, stride);
  }

  private fly(t0: number, events: SimEvent[] | undefined): void {
    const ball = this.state.ball;
    const r = stepBallFlight(ball.p, ball.v, t0, ball.body, this.hoop, this.flight);
    ball.clock += 1;
    if (r.bounceBody !== 0) {
      events?.push({ type: "bounce", body: r.bounceBody, speed: r.bounceSpeed });
    }
    if (r.rim) events?.push({ type: "rim", speed: r.rimSpeed });
    if (r.crossed) {
      const c = r.crossing;
      if (c.scored) ball.scored = 1;
      const speed = Math.sqrt(c.vel.x * c.vel.x + c.vel.y * c.vel.y + c.vel.z * c.vel.z);
      events?.push({ type: "cross", scored: c.scored, offset: c.offset, speed });
    }
    if (r.burn) {
      events?.push({ type: "burn" });
      this.beginHome();
    } else if (r.far || ball.clock >= TUNING.maxFlightSteps) {
      events?.push({ type: "lost" });
      this.beginHome();
    }
  }

  /** Starts the flight home from where the ball is; the start point is kept in `ball.v`. */
  private beginHome(): void {
    const ball = this.state.ball;
    ball.mode = BALL_MODE.home;
    ball.clock = 0;
    ball.v.x = ball.p.x;
    ball.v.y = ball.p.y;
    ball.v.z = ball.p.z;
  }

  private movePlayer(input: StepInput, t0: number): void {
    const { p, v } = this.state.player;
    const ball = this.state.ball;
    const skip = ball.mode === BALL_MODE.orbit ? 0 : ball.body;
    let tx = input.thrust.x;
    let ty = input.thrust.y;
    let tz = input.thrust.z;
    const tl = Math.sqrt(tx * tx + ty * ty + tz * tz);
    if (tl > 1) {
      tx /= tl;
      ty /= tl;
      tz /= tl;
    }
    const braking = input.brake && tl === 0;
    const thrust = TUNING.thrustAccel * (input.boost ? TUNING.boostFactor : 1);
    let ax = tx * thrust;
    let ay = ty * thrust;
    let az = tz * thrust;
    if (!(braking && TUNING.brakeHoldsStation)) {
      gravityAt(p, t0 * DT, skip, this.g);
      const pull = TUNING.playerGravityScale * gravitySign(this.hoop, t0);
      ax += this.g.x * pull;
      ay += this.g.y * pull;
      az += this.g.z * pull;
    }
    // Saturn's rings are a floor: they pull the player down onto them
    this.g.x = this.g.y = this.g.z = 0;
    ringPull(p, t0 * DT, this.g);
    ax += this.g.x;
    ay += this.g.y;
    az += this.g.z;
    const drag = TUNING.dragCoeff * Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    v.x += (ax - v.x * drag) * DT;
    v.y += (ay - v.y * drag) * DT;
    v.z += (az - v.z * drag) * DT;
    if (braking) {
      v.x *= BRAKE_DAMP;
      v.y *= BRAKE_DAMP;
      v.z *= BRAKE_DAMP;
    }
    p.x += v.x * DT;
    p.y += v.y * DT;
    p.z += v.z * DT;
    ringFloor(p, v, tx, ty, tz, (t0 + 1) * DT);
    this.keepOut((t0 + 1) * DT, skip);
  }

  /** Pushes the player out of every body in the sky and removes the velocity into it. */
  private keepOut(t: number, skip: number): void {
    const { p, v } = this.state.player;
    for (let i = 0; i < BODY_COUNT; i++) {
      if (i === skip && i !== 0) continue;
      bodyPosition(i, t, this.bp);
      const dx = p.x - this.bp.x;
      const dy = p.y - this.bp.y;
      const dz = p.z - this.bp.z;
      const reach = BODIES[i].radius + TUNING.playerClearance;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= reach * reach) continue;
      const d = Math.sqrt(d2);
      const mx = d > 0 ? dx / d : 0;
      const my = d > 0 ? dy / d : 1;
      const mz = d > 0 ? dz / d : 0;
      p.x = this.bp.x + mx * reach;
      p.y = this.bp.y + my * reach;
      p.z = this.bp.z + mz * reach;
      bodyVelocity(i, t, this.bv);
      const vn = (v.x - this.bv.x) * mx + (v.y - this.bv.y) * my + (v.z - this.bv.z) * mz;
      if (vn < 0) {
        v.x -= vn * mx;
        v.y -= vn * my;
        v.z -= vn * mz;
      }
    }
  }

  private moveKinematicBall(input: StepInput, startMode: BallMode, events?: SimEvent[]): void {
    const ball = this.state.ball;
    const t = this.state.step * DT;
    switch (ball.mode) {
      case BALL_MODE.orbit: {
        const body = input.pluck;
        if (startMode !== BALL_MODE.orbit || !Number.isInteger(body)) return;
        if (body < 1 || body >= BODY_COUNT) return;
        ball.mode = BALL_MODE.pull;
        ball.body = body;
        ball.clock = 0;
        ball.scored = 0;
        bodyPosition(body, t, ball.p);
        ball.v.x = 0;
        ball.v.y = 0;
        ball.v.z = 0;
        events?.push({ type: "pluck", body });
        return;
      }
      case BALL_MODE.pull: {
        ball.clock += 1;
        this.handPosition(this.hand);
        if (ball.clock >= TUNING.pullSteps) {
          ball.mode = BALL_MODE.held;
          ball.clock = 0;
          ball.p.x = this.hand.x;
          ball.p.y = this.hand.y;
          ball.p.z = this.hand.z;
          events?.push({ type: "caught", body: ball.body });
          return;
        }
        bodyPosition(ball.body, t, this.bp);
        const u = smooth(ball.clock / TUNING.pullSteps);
        ball.p.x = this.bp.x + (this.hand.x - this.bp.x) * u;
        ball.p.y = this.bp.y + (this.hand.y - this.bp.y) * u;
        ball.p.z = this.bp.z + (this.hand.z - this.bp.z) * u;
        return;
      }
      case BALL_MODE.held:
        ball.clock += 1;
        this.handPosition(ball.p);
        return;
      case BALL_MODE.home: {
        if (startMode !== BALL_MODE.home) return;
        ball.clock += 1;
        bodyPosition(ball.body, t, this.bp);
        if (ball.clock >= TUNING.homeSteps) {
          events?.push({ type: "home", body: ball.body });
          ball.mode = BALL_MODE.orbit;
          ball.body = 0;
          ball.clock = 0;
          ball.p.x = this.bp.x;
          ball.p.y = this.bp.y;
          ball.p.z = this.bp.z;
          ball.v.x = 0;
          ball.v.y = 0;
          ball.v.z = 0;
          return;
        }
        const u = smooth(ball.clock / TUNING.homeSteps);
        const from = ball.v;
        ball.p.x = from.x + (this.bp.x - from.x) * u;
        ball.p.y = from.y + (this.bp.y - from.y) * u;
        ball.p.z = from.z + (this.bp.z - from.z) * u;
        return;
      }
      default:
        return;
    }
  }

  /** Pushes the current state into the rewind ring. */
  private record(): void {
    this.write(this.history, this.head * SNAPSHOT_LENGTH);
    this.head = (this.head + 1) % TUNING.rewindSteps;
    this.size = Math.min(this.size + 1, TUNING.rewindSteps);
  }

  private write(out: Float64Array, at: number): void {
    const { step, player, ball } = this.state;
    out[at] = step;
    out[at + 1] = player.p.x;
    out[at + 2] = player.p.y;
    out[at + 3] = player.p.z;
    out[at + 4] = player.v.x;
    out[at + 5] = player.v.y;
    out[at + 6] = player.v.z;
    out[at + 7] = player.aim.x;
    out[at + 8] = player.aim.y;
    out[at + 9] = player.aim.z;
    out[at + 10] = player.charge;
    out[at + 11] = ball.mode;
    out[at + 12] = ball.body;
    out[at + 13] = ball.p.x;
    out[at + 14] = ball.p.y;
    out[at + 15] = ball.p.z;
    out[at + 16] = ball.v.x;
    out[at + 17] = ball.v.y;
    out[at + 18] = ball.v.z;
    out[at + 19] = ball.clock;
    out[at + 20] = ball.scored;
  }

  private read(src: Float64Array, at: number): void {
    const s = this.state;
    const { player, ball } = s;
    s.step = src[at];
    player.p.x = src[at + 1];
    player.p.y = src[at + 2];
    player.p.z = src[at + 3];
    player.v.x = src[at + 4];
    player.v.y = src[at + 5];
    player.v.z = src[at + 6];
    player.aim.x = src[at + 7];
    player.aim.y = src[at + 8];
    player.aim.z = src[at + 9];
    player.charge = src[at + 10];
    ball.mode = src[at + 11] as BallMode;
    ball.body = src[at + 12];
    ball.p.x = src[at + 13];
    ball.p.y = src[at + 14];
    ball.p.z = src[at + 15];
    ball.v.x = src[at + 16];
    ball.v.y = src[at + 17];
    ball.v.z = src[at + 18];
    ball.clock = src[at + 19];
    ball.scored = src[at + 20];
  }
}
