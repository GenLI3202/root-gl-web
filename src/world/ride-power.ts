/**
 * What it takes to ride: watts from the legs against slope, tyres and air, the gear they turn, and
 * how long they last out of the saddle. Every number on the bike's board comes from here. Pure
 * arithmetic in SI units; where the bike goes is `rover.ts`.
 *
 * The balance is the usual one for a road bike (Martin et al. 1998, "Validation of a mathematical
 * model for road cycling power", J. Appl. Biomech. 14:276):
 *   watts · efficiency = speed · (weight · sin + Crr · weight · cos + ½ · ρ · CdA · speed²)
 */
import { clamp, lerp } from "./noise";

/** Who rides, and the bike with everything on it */
export const RIDER_KG = 70;
export const BIKE_KG = 9.5;
export const TOTAL_KG = RIDER_KG + BIKE_KG;

const GRAVITY = 9.81;
/** Road tyres on ordinary asphalt, hands on the hoods, air at sea level (calculate.co.nz, cycling wattage) */
const CRR_ROAD = 0.005;
const CDA = 0.32;
const AIR_DENSITY = 1.225;
/** Tyres on a meadow: several times as much as the 0.012 of gravel */
const CRR_GRASS = 0.04;
/** What of the legs' work comes to the wheel: a clean chain loses 2 % (gribble.org), a used one a little more */
const EFFICIENCY = 0.97;

/** What the legs give at ease and in a sprint: a fit amateur's, 3.7 and 12 watts a kilogram */
export const EASE_WATTS = 260;
export const SPRINT_WATTS = 850;
/**
 * Critical power, and the work that can be done above it, W′. Cyclists tested over three minutes
 * have 14.3 ± 3.4 kJ of it; the low end lets a sprint empty it in under twenty seconds
 */
export const CRITICAL_WATTS = 300;
const RESERVE_JOULES = 10_000;
/** Once it has run out, this share of it has to be back before one can sprint again */
export const SPRINT_AGAIN = 0.25;

/** The most the lowest gear puts on the road, in newtons, sitting and standing on the pedals */
const PUSH_SEATED = 230;
const PUSH_STOOD = 360;
/** How quickly the legs come up to what is asked of them, per second */
const WIND_UP = 5;
/** Watts off what is asked at which it is reached */
const AS_ASKED = 4;
/** How firmly one keeps to the speed a bend allows, per second */
const EASE_OFF = 1.5;
/** Newtons below which the feet stop, and from which they start again */
const FEET_STOP = 2;
const FEET_START = 14;
/** Seconds they are still at least: nobody pedals and stops by turns on the way into a bend */
const FEET_REST = 0.5;

/** Chainrings and sprockets, in the order one changes through them */
const GEARS: readonly (readonly [ring: number, sprocket: number])[] = [
  [34, 30], [34, 27], [34, 24], [34, 21], [34, 19], [34, 17],
  [50, 21], [50, 19], [50, 17], [50, 15], [50, 14], [50, 13], [50, 12], [50, 11],
];
export const WHEEL_RADIUS = 0.34;
/** Metres the bike goes on for one turn of the cranks, in each gear */
export const DEVELOPMENTS: readonly number[] = GEARS.map(
  ([ring, sprocket]) => (ring / sprocket) * Math.PI * 2 * WHEEL_RADIUS
);
/** Turns a minute one likes, and those at which one changes gear; the last is as fast as feet go */
const SPIN = {
  ease: { likes: 87, from: 78, to: 97, most: 108 },
  sprint: { likes: 106, from: 96, to: 118, most: 124 },
} as const;
/** Seconds between two changes of gear */
const CHANGE_EVERY = 0.7;
/** How quickly the feet take up another cadence, per second */
const TAKE_UP = 9;

/** The rider's legs: all that a moment of riding hands on to the next */
export interface Legs {
  /** What they are ready to give, and what they do give: this is what a power meter shows */
  effort: number;
  watts: number;
  /** Turns of the cranks a minute, as they are seen to turn */
  cadence: number;
  gear: number;
  /** Seconds since the last change of gear */
  held: number;
  /** Seconds for which the feet have been still; nought while they turn */
  still: number;
  /** 0..1 of the work above critical power that is left, and whether it ran out and is not back yet */
  reserve: number;
  spent: boolean;
}

export const FRESH: Legs = { effort: 0, watts: 0, cadence: 0, gear: 0, held: 1, still: 1, reserve: 1, spent: false };

export interface Asked {
  speed: number;
  /** Rise over run, up positive */
  grade: number;
  pushing: boolean;
  sprint: boolean;
  stood: boolean;
  /** The speed one keeps to: a bend ahead allows no more */
  most: number;
  grass?: boolean;
}

/** Newtons that hold the bike back at a speed; falling away they push it on, and are negative */
export function resistance(speed: number, grade: number, grass = false): number {
  const down = Math.atan(grade);
  const weight = TOTAL_KG * GRAVITY;
  return weight * (Math.sin(down) + (grass ? CRR_GRASS : CRR_ROAD) * Math.cos(down)) +
    0.5 * AIR_DENSITY * CDA * speed * speed;
}

/** Watts from the legs that keep up a speed; none where the bike rolls by itself */
export const wattsToHold = (speed: number, grade: number): number =>
  Math.max(0, (resistance(speed, grade) * speed) / EFFICIENCY);

/** The speed so many watts are worth in the long run */
export function steadySpeed(watts: number, grade: number): number {
  let [low, high] = [0, 40];
  for (let n = 0; n < 40; n += 1) {
    const speed = (low + high) / 2;
    if ((resistance(speed, grade) * speed) / EFFICIENCY < watts) low = speed;
    else high = speed;
  }
  return low;
}

const cadenceIn = (gear: number, speed: number): number => (speed / DEVELOPMENTS[gear]) * 60;

/** The gear in which a speed comes nearest to the cadence one likes */
function gearFor(speed: number, likes: number): number {
  const off = (gear: number): number => Math.abs(Math.log(Math.max(1, cadenceIn(gear, speed)) / likes));
  return DEVELOPMENTS.reduce((best, _, gear) => (off(gear) < off(best) ? gear : best), 0);
}

/** The reserve after `dt` seconds at so many watts (Skiba et al. 2015, the differential W′ balance) */
function reserveAfter(reserve: number, watts: number, dt: number): number {
  const over = watts - CRITICAL_WATTS;
  const next = reserve - (over > 0 ? over : over * (1 - reserve)) * (dt / RESERVE_JOULES);
  return next > 0.999 && over <= 0 ? 1 : clamp(next, 0, 1);
}

/** `dt` seconds of doing nothing, on the bike or off it */
export function recover(legs: Legs, dt: number): Legs {
  if (legs.reserve === 1 && !legs.spent) return legs;
  const reserve = reserveAfter(legs.reserve, 0, dt);
  return { ...legs, reserve, spent: legs.spent && reserve < SPRINT_AGAIN };
}

/** Off the bike: the legs are still, and as tired as they are */
export const atEase = ({ reserve, spent }: Legs): Legs => ({ ...FRESH, reserve, spent });

/** Whether one can sprint now, when asked to */
export const canSprint = (legs: Legs): boolean => !legs.spent;

/** `dt` seconds on the pedals: the legs after it, and what the bike gains, in m/s² */
export function stepLegs(legs: Legs, asked: Asked, dt: number): { legs: Legs; gain: number } {
  const { speed, grade, pushing, most } = asked;
  const sprinting = pushing && asked.sprint && canSprint(legs);
  const spin = sprinting ? SPIN.sprint : SPIN.ease;
  const wanted = pushing ? (sprinting ? SPRINT_WATTS : EASE_WATTS) : 0;
  const wound = lerp(legs.effort, wanted, Math.min(1, dt * WIND_UP));
  const effort = !pushing ? 0 : Math.abs(wound - wanted) < AS_ASKED ? wanted : wound;
  const against = resistance(speed, grade, asked.grass);

  // No more than keeps to the speed that is allowed, and nothing once the feet cannot follow
  const top = (DEVELOPMENTS[DEVELOPMENTS.length - 1] * spin.most) / 60;
  const allowed = Math.max(0, against + TOTAL_KG * EASE_OFF * (Math.min(most, top) - speed));
  const could = Math.min(
    asked.stood ? PUSH_STOOD : PUSH_SEATED,
    (effort * EFFICIENCY) / Math.max(speed, 0.6),
    allowed
  );
  const pedals = pushing && (legs.still === 0 ? could > FEET_STOP : could > FEET_START && legs.still >= FEET_REST);
  const thrust = pedals ? could : 0;
  const watts = (thrust * Math.max(0, speed)) / EFFICIENCY;

  let { gear } = legs;
  const now = cadenceIn(gear, speed);
  // Coasting, the gear follows the speed, so that the feet come back in to the right one
  const changes = pedals ? legs.held > CHANGE_EVERY && (now < spin.from || now > spin.to) : true;
  if (changes) gear = gearFor(speed, spin.likes);
  const turns = pedals ? cadenceIn(gear, speed) : 0;
  const eased = lerp(legs.cadence, turns, Math.min(1, dt * TAKE_UP));
  const cadence = Math.abs(eased - turns) < 0.5 ? turns : eased;

  const reserve = reserveAfter(legs.reserve, watts, dt);
  const spent = reserve <= 0 || (legs.spent && reserve < SPRINT_AGAIN);
  return {
    legs: {
      effort, watts, cadence, gear, reserve, spent,
      held: gear === legs.gear ? legs.held + dt : 0,
      // Whoever has let the pedals go and takes them up again is heard at once
      still: pedals ? 0 : pushing ? legs.still + dt : FEET_REST,
    },
    gain: (thrust - against) / TOTAL_KG,
  };
}
