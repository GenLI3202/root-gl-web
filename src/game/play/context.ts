/**
 * What the pieces of a game share: the parts it is made of, which live as long as it does, and
 * the moment it is at, which every frame changes.
 */
import { Vector3, type Vector2 } from "three";
import type { GameStrings } from "../i18n";
import type { PageDesk } from "../page/desk";
import type { ComicPipeline, FrameParams } from "../render/pipeline";
import type { ScoreShow } from "../show/score-show";
import type { SimClock } from "../sim/clock";
import type { SimEvent, StepInput } from "../sim/types";
import type { World } from "../sim/world";
import type { Stage } from "../stage";
import type { Actor } from "./actor";
import type { EchoTrack, SelfTrack } from "./alleyoop";
import type { GameAudio } from "./audio";
import type { BurnWatch } from "./burn";
import type { CardBook } from "./cards";
import type { CameraRig } from "./camera";
import type { Controls } from "./controls";
import type { CrossingView } from "./crossing-view";
import type { Dance } from "./dance";
import type { Dipper } from "./dipper";
import type { Farewell } from "./farewell";
import type { Hud, Settings } from "./hud";
import type { Input } from "./input";
import type { LookMix } from "./picture";
import type { PluckStage } from "./pluck-stage";
import type { Passage } from "./passage";
import type { Portal } from "./portal";
import type { RecallTimer } from "./recall";
import type { RingCourt } from "./ringcourt";
import type { Shot } from "./shot";
import type { Skills } from "./skills";
import type { Sky } from "./sky";
import type { SolverFlow } from "./solver-flow";
import type { Tally, TallyHost } from "./tally";
import type { TimedGame } from "./timed";
import type { Tunnel } from "./tunnel";
import type { UndoLog } from "./undo";
import type { Universe } from "./universes";

export interface GameOptions {
  text: GameStrings;
  /** The visitor asked for less motion: no opening, softer shows. */
  reduced: boolean;
  /** The visitor fell in through the lake of the valley. */
  fromLake: boolean;
  /** Address the lake overhead leads back to. */
  exit: string;
  /** What leaving does instead, when this page stands inside another one. */
  leave?: () => void;
  /** Exposes `window.__zx` for driving the game by hand: in development, or with `?probe`. */
  debug: boolean;
  /** Holds the fall at this second instead of playing it. Development only. */
  holdFall?: number | null;
}

export type Phase = "opening" | "play" | "show" | "farewell" | "leaving";

/** The parts a game is made of, made once as it starts. */
export interface GameParts {
  /** The cards made in this browser and in the round. */
  readonly cards: CardBook;
  readonly root: HTMLElement;
  readonly pipeline: ComicPipeline;
  readonly options: GameOptions;
  readonly stage: Stage;
  readonly sky: Sky;
  readonly portal: Portal;
  readonly tunnel: Tunnel;
  /** The page torn open on the way into another universe. */
  readonly passage: Passage;
  /** What is past the tear in the print of a throw through a door. */
  readonly beyond: CrossingView;
  readonly dipper: Dipper;
  readonly ringCourt: RingCourt;
  readonly dance: Dance;
  readonly show: ScoreShow;
  /** The close picture of a planet coming into the hand. */
  readonly pluck: PluckStage;
  readonly world: World;
  readonly clock: SimClock;
  readonly rig: CameraRig;
  readonly actor: Actor;
  readonly input: Input;
  readonly hud: Hud;
  readonly audio: GameAudio;
  readonly settings: Settings;
  /** The size of the canvas in pixels. */
  readonly screen: Vector2;
  /** What happened in the last step of the simulation. */
  readonly events: SimEvent[];
  /** What the next step of the simulation is asked to do. */
  readonly stepInput: StepInput;
  readonly frameParams: FrameParams;
  /** The look of the picture from moment to moment. */
  readonly looks: LookMix;
  /** The solver: the throw from here kept fresh while the ball is in hand, and its show. */
  readonly solver: SolverFlow;
  readonly skills: Skills;
  /** The page the made shots of this round are printed on. */
  readonly desk: PageDesk;
  readonly controls: Controls;
  /** The count of the round, and what it may reach. */
  readonly tally: Tally;
  readonly tallyHost: TallyHost;
  readonly timed: TimedGame;
  /** The shot before the way home. */
  readonly farewell: Farewell;
  /** Calls a ball home by itself a while after it went in. */
  readonly recall: RecallTimer;
  /** The step at which the throw in the air meets one of the three suns, if it does. */
  readonly burn: BurnWatch;
  /** What each basket changed, to be taken back when time runs back before it. */
  readonly baskets: UndoLog;
  /** The path of the player, of which a stretch flies again as an echo after a rewind. */
  readonly selfTrack: SelfTrack;
}

/** Where the game is at: what one frame leaves for the next and for the other pieces. */
export class Moment {
  phase: Phase = "play";
  paused = false;
  /** Seconds the game has run, by the wall clock: the drawing's beat follows it. */
  wall = 0;
  /** The universe the player is in: flying through the torn-paper door changes it. */
  universe: Universe = "home";
  /** The last pass out of the tunnel through a wall: at which step, and from which universe. */
  wallPass: { step: number; from: Universe } | null = null;
  /** The universe some parts of the figure are drawn in, half through a door; "" for none. */
  across: Universe | "" = "";
  rewinding = false;
  /** Speed of time as the player has it: slower in bullet time, negative while rewinding. */
  timeScale = 1;
  /** How hard the player is flying, 0..1, more with a boost. */
  thrust = 0;
  /** The planet in the crosshair, 0 for none. */
  target = 0;
  /** That planet is off screen: an arrow points to it. */
  targetAway = false;
  /** The next planet can be plucked, though the last ball may still be out. */
  handFree = true;
  /** The throw in the air, or the last one made. */
  shot: Shot | null = null;
  /** The throw whose show is playing. */
  activeShot: Shot | null = null;
  /** The stretch of the player's path that flies again as an echo after a rewind. */
  ghost: EchoTrack | null = null;
  /** 1 while gravity pulls, -1 while the scrapbook has it turned over. */
  gravity = 1;
  /** True while the player stands on Saturn's rings. */
  onCourt = false;
  /** The throw line on screen is the yellow one: let go now and the ball goes in. */
  lineIn = false;
  /** The player is in front of the hoop with the ball in hand: a press dunks it. */
  canDunk = false;
  /** Seconds the ball has been in hand. */
  heldFor = 0;
  /** The picture is to be drawn again though nothing moved. */
  dirty = false;
  /** True while the page at the end of a timed game is up. */
  resultsOpen = false;
  /** Seconds the result of the last timed game stays on its button, and the best so far. */
  timedNote = 0;
  timedBest = 0;
  /** The view's turn from the start heading and above the horizon, in radians. */
  yaw = 0;
  pitch = 0;
  /** Steps at which one of the three suns called a ball home: it grows when a ball is burnt. */
  burns = 0;
  /** Where the player looks and throws: a unit vector. */
  readonly aim = new Vector3(0, 0, -1);
  /** Where the player and the ball are drawn this frame, a little ahead of the last step. */
  readonly playerAt = new Vector3();
  readonly ballAt = new Vector3();

  /** Turns the view to look along `aim`, a unit vector. */
  face(aim: Vector3): void {
    this.yaw = Math.atan2(aim.x, -aim.z);
    this.pitch = Math.asin(Math.min(1, Math.max(-1, aim.y)));
    this.aimFromView();
  }

  /** Points the aim where the view's turn and tilt say. */
  aimFromView(): void {
    const c = Math.cos(this.pitch);
    this.aim.set(Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c);
  }
}
