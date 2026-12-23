/**
 * Everything one hears on the mountain, made here with Web Audio: no recordings. Six voices of
 * snow and wind that follow the ride, the lift, and short sounds for what happens. It can be
 * played live or into a file: every call says when.
 */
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
const SECONDS = 4;
/** Noise through a narrow band is quieter than a tone of the same size */
const BREATH = 2.8;

/** Numbers that sound like noise, the same every time */
function* dice(seed: number): Generator<number> {
  let a = seed;
  for (;;) {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    yield a / 2147483648 - 1;
  }
}

function noiseOf(ctx: BaseAudioContext, sample: (roll: () => number, i: number) => number, seed: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * SECONDS, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const source = dice(seed);
  const roll = (): number => source.next().value as number;
  for (let i = 0; i < data.length; i++) data[i] = sample(roll, i);
  return buffer;
}

/** Noise with less and less of the high tones, as wind and snow have it (Paul Kellet's filter) */
function pink(): (roll: () => number) => number {
  const b = [0, 0, 0, 0, 0, 0, 0];
  return (roll) => {
    const white = roll();
    b[0] = 0.99886 * b[0] + white * 0.0555179;
    b[1] = 0.99332 * b[1] + white * 0.0750759;
    b[2] = 0.969 * b[2] + white * 0.153852;
    b[3] = 0.8665 * b[3] + white * 0.3104856;
    b[4] = 0.55 * b[4] + white * 0.5329522;
    b[5] = -0.7616 * b[5] - white * 0.016898;
    const sum = b[0] + b[1] + b[2] + b[3] + b[4] + b[5] + b[6] + white * 0.5362;
    b[6] = white * 0.115926;
    return sum * 0.16;
  };
}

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

export class SnowSound {
  private readonly out: GainNode;
  private readonly noise: AudioBuffer;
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
    half.gain.value = 0.5;
    this.out.connect(hold).connect(half).connect(bend(ctx)).connect(into);

    this.noise = noiseOf(ctx, pink(), 12345);
    // Single grains with silence between them, each dying away within a millisecond or two
    let left = 0;
    const chips = noiseOf(
      ctx,
      (roll) => {
        if (roll() > 0.9975) left = 0.5 + 0.5 * Math.abs(roll());
        left *= 0.985;
        return roll() * left;
      },
      777,
    );
    const [hiss, grit] = [this.loop(this.noise), this.loop(chips)];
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
      wind: band(hiss, "bandpass", 0.7),
      scrape: band(hiss, "bandpass", 0.8),
      hiss: band(hiss, "bandpass", 2.4),
      base: band(hiss, "lowpass", 0.6),
      grains: band(grit, "bandpass", 0.9),
      hush: band(hiss, "lowpass", 0.5),
    };

    // The lift: two low strings that beat against each other, behind a wall
    this.lift = ctx.createGain();
    this.lift.gain.value = 0;
    const wall = ctx.createBiquadFilter();
    wall.type = "lowpass";
    wall.frequency.value = 210;
    wall.connect(this.lift).connect(this.out);
    for (const hertz of [48.6, 49.3, 97.4]) {
      const string = ctx.createOscillator();
      string.type = "sawtooth";
      string.frequency.value = hertz;
      const share = ctx.createGain();
      share.gain.value = hertz > 90 ? 0.14 : 0.3;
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

  /** The snow under the board and the air round it, as they are now */
  ride(heard: Heard | null, at = this.ctx.currentTime): void {
    const now = heard ? levels(heard) : null;
    for (const [name, { filter, gain }] of Object.entries(this.bands)) {
      const voice: Voice | undefined = now?.[name as keyof typeof now];
      gain.gain.setTargetAtTime(voice?.gain ?? 0, at, voice ? FOLLOWS : 0.12);
      if (voice) filter.frequency.setTargetAtTime(voice.pitch, at, FOLLOWS);
    }
  }

  /** How near the lift's motor is, 0 … 1 */
  motor(near: number, at = this.ctx.currentTime): void {
    this.lift.gain.setTargetAtTime(0.34 * near, at, 0.25);
  }

  // ── what happens now and then ──

  /** A tone that is struck and dies away; `slide`: the pitch it ends on */
  private tone(hertz: number, loud: number, seconds: number, at: number, type: OscillatorType = "sine", slide = hertz): void {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(hertz, at);
    if (slide !== hertz) osc.frequency.exponentialRampToValueAtTime(slide, at + seconds);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(loud, at + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    osc.connect(gain).connect(this.out);
    osc.start(at);
    osc.stop(at + seconds + 0.02);
  }

  /** A breath of noise through a band that may move; it swells for `swell` seconds, then dies away */
  private breath(
    [from, to]: readonly [number, number],
    loud: number,
    seconds: number,
    at: number,
    { type = "bandpass" as BiquadFilterType, q = 0.9, swell = 0.008 } = {},
  ): void {
    const source = this.ctx.createBufferSource();
    source.buffer = this.noise;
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
    source.start(at, (at * 1.7) % (SECONDS - 1.5), seconds + 0.05);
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
        this.tone(hertz, 0.26, 0.42, at);
        this.tone(hertz * 2.76, 0.08, 0.2, at);
        return;
      }
      case "pack":
        [0, 4, 7, 12].forEach((step, i) => this.tone(523 * 2 ** (step / 12), 0.2, 0.5, at + i * 0.075, "triangle"));
        return;
      case "clean":
        // A pencil drawn once across paper
        this.breath([2600, 5200], 0.26, 0.2, at, { q: 1.6, swell: 0.05 });
        return;
      case "shaky":
        for (let i = 0; i < 5; i++) this.breath([700, 520], 0.4, 0.05, at + i * 0.055);
        return;
      case "strip":
        this.breath([500, 3400], 0.4, 0.75, at, { q: 1.2, swell: 0.4 });
        return;
      case "carve":
        // Steel drawn along steel, far off
        this.tone(2380, 0.045, 1.3, at, "sine", 2520);
        this.tone(3570, 0.03, 1, at, "sine", 3760);
        this.breath([5200, 7400], 0.3, 0.6, at, { q: 2.4, swell: 0.12 });
        return;
      case "swap":
        this.breath([900, 300], 0.32, 0.42, at, { swell: 0.16 });
        return;
      case "hop":
        this.breath([500, 1500], 0.3, 0.25, at, { swell: 0.03 });
        return;
      case "land":
        this.tone(96, 0.5 * hard, 0.16, at, "sine", 48);
        this.breath([900, 240], 0.55 * hard, 0.24, at);
        return;
      case "bump":
        this.tone(190, 0.3, 0.09, at, "triangle", 120);
        // The snow comes down off the branches
        this.breath([2200, 700], 0.34, 0.8, at + 0.07, { swell: 0.12 });
        return;
      case "burst":
        // A soft heap flies apart
        this.tone(74, 0.6 * hard, 0.3, at, "sine", 36);
        this.breath([1900, 420], 0.6 * hard, 0.9, at, { swell: 0.03 });
        this.breath([3200, 1500], 0.25 * hard, 0.7, at + 0.12, { swell: 0.2 });
        return;
      case "fall":
        this.tone(82, 0.85, 0.34, at, "sine", 34);
        this.breath([1500, 260], 0.8, 0.5, at);
        this.breath([520, 210], 0.6, 1.1, at + 0.12, { type: "lowpass", swell: 0.1 });
        return;
      case "saved":
        this.breath([400, 1300], 0.5, 0.3, at, { swell: 0.12 });
        this.breath([1300, 500], 0.45, 0.35, at + 0.26, { swell: 0.06 });
        return;
      case "people":
        this.tone(120, 0.6, 0.2, at, "triangle", 70);
        this.breath([800, 300], 0.5, 0.4, at);
        return;
      case "sit":
        this.tone(150, 0.4, 0.14, at, "triangle", 92);
        this.tone(610, 0.06, 0.35, at + 0.05, "sawtooth", 560);
        return;
      case "tower":
        // The grip rolls over the wheels
        for (let i = 0; i < 4; i++) {
          this.tone(i % 2 ? 420 : 500, 0.13, 0.05, at + i * 0.1, "square");
          this.breath([1500, 900], 0.3, 0.06, at + i * 0.1);
        }
        return;
      case "hoof":
        this.tone(104, 0.34 * hard, 0.09, at, "sine", 62);
        this.breath([700, 280], 0.26 * hard, 0.14, at);
        this.breath([700, 280], 0.18 * hard, 0.12, at + 0.09);
        return;
      case "pencil":
        this.breath([1900, 3300], 0.17 * hard, 0.34, at, { q: 1.3, swell: 0.12 });
        return;
      case "seal":
        this.tone(128, 0.6, 0.16, at, "triangle", 66);
        this.breath([1100, 420], 0.4, 0.1, at);
        return;
      case "back":
        // Time runs back: everything is drawn in again
        this.breath([260, 2600], 0.5, 2.3, at, { q: 1.4, swell: 2.1 });
        this.tone(70, 0.3, 2.3, at, "sine", 210);
    }
  }

  dispose(): void {
    for (const source of this.running) source.stop();
    this.out.disconnect();
  }
}
