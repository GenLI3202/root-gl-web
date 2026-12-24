/**
 * Every number the feel of the ride hangs on, in one place. Metres, seconds, radians unless a
 * name says degrees. The game runs about three times as fast as the snow school's animations.
 */
export const STEP = 1 / 120;

export const RIDE = {
  /** Gravity along the slope is stronger than on earth, so that speed comes quickly */
  pull: 9.81 * 1.62,
  /** What the snow holds against: gliding, scraping on a flat base, scraping on a full edge */
  glide: 0.045,
  smear: 0.12,
  bite: 1.18,
  /** Crouching presses the edge in harder */
  press: 0.3,
  /** Sideways speed at which an edge holds fully */
  hold: 0.8,
  /** Air: speed² times this */
  air: 0.0042,
  /** Untouched snow beside the piste */
  deep: 0.16,
  /** Deep snow on the hidden way: what it takes, how much softer an edge holds in it, how much
   *  longer the nose takes to answer */
  powder: 0.03,
  float: 0.3,
  lazy: 1.1,
  /** A piste frozen hard: an edge holds so much less, it glides so much easier */
  frozen: 0.1,
  fast: 0.3,

  /** How fast an edge is set and taken off, in full edges per second */
  set: 4.6,
  release: 7.5,
  /** The nose on an edge: turning speed, how far it may get ahead of the path (degrees) */
  turn: 2.15,
  /** Low on the edge the tail is kicked out so much faster */
  kick: 1.5,
  /** How much hold an edge loses when it scrapes sideways */
  torn: 0.35,
  ahead: 27,
  aheadBrake: 78,
  /** On a flat base the nose falls into the fall line, or is swung there by an early press */
  fall: 2.3,
  swing: 2.7,
  /** Seconds the nose takes to answer */
  answer: 0.075,
} as const;

export const CHANGE = {
  /** Slower than this nothing can go wrong and nothing is judged, m/s */
  calm: 2.6,
  /** Perfect: pressed from so many degrees before the fall line … */
  before: 16,
  /** … until so many seconds after the nose has come to rest in it */
  after: 0.42,
  settled: 9,
  /** Only a turn that brought the nose this far round counts as one, in degrees */
  round: 20,
  /** Sideways speed toward the new edge at which an early press shakes, and at which it trips */
  shake: 2.9,
  trip: 4.1,
  /** With the nose nearer to the fall line than this, in degrees, it only shakes */
  far: 34,
  /** Letting go within this many seconds saves an edge that is about to trip */
  mercy: 0.13,
  /** An early edge sets itself once the board slides toward it no faster than this */
  safe: 0.7,
  longest: 0.7,
  /** What a perfect change gives, and what a shaky one costs */
  gift: 1.15,
  cost: 0.82,
  flow: 6,
  /** Seconds a row of good turns lasts without another */
  keeps: 4,
} as const;

/** Straight on a flat base: fine for a moment, never for long */
export const FLAT = {
  /** Slower than this nothing shakes, m/s; above it the seconds count quicker by this per m/s */
  calm: 7.5,
  quicker: 0.07,
  /** Seconds until the board shakes, and until it swerves or trips */
  shakes: 1.7,
  trips: 4.4,
  /** On an edge again the time is worked off so many times as fast */
  over: 3,
  waver: 26,
  cost: 0.6,
} as const;

/** The falling leaf: drifting along one edge, the board across the hill */
export const LEAF = {
  /** Down the hill, m/s: hands off, drifting to a side, standing tall */
  idle: 4,
  down: 6,
  tall: 8.8,
  drift: 6.6,
  /** Letting go for a moment before drifting back the other way swings a little further */
  swing: 0.065,
  swings: 5,
  rest: [0.12, 0.65],
  gather: 6.4,
  brake: 7,
  /** The board's angle to the fall line at rest, and how much the leading end drops */
  across: 90,
  dip: 17,
  /** How much the way of the piste counts against the lie of the snow under the board */
  way: 0.6,
} as const;

export const AIR = {
  gravity: 9.81 * 1.1,
  /** The snow has to lie this far below, so many seconds ahead, before the board leaves it */
  gap: 0.07,
  look: 0.16,
  spin: 1.9,
  /** Landing further askew than this, in degrees, after this long in the air, is a fall */
  askew: 58,
  long: 0.45,
} as const;

export const FALL = {
  slide: 8.5,
  /** Seconds lying, getting up, and safe afterwards */
  down: 1.45,
  rise: 1.3,
  safe: 2.5,
  /** Slower than this, a tree is a bump */
  bump: 6.5,
  /** Caught between two trees for this long, one squeezes through for as long */
  wedged: 1.4,
  through: 1.2,
} as const;

/** A net where two pistes part: faster into it than this it catches one, holds one for so many
 *  seconds, and leaves one safe for a while; then one glides along it to its end, m/s */
export const NET = { from: 2.2, holds: 0.45, safe: 1.6, along: 1.8 } as const;

/** Running into something as firm as a tower or a hut throws one clear of its snow, m/s */
export const CLEAR = 3;

/** What a learned skill changes */
export const SKILLED = {
  /** Seconds in which a fall can still be rolled off, and how much shorter the rest is then */
  save: 0.62,
  roll: 0.5,
  /** Pressing on while lying: seconds won by each press, and the most of them */
  up: 0.3,
  presses: 4,
  /** Without the lesson the leaf drifts less far and the edge brakes later */
  leaf: 0.8,
  brake: 0.62,
  /** Pressed in on the toe edge it holds so much more; across the hill it glides on with so much
   *  less to hold it back; on ice so much of the slipping is left */
  toe: 1.7,
  across: 0.35,
  ice: 0.5,
} as const;

/** A strip of fresh grooves, ridden along and not across */
export const BOOST = { seconds: 1.7, push: 6.5, most: 16.5, along: 27 } as const;

export const HILL = {
  /** How much the way down the piste counts beside the lie of the snow */
  guide: 0.06,
  /** The way down leads back toward the middle by this much at the edge, radians */
  home: 0.55,
  /** Off the piste it counts for more with every metre */
  lost: 0.012,
} as const;

/** Hands off: after a while the rider stands up into the wind and slows down by themselves */
export const IDLE = { from: 0.9, to: 2.4, sail: 3 } as const;
