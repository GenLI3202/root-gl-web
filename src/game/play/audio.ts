/**
 * Every sound of the game, synthesized: no audio files. One bus carries everything through a
 * low-pass filter that closes as time slows down, so slow motion sounds slow, and that opens
 * over the first second after the dive through the lake.
 */

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19];
/** The beat of the eight-bit universe: a blip under every other sound, the quietest rim included. */
const BEAT_LEVEL = 0.014;
const BEAT_PITCH = 880;

export class GameAudio {
  private ctx: AudioContext | null = null;
  private bus: BiquadFilterNode | null = null;
  private master: GainNode | null = null;
  private jet: GainNode | null = null;
  private jetTone: BiquadFilterNode | null = null;
  private rewindGain: GainNode | null = null;
  private rewindOsc: OscillatorNode | null = null;
  private noise: AudioBuffer | null = null;
  private muffleUntil = 0;
  enabled = true;

  /** Starts the audio graph; must be called from a key press, click or touch. */
  unlock(muffled: boolean): void {
    if (this.ctx) {
      if (this.ctx.state === "suspended") void this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    this.ctx = ctx;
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

    // Jets: looped noise through a band-pass that opens with thrust
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const tone = ctx.createBiquadFilter();
    tone.type = "bandpass";
    tone.frequency.value = 220;
    tone.Q.value = 0.7;
    const jet = ctx.createGain();
    jet.gain.value = 0;
    source.connect(tone).connect(jet).connect(bus);
    source.start();
    this.jet = jet;
    this.jetTone = tone;

    // Rewind: a falling saw that only sounds while time runs backward
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    osc.frequency.value = 180;
    const rewind = ctx.createGain();
    rewind.gain.value = 0;
    osc.connect(rewind).connect(bus);
    osc.start();
    this.rewindOsc = osc;
    this.rewindGain = rewind;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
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
    this.jet.gain.setTargetAtTime(Math.min(0.5, thrust * 0.24), now, 0.06);
    this.jetTone.frequency.setTargetAtTime(180 + 420 * Math.min(2, thrust), now, 0.08);
    const back = timeScale < 0 ? 1 : 0;
    this.rewindGain.gain.setTargetAtTime(back * 0.07, now, 0.04);
    this.rewindOsc.frequency.setTargetAtTime(back ? 90 + 40 * Math.sin(now * 23) : 180, now, 0.05);
  }

  /** A plucked string, one pitch per planet. */
  pluck(body: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;
    const now = ctx.currentTime;
    const freq = 110 * Math.pow(2, SCALE[(9 - body + SCALE.length) % SCALE.length] / 12);
    for (const [mult, gain] of [
      [1, 0.4],
      [2.01, 0.16],
      [3.02, 0.07],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq * mult * 1.06, now);
      osc.frequency.exponentialRampToValueAtTime(freq * mult, now + 0.05);
      const env = ctx.createGain();
      env.gain.setValueAtTime(gain, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 1.4 / mult);
      osc.connect(env).connect(this.bus);
      osc.start(now);
      osc.stop(now + 1.5);
    }
    this.burst(now, 0.03, 2600, 0.18, "highpass");
  }

  /**
   * The ball off an orbit line: the string's own note, short, with the thud of the ball under
   * it. A row of bounces on the beat brightens it a little.
   */
  bounce(body: number, combo: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus) return;
    const now = ctx.currentTime;
    const freq = 220 * Math.pow(2, SCALE[(9 - body + SCALE.length) % SCALE.length] / 12);
    const bright = Math.min(1, combo / 8);
    for (const [mult, gain] of [
      [1, 0.3],
      [2.01, 0.08 + 0.1 * bright],
    ]) {
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq * mult * 1.04, now);
      osc.frequency.exponentialRampToValueAtTime(freq * mult, now + 0.04);
      const env = ctx.createGain();
      env.gain.setValueAtTime(gain, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.45 / mult);
      osc.connect(env).connect(this.bus);
      osc.start(now);
      osc.stop(now + 0.5);
    }
    this.burst(now, 0.05, 260, 0.3, "lowpass");
  }

  /** The throw: a short breath of air. */
  shoot(power: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    this.burst(ctx.currentTime, 0.16, 900 + 1400 * power, 0.16 + 0.14 * power, "bandpass");
  }

  /** Clean through the ring. */
  swish(): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus || !this.noise) return;
    const now = ctx.currentTime;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.4;
    filter.frequency.setValueAtTime(5200, now);
    filter.frequency.exponentialRampToValueAtTime(900, now + 0.34);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.exponentialRampToValueAtTime(0.4, now + 0.04);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    source.connect(filter).connect(env).connect(this.bus);
    source.start(now);
    source.stop(now + 0.45);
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
      [0, 0.24, 700, 1500, 0.1],
      [0.27, 0.24, 1100, 420, 0.13],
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
    env.gain.setValueAtTime(0.9, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc.connect(env).connect(this.bus);
    osc.start(now);
    osc.stop(now + 0.85);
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
    const level = Math.min(0.3, 0.05 + speed * 0.012);
    for (const freq of [523, 787, 1242]) {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.value = freq;
      const env = ctx.createGain();
      env.gain.setValueAtTime(level * 0.4, now);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(env).connect(this.bus);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  }

  dispose(): void {
    void this.ctx?.close();
    this.ctx = null;
  }

  private burst(at: number, seconds: number, freq: number, level: number, type: BiquadFilterType): void {
    const ctx = this.ctx;
    if (!ctx || !this.bus || !this.noise) return;
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    const env = ctx.createGain();
    env.gain.setValueAtTime(level, at);
    env.gain.exponentialRampToValueAtTime(0.001, at + seconds);
    source.connect(filter).connect(env).connect(this.bus);
    source.start(at, Math.random() * 0.5);
    source.stop(at + seconds + 0.02);
  }
}
