/**
 * Shared shapes of the simulation kernel. The kernel is plain TypeScript with no rendering
 * imports: everything here is numbers, so a state can be copied, compared bit by bit and replayed.
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** Keplerian elements in scene units, radians and seconds. */
export interface OrbitElements {
  /** Semi-major axis after the logarithmic compression of distances. */
  a: number;
  e: number;
  /** Inclination to the ecliptic (the y = 0 plane). */
  inc: number;
  /** Longitude of the ascending node. */
  node: number;
  /** Argument of perihelion. */
  peri: number;
  /** Mean anomaly at t = 0. */
  m0: number;
  /** Orbital period in simulation seconds. */
  period: number;
}

export type BodyId =
  | "sun"
  | "mercury"
  | "venus"
  | "earth"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune"
  | "pluto";

export interface BodyDef {
  id: BodyId;
  /** 0 is the sun, 1..9 the planets from Mercury to Pluto. */
  index: number;
  /** Real semi-major axis in astronomical units (0 for the sun). */
  au: number;
  /** Strength of the gravity the ball and the player feel, in units^3 / s^2. */
  gm: number;
  /** Radius in the sky, also the collision radius. */
  radius: number;
  /** Radius once the body has been shrunk into a ball. */
  ballRadius: number;
  orbit: OrbitElements | null;
  /** Rotation about its own axis in rad/s; negative turns backwards. */
  spin: number;
  /** Axial tilt in radians. */
  tilt: number;
}

/** A ring the ball has to pass through. `normal` points at the side the ball must come from. */
export interface HoopDef {
  center: Vec3;
  normal: Vec3;
  radius: number;
  /** Thickness radius of the rim the ball can bounce off. */
  tube: number;
}

/**
 * A hoop together with the rules of the universe round it. A plain `HoopDef` is the court of
 * home: a hoop that stays where it is and gravity that always pulls.
 */
export interface CourtDef extends HoopDef {
  /**
   * The hoop slides to and fro in its own plane. `along` is a unit vector at right angles to
   * `normal`; the centre is `center + along * reach * sin(2 pi t / period)`, t in seconds.
   */
  swing?: { along: Vec3; reach: number; period: number };
  /**
   * The hoop travels with body `rides`, keeping its way round: `center` is measured from the
   * body's centre, which carries it along the orbit.
   */
  rides?: number;
  /** Gravity changes sign every `flipSteps` steps: it pulls first, then pushes, and so on. */
  flipSteps?: number;
}

export const BALL_MODE = {
  /** The body is on its orbit; there is no ball. */
  orbit: 0,
  /** Being pulled from the orbit into the hand. */
  pull: 1,
  /** In the player's hand. */
  held: 2,
  /** Thrown: a test particle in the gravity field. */
  flight: 3,
  /** Flying home to its place on the orbit. */
  home: 4,
} as const;

export type BallMode = (typeof BALL_MODE)[keyof typeof BALL_MODE];

export interface PlayerState {
  p: Vec3;
  v: Vec3;
  /** Unit vector the player faces; copied from the input, used to pose replays. */
  aim: Vec3;
  /** Shot charge 0..1; copied from the input, used to pose replays. */
  charge: number;
}

export interface BallState {
  mode: BallMode;
  /** Index of the body this ball is made of; 0 when there is no ball. */
  body: number;
  p: Vec3;
  /** Velocity in flight. In `home` mode it holds the position the flight home started from. */
  v: Vec3;
  /** Steps spent in the current mode. */
  clock: number;
  /** 1 once this throw has passed through the hoop from the front. */
  scored: number;
}

export interface WorldState {
  /** Whole steps since the start; simulation time is `step * DT`. */
  step: number;
  player: PlayerState;
  ball: BallState;
}

/** Everything the player asks for during one step. */
export interface StepInput {
  /** World-space thrust direction, length at most 1. */
  thrust: Vec3;
  boost: boolean;
  /** Automatic braking: bleeds off speed while there is no thrust. */
  brake: boolean;
  /** World-space unit vector the player faces. */
  aim: Vec3;
  /** Shot charge 0..1, stored for replays only. */
  charge: number;
  /** Index of a body to start plucking this step; 0 for none. Ignored unless the ball mode is `orbit`. */
  pluck: number;
  /** A value above 0 releases the held ball this step at that speed along `aim`. */
  shootSpeed: number;
  /** Sends a flying ball home. */
  recall: boolean;
}

export type SimEvent =
  | { type: "pluck"; body: number }
  | { type: "caught"; body: number }
  | { type: "shot"; body: number; speed: number }
  | { type: "cross"; scored: boolean; offset: number; speed: number }
  | { type: "rim"; speed: number }
  | { type: "bounce"; body: number; speed: number }
  | { type: "burn" }
  | { type: "lost" }
  | { type: "return"; body: number }
  | { type: "home"; body: number };

export interface HoopCrossing {
  /** Step during which the ball's centre passed the plane of the hoop. */
  step: number;
  /** Where inside that step the plane was passed, 0..1. */
  frac: number;
  /** Simulation time of the crossing, `(step + frac) * DT`. */
  time: number;
  /** Position of the ball's centre on the plane. */
  pos: Vec3;
  /** Velocity at the crossing. */
  vel: Vec3;
  /** Distance from the centre of the hoop. */
  offset: number;
  /** True when the ball came from the side `normal` points at. */
  frontal: boolean;
  /** Frontal and `offset < hoop.radius - ballRadius`. */
  scored: boolean;
}

export type PredictionEnd = "steps" | "burn" | "far";

export interface Prediction {
  /** Sampled positions, x y z per sample, one sample every `stride` steps starting at the release. */
  points: Float32Array;
  count: number;
  stride: number;
  /** The first time the ball passes the plane of the hoop inside the rim, if it does. */
  cross: HoopCrossing | null;
  end: PredictionEnd;
  /** Steps simulated before the prediction stopped. */
  steps: number;
}

export interface SolverTrial {
  aim: Vec3;
  speed: number;
  /** Miss distance at the plane of the hoop; Infinity when the ball never reached it. */
  miss: number;
  prediction: Prediction;
}

export interface SolverResult {
  converged: boolean;
  aim: Vec3;
  speed: number;
  trials: SolverTrial[];
}
