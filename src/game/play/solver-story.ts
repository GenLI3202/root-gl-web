/**
 * The solver's throw told one quantity at a time. First the flights it tried, each closer than
 * the last; then the throw it settled on: where the ball leaves the hand, how fast and how far off
 * the straight line to the hoop it goes, how far gravity bends it back and which body pulls
 * hardest, and why it goes in. Everything is worked out once, when the solver is asked; the
 * show only reveals it beat by beat.
 */
import { hoopCenterAt } from "../sim/flight";
import { ballRadiusOf, BODY_COUNT, DT, gravityAt, hoopAxes, sunGravityAt } from "../sim/system";
import type { SolverResult, Vec3 } from "../sim/types";
import { releaseBall, type World } from "../sim/world";
import type { GameStrings } from "../i18n";
import { convergence, solverSteps, type SolverStep } from "./solver-steps";

export interface SolverStory {
  /** The flights worth showing, ending on the throw that is made. */
  trials: SolverStep[];
  /** Where the ball leaves the hand, and the ball's size there. */
  release: Vec3;
  ball: number;
  /** From there to the centre of the hoop. */
  distance: number;
  /** How fast the ball leaves the hand. */
  speed: number;
  /** Degrees between the throw and the straight line from the hand to the hoop. */
  off: number;
  /** Seconds from the hand to the hoop. */
  time: number;
  /** Where the ball would be by then with no gravity at all, flying straight on. */
  straightEnd: Vec3;
  /** How far gravity has pulled it from there by the time it reaches the hoop. */
  gap: number;
  /** Of that, how far across the straight line: the bend; the rest is along it. */
  bend: number;
  /** How fast the ball reaches the hoop. */
  arrive: number;
  /** The body whose pull changed the ball's flight most: 0 the sun, 1 to 9 the planets. */
  body: number;
  /** Where the ball's centre goes through the plane of the hoop. */
  cross: Vec3;
  /** The centre of the hoop at that moment. */
  center: Vec3;
  /** How far from the centre the ball goes through. */
  offset: number;
  /** How far from the centre it may go through and still not touch the rim. */
  room: number;
  /** True when it comes in from the front of the hoop. */
  frontal: boolean;
  /** Two axes across the hoop, for drawing its room. */
  u: Vec3;
  v: Vec3;
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function size(a: Vec3): number {
  return Math.hypot(a.x, a.y, a.z);
}

/**
 * Which body changes the velocity of a flight most: the pull of each, summed over the samples
 * of `points` from `start` (the world's time at the release) up to `until`. The ball's own
 * planet pulls on nothing, as in the simulation.
 */
export function strongestPull(
  points: Float32Array,
  count: number,
  stride: number,
  start: number,
  until: number,
  own: number,
): number {
  const dv = new Float64Array(BODY_COUNT * 3);
  const at: Vec3 = { x: 0, y: 0, z: 0 };
  const all: Vec3 = { x: 0, y: 0, z: 0 };
  const without: Vec3 = { x: 0, y: 0, z: 0 };
  const sun: Vec3 = { x: 0, y: 0, z: 0 };
  for (let k = 0; k < count; k++) {
    const t = start + k * stride * DT;
    if (t > until) break;
    at.x = points[k * 3];
    at.y = points[k * 3 + 1];
    at.z = points[k * 3 + 2];
    gravityAt(at, t, -1, all);
    sunGravityAt(at, t, -1, sun);
    dv[0] += sun.x;
    dv[1] += sun.y;
    dv[2] += sun.z;
    for (let i = 1; i < BODY_COUNT; i++) {
      if (i === own) continue;
      gravityAt(at, t, i, without);
      dv[i * 3] += all.x - without.x;
      dv[i * 3 + 1] += all.y - without.y;
      dv[i * 3 + 2] += all.z - without.z;
    }
  }
  let best = 0;
  let most = -1;
  for (let i = 0; i < BODY_COUNT; i++) {
    const m = Math.hypot(dv[i * 3], dv[i * 3 + 1], dv[i * 3 + 2]);
    if (m > most) {
      most = m;
      best = i;
    }
  }
  return best;
}

/**
 * The story of the throw the solver found from `world`, the copy it solved in; null when it
 * found none.
 */
export function solverStory(world: World, result: SolverResult): SolverStory | null {
  const trials = solverSteps(result);
  const made = result.trials.find(
    (t) => t.speed === result.speed && t.aim.x === result.aim.x && t.aim.y === result.aim.y && t.aim.z === result.aim.z,
  );
  const cross = made?.prediction.cross ?? null;
  if (trials.length === 0 || made === undefined || cross === null) return null;
  const { player, ball } = world.state;
  const release: Vec3 = { x: 0, y: 0, z: 0 };
  const velocity: Vec3 = { x: 0, y: 0, z: 0 };
  releaseBall(player.p, player.v, result.aim, result.speed, release, velocity);
  const center = hoopCenterAt(world.hoop, cross.time, { x: 0, y: 0, z: 0 });
  const toward = sub(center, release);
  const speed = size(velocity);
  const cos = (toward.x * velocity.x + toward.y * velocity.y + toward.z * velocity.z) / (size(toward) * speed);
  const time = cross.time - world.time;
  const straightEnd: Vec3 = {
    x: release.x + velocity.x * time,
    y: release.y + velocity.y * time,
    z: release.z + velocity.z * time,
  };
  const gap = sub(cross.pos, straightEnd);
  const along = (gap.x * velocity.x + gap.y * velocity.y + gap.z * velocity.z) / speed;
  const across = {
    x: gap.x - (velocity.x / speed) * along,
    y: gap.y - (velocity.y / speed) * along,
    z: gap.z - (velocity.z / speed) * along,
  };
  const { points, count, stride } = made.prediction;
  const u: Vec3 = { x: 0, y: 0, z: 0 };
  const v: Vec3 = { x: 0, y: 0, z: 0 };
  hoopAxes(world.hoop, u, v);
  return {
    trials,
    release,
    ball: ballRadiusOf(ball.body),
    distance: size(sub(hoopCenterAt(world.hoop, world.time, { x: 0, y: 0, z: 0 }), release)),
    speed,
    off: (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI,
    time,
    straightEnd,
    gap: size(gap),
    bend: size(across),
    arrive: size(cross.vel),
    body: strongestPull(points, count, stride, world.time, cross.time, ball.body),
    cross: { ...cross.pos },
    center,
    offset: cross.offset,
    room: world.hoop.radius - ballRadiusOf(ball.body),
    frontal: cross.frontal,
    u,
    v,
  };
}

// ---------------------------------------------------------------- the beats of the show

/** What one beat of the show tells. */
export type StoryBeat = "try" | "release" | "speed" | "pull" | "in";

/** The beats that follow the flights tried, one quantity each. */
export const FACTS = ["release", "speed", "pull", "in"] as const satisfies readonly StoryBeat[];

/** Seconds each beat takes: the first time the show is seen, and every time after. */
const BEAT_SECONDS: Record<StoryBeat, readonly [number, number]> = {
  try: [0.3, 0.13],
  release: [0.8, 0.3],
  speed: [0.9, 0.35],
  pull: [1.1, 0.4],
  in: [1, 0.35],
};
/** Seconds the finished picture stands before the throw. */
const HOLD_SECONDS = [0.6, 0.2] as const;

/** The beats of a show with `trials` flights tried: those, then the four quantities. */
export function storyBeats(trials: number): StoryBeat[] {
  return [...Array.from({ length: trials }, (): StoryBeat => "try"), ...FACTS];
}

export interface StoryMoment {
  /** The beat being shown, an index into the beats. */
  beat: number;
  /** How far through it, 0 to 1. */
  part: number;
  /** True once the whole show has stood long enough for the throw. */
  done: boolean;
}

/** Where a show of `beats` has got after `t` seconds. */
export function storyAt(beats: readonly StoryBeat[], t: number, short: boolean): StoryMoment {
  const k = short ? 1 : 0;
  let start = 0;
  for (let i = 0; i < beats.length; i++) {
    const each = BEAT_SECONDS[beats[i]][k];
    if (t < start + each) return { beat: i, part: Math.max(0, (t - start) / each), done: false };
    start += each;
  }
  return { beat: beats.length - 1, part: 1, done: t >= start + HOLD_SECONDS[k] };
}

// ---------------------------------------------------------------- what is drawn in the sky

/** Dots of the marks at most: the ring at the hand, the straight line, the gap and the room. */
export const MARK_DOTS = 72;
const RING_DOTS = 12;
/** The ring at the hand, in balls' radii. */
const RING_SIZE = 1.5;
const LINE_DOTS = 30;
const GAP_DOTS = 10;
const ROOM_DOTS = 20;

/**
 * The dots that mark the quantities told so far, x y z each into `out`: a ring round the hand
 * from the release on, the straight line the throw would take from the speed on, the gap
 * gravity opens from the pull on, and the room in the hoop at the end. The beat being told is
 * drawn `part` of the way. Returns how many dots.
 */
export function storyMarks(story: SolverStory, beat: StoryBeat, part: number, out: Float32Array): number {
  const told = beat === "try" ? -1 : FACTS.indexOf(beat);
  let n = 0;
  const put = (x: number, y: number, z: number): void => {
    out[n * 3] = x;
    out[n * 3 + 1] = y;
    out[n * 3 + 2] = z;
    n += 1;
  };
  const shown = (fact: number, dots: number): number => (fact < told ? dots : fact === told ? Math.ceil(dots * part) : 0);
  // Round the hand, across the throw
  const r = story.release;
  const along = sub(story.straightEnd, r);
  const length = Math.max(1e-6, size(along));
  const f = { x: along.x / length, y: along.y / length, z: along.z / length };
  const pick = Math.abs(f.y) < 0.9 ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
  const a = { x: f.y * pick.z - f.z * pick.y, y: f.z * pick.x - f.x * pick.z, z: f.x * pick.y - f.y * pick.x };
  const al = Math.max(1e-6, size(a));
  a.x /= al;
  a.y /= al;
  a.z /= al;
  const b = { x: f.y * a.z - f.z * a.y, y: f.z * a.x - f.x * a.z, z: f.x * a.y - f.y * a.x };
  // Just round the ball in the hand, which is close to the eye
  const ring = story.ball * RING_SIZE;
  for (let i = 0; i < shown(0, RING_DOTS); i++) {
    const turn = (i / RING_DOTS) * Math.PI * 2;
    const c = Math.cos(turn) * ring;
    const s = Math.sin(turn) * ring;
    put(r.x + a.x * c + b.x * s, r.y + a.y * c + b.y * s, r.z + a.z * c + b.z * s);
  }
  // Straight on from the hand, as the throw would go with no gravity
  for (let i = 0; i < shown(1, LINE_DOTS); i++) {
    const w = (i + 1) / LINE_DOTS;
    put(r.x + along.x * w, r.y + along.y * w, r.z + along.z * w);
  }
  // From there across to where gravity has in fact brought the ball
  const e = story.straightEnd;
  const gap = sub(story.cross, e);
  for (let i = 0; i < shown(2, GAP_DOTS); i++) {
    const w = (i + 1) / (GAP_DOTS + 1);
    put(e.x + gap.x * w, e.y + gap.y * w, e.z + gap.z * w);
  }
  // The room in the hoop: the ball's centre has to pass inside this ring
  const c = story.center;
  for (let i = 0; i < shown(3, ROOM_DOTS); i++) {
    const turn = (i / ROOM_DOTS) * Math.PI * 2;
    const cu = Math.cos(turn) * story.room;
    const sv = Math.sin(turn) * story.room;
    put(
      c.x + story.u.x * cu + story.v.x * sv,
      c.y + story.u.y * cu + story.v.y * sv,
      c.z + story.u.z * cu + story.v.z * sv,
    );
  }
  return n;
}

// ---------------------------------------------------------------- what the panel says

export interface SolverRow {
  label: string;
  value: string;
  /** A flight that was tried, not a quantity of the throw. */
  trial: boolean;
  /** The throw that is made. */
  final: boolean;
  /** The row of the beat being told. */
  now: boolean;
}

export interface SolverPanel {
  rows: SolverRow[];
  /** Heights of the convergence curve over the flights tried, and how many of them are shown. */
  heights: number[];
  dots: number;
  /** One sentence on the beat being told. */
  say: string;
}

type Words = Pick<
  GameStrings,
  | "planets"
  | "solverSun"
  | "solverTrySay"
  | "solverRelease"
  | "solverReleaseValue"
  | "solverReleaseSay"
  | "solverSpeed"
  | "solverSpeedValue"
  | "solverSpeedSay"
  | "solverPull"
  | "solverPullValue"
  | "solverPullSay"
  | "solverIn"
  | "solverInValue"
  | "solverInSay"
>;

/** A distance as the panel writes it: three decimals under a tenth, two under one, one above. */
export function solverNumber(n: number): string {
  if (!Number.isFinite(n)) return "∞";
  return n.toFixed(n < 0.1 ? 3 : n < 1 ? 2 : 1);
}

function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (all: string, key: string) => values[key] ?? all);
}

/**
 * What the panel says at `moment` of the show: a row for each flight tried so far, then one for
 * each quantity told, and a sentence on the beat being told. Pass the last beat, done, for the
 * whole panel at once.
 */
export function storyPanel(
  story: SolverStory,
  beats: readonly StoryBeat[],
  moment: StoryMoment,
  words: Words,
): SolverPanel {
  const values: Record<string, string> = {
    d: solverNumber(story.distance),
    v: story.speed.toFixed(1),
    a: String(Math.round(story.off)),
    t: story.time.toFixed(1),
    g: solverNumber(story.bend),
    w: story.arrive.toFixed(1),
    body: story.body === 0 ? words.solverSun : (words.planets[story.body - 1] ?? ""),
    o: solverNumber(story.offset),
    r: solverNumber(story.room),
  };
  const facts: Record<(typeof FACTS)[number], { label: string; value: string; say: string }> = {
    release: { label: words.solverRelease, value: words.solverReleaseValue, say: words.solverReleaseSay },
    speed: { label: words.solverSpeed, value: words.solverSpeedValue, say: words.solverSpeedSay },
    pull: { label: words.solverPull, value: words.solverPullValue, say: words.solverPullSay },
    in: { label: words.solverIn, value: words.solverInValue, say: words.solverInSay },
  };
  const rows: SolverRow[] = [];
  let dots = 0;
  for (let i = 0; i <= moment.beat && i < beats.length; i++) {
    const beat = beats[i];
    const now = i === moment.beat && !moment.done;
    if (beat === "try") {
      const step = story.trials[i];
      if (step === undefined) continue;
      const value = `Δ ${solverNumber(step.miss)}`;
      rows.push({ label: `#${step.trial}`, value, trial: true, final: step.final, now });
      dots += 1;
      continue;
    }
    const fact = facts[beat];
    const value = fill(fact.value, values);
    rows.push({ label: fact.label, value, trial: false, final: false, now });
  }
  const beat = beats[Math.min(moment.beat, beats.length - 1)];
  const say = beat === "try" ? words.solverTrySay : facts[beat].say;
  return {
    rows,
    heights: convergence(story.trials.map((s) => s.miss)),
    dots,
    say: fill(say, values),
  };
}
