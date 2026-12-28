/**
 * Every number the feel of the player's keys hangs on (`stance.ts`), in one place. Metres,
 * seconds, radians unless a name says degrees. What the snow itself does stays in `tuning.ts`.
 */
export const FEEL = {
  /** Steered less than this is not steered at all */
  steers: 0.15,
  /** Speed² times this: what the wind takes on an edge, or the speed would grow for ever */
  air: 0.0055,
  low: {
    /** How fast one goes down and comes up again, in full depths per second */
    down: 7.5,
    up: 9,
    /** Let go within so many seconds it was a tap: a small hop, whatever else is held */
    tap: 0.2,
    /** Steered for longer than this meanwhile it was a turn: letting go never leaves the snow */
    turned: 0.12,
  },
  jump: {
    /** Up off the snow, m/s: from a tap, and after so many seconds down */
    tap: 3.4,
    most: 5.3,
    full: 0.75,
    /** Up in the air an arrow turns one round, radians per second; let go, the board looks for the
     *  nearest way it can land */
    spin: 6.6,
    settles: 5,
    /** So many seconds before the snow it does that whatever is held */
    lands: 0.2,
    /** An arrow taken up no longer than so many seconds before the jump winds one up for it */
    winds: 0.25,
    /** Seconds until the turning answers */
    answer: 0.05,
    /** Turned round further than this, degrees, one rides on with the other foot in front */
    round: 90,
    clean: 32,
  },
  /** The plain turn: the tail slides out, so that the nose is so many degrees ahead of the way. Held on
   *  round past `drags` degrees it brakes by so much, m/s², down to a walk across the hill, m/s. As
   *  slow as that the nose stays so many degrees lower, or an arrow would leave one standing. Of what
   *  slides aside so much goes on along the board, the rest is scraped away */
  turn: { ahead: 52, rate: 2.7, stop: [40, 60], drags: [36, 80], brakes: 3, walk: [4, 7], droops: 30, keeps: 0.6 },
  cut: {
    /** Low on a set edge it bites deeper with every moment, and lets go quickly; full bites per second */
    grows: 2.1,
    ends: 5,
    /** From where on the depth, the edge and the speed (m/s) count, and from where in full */
    low: [0.25, 1],
    edge: [0.35, 0.9],
    speed: [2.8, 5],
    /** Metres: the bend of the board as it begins to bite, and pressed all the way */
    radius: [15, 11.5],
    /** How quickly what slides aside dies away under a full bite, per second */
    holds: 15,
    /** Degrees from the fall line at which it stops coming round */
    stop: [78, 112],
    /** Less hold on snow that is frozen hard */
    slick: 0.25,
    /** Bitten so deep, for so many seconds, it is a carve */
    full: 0.94,
    lasts: 0.22,
  },
  /** Up out of one turn into the next */
  link: {
    /** The bend is round from so many degrees on; seconds in which the other edge still belongs to it */
    round: 30,
    stays: 0.95,
    /** The spring gives speed, more with each one in a row, up to a speed; m/s */
    gift: 0.7,
    grows: 0.2,
    most: 1.4,
    fastest: 15.5,
    /** … and the next edge bites so deep from the start */
    head: 0.4,
  },
  /** The board across the way */
  across: {
    /** Metres per second lost each second: alone, and while one is steering it aside */
    stops: 8.5,
    drifts: 5.2,
    /** How fast the way bends aside, radians per second, and how far from the fall line, degrees */
    bends: 1.05,
    most: 66,
    /** Slower than this it is the falling leaf: so fast aside and down, gathered so quickly */
    slow: 3.7,
    leaf: { aside: 3.1, down: 1.6, gather: 6 },
    /** The board's own angle to the way while fast, to the fall line while slow; the end that leads drops */
    angle: 80,
    dip: 17,
    /** How fast it is put there */
    kick: 7,
    /** So much of it is left on ice */
    ice: 0.12,
    /** Afterwards an edge set too early only shakes for so long */
    safe: 0.7,
  },
  /** An edge pressed in on ice slides out and shakes one at once, so much; held for so many seconds it
   *  is gone from under one. Let go before that, nobody falls */
  ice: { shakes: 0.55, falls: 0.85 },
  /** When a move has been ridden: seconds it lasts at least, and above which speed a drift is one */
  named: { drift: 0.35, fast: 5.5, leaf: 1, switched: 1.4 },
} as const;
