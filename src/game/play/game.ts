import { Quaternion, Vector3 } from "three";
import { Passing } from "../render/passer";
import type { ComicPipeline } from "../render/pipeline";
import { loadSuit } from "../render/wardrobe";
import { blendPose, POSES } from "../render/poses";
import type { ShowKind } from "../show/plan";
import { ScoreShow } from "../show/score-show";
import { DT } from "../sim/system";
import { BALL_MODE, type SimEvent, type Vec3 } from "../sim/types";
import { TUNING } from "../sim/world";
import { chargeOf } from "./aim";
import { CameraRig } from "./camera";
import type { Settings } from "./hud";
import type { Intent } from "./input";
import { Readout, readOut } from "./readout";
import { ShowFrame } from "./show-frame";
import { drawnRadius, PlayView } from "./view";
import { WayHome } from "./way-home";
import { Crossings } from "./crossings";
import { Hop } from "./hop";
import { CardWatch } from "./card-watch";
import { type GameOptions, type GameParts, Moment } from "./context";
import { applySetting, createParts, START } from "./parts";
import { Opening, OPENING_SECONDS } from "./opening";
import { meetingOf, type Shot } from "./shot";
import { handFree, putHome } from "./free-hand";
import { judgeThrow } from "./judge";
import { predictFlight } from "../sim/predict";
import { canCatch, dunkVelocity, echoAt, echoMeets } from "./alleyoop";
import { DUNK_RANGE, dunkFrom, DunkWatch } from "./dunk";
import { backToPicture, beginRewind, REWIND_SCALE, RewindStop, runBack, shotAt } from "./rewind";
import { closeGame } from "./timed";
import { type DebugHost, installDebug, uninstallDebug } from "./debug";
import { BEAT_STEPS, beatClicks } from "./universes";
import { browserStore } from "./records";
import { wordOf } from "./words";
import { LAKE } from "./sky";

export type { GameOptions } from "./context";

/** Where the light on the figure comes from while it falls, as the eye has it. */
const FALL_KEY = new Vector3(-0.4, 0.55, 0.75);
const PITCH_LIMIT = 1.45;
/** Until this many baskets are made, a throw let go in the circle goes in, however long the hold. */
const FORGIVEN = 2;
/** Steps a ball that went in keeps flying before it is called home. */
const RECALL_AFTER = 200;
/** Height above the lake at which the sky ends. */
const CEILING = 6;

/**
 * The game itself: fly, pluck a planet, wind up, throw it through the hoop of fire. Owns the
 * simulation, the picture, the sound and the interface, and plays the scoring show when a throw
 * is going in.
 */
export class Game {
  private readonly p: GameParts;
  /** Where the game is at, shared with the pieces that play it. */
  private readonly now = new Moment();
  private readonly readout: Readout;
  private readonly opening: Opening;
  /** What the fall goes past; null once the game is played. */
  private passing: Passing | null = null;
  private readonly scratch = new Vector3();
  private readonly point: Vec3 = { x: 0, y: 0, z: 0 };
  /** The scoring show as it plays, a frame at a time. */
  private readonly showFrame: ShowFrame;
  /** The picture of play and what is drawn over it. */
  private readonly view: PlayView;
  /** The way back to the valley. */
  private readonly wayHome: WayHome;
  /** Ways between universes, and where their hoops stand. */
  private readonly crossings: Crossings;
  /** Keeps a push that jumps off Saturn's rings a hop, unless it is held on. */
  private readonly hop = new Hop();
  /** Watches play for the cards. */
  private readonly cardWatch: CardWatch;
  /** Stops a rewind at the moment before a throw. */
  private readonly rewindStop = new RewindStop();
  /** The rewind is held since an earlier frame. */
  private rewindHeld = false;
  /** Sees the player fly through the hoop with the ball in hand. */
  private readonly dunkWatch = new DunkWatch();
  private readonly ghostPos: Vec3 = { x: 0, y: 0, z: 0 };
  private readonly off: (() => void)[] = [];
  private openingT = 0;
  private locked = false;

  constructor(root: HTMLElement, canvas: HTMLCanvasElement, pipeline: ComicPipeline, options: GameOptions) {
    this.readout = new Readout(root);
    this.p = createParts(root, canvas, pipeline, options, this.now);
    this.crossings = new Crossings(this.p, this.now);
    this.cardWatch = new CardWatch(this.p, this.now, {
      holeTimeFrom: (at) => this.crossings.holeTimeFrom(at),
    });
    this.view = new PlayView(this.p, this.now, {
      passDoor: () => this.crossings.pass(),
      placeHoop: (time) => this.crossings.placeHoop(time),
    });
    this.wayHome = new WayHome(this.p, this.now, {
      resume: () => this.resume(),
      publish: () => this.publish(),
    });
    this.showFrame = new ShowFrame(this.p, this.now, {
      placeWorld: (dt) => this.view.place(dt),
      afterStep: () => {
        this.handleEvents();
        this.judgeInk();
      },
      hoopOf: (shot) => this.crossings.hoopOf(shot),
      placeHoop: (time) => this.crossings.placeHoop(time),
      openPage: () => this.openPage(),
    });
    this.p.hud.onTimed = () => {
      if (this.now.phase === "play" && !this.now.paused && !this.now.resultsOpen) this.toggleTimed();
    };
    this.p.hud.onResults = (choice) => this.closeResults(choice);
    this.p.hud.onPage = () => this.openPage();
    // The way home is a plain link; with the game running it gets its short shot first
    const home = root.querySelector<HTMLAnchorElement>(".zx-home");
    if (home) {
      const onHome = (event: MouseEvent): void => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        this.wayHome.go();
      };
      home.addEventListener("click", onHome);
      this.off.push(() => home.removeEventListener("click", onHome));
    }

    const stance = this.p.actor.stance(this.now.aim, new Quaternion());
    const rest = { position: new Vector3(), target: new Vector3(), fov: 0 };
    const aspect = innerWidth / innerHeight;
    CameraRig.rest(START, this.now.aim, aspect, rest);
    this.opening = new Opening(options.fromLake, START, stance, rest, aspect, options.reduced);
    const { from, direction } = this.opening;
    this.passing = new Passing(this.p.stage.ids, from, direction, LAKE.y);
    this.p.stage.scene.add(this.passing.group);
    if (!options.reduced) blendPose(POSES.dive(), POSES.dive(), 0, this.p.actor.pose);
    this.now.phase = "opening";

    const onBlur = (): void => this.pause();
    window.addEventListener("blur", onBlur);
    this.off.push(() => window.removeEventListener("blur", onBlur));
    const onLock = (): void => {
      const locked = document.pointerLockElement === canvas;
      if (this.locked && !locked) this.pause();
      this.locked = locked;
    };
    document.addEventListener("pointerlockchange", onLock);
    this.off.push(() => document.removeEventListener("pointerlockchange", onLock));

    if (options.debug) installDebug(this.debugHost());
    root.dataset.mode = "play";
    this.publish();
  }

  /** False while a show or the close picture of a pluck has the screen. */
  get settled(): boolean {
    return this.now.phase === "play" && !this.p.pluck.active;
  }

  /** Everything the first pictures need: the suit, and what the graphics card has to prepare. */
  async warm(): Promise<void> {
    await loadSuit();
    await this.p.pipeline.warm(this.p.stage.scene, this.p.rig.camera);
  }

  resize(width: number, height: number): void {
    this.p.screen.set(width, height);
    this.p.rig.resize(width / height);
    this.now.dirty = true;
  }

  frame(dt: number): void {
    const intent = this.p.input.read(dt);
    if (intent.anyPressed) {
      this.p.audio.unlock(this.p.options.fromLake && this.now.wall < OPENING_SECONDS + 1);
    }
    if (intent.mutePressed) {
      this.setSetting("sound", !this.p.settings.sound);
      this.p.hud.setSetting("sound", this.p.settings.sound);
    }
    if (this.p.desk.open || this.now.resultsOpen) {
      // The book, or the page at the end of a timed game, is over the game: nothing moves
      if (this.now.dirty) this.view.draw();
      this.publish();
      return;
    }
    if (intent.timedPressed && this.now.phase === "play" && !this.now.paused) this.toggleTimed();
    if (intent.pagePressed && this.now.phase === "play" && !this.now.paused) {
      this.openPage();
      return;
    }
    if (this.now.paused) {
      if (intent.anyPressed) this.resume();
      else if (this.now.dirty) this.view.draw();
      return;
    }
    if (intent.pausePressed && this.now.phase === "play") {
      this.pause();
      return;
    }
    this.now.wall += dt;
    switch (this.now.phase) {
      case "opening":
        this.frameOpening(dt, intent);
        break;
      case "play":
        this.framePlay(dt, intent);
        break;
      case "show":
        this.showFrame.frame(dt);
        this.p.hud.hush(this.now.phase === "show");
        break;
      case "farewell":
        this.wayHome.frame(dt);
        break;
      case "leaving":
        break;
    }
    this.publish();
  }

  dispose(): void {
    for (const off of this.off) off();
    if (this.p.options.debug) uninstallDebug();
    this.p.input.dispose();
    this.p.hud.dispose();
    this.p.desk.dispose();
    this.p.audio.dispose();
    this.p.show.dispose();
    this.p.pluck.dispose();
    this.wayHome.dispose();
    this.view.dispose();
    this.p.sky.dispose();
    this.p.portal.dispose();
    this.p.passage.dispose();
    this.p.beyond.dispose();
    this.p.tunnel.dispose();
    this.p.dipper.dispose();
    this.p.ringCourt.dispose();
    this.p.dance.dispose();
    this.passing?.dispose();
    this.p.stage.dispose();
    this.readout.clear();
    delete this.p.root.dataset.mode;
  }

  // ---------------------------------------------------------------- the fall in

  private frameOpening(dt: number, intent: Intent): void {
    const { opening, passing } = this;
    this.openingT += dt;
    const held = this.p.options.holdFall;
    if (typeof held === "number" && Number.isFinite(held)) this.openingT = held;
    const skip = intent.anyPressed && this.openingT > 0.5;
    if (!passing || skip || this.openingT >= opening.seconds) {
      this.now.phase = "play";
      passing?.dispose();
      this.passing = null;
      if (!skip && !this.p.options.reduced) {
        // Still sinking a little as control is handed over; the brake takes it from there
        const v = this.p.world.state.player.v;
        v.x = opening.direction.x * 5;
        v.y = opening.direction.y * 5;
        v.z = opening.direction.z * 5;
      }
      this.framePlay(dt, intent);
      return;
    }
    const f = opening.at(this.openingT);
    this.p.hud.setHint(this.openingT > 0.6 ? "skip" : null);
    this.p.sky.update(0, dt, 0, this.point, 1);
    passing.update(this.openingT, f.passing);
    const { position, pose, thrust } = f;
    const state = { position, aim: this.now.aim, pose, thrust, hand: null };
    this.p.actor.update(dt, state, f.orientation);
    this.p.rig.place(f.cameraPosition, f.cameraTarget, f.fov);
    this.view.tickBeat();
    this.p.audio.update(f.thrust, 1);
    const focus = this.scratch.copy(f.focus).project(this.p.rig.camera);
    this.p.frameParams.focus.set(focus.x * 0.5 + 0.5, focus.y * 0.5 + 0.5);
    this.p.frameParams.seed = Math.floor(this.now.wall * 12);
    this.p.frameParams.clock = this.now.wall;
    this.p.frameParams.key = { way: FALL_KEY, share: f.keyShare };
    this.p.stage.sun.face(this.p.rig.camera);
    this.p.stage.mirror(passing.mirrored);
    this.p.pipeline.render(this.p.stage.scene, this.p.rig.camera, f.look, this.p.frameParams);
    this.p.frameParams.key = null;
  }

  // ---------------------------------------------------------------- play

  private framePlay(dt: number, intent: Intent): void {
    const world = this.p.world;
    const state = world.state;
    const ball = state.ball;

    this.cardWatch.frame();
    // The clock of the timed game is the visitor's own: slow time does not slow it
    this.now.timedNote = Math.max(0, this.now.timedNote - dt);
    if (this.p.timed.tick(dt)) {
      this.openResults();
      return;
    }
    if (this.p.solver.solving === null) {
      this.now.yaw += intent.lookX;
      this.now.pitch = Math.min(PITCH_LIMIT, Math.max(-PITCH_LIMIT, this.now.pitch + intent.lookY));
      this.now.aimFromView();
    }
    this.p.solver.tick(dt);

    if (this.p.solver.solving !== null) {
      this.frameSolving(dt, intent);
    } else if (intent.rewind && world.rewindAvailable() > 0) {
      this.p.skills.rest();
      this.rewind(dt);
    } else {
      this.now.rewinding = false;
      this.rewindHeld = false;
      this.rewindStop.end();
      this.now.timeScale = 1;
      this.p.solver.forgiving = this.p.tally.score < FORGIVEN;
      this.p.solver.refresh(dt, ball.mode === BALL_MODE.held, this.now.rewinding, this.p.controls.charging, this.p.rig.leaning);
      this.p.skills.update(dt, intent, ball.mode === BALL_MODE.held, this.p.controls.charging, state.player.p);
      this.readActions(dt, intent);
      // Once the solver starts showing its work nothing moves: its throw is for this very moment
      if (this.p.solver.solving === null) this.advance(dt, intent);
    }
    if (this.now.phase !== "play") {
      if (this.now.phase === "show") this.showFrame.frame(0);
      return;
    }

    if (ball.mode === BALL_MODE.held) this.now.heldFor += dt;
    else this.now.heldFor = 0;
    const p = state.player.p;
    if (p.y > LAKE.y - 2.5 && Math.hypot(p.x - LAKE.x, p.z - LAKE.z) < LAKE.radius * 0.95) {
      this.wayHome.leave();
      return;
    }
    if (p.y > LAKE.y + CEILING) {
      // Beside the lake there is nothing above: the sky ends a little over its surface
      p.y = LAKE.y + CEILING;
      state.player.v.y = Math.min(0, state.player.v.y);
    }
    this.view.place(dt);
    this.view.updateInterface();
    this.p.audio.update(this.now.thrust, this.now.timeScale);
    this.view.draw(dt);
  }

  /** The next planet can be plucked, though the last ball may still be out. */
  private get handFree(): boolean {
    return handFree(this.p.world.state.ball, this.now.shot?.counted === true);
  }

  /** Turns what the player pressed into what the next simulation step is asked to do. */
  private readActions(dt: number, intent: Intent): void {
    this.now.canDunk = this.p.world.state.ball.mode === BALL_MODE.held && dunkFrom(this.p.world) !== null;
    this.p.controls.read(dt, intent, {
      ballMode: this.p.world.state.ball.mode,
      target: this.now.target,
      free: this.handFree,
      dunk: this.now.canDunk,
      leaning: () => this.p.rig.leaning,
      windRate: () => this.p.skills.windRate,
      catchBall: () => this.p.skills.catchBall(),
      solver: this.p.solver,
    });
  }

  /** Runs the simulation forward by one frame of real time. */
  private advance(dt: number, intent: Intent): void {
    const world = this.p.world;
    const state = world.state;
    const input = this.p.stepInput;
    const controls = this.p.controls;
    this.now.thrust = controls.steer(intent, this.now.aim, this.p.settings.autoBrake, input);
    this.hop.filter(input.thrust, state.player.p, world.time, dt);

    // Near the black hole of the ink pool time runs slow, for the player and the ball alike
    // Bullet time slows it further, for as long as there is ink
    this.now.timeScale = (this.now.universe === "ink" ? this.crossings.holeTime() : 1) * this.p.skills.timeScale;
    const steps = this.p.clock.advance(dt, this.now.timeScale);
    for (let i = 0; i < steps; i++) {
      input.pluck = controls.queuedPluck;
      if (input.pluck > 0 && this.handFree) {
        // The ball that scored is called home there and then: nobody waits for it
        putHome(world);
        this.p.recall.clear();
      }
      const burning = this.p.burn.due(state.step, state.ball.mode === BALL_MODE.flight);
      if (burning) {
        this.now.burns += 1;
        this.callOut("burn");
      }
      input.recall = controls.queuedRecall || burning || this.p.recall.due(state.step);
      if (input.recall) this.p.recall.clear();
      input.shootSpeed = state.ball.mode === BALL_MODE.held ? controls.queuedSpeed : 0;
      // The eight-bit universe keeps time: a throw waits in the hand for the next beat
      const offBeat = this.now.universe === "pixel" && state.step % BEAT_STEPS !== 0;
      if (offBeat) input.shootSpeed = 0;
      if (input.shootSpeed > 0 && controls.queuedAim) this.keepPromise(controls.queuedAim);
      const holding = state.ball.mode === BALL_MODE.held;
      const flownIn = this.dunkWatch.due(world, holding);
      const dunked = holding && (controls.queuedDunk || flownIn) && this.dunk();
      if (input.shootSpeed > 0) {
        this.now.shot = this.planShot(input.shootSpeed);
        this.p.solver.misses = null;
      }
      controls.queuedPluck = 0;
      controls.queuedDunk = false;
      controls.queuedRecall = false;
      if (!offBeat) controls.unqueueThrow();
      // The beat is heard as well as seen, quietly, and only while the game is played
      const playing = this.now.phase === "play" && !this.now.paused && !this.now.resultsOpen;
      if (beatClicks({ universe: this.now.universe, step: state.step, playing, hidden: document.hidden })) {
        this.p.audio.beat();
      }
      this.p.events.length = 0;
      world.step(input, this.p.events);
      Object.assign(input.aim, this.now.aim);
      this.handleEvents();
      this.judgeInk();
      this.p.selfTrack.record(state.step, state.player.p);
      this.tryAlleyOop();
      const shot = this.now.shot;
      if (
        shot?.scored &&
        !shot.shown &&
        state.ball.mode === BALL_MODE.flight &&
        state.step >= shot.showStep &&
        state.step <= shot.crossStep
      ) {
        this.view.clear();
        this.p.hud.hush(true);
        this.showFrame.begin(shot);
        return;
      }
    }
  }

  /**
   * The solver's throw goes the way it was found, whatever the view did since. Where it had to
   * wait for the beat and the player has moved, it is found once more.
   */
  private keepPromise(aim: Vec3): void {
    const input = this.p.stepInput;
    Object.assign(input.aim, aim);
    if (this.p.solver.goesIn(aim, input.shootSpeed)) return;
    const again = this.p.solver.fromHere();
    if (!again.converged) return;
    Object.assign(input.aim, again.aim);
    input.shootSpeed = again.speed;
  }

  /**
   * Asks the next step for the dunk from here, whatever the beat; false when there is none. The
   * view stays where the player looks: only the ball goes the way of the throw.
   */
  private dunk(): boolean {
    const throwIn = dunkFrom(this.p.world);
    if (!throwIn) return false;
    Object.assign(this.p.world.state.player.p, throwIn.stand);
    Object.assign(this.p.stepInput.aim, throwIn.aim);
    this.p.stepInput.shootSpeed = throwIn.speed;
    return true;
  }

  /** Works out, just before the throw, where it will go and whether it earns a show. */
  private planShot(speed: number): Shot {
    const world = this.p.world;
    const state = world.state;
    const prediction = world.predictShot(this.p.stepInput.aim, speed, TUNING.maxFlightSteps, 4);
    const verdict = judgeThrow(world, this.p.stepInput.aim, speed, this.now.universe === "home");
    const { path, place, cross, burn } = verdict;
    this.p.burn.thrown(state.step, burn);
    // A throw the player's own echo will catch is not the one that goes in: the catch is
    const { ghost } = this.now;
    const met = ghost !== null && place === null && cross !== null;
    const caught = met && echoMeets(ghost, path, state.step, cross.step, world.hoop);
    const scored = verdict.scored && !caught;
    const hoop = this.p.stage.hoopPlacement.center;
    const range = Math.hypot(state.player.p.x - hoop.x, state.player.p.y - hoop.y, state.player.p.z - hoop.z);
    const kind: ShowKind = range < DUNK_RANGE && place === null ? "boom" : "swish";
    const lead = ScoreShow.lead(kind, this.showFrame.options(kind));
    return {
      releaseStep: state.step,
      points: prediction.points,
      count: prediction.count,
      stride: prediction.stride,
      scored,
      place,
      three: place?.three?.(state.player.p, state.step * DT) ?? false,
      kind,
      ...meetingOf(cross, lead),
      shown: false,
      counted: false,
      echoed: false,
      oopAt: null,
      solver: this.p.solver.misses,
    };
  }

  /** A planet comes loose: the first time with its close picture, later with a word and a tint. */
  private pluckPicture(body: number): void {
    const { hud, screen, looks, options, settings } = this.p;
    const calm = options.reduced || settings.reduceFlashing;
    const close = !calm && this.now.universe === "home" && this.p.pluck.begin(body);
    looks.pluck();
    if (close) {
      // The string sounds, and the word pops, when it breaks in the picture
      this.p.audio.shoot(0.4);
      return;
    }
    this.p.audio.pluck(body);
    hud.popWord("PLUCK!", screen.x * 0.5, screen.y * 0.42);
  }

  private handleEvents(): void {
    for (const event of this.p.events) {
      switch (event.type) {
        case "pluck": {
          this.p.sky.pluckString(event.body, this.p.world.time);
          this.pluckPicture(event.body);
          break;
        }
        case "shot":
          this.p.audio.shoot(chargeOf(event.speed));
          if (!this.p.options.reduced) this.p.rig.kick();
          break;
        case "cross":
          if (event.scored) {
            this.countShot();
            this.p.recall.arm(this.p.world.state.step, RECALL_AFTER);
          }
          break;
        case "rim":
          this.p.audio.rim(event.speed);
          this.callOut(event.type);
          break;
        case "burn":
        case "lost":
          this.callOut(event.type);
          break;
        case "bounce":
          this.p.audio.rim(event.speed * 0.6);
          break;
        default:
          break;
      }
    }
  }

  /** The word of a throw that missed; none for a ball that has scored. */
  private callOut(event: SimEvent["type"]): void {
    const scored = this.p.world.state.ball.scored === 1 || this.now.shot?.counted === true;
    const word = wordOf(event, scored);
    if (word) this.p.hud.popWord(word, this.p.screen.x * 0.5, this.p.screen.y * 0.42);
  }

  /**
   * The alley-oop: a ball that comes to the hand of the player's own echo while the echo is in
   * front of the hoop is caught and put in from there.
   */
  private tryAlleyOop(): void {
    const ghost = this.now.ghost;
    const state = this.p.world.state;
    const ball = state.ball;
    const shot = this.now.shot;
    if (!ghost || ball.mode !== BALL_MODE.flight || shot?.oopAt || shot?.place || shot?.counted) return;
    if (!echoAt(ghost, state.step, this.ghostPos)) return;
    const court = this.p.world.hoop;
    if (!canCatch(ball.p, this.ghostPos, court, state.step * DT)) return;
    if (!dunkVelocity(this.ghostPos, state.step, ball.body, court, this.point)) return;
    Object.assign(ball.p, this.ghostPos);
    Object.assign(ball.v, this.point);
    const flight = predictFlight(ball.p, ball.v, state.step, ball.body, court, TUNING.maxFlightSteps, 4);
    const cross = flight.cross;
    if (!cross) return;
    const kind: ShowKind = "boom";
    const lead = ScoreShow.lead(kind, this.showFrame.options(kind));
    this.now.shot = {
      releaseStep: state.step,
      points: flight.points,
      count: flight.count,
      stride: flight.stride,
      scored: cross.scored,
      place: null,
      three: false,
      kind,
      ...meetingOf(cross, lead),
      shown: false,
      counted: false,
      echoed: true,
      oopAt: new Vector3(this.ghostPos.x, this.ghostPos.y, this.ghostPos.z),
      solver: null,
    };
    this.p.audio.pluck(ball.body);
    this.p.hud.popWord("OOP!", this.p.screen.x * 0.5, this.p.screen.y * 0.42);
  }

  /** The clock ran out: the game stands still behind the page that says how it went. */
  private openResults(): void {
    const result = closeGame(this.p.timed, browserStore());
    this.now.timedBest = result.best;
    this.now.timedNote = 8;
    this.now.resultsOpen = true;
    this.p.input.release();
    document.exitPointerLock?.();
    this.p.audio.update(0, 0);
    this.p.hud.showResults(result);
    // The button of the game says how it ended, not its last second
    const label = this.p.options.text.timedResult;
    this.p.hud.setTimed(label.replace("{n}", String(result.made)).replace("{best}", String(result.best)), false);
    this.publish();
  }

  /** The page at the end of a timed game was answered. */
  private closeResults(choice: "again" | "home" | "close"): void {
    if (!this.now.resultsOpen) return;
    this.now.resultsOpen = false;
    this.p.hud.hideResults();
    this.p.input.release();
    if (choice === "again") this.toggleTimed();
    else if (choice === "home") this.wayHome.go();
    this.publish();
  }

  /** Starts sixty seconds on the clock, or gives a running game up. */
  private toggleTimed(): void {
    this.now.timedNote = 0;
    if (this.p.timed.running) {
      this.p.timed.stop();
      return;
    }
    // A ball already in the air is not of this game
    this.p.timed.start(this.p.world.state.step);
    this.p.hud.popWord("GO!", this.p.screen.x * 0.5, this.p.screen.y * 0.3);
  }

  /** The world only knows the sun's hoop: a ball through one of the others is counted here. */
  private judgeInk(): void {
    const shot = this.now.shot;
    const state = this.p.world.state;
    if (!shot?.place || !shot.scored || shot.counted) return;
    if (state.ball.mode !== BALL_MODE.flight || state.step <= shot.crossStep) return;
    this.countShot();
    this.p.recall.arm(state.step, RECALL_AFTER);
  }

  /** A throw went in: one point, one line in the browser's store, once per throw. */
  private countShot(): void {
    const state = this.p.world.state;
    const before = this.p.tally.score;
    this.p.tally.count(this.now.shot, { step: state.step, body: state.ball.body, universe: this.now.universe }, this.p.tallyHost);
    if (this.p.tally.score > before) this.cardWatch.basket(this.now.shot, state.ball.body);
  }

  /** Runs time backward; a throw that missed stays in the sky as an echo. */
  private rewind(dt: number): void {
    const world = this.p.world;
    const state = world.state;
    if (!this.rewindHeld) {
      this.rewindHeld = true;
      const begun = beginRewind(state.step, world.rewindAvailable(), this.now.shot, this.now.ghost, this.p.selfTrack);
      if (begun.echo) this.p.sky.addEcho(begun.echo);
      this.now.ghost = begun.ghost;
    }
    const wanted = this.p.clock.advance(dt, REWIND_SCALE);
    runBack(world, this.rewindStop.steps(state.step, wanted, this.p.burn.lastThrow(state.step), dt));
    // At the moment before the throw time stands, and the picture is the one to throw from again
    const stands = this.rewindStop.waiting;
    this.now.rewinding = !stands;
    this.now.timeScale = stands ? 0 : REWIND_SCALE;
    if (stands) this.p.solver.refresh(dt, state.ball.mode === BALL_MODE.held, false, false, this.p.rig.leaning);
    this.now.face(this.scratch.set(state.player.aim.x, state.player.aim.y, state.player.aim.z));
    this.p.controls.clear();
    this.dunkWatch.rewound();
    // A call home set after the moment time is back at was never set
    this.p.recall.rewindTo(state.step);
    this.p.burn.rewindTo(state.step);
    this.p.timed.rewindTo(state.step);
    this.now.thrust = 0;
    // A basket that time is now before is taken back, and time goes on back to where its
    // picture began, so that the throw is printed again when it is let run
    if (this.p.baskets.rewindTo(state.step) > 0 && this.now.shot) backToPicture(world, this.now.shot);
    this.now.shot = shotAt(this.now.shot, state.step);
  }

  /** One frame of the solver showing its work: nothing moves but its lines. */
  private frameSolving(dt: number, intent: Intent): void {
    this.now.rewinding = false;
    this.now.timeScale = 0;
    this.now.thrust = 0;
    const skip = intent.solverPressed || intent.actionPressed || intent.pluckPressed;
    if (this.p.solver.frame(dt, skip, this.p.world.state.ball.mode === BALL_MODE.held)) this.advance(dt, intent);
  }

  /** Opens the page of the round over the game, which stands still meanwhile. */
  private openPage(): void {
    if (this.p.desk.open) return;
    this.p.input.release();
    document.exitPointerLock?.();
    this.p.audio.update(0, 0);
    void this.p.desk.show();
  }

  private setSetting(key: keyof Settings, value: boolean): void {
    applySetting(this.p.settings, this.p.audio, key, value);
  }

  /** Lets go of every key and falls silent: the page asks something over the game. */
  standStill(): void {
    this.p.input.release();
    document.exitPointerLock?.();
    this.p.audio.update(0, 0);
  }

  private pause(): void {
    if (this.now.paused || this.now.phase !== "play" || this.now.resultsOpen) return;
    this.now.paused = true;
    this.p.input.release();
    this.p.hud.setPaused(true);
    this.p.audio.update(0, 0);
    this.publish();
  }

  private resume(): void {
    this.now.paused = false;
    this.p.hud.setPaused(false);
    this.publish();
  }

  /** The state a test or a curious visitor can read off the page. */
  private publish(): void {
    readOut(
      {
        phase: this.now.paused ? "paused" : this.now.phase,
        world: this.p.world,
        tally: this.p.tally,
        echoes: this.p.sky.echoCount,
        target: this.now.target,
        universe: this.now.universe,
        ghost: this.now.ghost !== null,
        shot: this.now.shot,
        dipper: this.p.dipper.lit,
        onCourt: this.now.onCourt,
        burns: this.now.burns,
        timed: this.p.timed,
        resultsOpen: this.now.resultsOpen,
        reduceFlashing: this.p.settings.reduceFlashing,
        gravity: this.now.gravity,
        locked: this.p.solver.inRing,
        lineIn: this.now.lineIn,
        skills: this.p.skills,
        page: this.p.desk.count,
        book: this.p.desk.open,
        solving: this.p.solver.solving !== null,
        timeScale: this.now.timeScale,
        cards: this.p.cards.ids,
        across: this.now.across,
        yaw: this.now.yaw,
        pitch: this.now.pitch,
      },
      this.readout.put,
    );
  }

  // ---------------------------------------------------------------- helpers

  /** What the hooks for driving the game by hand may do. */
  private debugHost(): DebugHost {
    return {
      world: this.p.world,
      pluck: (body) => {
        this.p.controls.queuedPluck = body;
      },
      holdPluck: (at) => {
        this.p.pluck.held = at;
      },
      made: (body) => {
        this.p.tally.lastMade = body;
      },
      solve: () => this.p.solver.solve(),
      face: (direction) => this.now.face(direction),
      throwAlongView: (speed) => {
        this.now.aimFromView();
        this.p.stepInput.aim.x = this.now.aim.x;
        this.p.stepInput.aim.y = this.now.aim.y;
        this.p.stepInput.aim.z = this.now.aim.z;
        this.p.controls.queueThrow(speed);
      },
      // A jump is not a flight: it must not count as passing the door
      moved: () => {
        this.crossings.jumped();
      },
      enter: (universe) => this.crossings.enter(universe),
      view: () => ({ yaw: this.now.yaw, pitch: this.now.pitch }),
      hoop: () => this.p.stage.hoopPlacement,
      dipper: () => this.p.dipper.placement,
      dance: () => this.p.dance.placement,
      inSight: () => ({
        camera: this.p.rig.camera,
        screen: this.p.screen,
        figure: this.p.stage.figure.group,
        ball: this.now.ballAt,
        radius: drawnRadius(this.p.world.state.ball),
      }),
    };
  }
}
