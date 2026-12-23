/**
 * "Let the solver throw", shown: time stands still while the flights the solver tried are drawn
 * in the sky one after another, each closer than the last, and then the throw it settled on is
 * told one quantity a beat, each with its mark in the sky and its row on the panel: where the
 * ball leaves the hand, how fast and how far off the straight line it goes, how far gravity bends
 * it back, and why it goes in. With reduced motion or less flashing nothing is drawn step by
 * step: the whole panel is there beside the throw.
 */
import type { Vector3 } from "three";
import type { GameStrings } from "../i18n";
import type { Hud } from "./hud";
import type { Sky } from "./sky";
import {
  MARK_DOTS,
  type SolverStory,
  type StoryBeat,
  type StoryMoment,
  storyAt,
  storyBeats,
  storyMarks,
  storyPanel,
} from "./solver-story";

/** Seconds the panel stays up after the show, and after the whole panel given at once. */
const LINGER_SECONDS = 2.6;
const STILL_LINGER_SECONDS = 7;

export class SolverShow {
  /** True while time stands still for it. */
  active = false;
  private story: SolverStory | null = null;
  private beats: StoryBeat[] = [];
  private t = 0;
  private short = false;
  private linger = 0;
  /** The beat last put on the panel; the beat count once the show is done. */
  private told = -1;
  private readonly marks = new Float32Array(MARK_DOTS * 3);

  constructor(
    private readonly sky: Sky,
    private readonly hud: Hud,
    private readonly words: GameStrings,
  ) {}

  /** Misses of the flights being shown, in order. */
  get misses(): number[] {
    return this.story?.trials.map((s) => s.miss) ?? [];
  }

  begin(story: SolverStory, short: boolean): void {
    this.story = story;
    this.beats = storyBeats(story.trials.length);
    this.short = short;
    this.t = 0;
    this.told = -1;
    this.active = true;
    this.linger = 0;
  }

  /** Without the show: the whole panel at once, beside the throw, long enough to read. */
  present(story: SolverStory): void {
    this.story = story;
    this.beats = storyBeats(story.trials.length);
    this.active = false;
    this.linger = STILL_LINGER_SECONDS;
    this.hud.setSolver(storyPanel(story, this.beats, this.end(), this.words));
  }

  /** Draws the moment; true once the throw is due. `skip` ends it at once. */
  update(dt: number, eye: Vector3, skip: boolean): boolean {
    const story = this.story;
    if (!this.active || story === null) return true;
    this.t += dt;
    const at = storyAt(this.beats, this.t, this.short);
    const done = at.done || (skip && this.t > 0.15);
    const moment = done ? this.end() : at;
    const beat = this.beats[moment.beat];
    // The flights tried, one after another; from the release on the throw stands drawn whole
    const trying = beat === "try";
    this.sky.showTrials(story.trials, trying ? moment.beat : story.trials.length, trying ? moment.part : 0, eye);
    this.sky.showMarks(this.marks, storyMarks(story, beat, moment.part, this.marks), eye);
    const told = done ? this.beats.length : moment.beat;
    if (told !== this.told) {
      this.told = told;
      this.hud.setSolver(storyPanel(story, this.beats, moment, this.words));
    }
    if (done) {
      this.active = false;
      this.linger = LINGER_SECONDS;
      this.sky.hideTrials();
    }
    return done;
  }

  /** Call every frame outside the show: takes the panel away a while after the throw. */
  tick(dt: number): void {
    if (this.active || this.linger <= 0) return;
    this.linger -= dt;
    if (this.linger <= 0) this.hud.setSolver(null);
  }

  /** Puts everything away at once. */
  clear(): void {
    this.active = false;
    this.linger = 0;
    this.sky.hideTrials();
    this.hud.setSolver(null);
  }

  private end(): StoryMoment {
    return { beat: this.beats.length - 1, part: 1, done: true };
  }
}
