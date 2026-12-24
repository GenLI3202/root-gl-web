/**
 * Everything one hears on the mountain, made here with Web Audio: no recordings. Six voices of
 * snow and wind that follow the ride, the lift, and short sounds for what happens. It can be
 * played live or into a file: every call says when.
 */
import { GRAIN_RATE, grainy } from "../../utils/grain";
import { bufferOf, strike } from "../../utils/strike";
import type { Rings } from "../../utils/strike";
import { coinPitch, levels } from "./levels";
import type { Heard, Voice } from "./levels";

/** What happens now and then */
export type Noise =
  | "coin"
  | "pack"
  | "clean"
  | "shaky"
  | "strip"
  | "carve"
  | "swap"
  | "hop"
  | "land"
  | "bump"
  | "burst"
  | "fall"
  | "saved"
  | "people"
  | "sit"
  | "tower"
  | "hoof"
  | "pencil"
  | "seal"
  | "back";

/** Seconds without a coin after which a row of them begins anew */
const ROW = 1.1;
/** How quickly the voices follow the ride, seconds */
const FOLLOWS = 0.045;
/** Noise through a narrow band is quieter than a tone of the same size */
const BREATH = 4.5;

/** What the noises are made of. The loops are of different lengths, so that they never fall in step */
const STUFF = {
  /** Snow torn up by a board */
  snow: { seconds: 5.3, seed: 12345, crumbs: 300, ring: 0.036, floor: 0.5, swell: 0.75, pace: 7 },
  /** The same for what happens once: it must not matter which piece of it one gets */
  heap: { seconds: 3.7, seed: 505, crumbs: 260, ring: 0.02, floor: 0.4, swell: 0.12, pace: 9 },
  /** Air, which comes in gusts */
  air: { seconds: 6.7, seed: 4711, swell: 0.4, pace: 1.6 },
  /** Splinters of ice and frozen ridges, with silence between them */
  chips: { seconds: 4.1, seed: 777, bright: true, crumbs: 65, ring: 0.0024, floor: 0.01, swell: 0.4, pace: 5 },
  /** The tooth of paper under a pencil */
  paper: { seconds: 2.3, seed: 99, bright: true, crumbs: 120, ring: 0.0017, floor: 0.3, swell: 0.4, pace: 26 },
} as const;
type Stuff = keyof typeof STUFF;

// What is struck now and then, and how it rings
const WOOD: Rings = [[172, 1, 0.1], [388, 0.6, 0.06], [641, 0.4, 0.045], [1130, 0.18, 0.03]];
const WHEEL: Rings = [[290, 1, 0.045], [690, 0.72, 0.04], [1130, 0.5, 0.034], [1830, 0.36, 0.03], [2740, 0.25, 0.025]];
const CHAIN: Rings = [[1240, 0.5, 0.12], [2170, 0.35, 0.09], [3260, 0.16, 0.06]];

/** Bends whatever is too loud back below 1 */
function bend(ctx: BaseAudioContext): WaveShaperNode {
  const shaper = ctx.createWaveShaper();
  const curve = new Float32Array(2049);
  for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh(((i - 1024) / 1024) * 2) * 0.82;
  shaper.curve = curve;
  return shaper;
}

interface Band {
  filter: BiquadFilterNode;
  gain: GainNode;
}

/** 0 … 1 out of a point in time: what happens again never sounds quite the same */
const chance = (at: number): number => (at * 7.31 + 0.37) % 1;

export class SnowSound {
  private readonly out: GainNode;
  private readonly stuff: Record<Stuff, AudioBuffer>;
  private readonly bands: Record<keyof ReturnType<typeof levels>, Band>;
  private readonly lift: GainNode;
  private readonly running: AudioScheduledSourceNode[] = [];
  private row = 0;
  private lastCoin = -9;

  constructor(
    private readonly ctx: BaseAudioContext,
    into: AudioNode = ctx.destination,
  ) {
    // Nothing may ever be loud: whatever adds up is held down at the end
    const hold = ctx.createDynamicsCompressor();
    hold.threshold.value = -14;
    hold.ratio.value = 4;
    hold.attack.value = 0.004;
    hold.release.value = 0.18;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    const half = ctx.createGain();
    half.gain.value = 0.62;
    this.out.connect(hold).connect(half).connect(bend(ctx)).connect(into);

    const made = (kind: Stuff): AudioBuffer => bufferOf(ctx, grainy(STUFF[kind]), GRAIN_RATE);
    this.stuff = {
      snow: made("snow"),
      heap: made("heap"),
      air: made("air"),
      chips: made("chips"),
      paper: made("paper"),
    };
    const [snow, air, chips] = [this.loop(this.stuff.snow), this.loop(this.stuff.air), this.loop(this.stuff.chips)];
    const band = (from: AudioNode, type: BiquadFilterType, q: number): Band => {
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      from.connect(filter).connect(gain).connect(this.out);
      return { filter, gain };
    };
    this.bands = {
      wind: band(air, "bandpass", 0.6),
      scrape: band(snow, "bandpass", 1.2),
      hiss: band(snow, "bandpass", 0.9),
      base: band(snow, "bandpass", 1),
      grains: band(chips, "bandpass", 0.8),
      hush: band(snow, "lowpass", 0.5),
    };

    // The lift: low strings that beat against each other, behind a wall, and the whine of the gear,
    // which is all of it that a phone can play
    this.lift = ctx.createGain();
    this.lift.gain.value = 0;
    const wall = ctx.createBiquadFilter();
    wall.type = "lowpass";
    wall.frequency.value = 520;
    wall.connect(this.lift).connect(this.out);
    for (const [hertz, loud] of [[48.6, 0.2], [49.3, 0.2], [97.4, 0.12], [292, 0.035], [585.5, 0.045]]) {
      const string = ctx.createOscillator();
      string.type = hertz > 200 ? "triangle" : "sawtooth";
      string.frequency.value = hertz;
      const share = ctx.createGain();
      share.gain.value = loud;
      string.connect(share).connect(wall);
      string.start();
      this.running.push(string);
    }
  }

  private loop(buffer: AudioBuffer): AudioBufferSourceNode {
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.start();
    this.running.push(source);
    return source;
  }

  /** Everything up or down, softly */
  open(on: boolean, at = this.ctx.currentTime): void {
    this.out.gain.setTargetAtTime(on ? 0.8 : 0, at, on ? 0.12 : 0.05);
  }

  /** The snow under the board and the air round it, as they are now; the slower time goes, the lower
   *  and the softer */
  ride(heard: Heard | null, pace = 1, at = this.ctx.currentTime): void {
    const now = heard ? levels(heard) : null;
    const [low, soft] = [0.45 + 0.55 * pace, 0.6 + 0.4 * pace];
    for (const [name, { filter, gain }] of Object.entries(this.bands)) {
      const voice: Voice | undefined = now?.[name as keyof typeof now];
      gain.gain.setTargetAtTime((voice?.gain ?? 0) * soft, at, voice ? FOLLOWS : 0.12);
      if (voice) filter.frequency.setTargetAtTime(voice.pitch * low, at, FOLLOWS);
    }
  }

  /** How near the lift's motor is, 0 … 1 */
  motor(near: number, at = this.ctx.currentTime): void {
    this.lift.gain.setTargetAtTime(0.34 * near, at, 0.25);
  }

  // ── what happens now and then ──

  /** A tone that is struck, or swells for `swell` seconds, and dies away; `slide`: the pitch it ends on */
  private tone(
    hertz: number,
    loud: number,
    seconds: number,
    at: number,
    type: OscillatorType = "sine",
    slide = hertz,
    swell = 0.006,
  ): void {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(hertz, at);
    if (slide !== hertz) osc.frequency.exponentialRampToValueAtTime(slide, at + seconds);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(loud, at + swell);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    osc.connect(gain).connect(this.out);
    osc.start(at);
    osc.stop(at + seconds + 0.02);
  }

  /** A thing that is struck */
  private knock(rings: Rings, loud: number, at: number, pitch = 1): void {
    strike(this.ctx, this.out, rings, { at, loud, pitch });
  }

  /** A breath of noise through a band that may move; it swells for `swell` seconds, then dies away */
  private breath(
    [from, to]: readonly [number, number],
    loud: number,
    seconds: number,
    at: number,
    { of = "heap" as Stuff, type = "bandpass" as BiquadFilterType, q = 0.7, swell = 0.008 } = {},
  ): void {
    const source = this.ctx.createBufferSource();
    source.buffer = this.stuff[of];
    // It may begin near the end of its noise and go on at the beginning
    source.loop = true;
    const filter = this.ctx.createBiquadFilter();
    filter.type = type;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + seconds);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(loud * BREATH, at + swell);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    source.connect(filter).connect(gain).connect(this.out);
    // Each breath from another place, or they would all be the same
    source.start(at, (at * 1.7) % STUFF[of].seconds, seconds + 0.05);
  }

  /** A pencil drawn over paper: pressed on, quicker in the middle, lifted off */
  private stroke(loud: number, seconds: number, at: number): void {
    const source = this.ctx.createBufferSource();
    source.buffer = this.stuff.paper;
    source.loop = true;
    source.playbackRate.setValueAtTime(0.7, at);
    source.playbackRate.linearRampToValueAtTime(1.15, at + seconds * 0.5);
    source.playbackRate.linearRampToValueAtTime(0.8, at + seconds);
    const hand = this.ctx.createGain();
    const [top, end] = [loud * BREATH, at + seconds];
    hand.gain.setValueAtTime(0, at);
    hand.gain.linearRampToValueAtTime(top, at + 0.022);
    hand.gain.linearRampToValueAtTime(top * 0.7, end - 0.028);
    hand.gain.linearRampToValueAtTime(0, end);
    // The paper, and the table under it
    for (const [hertz, q, share] of [[3100, 0.95, 1], [260, 1, 1.9]]) {
      const band = this.ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = hertz;
      band.Q.value = q;
      const part = this.ctx.createGain();
      part.gain.value = share;
      source.connect(band).connect(part).connect(hand);
    }
    hand.connect(this.out);
    source.start(at, (at * 1.3) % STUFF.paper.seconds, seconds + 0.02);
    this.tone(170, loud * 0.06, 0.05, at, "sine", 110);
  }

  /** `hard`: how strongly, 0 … 1 */
  play(what: Noise, hard = 1, at = this.ctx.currentTime): void {
    // Too far off to be heard; and no ramp may end at nothing
    if (hard < 0.01) return;
    switch (what) {
      case "coin": {
        this.row = at - this.lastCoin < ROW ? this.row + 1 : 0;
        this.lastCoin = at;
        const hertz = coinPitch(this.row);
        this.tone(hertz, 0.36, 0.42, at);
        this.tone(hertz * 2.76, 0.07, 0.2, at);
        return;
      }
      case "pack":
        [0, 4, 7, 12].forEach((step, i) => this.tone(523 * 2 ** (step / 12), 0.3, 0.5, at + i * 0.075, "triangle"));
        return;
      case "clean":
        // A pencil: two short lines and one drawn out, never quite the same
        this.stroke(0.16, 0.085, at);
        this.stroke(0.14, 0.08, at + 0.12 + 0.03 * chance(at));
        this.stroke(0.18, 0.14 + 0.07 * chance(at + 0.4), at + 0.24);
        return;
      case "shaky":
        // The board chatters: never twice at the same distance
        [0, 0.05, 0.115, 0.165, 0.24].forEach((after, i) => {
          this.breath([820, 520], 0.5 - 0.05 * i, 0.055, at + after);
          this.knock(WOOD, 0.09, at + after, 0.9 + 0.05 * (i % 3));
        });
        return;
      case "strip":
        this.breath([420, 2300], 0.6, 0.75, at, { swell: 0.4 });
        return;
      case "carve":
        // Steel drawn along steel, far off
        this.tone(1180, 0.06, 1.1, at, "sine", 1250, 0.14);
        this.tone(1963, 0.035, 0.8, at, "sine", 2080, 0.14);
        this.breath([1500, 2900], 0.42, 0.6, at, { swell: 0.2 });
        return;
      case "swap":
        this.breath([1000, 360], 0.7, 0.42, at, { swell: 0.1 });
        return;
      case "hop":
        this.breath([420, 1500], 0.8, 0.28, at, { swell: 0.05 });
        return;
      case "land":
        this.tone(104, 0.42 * hard, 0.13, at, "sine", 52);
        this.breath([760, 300], 0.8 * hard, 0.3, at);
        this.breath([1500, 700], 0.3 * hard, 0.4, at + 0.05, { swell: 0.03 });
        return;
      case "bump":
        this.knock(WOOD, 0.42 * hard, at);
        this.breath([1400, 900], 0.3 * hard, 0.16, at + 0.02);
        // A thin pole has no branches
        if (hard < 0.5) return;
        // The snow comes down off the branches
        this.breath([1500, 520], 0.42, 1.1, at + 0.16, { swell: 0.2 });
        return;
      case "burst":
        // A soft heap flies apart
        this.tone(84, 0.4 * hard, 0.2, at, "sine", 40);
        this.breath([1100, 360], 0.75 * hard, 0.6, at, { swell: 0.012 });
        this.breath([1700, 800], 0.36 * hard, 1, at + 0.12, { swell: 0.16 });
        return;
      case "fall":
        // Down, over, and a slide
        this.tone(96, 0.5, 0.18, at, "sine", 46);
        this.breath([900, 380], 0.8, 0.35, at);
        this.tone(88, 0.3, 0.14, at + 0.27, "sine", 48);
        this.breath([760, 330], 0.6, 0.4, at + 0.26, { swell: 0.02 });
        this.breath([1000, 420], 0.5, 1.2, at + 0.45, { swell: 0.15 });
        return;
      case "saved":
        this.breath([400, 1300], 0.62, 0.3, at, { swell: 0.12 });
        this.breath([1300, 500], 0.55, 0.35, at + 0.26, { swell: 0.06 });
        return;
      case "people":
        // Two padded jackets
        this.tone(128, 0.42, 0.13, at, "sine", 78);
        this.breath([620, 300], 0.75, 0.2, at);
        this.breath([1300, 700], 0.4, 0.4, at + 0.08, { swell: 0.05 });
        return;
      case "sit":
        this.tone(150, 0.36, 0.12, at, "triangle", 92);
        this.breath([700, 380], 0.42, 0.22, at);
        this.knock(CHAIN, 0.13, at + 0.1);
        this.knock(CHAIN, 0.07, at + 0.23, 1.09);
        return;
      case "tower":
        // The grip rolls over the wheels, two by two
        [0, 0.066, 0.21, 0.277, 0.42, 0.488, 0.63, 0.696].forEach((after, i) => {
          this.knock(WHEEL, (i % 2 ? 0.24 : 0.32) * (i > 5 ? 0.7 : 1), at + after, 1 + 0.03 * (i % 3));
          this.breath([2200, 1700], 0.42, 0.04, at + after, { of: "paper", swell: 0.002 });
        });
        this.breath([390, 370], 0.36, 0.95, at, { of: "air", swell: 0.12 });
        return;
      case "hoof":
        // Two hooves close together, each a clod of snow
        for (const [after, share] of [[0, 1], [0.08, 0.75]]) {
          this.tone(140, 0.1 * hard * share, 0.08, at + after, "sine", 84);
          const clod = 470 + 110 * chance(at + after);
          this.breath([clod, clod * 0.88], 0.95 * hard * share, 0.15, at + after, { q: 0.85, swell: 0.004 });
          this.breath([2600, 2000], 0.3 * hard * share, 0.09, at + after, { of: "paper", swell: 0.004 });
        }
        return;
      case "pencil":
        // To and fro
        this.stroke(0.13 * hard, 0.06 + 0.05 * hard, at);
        this.stroke(0.1 * hard, 0.08, at + 0.15);
        return;
      case "seal":
        this.tone(128, 0.3, 0.12, at, "triangle", 74);
        this.knock(WOOD, 0.55, at, 1.6);
        this.breath([1300, 700], 0.35, 0.07, at, { of: "paper" });
        // Lifted off again
        this.breath([1500, 2400], 0.12, 0.06, at + 0.26, { of: "paper", swell: 0.02 });
        return;
      case "back":
        // Time runs back: everything is drawn in again
        this.breath([260, 1900], 0.4, 2.3, at, { swell: 2.1 });
        this.tone(90, 0.2, 2.3, at, "triangle", 240, 2);
    }
  }

  dispose(): void {
    for (const source of this.running) source.stop();
    this.out.disconnect();
  }
}
