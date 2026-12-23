/** Game-feel constants of the kernel, in scene units, seconds and simulation steps (1/120 s). */
export const TUNING = {
  /** Jetpack acceleration at full thrust, u/s^2. */
  thrustAccel: 38,
  /** Thrust multiplier while boosting. */
  boostFactor: 1.9,
  /** Quadratic drag coefficient: full thrust without boost balances drag at 34 u/s. */
  dragCoeff: 38 / (34 * 34),
  /** Time constant of the automatic brake, seconds. */
  brakeTau: 0.9,
  /** While the brake works, the jetpack also cancels gravity, so the player comes to rest. */
  brakeHoldsStation: true,
  /** Share of the ball's gravity the player feels. */
  playerGravityScale: 0.3,
  /** Closest the player's centre gets to a body's surface. */
  playerClearance: 1.2,
  /** Steps a plucked planet takes to fly into the hand. */
  pullSteps: 84,
  /** Steps a ball takes to fly home to its orbit. */
  homeSteps: 300,
  /** Longest flight before the ball counts as lost: 14 s. */
  maxFlightSteps: 14 * 120,
  /** Distance from the sun beyond which a flying ball is lost. */
  farLimit: 330,
  /** Length of the rewind buffer: 8 s. */
  rewindSteps: 960,
  /** Share of the normal speed kept after hitting the hoop rim. */
  rimRestitution: 0.55,
  /** Share of the normal speed (relative to the planet) kept after hitting a planet. */
  planetRestitution: 0.5,
  /** Where a held ball sits relative to the player: along aim, to the right and up. */
  hand: { forward: 0.8, right: 0.9, up: 0.6 },
  /** Range of throw speeds the solver may choose, u/s. */
  shotSpeedMin: 6,
  shotSpeedMax: 60,
} as const;
