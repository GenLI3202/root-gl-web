/**
 * The valley's sound, all of it made here with Web Audio: no recordings. West of the lake
 * there is wind and a cowbell somewhere up the meadow; east of it water laps and the guitar
 * in the pavilion is plucked now and then; rain is heard on both banks. The two banks
 * cross-fade with where the visitor looks. Nothing sounds until `setAmbient(true)` or a
 * pluck, both of which follow a click or a key. No three.js here.
 */
import {
  CHORDS,
  STANDARD_TUNING,
  fretFrequency,
  pluck,
} from "../components/notes/lib/karplus";
import { keepAwake } from "../utils/awake";
import { bubbles, GRAIN_RATE, grainy } from "../utils/grain";
import type { Grain } from "../utils/grain";
import { bufferOf, strike } from "../utils/strike";
import type { Rings } from "../utils/strike";

export interface SoundWeather {
  /** 0..1 */
  rain: number;
  /** How hard it blows, 0..1 */
  wind: number;
}

export interface Soundscape {
  /** Turn the standing sounds on or off; plucked notes sound either way */
  setAmbient(on: boolean): void;
  /** Where the visitor looks: 0 the west bank, 1 the east */
  setBank(east: number): void;
  setWeather(weather: SoundWeather): void;
  /** Pluck one string of the pavilion's guitar, 0 the low E to 5 the high e */
  pluckString(index: number): void;
  /** A book: along its board, open, a leaf that goes over, back on to the board. Heard with the valley only */
  rustle(what: "slide" | "open" | "leaf" | "back"): void;
  /** Run a thumb down the strings: the next chord of the round */
  strum(): void;
  dispose(): void;
}

/** The chords the guitar goes round, a bar of each */
const ROUND: readonly (keyof typeof CHORDS)[] = ["Em", "G", "C", "D", "Am", "Em"];

/** Seconds between two bursts of the bell and between two of the guitar's own phrases */
const BELL_EVERY: readonly [number, number] = [7, 16];
const PHRASE_EVERY: readonly [number, number] = [12, 26];

/** A cow's bell, of sheet iron, not cast: its tones stand in no chord, and it is dull and short */
const BELL: Rings = [[409, 1, 0.24], [622, 0.89, 0.2], [974, 0.79, 0.17], [1264, 0.7, 0.15], [1469, 0.62, 0.13], [1982, 0.55, 0.11]];

/** Gusts, small waves one after another, and drops, each in a loop of a length of its own */
const AIR = { seconds: 8.9, seed: 11, swell: 0.45, pace: 0.8 } as const;
const WAVES = { seconds: 9.7, seed: 23, crumbs: 150, ring: 0.07, floor: 0.48, swell: 0.95, pace: 0.85 } as const;
const DROPS = { seconds: 5.3, seed: 37, bright: true, crumbs: 130, ring: 0.0012, floor: 0.58, swell: 0.2, pace: 1.4 } as const;
/** How loud the wind is when hardly any blows, and how much a gale adds */
const WIND = { calm: 0.19, gale: 0.24 } as const;
/** Bubbles a second along the shore */
const BUBBLES = 9;

/** Paper and cloth in short soft breaths: how long after the press, for how long, how high and how loud */
interface Breath {
  after: number;
  long: number;
  hertz: number;
  loud: number;
}
const PAPER: Readonly<Record<"slide" | "open" | "leaf" | "back", readonly Breath[]>> = {
  slide: [{ after: 0.08, long: 0.24, hertz: 620, loud: 0.22 }],
  open: [{ after: 0, long: 0.2, hertz: 1900, loud: 0.13 }, { after: 0.1, long: 0.12, hertz: 3000, loud: 0.07 }],
  leaf: [{ after: 0.02, long: 0.3, hertz: 2500, loud: 0.13 }, { after: 0.24, long: 0.12, hertz: 1300, loud: 0.09 }],
  back: [{ after: 0.32, long: 0.22, hertz: 560, loud: 0.2 }, { after: 0.52, long: 0.06, hertz: 210, loud: 0.5 }],
};

const between = ([low, high]: readonly [number, number]): number =>
  low + Math.random() * (high - low);

type AudioContextCtor = typeof AudioContext;

function contextCtor(): AudioContextCtor | undefined {
  const scope = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? scope.webkitAudioContext;
}

/** Whether this browser can make the valley's sound at all */
export function canSound(): boolean {
  return typeof window !== "undefined" && contextCtor() !== undefined;
}

/**
 * Build the soundscape. Call it from a click or a key press: browsers only let sound start
 * there. Returns null where there is no Web Audio.
 */
export function createSoundscape(): Soundscape | null {
  const Ctor = contextCtor();
  if (!Ctor) return null;
  const ctx = new Ctor();
  const now = (): number => ctx.currentTime;

  const master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  const ambient = ctx.createGain();
  ambient.gain.value = 0;
  ambient.connect(master);
  const west = ctx.createGain();
  const east = ctx.createGain();
  west.gain.value = Math.SQRT1_2;
  east.gain.value = Math.SQRT1_2;
  west.connect(ambient);
  east.connect(ambient);

  const loops: AudioBufferSourceNode[] = [];
  const loop = (kind: Grain, more?: (samples: Float32Array) => void): AudioBufferSourceNode => {
    const samples = grainy(kind);
    more?.(samples);
    const source = ctx.createBufferSource();
    source.buffer = bufferOf(ctx, samples, GRAIN_RATE);
    source.loop = true;
    source.start();
    loops.push(source);
    return source;
  };
  const band = (type: BiquadFilterType, hertz: number, q: number): BiquadFilterNode => {
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = hertz;
    filter.Q.value = q;
    return filter;
  };

  const slow = (hertz: number, depth: number, target: AudioParam): OscillatorNode => {
    const wave = ctx.createOscillator();
    wave.frequency.value = hertz;
    const amount = ctx.createGain();
    amount.gain.value = depth;
    wave.connect(amount).connect(target);
    wave.start();
    return wave;
  };

  // Wind: a wide band of gusts whose pitch and loudness wander
  const windBand = band("bandpass", 330, 0.6);
  const wind = ctx.createGain();
  wind.gain.value = WIND.calm;
  const windEast = ctx.createGain();
  windEast.gain.value = 0.4;
  loop(AIR).connect(windBand).connect(wind);
  wind.connect(west);
  wind.connect(windEast).connect(east);
  const waves = [slow(0.07, 130, windBand.frequency), slow(0.11, 0.07, wind.gain)];

  // Water: small waves on a shore, one after another, with bubbles in them
  const water = ctx.createGain();
  water.gain.value = 0.31;
  const waterWest = ctx.createGain();
  waterWest.gain.value = 0.3;
  const shore = loop(WAVES, (samples) => bubbles(samples, GRAIN_RATE, BUBBLES * WAVES.seconds, 5));
  shore.connect(band("bandpass", 1150, 0.45)).connect(water);
  water.connect(east);
  water.connect(waterWest).connect(west);
  waves.push(slow(0.13, 0.07, water.gain));

  // Rain: single drops over a soft rush, on both banks alike
  const rain = ctx.createGain();
  rain.gain.value = 0;
  const drops = loop(DROPS);
  drops.connect(band("bandpass", 1500, 0.4)).connect(rain);
  drops.connect(band("bandpass", 440, 0.5)).connect(rain);
  rain.connect(ambient);

  /** One clank of a cowbell: the clapper's knock, and the iron that rings after it */
  const clank = (at: number, loudness: number): void => {
    strike(ctx, west, BELL, { at, loud: loudness, pitch: 0.99 + Math.random() * 0.02, beside: 0.007 });
    const knock = ctx.createBufferSource();
    knock.buffer = drops.buffer;
    const shape = ctx.createGain();
    shape.gain.setValueAtTime(loudness * 2.5, at);
    shape.gain.exponentialRampToValueAtTime(0.0001, at + 0.03);
    knock.connect(band("bandpass", 2300, 0.7)).connect(shape).connect(west);
    knock.start(at, Math.random() * 5, 0.04);
  };

  const notes = new Map<number, AudioBuffer>();
  const note = (hertz: number): AudioBuffer => {
    const key = Math.round(hertz * 100);
    let buffer = notes.get(key);
    if (!buffer) {
      const data = pluck(hertz, {
        sampleRate: ctx.sampleRate,
        duration: 3.2,
        sustain: 0.9972,
        brightness: 0.42,
        gain: 0.5,
        seed: key,
      });
      buffer = ctx.createBuffer(1, data.length, ctx.sampleRate);
      buffer.copyToChannel(data, 0);
      notes.set(key, buffer);
    }
    return buffer;
  };
  const sound = (hertz: number, at: number, loudness: number, into: AudioNode): void => {
    const source = ctx.createBufferSource();
    source.buffer = note(hertz);
    const level = ctx.createGain();
    level.gain.value = loudness;
    source.connect(level).connect(into);
    source.start(at);
  };

  let bar = 0;
  const chordOf = (index: number): readonly number[] => CHORDS[ROUND[index % ROUND.length]];
  /** The strings of a chord that are played, low to high, as frequencies */
  const voices = (frets: readonly number[]): number[] =>
    frets.flatMap((fret, string) =>
      fret < 0 ? [] : [fretFrequency(STANDARD_TUNING[string], fret)]
    );

  let on = false;
  let bellTimer = 0;
  let phraseTimer = 0;
  const ringBell = (): void => {
    if (!on) return;
    const strokes = 2 + Math.floor(Math.random() * 4);
    let at = now() + 0.05;
    for (let i = 0; i < strokes; i += 1) {
      clank(at, 0.03 + Math.random() * 0.04);
      at += 0.22 + Math.random() * 0.5;
    }
    bellTimer = window.setTimeout(ringBell, between(BELL_EVERY) * 1000);
  };
  const playPhrase = (): void => {
    if (!on) return;
    // A slow broken chord from the pavilion, heard across the water
    const tones = voices(chordOf(bar));
    bar += 1;
    tones.forEach((hertz, index) => sound(hertz, now() + 0.05 + index * 0.31, 0.16, east));
    phraseTimer = window.setTimeout(playPhrase, between(PHRASE_EVERY) * 1000);
  };
  const stopTimers = (): void => {
    window.clearTimeout(bellTimer);
    window.clearTimeout(phraseTimer);
  };

  // A hidden page makes no sound
  const { wake, stop } = keepAwake(ctx, () => on);

  return {
    setAmbient(next: boolean): void {
      if (next === on) return;
      on = next;
      stopTimers();
      wake();
      ambient.gain.setTargetAtTime(on ? 1 : 0, now(), on ? 0.6 : 0.15);
      if (on) {
        bellTimer = window.setTimeout(ringBell, 2500);
        phraseTimer = window.setTimeout(playPhrase, 5000);
      }
    },
    setBank(share: number): void {
      const e = Math.min(1, Math.max(0, share));
      west.gain.setTargetAtTime(Math.cos((e * Math.PI) / 2), now(), 0.5);
      east.gain.setTargetAtTime(Math.sin((e * Math.PI) / 2), now(), 0.5);
    },
    setWeather(weather: SoundWeather): void {
      rain.gain.setTargetAtTime(0.27 * weather.rain, now(), 1.2);
      wind.gain.setTargetAtTime(WIND.calm + WIND.gale * weather.wind, now(), 1.2);
    },
    pluckString(index: number): void {
      wake();
      const string = Math.min(STANDARD_TUNING.length - 1, Math.max(0, Math.floor(index)));
      const fret = Math.max(0, chordOf(bar)[string]);
      sound(fretFrequency(STANDARD_TUNING[string], fret), now() + 0.01, 0.55, master);
    },
    rustle(what): void {
      if (!on) return;
      for (const { after, long, hertz, loud } of PAPER[what]) {
        const at = now() + 0.005 + after;
        const breath = ctx.createBufferSource();
        breath.buffer = drops.buffer;
        const shape = ctx.createGain();
        shape.gain.setValueAtTime(0.0001, at);
        shape.gain.exponentialRampToValueAtTime(loud, at + long * 0.35);
        shape.gain.exponentialRampToValueAtTime(0.0001, at + long);
        breath.connect(band("bandpass", hertz * (0.94 + Math.random() * 0.12), 0.8)).connect(shape).connect(master);
        breath.start(at, Math.random() * 4, long + 0.02);
      }
    },
    strum(): void {
      wake();
      const tones = voices(chordOf(bar));
      bar += 1;
      tones.forEach((hertz, index) => sound(hertz, now() + 0.01 + index * 0.05, 0.42, master));
    },
    dispose(): void {
      on = false;
      stopTimers();
      stop();
      for (const wave of waves) wave.stop();
      for (const source of loops) source.stop();
      void ctx.close();
    },
  };
}
