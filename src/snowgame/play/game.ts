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
import { HUTS } from "../sim/map";
import { Mountain } from "../sim/mountain";
import { People } from "../sim/people";
import { Prints, RUNS } from "../sim/prints";
import { Ride, wrap } from "../sim/ride";
import type { Controls, RideEvent } from "../sim/ride";
import { has, mark, merge, nextSkill } from "../sim/skills";
import type { Skill, SkillBook } from "../sim/skills";
import { CHANGE, STEP } from "../sim/tuning";
import { Wood } from "../sim/wood";
import { Drawing } from "../drawing/drawing";
import type { Fallen } from "../drawing/drawing";
import { CAVES } from "../cave/caves";
import type { Caving } from "../cave/caving";
import { ChaseCamera } from "./camera";
import { CHAIR, ChairRide } from "./chair";
import { Crowd } from "./crowd";
import { Ears } from "./ears";
import { Hands } from "./input";
import { Lean } from "./lean";
import type { Move } from "./input";
import { movesOf } from "./moves";
import { Pace } from "./pace";
import { Roller } from "./roller";
import { Mountainside } from "./scene";
import { Shadow } from "./shadow";
import { Stag } from "./stag";
import { Trainer } from "./trainer";
import type { GameOptions, Phase, State } from "./types";
import type { Word } from "./words";

/** So many times as fast goes the lift while a key is held */
const HURRY = 3.5;
/** The first early edges of a day only shake the rider */
const PARDONS = 2;
/** A turn that has come round so far, in degrees, is a finished one */
const ROUND = 60;
/** Here the slope runs out into the lift */
const LODGE = -604;
/** From here the signs of the first fork can be read */
const FORK = -16;
/** Seconds of the slow moment of a caught edge, and how slow it is */
const HELD = 0.34;
const SLOW = 0.14;
/** While a fall can still be rolled off, time goes slowly enough to find the key */
const SAVING = 0.32;

export class SnowGame {
  readonly mountain: Mountain;
  readonly wood: Wood;
  readonly hands: Hands;
  readonly prints = new Prints();
  readonly stag: Stag;
  readonly roller: Roller;
  readonly ears = new Ears();
  /** Oneself, the day before */
  readonly shadow: Shadow;
  ride: Ride;
  day = new Day();
  course: Item[] = [];
  people: People;
  phase: Phase = "ready";
  book: SkillBook;
  chair: ChairRide;
  trainer: Trainer | null = null;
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
  private controls: Controls = { steer: 0, crouch: 0, tall: 0 };
  private owed = 0;
  private last = 0;
  private held = 0;
  /** Cheers that have been given today: each is said once, afterwards the marks say it */
  private readonly told = new Set<Word>();
  /** Good turns in a row, as last told */
  private flow = 0;
  private resumeTo: Phase = "riding";
  /** Lessons the chair has offered today, and the one that is practised at the top */
  private readonly offered: Skill[] = [];
  /** Hands off all the way down from the chair */
  private steady = true;
  /** The best day before this one, if there was one, and whether this one was better */
  best: number | null = null;
  record = false;
  private toLearn: Skill | null = null;
  /** Only one training ground, opened from a lesson of the course */
  alone = false;
  private pardons = PARDONS;
  private forked = false;
  private readonly falls: Fallen[] = [];
  picture: Drawing | null = null;
  private request = 0;
  private shadeDue = 0;
  private readonly before = { x: 0, y: 0, z: 0, yaw: 0 };
  /** Coins that have come up from the snow since the last picture */
  private readonly sprung: Item[] = [];
  private readonly off = new AbortController();
  /** Stands still for a script that asks for every frame itself */
  manual = false;

  static async create(options: GameOptions): Promise<SnowGame> {
    const mountain = new Mountain();
    const wood = new Wood(mountain, 7, coarse() ? 1100 : 1900);
    const { canvas, calm } = options;
    const rope = new Rope(mountain);
    for (const { x, z } of rope.towers) wood.block(x, z, 0.45);
    for (const [x, z, , width] of HUTS) wood.block(x, z, width * 0.62);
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
    this.hands.onAny = () => this.any();
    this.stag = new Stag(view, mountain, options.calm);
    this.shadow = new Shadow(view, mountain, options.ghost);
    this.roller = new Roller(view, mountain, wood.near);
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

  private fresh(): Ride {
    const { goofy } = this.options;
    const can = (skill: Skill): boolean => has(this.book, skill);
    const near = this.caving?.near(this.wood.near) ?? this.wood.near;
    const ride = new Ride(this.mountain, {
      goofy,
      turns: can("turn"),
      slip: can("slip"),
      leaf: can("leaf"),
      save: can("fall"),
      rise: can("rise"),
      slipToe: can("slipToe"),
      leafToe: can("leafToe"),
      traverse: can("traverse"),
      ice: can("ice"),
      carve: can("carve"),
      switch: can("switch"),
      pardons: this.pardons,
      hard: HARD[this.day.hour],
      trees: near,
    });
    this.caving?.equip(ride, this.prints);
    return ride;
  }

  private chairs(): ChairRide {
    const { piste, s, d } = START.summit;
    const to = this.mountain.place(piste, s, d);
    return new ChairRide(this.mountain, this.rope, this.options.goofy, to);
  }

  /** A new morning */
  restart(): void {
    this.day = new Day();
    this.prints.clear();
    this.falls.length = 0;
    this.offered.length = 0;
    this.told.clear();
    this.caving?.reset();
    this.stag.reset();
    const made = this.shadow.reset();
    this.toLearn = null;
    this.alone = false;
    this.trainer = null;
    this.pardons = PARDONS;
    this.forked = false;
    this.picture?.close();
    this.picture = null;
    // The last picture was drawn as sharp as the screen can show; riding goes back to its own pace
    this.resize();
    this.options.sheet.hidden = true;
    this.time = 0;
    this.light(this.day.hour);
    this.beginRun();
    if (made || !this.warmed) this.view.warm();
    this.warmed = true;
    this.enter("ready");
    this.hands.onFirst = () => this.enter("riding");
  }

  /** The rider at the top of this run, everything laid out on the snow */
  private beginRun(): void {
    const { run } = this.day;
    if (run > 0) this.prints.next();
    this.lay();
    this.people = new People(this.mountain, run, this.caving?.beside);
    this.crowd.clear();
    this.ride = this.fresh();
    const start = run === 0 ? START.dawn : START.summit;
    const p = this.mountain.place(start.piste, start.s, start.d);
    this.ride.put(p.x, p.z, run > 0 && this.ride.turns ? 3.2 : 0);
    this.body.reset();
    this.settle();
    this.shadow.begin(run);
    this.roller.begin(run);
    const met = this.book.deer ?? 0;
    if (this.stag.begin(run, met)) this.write((book) => ({ ...book, deer: met + 1 }));
  }

  /** Coins, packs, and strips for whoever can ride along them */
  private lay(): void {
    const turns = has(this.book, "turn");
    this.course = layCourse(this.mountain, this.day.run).filter((i) => turns || i.kind !== "strip");
    if (this.caving) {
      this.course.push(...this.caving.begin(this.day.run));
      this.view.shadows();
    }
    this.view.lay(this.course);
  }

  private settle(): void {
    this.owed = 0;
    this.sprung.length = 0;
    this.held = 0;
    this.chase.cut();
    this.keep();
  }

  private light(hour: Hour): void {
    this.view.setTones(TONES[hour]);
    this.view.shadows();
  }

  private enter(phase: Phase): void {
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
    this.chair.begin(this.ride.x, this.ride.z, this.ride.yaw);
    this.toLearn = null;
    this.enter("lift");
  }

  private upTop(): void {
    this.day.next();
    this.light(this.day.hour);
    this.beginRun();
    if (this.toLearn) this.learn(this.toLearn);
    else this.setOff();
  }

  /** Off the summit: which run it is */
  private setOff(): void {
    this.enter("riding");
    const { run } = this.day;
    if (run >= 1 && run <= 3) this.options.onWord(`run${run as 1 | 2 | 3}`, "plain");
  }

  // ── lessons ──

  /** The page has shown the lesson: practise it at the top, or ride on */
  answer(practise: boolean): void {
    if (this.phase !== "card") return;
    const skill = this.offered[this.offered.length - 1];
    if (skill) this.write((book) => mark(book, skill, { seen: true }));
    this.toLearn = practise ? skill : null;
    this.chair.hold = false;
    this.enter("lift");
  }

  private write(change: (book: SkillBook) => SkillBook): void {
    this.book = change(merge(this.book, this.options.book()));
    this.options.onBook(this.book);
  }

  /** Takes over what has been learned in another tab */
  reread(): void {
    this.book = merge(this.book, this.options.book());
  }

  /** The training ground of one skill; `alone` when somebody came from its lesson for this only */
  learn(skill: Skill, alone = false): void {
    this.alone = alone;
    if (alone) this.write((book) => mark(book, skill, { seen: true }));
    this.hands.onFirst = null;
    this.trainer = new Trainer(this.mountain, skill, this.options.goofy, this.rope, (news) => {
      if (news.kind === "passed") this.write((book) => mark(book, skill, { passed: true }));
      this.options.onTrainer(news);
    });
    this.ride = this.trainer.ride;
    this.view.lay([]);
    this.caving?.rest();
    this.body.reset();
    this.settle();
    this.enter("learning");
  }

  /** Back to the mountain, with the skill or without it */
  leave(): void {
    if (this.phase !== "learning") return;
    this.trainer = null;
    if (this.alone) {
      this.restart();
      return;
    }
    this.lay();
    this.ride = this.fresh();
    const p = this.mountain.place(START.summit.piste, START.summit.s, START.summit.d);
    this.ride.put(p.x, p.z, this.ride.turns ? 3.2 : 0);
    this.body.reset();
    this.settle();
    this.setOff();
  }

  // ── hands ──

  private move(move: Move): void {
    if (this.phase === "learning") {
      this.trainer?.move(move);
      return;
    }
    if (this.phase !== "riding") return;
    if (move === "help") this.ride.help();
    if (move === "hop" && this.ride.hop()) {
      this.view.spray.puff(this.ride.x, this.ride.y, this.ride.z, 14);
      this.ears.play("hop");
    }
    if (move === "turn" && !this.ride.flip() && this.ride.turns) this.hands.tapTo(-this.ride.side);
    if (move === "carve") this.ride.tip();
    if (move === "switch") this.ride.swap();
  }

  /** Whoever has learned the chairlift gets twice the coins for riding it well */
  private get lifted(): number {
    return has(this.book, "lift") ? 2 : 1;
  }

  private any(): void {
    if (this.phase === "above") {
      this.picture?.finish();
    } else if (this.phase === "learning") {
      this.trainer?.touch();
    } else if (this.phase === "lift" && this.chair.press()) {
      this.pay("seat", DAY.seat * this.lifted);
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
    else if (phase === "lift" || phase === "card") this.carry(dt);
    if (phase === "above") this.unroll(dt);
    else if (phase !== "drawn") this.show(dt);
    this.ears.follow(this, dt);
    this.options.onState(this.state());
  }

  private get slowed(): number {
    if (this.held > 0) return SLOW;
    return this.ride.saving > 0 && this.ride.mode === "fall" ? SAVING : this.lens * this.stag.pace;
  }

  private advance(dt: number): void {
    this.held = Math.max(0, this.held - dt);
    const { ride, caving } = this;
    this.lens = caving && !this.trainer ? caving.pace(ride, this.people, dt, this.wood.near) : 1;
    this.owed += dt * this.slowed;
    while (this.owed >= STEP) {
      this.owed -= STEP;
      this.time += STEP;
      this.keep();
      if (this.trainer) {
        this.trainer.step(this.hands);
        continue;
      }
      this.controls = this.hands.read(this.time, STEP);
      ride.leafing = this.hands.held.has("leaf") && has(this.book, "leaf");
      ride.step(this.controls);
      this.shadow.step(ride);
      caving?.pull(ride);
      this.prints.follow(ride);
      this.people.step(ride);
      for (const guest of [this.stag, this.roller]) this.sprung.push(...guest.step(STEP, ride, this.ears));
      for (const event of ride.events.splice(0)) this.hear(event);
      if (this.phase !== "riding") return;
    }
    if (this.trainer) return;
    this.pardons = ride.pardons;
    if (this.day.pass(dt)) this.call();
    if (caving?.enters(ride) && this.figure) {
      caving.fallIn(ride, this.figure, this.day, this.prints, this.course);
      this.enter("cave");
      return;
    }
    const sprung = this.sprung.splice(0);
    this.course.push(...sprung);
    const called = callCoins(this.course, ride, caving?.reach ?? 0, dt * this.slowed);
    if (called || sprung.length) this.view.lay(this.course);
    this.pick();
    this.meet();
    this.fork();
    if (this.phase === "riding" && ride.z < LODGE && ride.mode === "ride") this.arrive();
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
    const quick = this.ride.turning ? 9 : 5.5;
    const late = (this.ride.z - LODGE) / quick > DAY.call;
    this.options.onWord(late ? "last" : "call", "plain");
  }

  /** Before the first fork of the day, what the two colours of the signs mean */
  private fork(): void {
    if (this.day.run !== 1 || this.forked || this.ride.z > FORK) return;
    this.forked = true;
    this.options.onWord("fork", "plain");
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
      else if (item.kind !== "pack") this.found(item.kind);
      else if (this.day.heal() === "life") this.options.onWord("life", "good");
      else this.options.onWord("spare", "good", DAY.spare);
      this.view.spray.glitter(item.x, item.y, item.z, item.kind === "coin" ? 5 : 14);
      this.ears.play(item.kind === "coin" ? "coin" : "pack");
    }
    if (changed) this.view.lay(this.course);
  }

  /** Something else than coins and packs */
  private found(kind: "cocoa" | "helmet"): void {
    const { onWord } = this.options;
    if (kind === "helmet") {
      this.day.helmet = true;
      onWord("helmet", "good");
    } else if (has(this.book, "carve") && this.ride.turns) {
      this.ride.charge = 1;
      onWord("full", "good");
    } else this.pay("cocoa", DAY.cocoa);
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
      this.day.end = "people";
      this.finish("people");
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
    if (event.kind === "change") {
      if (event.verdict === "perfect") {
        this.day.perfect += 1;
        if (event.round >= ROUND && has(this.book, "shape")) this.day.earn(1);
        if (ride.flow >= CHANGE.flow && ride.flow > this.flow) onWord("double", "good");
        else this.cheer("perfect");
      }
      this.flow = ride.flow;
      if (event.verdict !== "shaky") return;
      onWord("shaky", "bad");
      this.ears.play("shaky");
    } else if (event.kind === "swing") {
      this.cheer("swing");
    } else if (event.kind === "chatter") {
      if (!this.stag.crossing) onWord("chatter", "bad");
    } else if (event.kind === "swerve") {
      onWord("swerve", "bad");
      this.chase.bump(0.6);
    } else if (event.kind === "fall") {
      onWord(event.why === "edge" ? "caught" : event.why, "bad");
      this.falls.push({ x: ride.x, z: ride.z, run: this.prints.run });
      this.held = event.why === "edge" || event.why === "flat" ? HELD : 0;
      view.spray.burst(ride, 16);
      this.ears.play("fall");
      this.chase.bump(1);
    } else if (event.kind === "saved") {
      this.pay("saved", -DAY.saved);
      this.ears.play("saved");
      view.spray.burst(ride, 10);
    } else if (event.kind === "hurt") {
      // Deep snow takes one softly
      if (ride.soft > 0.5) return;
      if (this.day.helmet) onWord("knock", "good");
      if (this.day.hurt()) this.finish("falls");
    } else if (event.kind === "land") {
      this.body.land(event.hard);
      this.ears.play("land", Math.min(1, 0.25 + event.hard * 0.22));
      if (event.hard <= 1.5) return;
      view.spray.burst(ride, 14);
      this.chase.bump(Math.min(0.6, event.hard * 0.12));
      if (ride.crouch > 0.5 && !event.hopped) {
        this.pay("soft", DAY.soft);
      }
    } else if (event.kind === "carve" || event.kind === "swap") {
      this.cheer(event.kind);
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
    const { steer } = hands.read(this.time, dt);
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
    const { t, hold } = this.chair;
    return this.phase === "lift" && !hold && t > CHAIR.sit + 0.7 && t < CHAIR.stand - 1;
  }

  private get hurrying(): boolean {
    return this.rides && this.hands.busy;
  }

  /** On the chair */
  private carry(frame: number): void {
    const { chair, day } = this;
    // Whoever has seen enough holds a key, and time runs faster
    const dt = frame * (this.hurrying ? HURRY : 1);
    if (!chair.hold && day.pass(dt)) this.options.onWord("last", "plain");
    const before = chair.t;
    const event = chair.step(dt);
    const skill = nextSkill(this.book, this.offered);
    if (before < CHAIR.lesson && chair.t >= CHAIR.lesson && skill) {
      this.offered.push(skill);
      chair.hold = true;
      this.enter("card");
      this.options.onLesson(skill);
    }
    const next = HOURS[Math.min(day.run + 1, RUNS - 1)];
    this.view.setTones(blendTones(TONES[day.hour], TONES[next], ease(chair.hours)));
    this.shadeDue -= dt;
    if (this.shadeDue <= 0 && chair.seated && !chair.hold) {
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
        this.pay("steady", DAY.steady * this.lifted);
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
    if (phase === "lift" || phase === "card") {
      ({ figure, x, y, z } = this.chair.figure());
      this.chair.see(view.camera, this.options.calm);
    } else {
      const u = !paused && (phase === "riding" || phase === "learning") ? this.owed / STEP : 1;
      x = before.x + (ride.x - before.x) * u;
      y = before.y + (ride.y - before.y) * u;
      z = before.z + (ride.z - before.z) * u;
      const own = this.trainer?.figure();
      const aboard = this.trainer?.aboard();
      if (aboard) {
        ({ figure, x, y, z } = aboard.figure());
      } else if (own) {
        figure = own;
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
    view.place(figure, x, y, z, ride.spin);
    if (!this.trainer && phase !== "lift") this.crowd.show(this.people, view, Math.max(moving, 1e-4));
    view.line(this.trainer?.line ?? null, this.trainer?.ice ?? null);
    const lifted = phase === "lift" || phase === "card" ? this.chair : null;
    view.chairs(this.rope, this.time, lifted ?? this.trainer?.aboard() ?? null);
    if (this.caving && !paused) {
      this.caving.after(dt, view.camera);
      if (phase === "riding") this.caving.keep(moving, figure, ride, [x, y, z], this.day, this.prints);
    }
    this.figure = figure;
    this.stag.show(this.time);
    this.roller.show();
    this.shadow.show(moving, phase === "riding");
    view.draw(ride, this.prints, this.time, moving);
    this.at.set(x, y + 1, z).project(view.camera);
  }

  private readonly at = new Vector3();
  /** The rider as last drawn, and how slowly time goes where it is narrow */
  private figure: Figure | null = null;
  private lens = 1;

  private state(): State {
    const { ride, hands, phase, day, chair, trainer } = this;
    const riding = phase === "riding";
    const knows = (skill: Skill): boolean => has(this.book, skill);
    const lift = (phase === "paused" ? this.resumeTo : phase) === "lift";
    return {
      phase,
      run: day.run,
      lives: day.lives,
      coins: day.coins,
      helmet: day.helmet,
      flow: ride.flow,
      ...movesOf(ride, hands, riding, knows, trainer),
      idle: this.rides,
      ring: lift ? chair.ring : (this.trainer?.aboard()?.ring ?? null),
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
    this.picture?.hang(this.options.surface, this.pace.scale);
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
