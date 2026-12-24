/**
 * The visitor's ears: closed until they are opened with a click or a key, and only then is
 * anything of the sound loaded or made. Listens to the game, never changes it.
 */
import { keepAwake } from "../../utils/awake";
import type { Awake } from "../../utils/awake";
import type { Heard } from "../sound/levels";
import type { Noise, SnowSound } from "../sound/sound";
import type { SnowGame } from "./game";

/** Metres from which a lift tower is heard over the snow */
const NEAR = 34;
/** Seconds between two strokes of the pencil while the last picture is drawn */
const STROKE = 0.3;

export class Ears {
  on = false;
  private ctx: AudioContext | null = null;
  private awake: Awake | null = null;
  private sound: SnowSound | null = null;
  private tower = -1;
  private stroke = 0;
  private sealed = false;

  /** Opens or closes them. Has to be called from a click or a key press */
  async toggle(): Promise<boolean> {
    this.on = !this.on;
    if (this.on && !this.ctx) {
      // At once, while the browser still knows that somebody has pressed something
      this.ctx = new AudioContext();
      this.awake = keepAwake(this.ctx, () => this.on);
      this.awake.wake();
      const { SnowSound } = await import("../sound/sound");
      this.sound = new SnowSound(this.ctx);
    }
    if (this.on) this.awake?.wake();
    this.sound?.open(this.on);
    // After it has died away nothing is worked out any more
    if (!this.on) window.setTimeout(() => !this.on && void this.ctx?.suspend(), 400);
    return this.on;
  }

  play(what: Noise, hard = 1): void {
    if (this.on) this.sound?.play(what, hard);
  }

  /** Nothing moves any more, and perhaps no picture follows either: the snow and the lift fall silent */
  hush(): void {
    this.sound?.ride(null);
    this.sound?.motor(0);
  }

  /** After every picture: how the ride sounds now */
  follow(game: SnowGame, dt: number): void {
    const { sound } = this;
    if (!this.on || !sound) return;
    const { phase, ride } = game;
    const riding = phase === "riding" || phase === "learning";
    sound.ride(riding ? heard(game) : null, game.pacing);
    const lifting = phase === "lift" || phase === "card";
    let near = lifting && game.chair.seated ? 0.75 : 0;
    if (riding) {
      const far = Math.min(...game.towers.map((t) => Math.hypot(t.x - ride.x, t.z - ride.z)));
      near = 0.3 * Math.max(0, 1 - far / NEAR);
    }
    sound.motor(near);
    if (lifting) this.wheels(game);
    if (phase === "above") this.draws(game, dt);
    else this.sealed = false;
  }

  /** The chair runs over the wheels of a tower */
  private wheels(game: SnowGame): void {
    const { z } = game.chair.figure();
    const passed = game.towers.filter((t) => t.z < z).length;
    if (this.tower >= 0 && passed === this.tower + 1 && game.chair.seated) this.play("tower");
    this.tower = passed;
  }

  /** The last picture is drawn with a pencil and sealed */
  private draws(game: SnowGame, dt: number): void {
    const { picture } = game;
    if (!picture) return;
    this.stroke -= dt;
    if (this.stroke <= 0 && picture.drawing) {
      this.play("pencil", 0.6 + 0.4 * Math.random());
      this.stroke = STROKE * (0.7 + 0.6 * Math.random());
    }
    if (picture.sealed && !this.sealed) this.play("seal");
    this.sealed = picture.sealed;
  }

  dispose(): void {
    this.on = false;
    this.awake?.stop();
    void this.ctx?.close();
  }
}

/** How the board lies in the snow at this moment */
export function heard(game: SnowGame): Heard {
  const { ride, mountain } = game;
  const lying = ride.mode === "fall" || ride.mode === "rise";
  // On a training ground of the edges the ice lies there only for the lesson
  const iced = game.trainer?.iced ? 1 : mountain.ice(ride.x, ride.z);
  return {
    speed: ride.speed,
    edge: Math.abs(ride.edge),
    skid: Math.abs(Math.sin(ride.skid)) * 1.7,
    ice: iced,
    soft: Math.max(ride.soft, Math.min(1, Math.max(0, mountain.past(ride.x, ride.z) / 2.5))),
    hard: ride.hard,
    air: ride.mode === "air",
    down: lying,
    carving: ride.carving > 0,
  };
}
