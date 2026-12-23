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
  /** Run a thumb down the strings: the next chord of the round */
  strum(): void;
  dispose(): void;
}

/** The chords the guitar goes round, a bar of each */
const ROUND: readonly (keyof typeof CHORDS)[] = ["Em", "G", "C", "D", "Am", "Em"];

/** Seconds between two bursts of the bell and between two of the guitar's own phrases */
const BELL_EVERY: readonly [number, number] = [7, 16];
const PHRASE_EVERY: readonly [number, number] = [12, 26];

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

  // Two seconds of noise, looped, is the raw stuff of wind, water and rain
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
  const hiss = ctx.createBufferSource();
  hiss.buffer = noise;
  hiss.loop = true;

  const slow = (hertz: number, depth: number, target: AudioParam): OscillatorNode => {
    const wave = ctx.createOscillator();
    wave.frequency.value = hertz;
    const amount = ctx.createGain();
    amount.gain.value = depth;
    wave.connect(amount).connect(target);
    wave.start();
    return wave;
  };

  // Wind: a wide band of noise whose pitch and loudness wander
  const windBand = ctx.createBiquadFilter();
  windBand.type = "bandpass";
  windBand.frequency.value = 330;
  windBand.Q.value = 0.7;
  const wind = ctx.createGain();
  wind.gain.value = 0.05;
  const windEast = ctx.createGain();
  windEast.gain.value = 0.4;
  hiss.connect(windBand).connect(wind);
  wind.connect(west);
  wind.connect(windEast).connect(east);
  const waves = [slow(0.07, 150, windBand.frequency), slow(0.11, 0.02, wind.gain)];

  // Water: a narrower, higher band that swells and falls like small waves on a shore
  const waterBand = ctx.createBiquadFilter();
  waterBand.type = "bandpass";
  waterBand.frequency.value = 950;
  waterBand.Q.value = 0.9;
  const waterTop = ctx.createBiquadFilter();
  waterTop.type = "lowpass";
  waterTop.frequency.value = 1900;
  const water = ctx.createGain();
  water.gain.value = 0.028;
  const waterWest = ctx.createGain();
  waterWest.gain.value = 0.35;
  hiss.connect(waterBand).connect(waterTop).connect(water);
  water.connect(east);
  water.connect(waterWest).connect(west);
  waves.push(slow(0.19, 0.017, water.gain), slow(0.043, 120, waterBand.frequency));

  // Rain: the top of the noise, on both banks alike
  const rainBand = ctx.createBiquadFilter();
  rainBand.type = "highpass";
  rainBand.frequency.value = 2800;
  const rain = ctx.createGain();
  rain.gain.value = 0;
  hiss.connect(rainBand).connect(rain).connect(ambient);
  hiss.start();

  /** One clank of a cowbell: two reedy tones a fifth and a bit apart, dying fast */
  const clank = (at: number, loudness: number): void => {
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 760;
    band.Q.value = 1.4;
    const shape = ctx.createGain();
    shape.gain.setValueAtTime(0.0001, at);
    shape.gain.exponentialRampToValueAtTime(loudness, at + 0.004);
    shape.gain.exponentialRampToValueAtTime(0.0001, at + 0.42);
    for (const hertz of [562, 845]) {
      const tone = ctx.createOscillator();
      tone.type = "square";
      tone.frequency.value = hertz * (0.99 + Math.random() * 0.02);
      tone.connect(band);
      tone.start(at);
      tone.stop(at + 0.5);
    }
    band.connect(shape).connect(west);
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
      clank(at, 0.018 + Math.random() * 0.03);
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

  const wake = (): void => {
    if (ctx.state === "suspended") void ctx.resume();
  };
  // A hidden page makes no sound
  const onVisibility = (): void => {
    if (document.hidden) void ctx.suspend();
    else if (on) wake();
  };
  document.addEventListener("visibilitychange", onVisibility);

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
      rain.gain.setTargetAtTime(0.055 * weather.rain, now(), 1.2);
      wind.gain.setTargetAtTime(0.035 + 0.05 * weather.wind, now(), 1.2);
    },
    pluckString(index: number): void {
      wake();
      const string = Math.min(STANDARD_TUNING.length - 1, Math.max(0, Math.floor(index)));
      const fret = Math.max(0, chordOf(bar)[string]);
      sound(fretFrequency(STANDARD_TUNING[string], fret), now() + 0.01, 0.55, master);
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
      document.removeEventListener("visibilitychange", onVisibility);
      for (const wave of waves) wave.stop();
      hiss.stop();
      void ctx.close();
    },
  };
}
