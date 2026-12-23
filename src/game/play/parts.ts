/**
 * Makes the parts of a game, in the order they need each other, and wires the ones that only
 * talk among themselves.
 */
import { Vector2, Vector3 } from "three";
import { PageDesk } from "../page/desk";
import type { ComicPipeline } from "../render/pipeline";
import { loadSuit } from "../render/wardrobe";
import { ScoreShow } from "../show/score-show";
import { SimClock } from "../sim/clock";
import { BODIES, SUN_HOOP } from "../sim/system";
import { TUNING, World } from "../sim/world";
import { Stage } from "../stage";
import { Actor } from "./actor";
import { SelfTrack } from "./alleyoop";
import { GameAudio } from "./audio";
import { CardBook } from "./cards";
import { browserStore } from "./records";
import { BurnWatch } from "./burn";
import { CameraRig } from "./camera";
import type { GameOptions, GameParts, Moment } from "./context";
import { Controls } from "./controls";
import { CrossingView } from "./crossing-view";
import { Dance } from "./dance";
import { Dipper } from "./dipper";
import { Farewell } from "./farewell";
import { Hud, type Settings } from "./hud";
import { Input } from "./input";
import { LookMix } from "./picture";
import { PluckStage } from "./pluck-stage";
import { Passage } from "./passage";
import { Portal } from "./portal";
import { RecallTimer } from "./recall";
import { RingCourt } from "./ringcourt";
import { compiler } from "./sets/compile";
import { Windows } from "./sets/windows";
import { Skills } from "./skills";
import { Sky } from "./sky";
import { SolverFlow } from "./solver-flow";
import { SolverShow } from "./solver-show";
import { Tally, type TallyHost } from "./tally";
import { TimedGame } from "./timed";
import { Tunnel } from "./tunnel";
import { UndoLog } from "./undo";

/**
 * Where the player comes to rest after the fall: above the plane of the orbits and out along the
 * axis of the hoop, so the ring of fire is seen from the front with the sun behind it.
 */
export const START = new Vector3(56, 80, 46);

/** Sets one of the visitor's settings; the sound switch is heard at once. */
export function applySetting(settings: Settings, audio: GameAudio, key: keyof Settings, value: boolean): void {
  settings[key] = value;
  if (key === "sound") audio.setEnabled(value);
}

/** Makes the parts of a game played in `root` on `canvas`, with `now` as its moment. */
export function createParts(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  pipeline: ComicPipeline,
  options: GameOptions,
  now: Moment,
): GameParts {
  const clock = new SimClock();
  const rig = new CameraRig();
  const audio = new GameAudio();
  const screen = new Vector2(1, 1);
  const looks = new LookMix();
  const controls = new Controls();
  const tally = new Tally();
  const timed = new TimedGame();
  const hoop = SUN_HOOP;
  const stage = new Stage(BODIES[0].radius, {
    center: new Vector3(hoop.center.x, hoop.center.y, hoop.center.z),
    normal: new Vector3(hoop.normal.x, hoop.normal.y, hoop.normal.z),
    radius: hoop.radius,
    tube: hoop.tube,
  });
  pipeline.subject = stage.figure.group;
  pipeline.sun = stage.sun.group;
  const sky = new Sky(stage.scene, stage.ids, options.reduced);
  sky.sets.stage = {
    compile: compiler(pipeline.renderer, rig.camera),
    showSun: (shown) => {
      stage.sun.group.visible = shown;
    },
  };
  const windows = new Windows(sky.sets);
  pipeline.prelude = (renderer, camera, size) => windows.draw(renderer, camera, size.x, size.y);
  const portal = new Portal(stage.scene, stage.ids, windows);
  const tunnel = new Tunnel(stage.scene, windows);
  const passage = new Passage(stage.scene, windows);
  const beyond = new CrossingView(stage.scene, windows, () => [
    portal.group,
    tunnel.group,
    dipper.group,
    dance.group,
    ringCourt.group,
  ]);
  const dipper = new Dipper(stage.scene, stage.ids);
  const ringCourt = new RingCourt(stage.scene, stage.ids);
  const dance = new Dance(stage.scene, stage.ids);
  const props = stage.showProps();
  const show = new ScoreShow(stage.scene, stage.ids, {
    always: [...props.always, sky.group, sky.lake],
    loud: props.loud,
  });
  void loadSuit().then((suit) => {
    if (!suit) return;
    stage.figure.dress(suit);
    show.dress(suit);
  });
  const world = new World({ p: { x: START.x, y: START.y, z: START.z }, v: { x: 0, y: 0, z: 0 } });
  const actor = new Actor(stage.figure);
  const stepInput = {
    thrust: { x: 0, y: 0, z: 0 },
    boost: false,
    brake: true,
    aim: { x: 0, y: 0, z: -1 },
    charge: 0,
    pluck: 0,
    shootSpeed: 0,
    recall: false,
  };

  // The first view: the hoop of fire dead ahead with the sun behind it. Whichever planet is
  // nearest the crosshair is ringed, and E plucks it
  now.aim.set(SUN_HOOP.center.x, SUN_HOOP.center.y, SUN_HOOP.center.z).sub(START).normalize();
  now.face(now.aim);
  now.playerAt.copy(START);

  const settings: Settings = { sound: true, reduceFlashing: options.reduced, autoBrake: true };
  const input = new Input(canvas);
  const setSetting = (key: keyof Settings, value: boolean): void => applySetting(settings, audio, key, value);
  const hud = new Hud(root, options.text, settings, setSetting, input);
  const popWord = (word: string): void => hud.popWord(word, screen.x * 0.5, screen.y * 0.42);
  const solver = new SolverFlow(
    {
      world,
      camera: rig.camera,
      // Nothing drawn step by step with reduced motion or less flashing
      get reduced(): boolean {
        return options.reduced || settings.reduceFlashing;
      },
      hoops: () => ({
        sun: stage.hoopPlacement.center,
        ink: portal.center,
        dipper: dipper.placement.center,
        dance: dance.placement.center,
      }),
      universe: () => now.universe,
      noShot: () => popWord(options.text.noShot),
      aimAlong: (direction) => {
        now.face(new Vector3(direction.x, direction.y, direction.z));
        now.aimFromView();
        stepInput.aim.x = now.aim.x;
        stepInput.aim.y = now.aim.y;
        stepInput.aim.z = now.aim.z;
      },
      queueThrow: (speed, aim) => {
        controls.charging = false;
        controls.queueThrow(speed, { ...aim });
      },
      stopWindup: () => {
        controls.charging = false;
        controls.windupAsked = false;
      },
    },
    new SolverShow(sky, hud, options.text),
  );
  const skills = new Skills(sky, audio, hud);
  const baskets = new UndoLog(TUNING.rewindSteps);
  const cards = new CardBook(browserStore());
  const desk = new PageDesk(root, options.text, root.dataset.locale ?? "en", {
    closed: () => input.release(),
    changed: (count) => hud.setPage(count),
    kept: () => cards.newRound(),
    cards: () => cards,
  });
  const tallyHost: TallyHost = {
    timed,
    skills,
    baskets,
    setScore: (score) => hud.setScore(score),
    popThree: () => popWord("THREE!"),
    starsLit: () => dipper.lit,
    restoreStars: (lit) => dipper.restore(lit),
    again: (shot) => {
      now.shot = shot;
    },
    removePanel: (panel) => desk.remove(panel),
    played: (kind) => (kind === "boom" ? audio.boom() : audio.swish()),
  };
  hud.clearPlay();
  hud.setPaused(false);

  return {
    cards,
    root,
    pipeline,
    options,
    stage,
    sky,
    portal,
    tunnel,
    passage,
    beyond,
    dipper,
    ringCourt,
    dance,
    show,
    pluck: new PluckStage(stage.scene, stage.figure),
    world,
    clock,
    rig,
    actor,
    input,
    hud,
    audio,
    settings,
    screen,
    events: [],
    stepInput,
    frameParams: { seed: 0, impact: 0, focus: new Vector2(0.5, 0.5), misregAngle: 0.6 },
    looks,
    solver,
    skills,
    desk,
    controls,
    tally,
    tallyHost,
    timed,
    farewell: new Farewell(),
    recall: new RecallTimer(),
    burn: new BurnWatch(TUNING.rewindSteps),
    baskets,
    selfTrack: new SelfTrack(),
  };
}
