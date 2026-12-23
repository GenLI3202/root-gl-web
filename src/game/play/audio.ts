/**
 * Every sound of the game, synthesized: no audio files. One bus carries everything through a
 * low-pass filter that closes as time slows down, so slow motion sounds slow, and that opens
 * over the first second after the dive through the lake.
 */

import { pluck as string } from "../../components/notes/lib/karplus";
import { keepAwake } from "../../utils/awake";
import type { Awake } from "../../utils/awake";
import { GRAIN_RATE, grainy } from "../../utils/grain";
import { bufferOf, strike } from "../../utils/strike";
import type { Rings } from "../../utils/strike";

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19];
/** The beat of the eight-bit universe: a blip under every other sound, the quietest rim included. */
const BEAT_LEVEL = 0.03;
const BEAT_PITCH = 880;

/** A hoop of iron, and the board of glass behind it, as they ring when they are hit */
const RIM: Rings = [[240, 1, 0.43], [418, 0.83, 0.38], [679, 0.68, 0.33], [972, 0.5, 0.28], [1364, 0.4, 0.23], [1805, 0.3, 0.19]];
const BOARD: Rings = [[186, 1, 0.26], [331, 0.8, 0.2], [547, 0.55, 0.15], [842, 0.3, 0.1]];
/** Seconds of the two loops of rough noise: the jets', and the cords of the net */
const [ROAR, CORDS] = [4.3, 1.7];

export class GameAudio {
  private ctx: AudioContext | null = null;
  private awake: Awake | null = null;
  private bus: BiquadFilterNode | null = null;
  private master: GainNode | null = null;
  private jet: GainNode | null = null;
  private jetTone: BiquadFilterNode | null = null;
  private rewindGain: GainNode | null = null;
  private rewindOsc: OscillatorNode | null = null;
  private noise: AudioBuffer | null = null;
  private cords: AudioBuffer | null = null;
  private readonly strings = new Map<number, AudioBuffer>();
  private muffleUntil = 0;
  enabled = true;

  /** Starts the audio graph; must be called from a key press, click or touch. */
  unlock(muffled: boolean): void {
    if (this.ctx) {
      this.awake?.wake();
      return;
    }
    const Ctor = window.AudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    this.ctx = ctx;
    // The game calls this with the next picture, when the tap may still be going on: Safari then
    // makes a sound that sleeps, and lets it wake only once the finger has left the glass
    this.awake = keepAwake(ctx, () => this.enabled);
    this.awake.wake();
    const master = ctx.createGain();
    master.gain.value = this.enabled ? 0.5 : 0;
    master.connect(ctx.destination);
    const bus = ctx.createBiquadFilter();
    bus.type = "lowpass";
    bus.frequency.value = muffled ? 260 : 16000;
    bus.Q.value = 0.4;
    bus.connect(master);
    this.master = master;
    this.bus = bus;
    this.muffleUntil = muffled ? ctx.currentTime + 1 : 0;

    const length = ctx.sampleRate;
    const noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = noise.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < length; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data[i] = (seed / 2147483648 - 1) * 0.9;
    }
    this.noise = noise;

    this.cords = bufferOf(
      ctx,
      grainy({ seconds: CORDS, seed: 31, crumbs: 45, ring: 0.005, floor: 0.18, swell: 0.6, pace: 16 }),
      GRAIN_RATE,
    );

    // Jets: a rough roar through a band that opens with thrust, with a rumble under it
    const source = ctx.createBufferSource();
    source.buffer = bufferOf(
      ctx,
      grainy({ seconds: ROAR, seed: 77, crumbs: 34, ring: 0.028, floor: 0.28, swell: 0.32, pace: 7 }),
      GRAIN_RATE,
    );
    source.loop = true;
    const tone = ctx.createBiquadFilter();
    tone.type = "bandpass";
    tone.frequency.value = 220;
    tone.Q.value = 0.75;
    const rumble = ctx.createBiquadFilter();
    rumble.type = "bandpass";
    rumble.frequency.value = 112;
    rumble.Q.value = 0.8;
    const jet = ctx.createGain();
    jet.gain.value = 0;
    source.connect(tone).connect(jet);
    source.connect(rumble).connect(jet);
    jet.connect(bus);
    source.start();
    this.jet = jet;
    this.jetTone = tone;

    // Rewind: a tape pulled back past the head, that only sounds while time runs backward
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 180;
    const head = ctx.createBiquadFilter();
    head.type = "bandpass";
    head.frequency.value = 900;
    head.Q.value = 0.6;
    const rewind = ctx.createGain();
    rewind.gain.value = 0;
    osc.connect(head).connect(rewind).connect(bus);
    osc.start();
    this.rewindOsc = osc;
    this.rewindGain = rewind;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (enabled) this.awake?.wake();
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(enabled ? 0.5 : 0, this.ctx.currentTime, 0.03);
    }
  }

  /** Call every frame: thrust 0..1 (above 1 when boosting) and the current time scale. */
  update(thrust: number, timeScale: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus || !this.jet || !this.jetTone || !this.rewindGain || !this.rewindOsc) return;
    const now = ctx.currentTime;
    const slow = Math.min(1, Math.abs(timeScale));
    let cutoff = 220 * Math.pow(16000 / 220, Math.sqrt(slow));
    if (now < this.muffleUntil) cutoff = Math.min(cutoff, 260 + 2400 * (1 - (this.muffleUntil - now)));
    this.bus.frequency.setTargetAtTime(cutoff, now, 0.05);
    this.jet.gain.setTargetAtTime(Math.min(1.1, thrust * 0.5), now, 0.06);
    this.jetTone.frequency.setTargetAtTime(260 + 380 * Math.min(2, thrust), now, 0.08);
    const back = timeScale < 0 ? 1 : 0;
    this.rewindGain.gain.setTargetAtTime(back * 0.16, now, 0.04);
    this.rewindOsc.frequency.setTargetAtTime(back ? 260 + 120 * Math.sin(now * 23) : 180, now, 0.05);
  }

  /** A plucked string, one pitch per planet. */
  pluck(body: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;
    this.sound(110 * this.step(body), 0.95, 2.4);
  }

  /**
   * The ball off an orbit line: the string's own note, damped by the ball, with its thud under
   * it. A row of bounces on the beat brightens it a little.
   */
  bounce(body: number, combo: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;
    const now = ctx.currentTime;
    const bright = Math.min(1, combo / 8);
    this.sound(220 * this.step(body), 0.5 + 0.15 * bright, 0.5);
    const pitch = 0.94 + 0.12 * Math.random();
    strike(ctx, this.bus, [[146, 1, 0.12], [302, 0.45, 0.07]], { at: now, loud: 0.3, pitch });
    this.burst(now, 0.05, 700, 0.3, "lowpass");
  }

  /** How many times as high as the lowest string a planet's is */
  private step(body: number): number {
    return 2 ** (SCALE[(9 - body + SCALE.length) % SCALE.length] / 12);
  }

  /** A string of this pitch, let ring for so many seconds */
  private sound(hertz: number, loud: number, seconds: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;
    const key = Math.round(hertz * 10);
    let buffer = this.strings.get(key);
    if (!buffer) {
      const rate = ctx.sampleRate;
      const ring = { sampleRate: rate, duration: 2.5, sustain: 0.997, brightness: 0.5, seed: key };
      buffer = bufferOf(ctx, string(hertz, ring));
      this.strings.set(key, buffer);
    }
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const hand = ctx.createGain();
    hand.gain.setValueAtTime(loud, now);
    hand.gain.setTargetAtTime(0.0001, now + seconds * 0.5, seconds * 0.12);
    source.connect(hand).connect(this.bus);
    source.start(now);
    source.stop(now + seconds + 0.1);
  }

  /** The throw: a short breath of air. */
  shoot(power: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.burst(ctx.currentTime, 0.22, 700 + 900 * power, 0.7 + 0.5 * power, "bandpass", 0.045);
  }

  /** Clean through the ring: the cords rush past the ball, and it drops out of them. */
  swish(): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus || !this.cords) return;
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = this.cords;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(2100, now);
    filter.frequency.exponentialRampToValueAtTime(950, now + 0.38);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(3.4, now + 0.028);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    source.connect(filter).connect(env).connect(this.bus);
    source.start(now, Math.random() * CORDS);
    source.stop(now + 0.45);
    strike(ctx, this.bus, [[118, 1, 0.12], [236, 0.5, 0.08]], { at: now + 0.21, loud: 0.26 });
  }

  /**
   * One breath inside the helmet, in and half out again: all there is to hear while a dunk
   * hangs in the air. It goes past the filter of slow time, which would leave nothing of it.
   */
  breath(): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || !this.noise) return;
    const now = ctx.currentTime;
    for (const [at, seconds, from, to, level] of [
      [0, 0.24, 700, 1500, 0.34],
      [0.27, 0.24, 1100, 420, 0.44],
    ]) {
      const source = ctx.createBufferSource();
      source.buffer = this.noise;
      const mouth = ctx.createBiquadFilter();
      mouth.type = "bandpass";
      mouth.Q.value = 0.9;
      mouth.frequency.setValueAtTime(from, now + at);
      mouth.frequency.linearRampToValueAtTime(to, now + at + seconds);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now + at);
      env.gain.linearRampToValueAtTime(level, now + at + seconds * 0.45);
      env.gain.linearRampToValueAtTime(0.0001, now + at + seconds);
      source.connect(mouth).connect(env).connect(this.master);
      source.start(now + at, 0.1);
      source.stop(now + at + seconds + 0.02);
    }
  }

  /** The dunk: a drop into the floor with a crack on top. */
  boom(): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.5);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.78, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc.connect(env).connect(this.bus);
    osc.start(now);
    osc.stop(now + 0.85);
    // The board shakes with it: that much of a dunk a phone can play too
    strike(ctx, this.bus, BOARD, { at: now + 0.01, loud: 0.42, beside: 0.013 });
    this.burst(now, 0.22, 1400, 0.5, "lowpass");
  }

  /** The eight-bit universe's beat: a short square blip, kept under every other sound. */
  beat(): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus || !this.enabled) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = "square";
    osc.frequency.value = BEAT_PITCH;
    const env = ctx.createGain();
    env.gain.setValueAtTime(BEAT_LEVEL, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(env).connect(this.bus);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** The ball off the rim. */
  rim(speed: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;
    const now = ctx.currentTime;
    const level = Math.min(0.34, 0.09 + speed * 0.014);
    strike(ctx, this.bus, RIM, { at: now, loud: level * 0.6, beside: 0.013, pitch: 0.97 + 0.06 * Math.random() });
    strike(ctx, this.bus, [[130, 1, 0.13]], { at: now, loud: level });
    this.burst(now, 0.1, 780, level * 2.6, "bandpass");
  }

  dispose(): void {
    this.awake?.stop();
    void this.ctx?.close();
    this.ctx = null;
  }

  private burst(at: number, seconds: number, freq: number, level: number, type: BiquadFilterType, swell = 0.002): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus || !this.noise) return;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, at);
    env.gain.exponentialRampToValueAtTime(level, at + swell);
    env.gain.exponentialRampToValueAtTime(0.001, at + seconds);
    source.connect(filter).connect(env).connect(this.bus);
    source.start(at, Math.random() * 0.5);
    source.stop(at + seconds + 0.02);
  }
}
