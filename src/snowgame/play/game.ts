/**
 * One day on the mountain, from the first arrow key to the picture at the end: runs, the chair,
 * lessons, falls. It moves everything in fixed steps, draws the pictures between them, and tells
 * the page what to show.
 */
import { Vector3 } from "three";
import { Body } from "../body/present";
import type { Figure } from "../body/present";
import { TONES, blendTones } from "../render/tones";
import type { Hour } from "../render/tones";
import { START, callCoins, layCourse, reached } from "../sim/course";
import type { Item } from "../sim/course";
import { DAY, Day, HARD, HOURS } from "../sim/day";
import type { End } from "../sim/day";
import { Rope } from "../sim/lift";
import { Poles } from "../sim/poles";
import { LODGE } from "../sim/map";
import { Mountain } from "../sim/mountain";
import { People } from "../sim/people";
import { Prints, RUNS } from "../sim/prints";
import { wrap } from "../sim/ride";
import type { RideEvent, Side, Why } from "../sim/ride";
import { iceAhead } from "../sim/ice";
import type { Sheet } from "../sim/ice";
import { Ridden } from "../sim/ridden";
import { FIRST, SKILLS, answer, mark, merge, practised, ridden, startOver, undecided, use } from "../sim/skills";
import type { Skill, SkillBook, Way } from "../sim/skills";
import { solids } from "../sim/solids";
import { LOG, crossed, logAhead } from "../sim/logs";
import { StanceRide } from "../sim/stance";
import type { Did, Limbs } from "../sim/stance";
import { CHANGE, STEP } from "../sim/tuning";
import { Wood } from "../sim/wood";
import { Drawing } from "../drawing/drawing";
import type { Fallen } from "../drawing/drawing";
import { CAVES } from "../cave/caves";
import type { Cave } from "../cave/caves";
import type { Caving } from "../cave/caving";
import { Seer } from "./ahead";
import { ChaseCamera } from "./camera";
import { CHAIR, ChairRide } from "./chair";
import { Coach } from "./coach";
import { Crowd } from "./crowd";
import { Ears } from "./ears";
import { Hints, moment } from "./hints";
import type { Hint } from "./hints";
import { Hands, STILL } from "./input";
import type { Move } from "./input";
import { Lean } from "./lean";
import { SEE, free, green, moments, places, signs } from "./moments";
import type { Mark, MomentId, Sight } from "./moments";
import { movesOf } from "./moves";
import { Pace } from "./pace";
import { Roller } from "./roller";
import { Mountainside } from "./scene";
import { Shadow } from "./shadow";
import { Stag } from "./stag";
import { Encounter, runsInto } from "./encounter";
import type { Meeting, Press } from "./encounter";
import { NEAR, SITUATIONS } from "./situations";
import type { GameOptions, Phase, Signpost, State, Tag } from "./types";
import type { Word } from "./words";

/** So many times as fast goes the lift while a key is held */
const HURRY = 3.5;
/** The first early edges of a day only shake the rider */
const PARDONS = 2;
/** A turn that has come round so far, in degrees, is a finished one */
const ROUND = 48;
/** Where the two ways part first, and from how far one can tell them apart */
const FORK = { from: -8, to: -46 } as const;
/** Metres down each of the two where its name stands, metres aside */
const WAYS = [
  { piste: "trees", s: 17, d: -5, word: "wayRed" },
  { piste: "wide", s: 17, d: 6, word: "wayBlue" },
] as const;
/** Seconds one sees what has happened after running into somebody, before the day is over */
const SEEN = 2.4;
/** Moments that the ride has a word of its own for */
const OWN_CHEER: readonly MomentId[] = ["change", "save", "carve", "link", "half", "log"];
/** Coins for a move that is ridden out, seconds before the same one pays again, and at most for each
 *  carve that hangs on the one before */
const PAYS: Partial<Record<Did, number>> = { half: 3 };
const STALE = 7;
const LINKED = 3;
/** Which hint a move has made superfluous */
const KNOWS: Partial<Record<Did, Hint>> = { carve: "press", slalom: "press" };
/** Metres a second down the mountain, on the whole */
const PACE = 9;
/** Metres from which the places round a sheet of ice are named to whoever does not know them */
const NAMED = 34;

/** What stands still on the mountain while its rider is on a training ground */
interface Waiting {
  phase: "riding" | "lift";
  ride: StanceRide;
  cave: Cave | null;
}

export class SnowGame {
  readonly mountain: Mountain;
  readonly wood: Wood;
  readonly hands: Hands;
  readonly prints = new Prints();
  readonly stag: Stag;
  readonly roller: Roller;
  /** The flags beside the pistes: they give way */
  readonly poles: Poles;
  readonly ears = new Ears();
  /** Oneself, the day before */
  readonly shadow: Shadow;
  ride: StanceRide;
  day = new Day();
  course: Item[] = [];
  people: People;
  phase: Phase = "ready";
  book: SkillBook;
  chair: ChairRide;
  trainer: Encounter | null = null;
  /** Seconds since the day began, and how long the last frames took */
  time = 0;
  readonly frames: number[] = [];
  private readonly body = new Body();
  private readonly crowd = new Crowd();
  private readonly chase: ChaseCamera;
  private readonly lean = new Lean();
  /** Everything has been drawn once */
  private warmed = false;
  private readonly pace: Pace;
  private controls: Limbs = STILL;
  private owed = 0;
  private last = 0;
  /** Seconds left of a day that has ended with a crash into somebody; 0: it goes on */
  private ending = 0;
  /** Cheers that have been given today: each is said once, afterwards the marks say it */
  private readonly told = new Set<Word>();
  /** Good turns in a row, as last told */
  private flow = 0;
  private resumeTo: Phase = "riding";
  /** Sat down well this time, and hands off all the way down from the chair */
  private sat = false;
  private steady = true;
  /** The best day before this one, if there was one, and whether this one was better */
  best: number | null = null;
  record = false;
  /** The day that goes on after a training ground, if one has been left for it */
  private waiting: Waiting | null = null;
  readonly hints = new Hints();
  /** Slow-motion help, and what one falls by */
  readonly coach = new Coach(
    () => this.book,
    (id, slowed) => this.answered(id, slowed),
    (tone) => this.done(`sign-${tone}`),
  );
  private readonly seer = new Seer();
  /** The edge that has caught just now */
  private caught: Side | null = null;
  /** What has been ridden, by the names of the school */
  private readonly ridden = new Ridden();
  /** Pressed on while lying in the snow */
  private helped = false;
  /** Only one training ground, opened from a lesson of the course */
  alone = false;
  private pardons = PARDONS;
  private readonly falls: Fallen[] = [];
  picture: Drawing | null = null;
  private request = 0;
  private shadeDue = 0;
  private readonly before = { x: 0, y: 0, z: 0, yaw: 0 };
  /** Where the rider was at the last look for logs, and when each trick was last paid for */
  private readonly trod = { x: 0, z: 0 };
  private readonly paid = new Map<Did, number>();
  /** Coins that have come up from the snow since the last picture */
  private readonly sprung: Item[] = [];
  private readonly off = new AbortController();
  /** Stands still for a script that asks for every frame itself */
  manual = false;

  static async create(options: GameOptions): Promise<SnowGame> {
    const mountain = new Mountain();
    const wood = new Wood(mountain, 7, coarse() ? 2100 : 3700);
    const { canvas, calm } = options;
    const rope = new Rope(mountain);
    for (const thing of solids(mountain, rope.towers)) wood.stand(thing);
    const small = coarse();
    const view = await Mountainside.build(canvas, mountain, wood, rope, { calm, small });
    let caving: Caving | null = null;
    if (CAVES && options.gate) {
      const cave = await import("../cave/caving");
      caving = new cave.Caving(view, mountain, options.gate, calm);
    }
    return new SnowGame(options, mountain, wood, rope, view, caving);
  }

  private constructor(
    private readonly options: GameOptions,
    mountain: Mountain,
    wood: Wood,
    private readonly rope: Rope,
    readonly view: Mountainside,
    /** The caves of ice, unless they are switched off */
    readonly caving: Caving | null,
  ) {
    this.mountain = mountain;
    this.wood = wood;
    this.book = options.book();
    this.hands = new Hands(options.surface);
    this.hands.onMove = (move) => this.move(move);
    this.hands.onAny = (code) => this.any(code);
    this.stag = new Stag(view, mountain, options.calm);
    this.shadow = new Shadow(view, mountain, options.ghost);
    this.coach.on = options.slow.read() !== "off";
    this.roller = new Roller(view, mountain, wood.near);
    this.poles = new Poles(view.props.poles, options.calm);
    this.chase = new ChaseCamera(view.camera, mountain, options.calm);
    const top = Math.min(window.devicePixelRatio || 1, coarse() ? 1.25 : 1.5);
    this.pace = new Pace({ top, floor: 0.8, frame: coarse() ? 1 / 27 : 1 / 50 });
    this.ride = this.fresh();
    this.people = new People(mountain, 0);
    this.chair = this.chairs();
    const { signal } = this.off;
    window.addEventListener("resize", () => this.resize(), { signal });
    document.addEventListener("visibilitychange", () => document.hidden && this.pause(), {
      signal,
    });
    options.canvas.addEventListener("webglcontextlost", () => this.pause(), { signal });
    options.canvas.addEventListener("webglcontextrestored", () => view.restore(), { signal });
    window.addEventListener("pagehide", (e) => !e.persisted && this.dispose(), { signal });
    this.resize();
    this.restart();
    this.request = requestAnimationFrame((now) => this.loop(now));
  }

  /** Where the towers of the lift stand */
  get towers(): readonly { x: number; z: number }[] {
    return this.rope.towers;
  }

  // ── a day ──

  private fresh(): StanceRide {
    const near = this.caving?.near(this.wood.near) ?? this.wood.near;
    const ride = new StanceRide(this.mountain, {
      goofy: this.options.goofy,
      pardons: this.pardons,
      hard: HARD[this.day.hour],
      trees: near,
      sheets: this.mountain.sheets,
    });
    this.caving?.equip(ride, this.prints);
    return ride;
  }

  private chairs(): ChairRide {
    const { piste, s, d } = START;
    const to = this.mountain.place(piste, s, d);
    return new ChairRide(this.mountain, this.rope, this.options.goofy, to);
  }

  /** A new morning */
  restart(): void {
    this.day = new Day();
    this.prints.clear();
    this.falls.length = 0;
    this.told.clear();
    this.paid.clear();
    this.caving?.reset();
    this.stag.reset();
    const made = this.shadow.reset();
    this.alone = false;
    this.trainer = null;
    this.waiting = null;
    this.hints.reset();
    this.coach.reset();
    this.pardons = PARDONS;
    this.picture?.close();
    this.picture = null;
    // The last picture was drawn as sharp as the screen can show; riding goes back to its own pace
    this.resize();
    this.options.sheet.hidden = true;
    this.time = 0;
    this.ending = 0;
    this.light(this.day.hour);
    this.beginRun();
    if (made || !this.warmed) this.view.warm();
    this.warmed = true;
    this.enter("ready");
    this.hands.onFirst = () => (this.asks ? this.choose("all") : this.enter("riding"));
  }

  /** The first screen asks how to begin */
  get asks(): boolean {
    return undecided(this.book);
  }

  /** The way somebody wants to begin, and off they go: down the mountain, or to the first four moves */
  choose(way: Way): void {
    if (this.phase !== "ready") return;
    this.hands.onFirst = null;
    this.write((book) => ({ ...book, way }));
    if (way === "all") this.enter("riding");
    else this.practise(FIRST.find((skill) => !practised(this.book, skill)) ?? FIRST[0]);
  }

  /** The rider at the top of this run, everything laid out on the snow */
  private beginRun(): void {
    const { run } = this.day;
    if (run > 0) this.prints.next();
    this.lay();
    this.people = new People(this.mountain, run, this.caving?.beside);
    this.people.items = this.course.filter((i) => i.kind === "log");
    this.crowd.clear();
    this.ride = this.fresh();
    const p = this.mountain.place(START.piste, START.s, START.d);
    this.ride.put(p.x, p.z, run > 0 ? 3.2 : 0);
    // Pressed on the chair or on the last card, it is not meant for the first jump
    this.hands.drop("low");
    this.body.reset();
    this.settle();
    this.shadow.begin(run, p);
    this.roller.begin(run);
    const met = this.book.deer ?? 0;
    if (this.stag.begin(run, met)) this.write((book) => ({ ...book, deer: met + 1 }));
  }

  private lay(): void {
    this.course = layCourse(this.mountain, this.day.run);
    if (this.caving) this.course.push(...this.caving.begin(this.day.run));
    this.view.lay(this.course);
    this.view.shadows();
  }

  private settle(): void {
    [this.trod.x, this.trod.z] = [this.ride.x, this.ride.z];
    this.owed = 0;
    this.sprung.length = 0;
    this.poles.rest();
    this.ridden.reset();
    this.helped = false;
    this.coach.cut();
    this.seer.cut();
    this.chase.cut();
    this.keep();
  }

  private light(hour: Hour): void {
    this.view.setTones(TONES[hour]);
    this.view.shadows();
  }

  private enter(phase: Phase): void {
    if (phase !== "riding" && phase !== "learning") this.ride.forget();
    this.phase = phase;
    this.options.onPhase(phase);
  }

  /** At the foot of the mountain: up again, or the day is over */
  private arrive(): void {
    this.prints.lift();
    const won = this.shadow.arrive();
    if (won !== null && Math.abs(won) >= 0.05) {
      this.options.onWord(won > 0 ? "quicker" : "slower", won > 0 ? "good" : "plain", 0, Math.abs(won));
    }
    if (this.caving?.gifts.over(this.day.run)) this.caving.equip(this.ride, this.prints);
    if (!this.day.arrive()) {
      this.finish(this.day.end ?? "night");
      return;
    }
    if (this.day.run === 0 && won === null) this.options.onWord("lodge", "plain");
    this.chair.first = this.day.run === 0;
    this.sat = false;
    this.chair.begin(this.ride.x, this.ride.z, this.ride.yaw);
    this.enter("lift");
  }

  private upTop(): void {
    this.day.next();
    this.light(this.day.hour);
    this.beginRun();
    this.setOff();
  }

  /** Off the summit: which run it is */
  private setOff(): void {
    this.enter("riding");
    const { run } = this.day;
    if (run >= 1 && run <= 3) this.options.onWord(`run${run as 1 | 2 | 3}`, "plain");
  }

  // ── the book ──

  /** All ticks gone, as on the first day */
  startOver(): void {
    this.write(startOver);
  }

  /** These have been ridden just now. True for the page when one of them is new */
  private tick(skills: readonly Skill[]): void {
    const fresh = skills.filter((skill) => !ridden(this.book, skill));
    if (!fresh.length) return;
    this.write((book) => fresh.reduce((now, skill) => mark(now, skill, { ridden: true }), book));
    this.options.onTick(fresh);
  }

  private write(change: (book: SkillBook) => SkillBook): void {
    this.book = change(merge(this.book, this.options.book()));
    this.options.onBook(this.book);
  }

  /** Takes over what has been learned in another tab */
  reread(): void {
    this.book = merge(this.book, this.options.book());
  }

  /** The move that comes after this one and has not been practised yet: first the four that the body
   *  is made of, then the others as they come */
  get following(): Skill | null {
    const from = SKILLS.indexOf(this.trainer?.skill ?? "lift") + 1;
    const all = [...FIRST, ...SKILLS.slice(from), ...SKILLS.slice(0, from)];
    return all.find((skill) => !practised(this.book, skill)) ?? null;
  }

  /** Off to a training ground from wherever one is; a day under way waits */
  practise(skill: Skill): void {
    const phase = this.phase === "paused" ? this.resumeTo : this.phase;
    const goes = phase === "riding" || phase === "lift";
    // From one ground to the next the day goes on waiting
    if (phase === "learning") {
      this.learn(skill, this.alone);
      return;
    }
    if (!goes) this.restart();
    this.waiting = goes ? { phase, ride: this.ride, cave: this.caving?.cave ?? null } : null;
    this.learn(skill);
  }

  /** The training ground of one skill; `alone` when somebody came from its lesson for this only */
  learn(skill: Skill, alone = false): void {
    this.alone = alone;
    this.hands.release();
    this.hands.onFirst = null;
    const { mountain, rope } = this;
    const { goofy, onMeet } = this.options;
    const tell = (news: Meeting, met: Encounter): void => {
      if (news.kind === "passed") {
        this.write((book) => mark(book, skill, { passed: true }));
      }
      onMeet(news, met);
    };
    this.trainer = new Encounter(mountain, skill, goofy, rope, this.wood.near, tell, () => this.jump());
    this.ride = this.trainer.ride;
    this.view.lay(this.trainer.stage.items);
    this.view.shadows();
    this.caving?.rest();
    this.stag.mesh.group.visible = false;
    this.body.reset();
    this.settle();
    this.enter("learning");
  }

  /** On a training ground: another try, from its beginning. Keys still down belong to the last one */
  private jump(): void {
    this.hands.drop();
    if (this.trainer) this.view.lay(this.trainer.stage.items);
    this.body.reset();
    this.crowd.clear();
    this.settle();
  }

  /** Back to the mountain, to where one was */
  leave(): void {
    if (this.phase !== "learning") return;
    const { waiting } = this;
    this.trainer = null;
    this.waiting = null;
    this.crowd.clear();
    // The lines of the day again, and not those of the exercise
    this.prints.fresh = 0;
    if (!waiting) {
      this.restart();
      return;
    }
    this.ride = waiting.ride;
    this.ride.forget();
    // Long enough to find one's feet again
    this.ride.safe = Math.max(this.ride.safe, 1);
    this.caving?.wake(waiting.cave);
    this.view.lay(this.course, true);
    this.view.shadows();
    this.body.reset();
    this.hands.release();
    this.prints.lift();
    this.settle();
    this.enter(waiting.phase);
  }

  /** Slow-motion help on or off, from now on and the next time as well */
  help(on: boolean): void {
    this.coach.help(on);
    this.options.slow.write(on ? "on" : "off");
  }

  /** Something was done at the right moment: after three times it needs no help any more */
  private answered(id: MomentId, slowed: boolean): void {
    if (answer(this.book, id) !== this.book) this.write((book) => answer(book, id));
    // The ride has a cheer of its own for these
    if (!slowed || OWN_CHEER.includes(id)) return;
    this.options.onWord("nice", "good");
    this.ears.play("clean");
    this.view.spray.glitter(this.ride.x, this.ride.y + 0.5, this.ride.z, 7);
  }

  /** What the ride is seen by: on the mountain, or where a move is practised */
  private get sight(): Sight {
    const { ride, mountain, controls, trainer } = this;
    const sight = {
      ...{ ride, mountain, controls, trees: this.wood.near },
      people: trainer?.stage.people ?? this.people.all,
      items: trainer ? trainer.stage.items : this.course,
    };
    return { ...sight, ahead: this.seer.look(sight) };
  }

  // ── hands ──

  private move(move: Move): void {
    if (this.phase === "learning") {
      this.trainer?.move(move);
      return;
    }
    if (this.phase !== "riding" || this.ending > 0) return;
    const { ride } = this;
    if (move === "across" && ride.speed > 2) this.done("brake");
    if (move === "across" || (ride.mode !== "fall" && ride.mode !== "rise") || ride.saving > 0) return;
    // Lying there it helps one up; just after a fall has hurt it was meant for that
    this.helped = true;
    this.done("rise");
    if (ride.mode === "fall") this.coach.late();
  }

  /** Something the game explains has been done */
  private done(what: string): void {
    this.hints.done(what);
    const next = use(this.book, what);
    if (next !== this.book) this.write((book) => use(book, what));
  }

  private any(code: string | null): void {
    if (this.phase === "riding") this.coach.goOn();
    if (this.phase === "above") {
      this.picture?.finish();
    } else if (this.phase === "learning") {
      this.trainer?.touch(code);
    } else if (this.phase === "lift" && this.chair.press()) {
      this.sat = true;
      this.pay("seat", DAY.seat);
    }
  }

  pause(): void {
    if (["riding", "lift", "learning"].includes(this.phase)) {
      this.resumeTo = this.phase;
      this.enter("paused");
    }
    this.hands.release();
    this.ears.hush();
  }

  resume(): void {
    if (this.phase === "paused") this.enter(this.resumeTo);
  }

  // ── the loop ──

  resize(): void {
    if (this.picture) {
      this.fitPicture();
      return;
    }
    const { surface } = this.options;
    const width = Math.max(1, surface.clientWidth);
    this.view.size(width, Math.max(1, surface.clientHeight), this.pace.scale);
  }

  private keep(): void {
    const { ride, before } = this;
    before.x = ride.x;
    before.y = ride.y;
    before.z = ride.z;
    before.yaw = ride.yaw;
  }

  private loop(now: number): void {
    this.request = requestAnimationFrame((t) => this.loop(t));
    if (this.manual) return;
    const dt = this.last ? (now - this.last) / 1000 : 0;
    this.last = now;
    this.frames.push(dt);
    if (this.frames.length > 6000) this.frames.shift();
    if (this.phase === "riding" && this.pace.frame(dt)) this.resize();
    this.frame(Math.min(dt, 0.1));
  }

  /** One picture, `dt` seconds after the last */
  frame(dt: number): void {
    const { phase } = this;
    if (this.caving?.inside) {
      this.away(dt);
      this.ears.follow(this, dt);
      this.options.onState(this.state());
      return;
    }
    if (phase === "riding" || phase === "learning") this.advance(dt);
    else if (phase === "lift") this.carry(dt);
    if (phase === "above") this.unroll(dt);
    else if (phase !== "drawn") this.show(dt);
    this.ears.follow(this, dt);
    this.options.onState(this.state());
  }

  /** How fast time goes for the ear: a slowed moment is heard as well */
  get pacing(): number {
    return this.trainer ? 1 : this.coach.pace;
  }

  private get slowed(): number {
    if (this.trainer) return this.trainer.pace;
    return this.coach.pace * this.lens * this.stag.pace;
  }

  private advance(dt: number): void {
    const { ride, caving, coach } = this;
    this.trainer?.frame(dt, this.hands);
    this.lens = caving && !this.trainer ? caving.pace(ride, this.people, dt, this.wood.near) : 1;
    this.owed += dt * this.slowed;
    while (this.owed >= STEP) {
      this.owed -= STEP;
      this.time += STEP;
      this.keep();
      if (this.trainer) {
        this.trainer.step(this.hands);
        this.controls = this.trainer.stage.controls;
        for (const event of this.trainer.stage.events) if (runsInto(event)) this.bump();
        this.tip();
        continue;
      }
      this.controls = this.hands.read(this.time);
      ride.leaps = this.controls.low < 0.5 && (logAhead(this.course, ride)?.seconds ?? 9) < LOG.jump[1];
      ride.step(this.controls);
      this.tick(this.ridden.step(ride));
      for (const did of ride.did.splice(0)) this.name(did);
      this.day.tally.step(STEP, ride);
      this.tip();
      this.shadow.step(ride);
      caving?.pull(ride);
      this.prints.follow(ride);
      this.people.step(ride);
      for (const guest of [this.stag, this.roller]) this.sprung.push(...guest.step(STEP, ride, this.ears));
      for (const event of ride.events.splice(0)) this.hear(event);
      if (this.phase !== "riding") return;
    }
    if (this.trainer) return;
    // The clock of the day and everything else goes as slowly as the ride
    const slow = dt * coach.pace;
    coach.step(dt, this.sight);
    if (this.ending > 0) {
      this.ending -= slow;
      if (this.ending > 0) return;
      this.day.end = "people";
      this.finish("people");
      return;
    }
    this.pardons = ride.pardons;
    if (this.day.pass(slow)) this.call();
    if (caving?.enters(ride) && this.figure) {
      this.poles.rest();
      this.view.bend(this.poles.bent);
      caving.fallIn(ride, this.figure, this.day, this.prints, this.course);
      this.enter("cave");
      return;
    }
    const sprung = this.sprung.splice(0);
    this.course.push(...sprung);
    const called = callCoins(this.course, ride, caving?.reach ?? 0, dt * this.slowed);
    if (called || sprung.length) this.view.lay(this.course);
    this.pick();
    this.logs();
    this.meet();
    // One voice at a time: what the slowed moments teach needs no word beside its key as well
    const lies = ride.mode !== "ride" && ride.mode !== "air" && ride.saving <= 0;
    const quiet = (coach.busy || coach.line !== null || coach.means !== null) && !lies;
    const word = quiet ? null : moment(this.ride, coach.ask, this.book, this.hints.time, coach.on);
    this.hints.step(slow, word, this.book);
    if (this.phase === "riding" && ride.z < LODGE && ride.mode === "ride") this.arrive();
  }

  /** Flags beside the rider give way with a soft knock, and that is all */
  private tip(): void {
    if (this.poles.step(this.ride) > 0) this.ears.play("bump", 0.35);
  }

  /** Into something that stands on a training ground: it is seen and heard, and costs nothing */
  private bump(): void {
    this.ears.play("bump");
    this.view.spray.burst(this.ride, 14);
    this.chase.bump(0.7);
  }

  /** Well done: in words the first time, later with a sparkle beside the rider */
  private cheer(word: Word): void {
    if (!this.told.has(word)) this.options.onWord(word, "good");
    this.told.add(word);
    this.ears.play(word === "strip" || word === "carve" || word === "swap" ? word : "clean");
    this.view.spray.glitter(this.ride.x, this.ride.y + 0.5, this.ride.z, 7);
  }

  /** Coins won or lost, and why */
  private pay(word: Word, coins: number, tone: "good" | "bad" = "good"): void {
    this.day.earn(coins);
    this.options.onWord(word, tone, coins);
  }

  /** Half a minute before the lift closes: whoever cannot be down by then is on the last run */
  private call(): void {
    const late = (this.ride.z - LODGE) / PACE > DAY.call;
    this.options.onWord(late ? "last" : "call", "plain");
  }

  private pick(): void {
    const found = reached(this.course, this.ride);
    let changed = false;
    for (const item of found) {
      if (item.kind === "strip") {
        if (this.ride.push(item.yaw)) this.cheer("strip");
        continue;
      }
      item.taken = true;
      this.caving?.took(item);
      changed = true;
      const { flow, switched } = this.ride;
      const worth = (flow >= CHANGE.flow ? 2 : 1) * (item.twice ? 2 : 1) * (switched ? 2 : 1);
      if (item.kind === "coin") this.day.earn(worth);
      else if (item.kind === "cocoa" || item.kind === "helmet") this.find(item.kind);
      else if (this.day.heal() === "life") this.options.onWord("life", "good");
      else this.options.onWord("spare", "good", DAY.spare);
      this.view.spray.glitter(item.x, item.y, item.z, item.kind === "coin" ? 5 : 14);
      this.ears.play(item.kind === "coin" ? "coin" : "pack");
    }
    if (changed) this.view.lay(this.course);
  }

  /** Over a log, or into it */
  private logs(): void {
    const { ride, course, trod } = this;
    for (const item of course) {
      if (item.kind !== "log" || Math.abs(item.z - ride.z) > 6) continue;
      const how = crossed(item, ride, trod);
      if (how === "into") ride.stumble();
      if (how !== "over") continue;
      this.pay("over", LOG.over);
      this.done("log");
      this.tick(["ollie"]);
      this.coach.right("log");
    }
    trod.x = ride.x;
    trod.z = ride.z;
  }

  /** A move has been ridden: its name, sometimes coins, and a tick in the book the first time */
  private name(did: Did): void {
    const { ride, time, ears, view } = this;
    this.tick([this.ridden.tell(did, ride)]);
    const knows = KNOWS[did];
    if (knows) this.done(knows);
    if (did === "slalom") this.coach.right("link");
    if (did === "half") this.coach.right("half");
    ears.play(did === "carve" || did === "slalom" ? "carve" : "clean");
    view.spray.glitter(ride.x, ride.y + 0.5, ride.z, 7);
    const last = this.paid.get(did) ?? -STALE;
    // Over and over the same is only play; a row of carves is worth more with each one
    const pays = did === "slalom" ? Math.min(LINKED, ride.chain) : time - last < STALE ? 0 : (PAYS[did] ?? 0);
    if (pays) {
      this.day.earn(pays);
      this.paid.set(did, time);
    }
    this.options.onNamed(did, did === "slalom" ? ride.chain : 0, pays);
  }

  /** Something else than coins and packs */
  private find(kind: "cocoa" | "helmet"): void {
    if (kind === "cocoa") {
      this.pay("cocoa", DAY.cocoa);
      return;
    }
    this.day.helmet = true;
    this.options.onWord("helmet", "good");
  }

  private meet(): void {
    const met = this.people.meet(this.ride);
    if (!met) return;
    if (met.kind === "passed") {
      if (!met.polite) return;
      this.pay("polite", DAY.polite);
      return;
    }
    if (met.bad) {
      this.ears.play("people");
      this.people.knock(this.ride);
      this.ending = SEEN;
      return;
    }
    this.ride.shake = 1;
    this.ride.vx *= 0.4;
    this.ride.vz *= 0.4;
    this.chase.bump(0.6);
    this.ears.play("people");
    this.pay("bumped", met.mine ? -DAY.bumped : 0, "bad");
  }

  private hear(event: RideEvent): void {
    const { onWord } = this.options;
    const { ride, view } = this;
    this.day.tally.hear(event);
    this.tick(this.ridden.hear(event));
    if (event.kind === "change") {
      this.done("steer");
      if (event.verdict === "perfect") {
        this.coach.right("change");
        this.day.perfect += 1;
        if (event.round >= ROUND) this.day.earn(1);
        if (ride.flow >= CHANGE.flow && ride.flow > this.flow) onWord("double", "good");
        else this.cheer("perfect");
      }
      this.flow = ride.flow;
      if (event.verdict !== "shaky") return;
      onWord("shaky", "bad");
      this.ears.play("shaky");
    } else if (event.kind === "swerve") {
      onWord("swerve", "bad");
      this.chase.bump(0.6);
    } else if (event.kind === "caught") {
      this.caught = event.edge;
    } else if (event.kind === "fall") {
      this.coach.down(event.why, event.why === "edge" ? this.caught : null, this.sight);
      this.caught = null;
      this.falls.push({ x: ride.x, z: ride.z, run: this.prints.run });
      view.spray.burst(ride, 16);
      this.ears.play("fall");
      this.chase.bump(1);
    } else if (event.kind === "up") {
      this.coach.up();
      if (this.helped) this.tick(["rise"]);
      this.helped = false;
    } else if (event.kind === "slips") {
      this.ears.play("shaky");
    } else if (event.kind === "saved") {
      const { coins } = this.day;
      this.day.earn(-DAY.saved);
      this.coach.right("save");
      this.coach.paid("saved", coins - this.day.coins);
      this.done("roll");
      this.ears.play("saved");
      view.spray.burst(ride, 10);
    } else if (event.kind === "hurt") {
      // Deep snow takes one softly, and the very first run of all is there to try things out
      const free = ride.soft > 0.5 ? "soft" : this.day.run === 0 && this.book.games === 0 ? "first" : null;
      this.coach.paid(free ?? (this.day.helmet ? "helmet" : "heart"));
      if (!free && this.day.hurt()) this.finish("falls");
    } else if (event.kind === "land") {
      this.body.land(event.hard);
      this.ears.play("land", Math.min(1, 0.25 + event.hard * 0.22));
      if (event.hard <= 1.5) return;
      view.spray.burst(ride, 14);
      this.chase.bump(Math.min(0.6, event.hard * 0.12));
      if (ride.stance.low > 0.5 && !event.hopped) {
        this.pay("soft", DAY.soft);
      }
    } else if (event.kind === "ollie") {
      view.spray.puff(ride.x, ride.y, ride.z, 6);
      this.ears.play("hop");
    } else if (event.kind === "waver") {
      onWord("late", "bad");
      this.ears.play("shaky");
    } else if (event.kind === "stumble") {
      onWord("stumble", "bad");
      this.ears.play("bump", 0.8);
      view.spray.burst(ride, 12);
      this.chase.bump(0.6);
    } else if (event.kind === "net") {
      onWord("net", "plain");
      this.ears.play("bump");
      view.spray.burst(ride, 10);
      this.chase.bump(0.5);
    } else if (event.kind === "bump") {
      this.ears.play("bump");
      view.spray.burst(ride, 8);
    }
  }

  /** In a cave, or on the way back from it */
  private away(dt: number): void {
    const { caving, hands } = this;
    if (!caving) return;
    this.time += dt;
    const { steer } = hands.read(this.time);
    if (!caving.step(dt, hands.busy, steer)) {
      if (caving.phase && caving.phase !== this.phase) {
        this.enter(caving.phase);
        if (caving.phase === "rewind") this.ears.play("back");
      }
      caving.show(dt, this.time);
      return;
    }
    const lost = caving.trip?.made === null;
    const back = caving.trip?.walk && this.course.some((i) => i.twice && !i.taken);
    const got = caving.goOn(this.ride, this.day.run, this.prints);
    this.shadow.rewind(caving.wound);
    this.course.push(...caving.above(this.ride.z));
    this.body.reset();
    this.view.lay(this.course);
    this.settle();
    this.enter("riding");
    if (got.length) this.options.onGifts(got);
    else if (lost) this.options.onWord("caveShut", "plain");
    else if (back) this.options.onWord("caveCoins", "good");
  }

  /** Between sitting down and getting ready to stand up */
  private get rides(): boolean {
    const { t } = this.chair;
    return this.phase === "lift" && t > CHAIR.sit + 0.7 && t < CHAIR.stand - 1;
  }

  private get hurrying(): boolean {
    return this.rides && this.hands.busy;
  }

  /** On the chair */
  private carry(frame: number): void {
    const { chair, day } = this;
    // Whoever has seen enough holds a key, and time runs faster
    const dt = frame * (this.hurrying ? HURRY : 1);
    if (day.pass(dt)) this.options.onWord("last", "plain");
    const before = chair.t;
    const event = chair.step(dt);
    // A flag met on the last metres comes to rest while one waits for the chair
    if (this.poles.bent.size) for (let t = 0; t < dt; t += STEP) this.poles.step(null);
    const next = HOURS[Math.min(day.run + 1, RUNS - 1)];
    this.view.setTones(blendTones(TONES[day.hour], TONES[next], ease(chair.hours)));
    this.shadeDue -= dt;
    if (this.shadeDue <= 0 && chair.seated) {
      this.view.shadows();
      this.shadeDue = 0.12;
    }
    if (before < CHAIR.stand) this.steady = true;
    else if (this.hands.busy) this.steady = false;
    if (event === "seated") {
      this.view.spray.burst(this.ride, 4);
      this.ears.play("sit");
    }
    if (event === "off") {
      if (this.steady) {
        this.pay("steady", DAY.steady);
        if (this.sat) this.tick(["lift"]);
      }
      this.upTop();
    }
  }

  private show(dt: number): void {
    const { ride, before, view } = this;
    const paused = this.phase === "paused";
    const phase = paused ? this.resumeTo : this.phase;
    const moving = paused ? 0 : dt * this.slowed;
    let figure: Figure;
    let [x, y, z] = [ride.x, ride.y, ride.z];
    if (phase === "lift") {
      ({ figure, x, y, z } = this.chair.figure());
      this.chair.see(view.camera, this.options.calm);
    } else {
      const u = !paused && (phase === "riding" || phase === "learning") ? this.owed / STEP : 1;
      x = before.x + (ride.x - before.x) * u;
      y = before.y + (ride.y - before.y) * u;
      z = before.z + (ride.z - before.z) * u;
      const aboard = this.trainer?.aboard();
      if (aboard) {
        ({ figure, x, y, z } = aboard.figure());
      } else {
        const { yaw } = ride;
        ride.yaw = before.yaw + wrap(yaw - before.yaw) * u;
        figure = this.body.figure(ride, this.controls.steer, Math.max(moving, 1e-4));
        ride.yaw = yaw;
      }
      if (aboard) aboard.see(view.camera, this.options.calm);
      else if (!paused) {
        this.chase.lean = this.lean.of(ride, this.stag.ahead ?? this.roller.ahead);
        this.chase.glance = this.stag.sight;
        this.chase.update(ride, x, y, z, moving);
      }
    }
    view.place(figure, x, y, z);
    view.bend(this.poles.bent);
    const { trainer } = this;
    const people = trainer ? { all: trainer.stage.people } : phase === "lift" ? null : this.people;
    if (people) this.crowd.show(people, view, Math.max(moving, 1e-4));
    view.ice(trainer?.ice ?? this.mountain.sheets);
    const signs = phase === "riding" ? this.coach.marks : phase === "learning" ? this.taught : [];
    view.signs(signs, { x, z, yaw: ride.yaw });
    const lifted = phase === "lift" ? this.chair : null;
    view.chairs(this.rope, this.time, lifted ?? this.trainer?.aboard() ?? null);
    if (this.caving && !paused) {
      this.caving.after(dt, view.camera);
      if (phase === "riding") this.caving.keep(moving, figure, ride, [x, y, z], this.day, this.prints);
    }
    this.figure = figure;
    if (!this.trainer) this.stag.show(this.time);
    this.roller.show();
    this.shadow.show(moving, phase === "riding");
    view.draw(ride, trainer?.prints ?? this.prints, this.time, moving);
    this.at.set(x, y + 1, z).project(view.camera);
  }

  /** What is said about this moment. A fall that can still be rolled off says so on its own card */
  private get coached(): Pick<State, "asks" | "slow" | "means" | "fall"> {
    const { phase, coach } = this;
    if (phase !== "riding") return { asks: null, slow: false, means: null, fall: null };
    const { slowed, fall, means } = coach;
    const own = slowed?.id === "save" && fall;
    const quiet = own || this.ending > 0 || this.stag.crossing;
    return { asks: quiet ? null : coach.line, slow: slowed !== null, means: quiet ? null : means, fall };
  }

  /** The key that is good now, whether time goes slowly for it or not: the one that is asked for */
  private get asked(): Press | null {
    const { coach } = this;
    return coach.slowed?.line.press ?? coach.ask?.press ?? null;
  }

  /** On a training ground: what the ride itself shows, and the places the exercise is about */
  private get taught(): Mark[] {
    const { trainer } = this;
    if (!trainer || trainer.chair || trainer.passed) return [];
    const shows = trainer.what.shows ?? [];
    const { due, cue, ride } = trainer;
    // What is asked for in words has its green; without words the snow speaks for itself
    const found = moments(this.sight).filter((m) => shows.includes(m.id));
    // In the film nobody is asked for anything
    const own = trainer.beat === "see" ? found.map((m) => ({ ...m, marks: m.marks.filter((mark) => mark.tone !== "good") })) : found;
    const marks = cue && due && trainer.beat !== "see" ? [...own.flatMap((m) => m.marks.filter((mark) => mark.tone === "warn")), ...green(due, ride)] : [...signs(own)];
    const [sheet] = trainer.ice;
    if (!sheet) return marks;
    const { brake, stop } = places(sheet);
    if (trainer.beat !== "see" && trainer.stage.s > (trainer.stage.sheet?.from ?? 0)) return [{ ...stop, kind: "band", tone: "good", level: 0.75 }, ...marks];
    const flat = free(this.controls) && trainer.beat !== "see";
    return [{ ...brake, kind: "band", tone: flat ? "good" : "warn", level: 0.85 }, ...marks];
  }

  /** Where the two ways part, which of them is which: once a day, at the ways themselves */
  private get ways(): Signpost[] {
    const { ride, phase, coach } = this;
    const near = this.day.run === 0 && ride.z < FORK.from && ride.z > FORK.to;
    if (phase !== "riding" || !near || ride.mode === "fall" || coach.line || coach.fall) return [];
    return WAYS.flatMap(({ piste, s, d, word }) => {
      const { x, z } = this.mountain.place(piste, s, d);
      this.spot.set(x, this.mountain.height(x, z) + 2.4, z).project(this.view.camera);
      if (this.spot.z > 1 || Math.abs(this.spot.x) > 1.6 || Math.abs(this.spot.y) > 0.9) return [];
      return [{ word, x: (this.spot.x + 1) / 2, y: (1 - this.spot.y) / 2 }];
    });
  }

  /** The places before and behind the ice ahead, named in the picture for whoever does not know them yet */
  private get tags(): Tag[] {
    const { trainer, coach, ride, phase } = this;
    let sheet: Sheet | undefined;
    if (phase === "learning" && trainer && !trainer.passed && trainer.beat !== "again") [sheet] = trainer.ice;
    else if (phase === "riding" && coach.on && ride.mode === "ride" && (coach.fresh("iceAhead") || coach.fresh("ice"))) {
      const near = ride.sheets.find((s) => Math.hypot(s.x - ride.x, s.z - ride.z) < s.long + SEE.after);
      sheet = iceAhead(ride.sheets, ride.x, ride.z, ride.downhill, NAMED)?.sheet ?? near;
    }
    if (!sheet) return [];
    const { brake, stop } = places(sheet);
    const steps = trainer?.steps;
    // Beside the way, each at its own distance, so that none lies on another from afar
    return ([[brake, 3], [stop, 6]] as const).flatMap(([place, aside], i): Tag[] => {
      const [sin, cos] = [Math.sin(place.yaw), Math.cos(place.yaw)];
      const mid = place.long / 2;
      const x = place.x + sin * mid + cos * aside;
      const z = place.z - cos * mid + sin * aside;
      this.spot.set(x, this.mountain.height(x, z) + 0.5, z).project(this.view.camera);
      // A little beyond the side of a narrow window the page keeps it at the edge
      if (this.spot.z > 1 || Math.abs(this.spot.x) > 1.6 || Math.abs(this.spot.y) > 0.98) return [];
      return [{ step: i, x: (this.spot.x + 1) / 2, y: (1 - this.spot.y) / 2, name: SITUATIONS.ice.cues[i].name, state: steps?.[i] ?? "todo" }];
    });
  }

  private readonly spot = new Vector3();
  private readonly at = new Vector3();
  /** The rider as last drawn, and how slowly time goes where it is narrow */
  private figure: Figure | null = null;
  private lens = 1;

  private state(): State {
    const { ride, hands, phase, day, chair, trainer } = this;
    const riding = phase === "riding" && this.ending <= 0;
    const lift = (phase === "paused" ? this.resumeTo : phase) === "lift";
    const sits = lift ? chair : trainer?.beat === "see" ? null : trainer?.aboard();
    const ring = sits?.ring ?? null;
    return {
      phase,
      run: day.run,
      lives: day.lives,
      coins: day.coins,
      helmet: day.helmet,
      flow: ride.flow,
      moves: movesOf(ride, hands, riding, phase === "learning" ? trainer : null, this.asked),
      hint: riding ? this.hints.now : null,
      ...this.coached,
      tags: this.tags,
      ways: this.ways,
      idle: this.rides,
      ring,
      // On the training ground there is more time for it
      ringNow: ring !== null && (sits?.t ?? 0) > CHAIR.sit - (lift ? CHAIR.near : NEAR),
      white: lift ? chair.white : 0,
      gifts: this.caving?.gifts.all.join(" ") ?? "",
      lens: this.caving && !trainer ? this.caving.lens : 0,
      at: { x: (this.at.x + 1) / 2, y: (1 - this.at.y) / 2 },
    };
  }

  // ── the end ──

  private finish(_end: End): void {
    const before = merge(this.book, this.options.book());
    this.best = before.games > 0 ? before.coins : null;
    this.record = this.best !== null && this.day.coins > this.best;
    this.write((book) => ({
      ...book,
      games: book.games + 1,
      coins: Math.max(book.coins, this.day.coins),
    }));
    this.shadow.keep();
    this.view.sketch(null);
    this.poles.rest();
    this.view.bend(this.poles.bent);
    this.enter("above");
    this.caving?.rest();
    this.stag.rest();
    this.roller.rest();
    this.stag.hooves.mesh.visible = false;
    const { sheet, caption, calm } = this.options;
    this.picture = new Drawing(
      ...([this.view, sheet, this.mountain, this.wood, this.prints, this.falls] as const),
      ...([TONES[this.day.hour], caption(this.day), this.ride] as const),
      this.stag.followed ? this.stag.mesh : null,
    );
    sheet.hidden = false;
    if (calm) this.picture.finish();
    this.fitPicture();
  }

  /** The mountain unfolds into the picture of the day */
  private unroll(dt: number): void {
    const { picture } = this;
    if (!picture) return;
    picture.step(dt);
    if (!picture.done) return;
    // It stands still from here on: once more, as sharp as the screen can show it
    this.fitPicture();
    this.enter("drawn");
  }

  private fitPicture(): void {
    this.picture?.hang(this.options.surface, this.pace.scale, this.options.under());
  }

  dispose(): void {
    cancelAnimationFrame(this.request);
    this.off.abort();
    this.hands.dispose();
    this.ears.dispose();
    this.view.dispose();
  }
}

const ease = (t: number): number => t * t * (3 - 2 * t);
const coarse = (): boolean => window.matchMedia("(pointer: coarse)").matches;
