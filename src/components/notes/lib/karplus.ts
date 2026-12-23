/**
 * Karplus–Strong plucked string, for the playable guitar.
 *
 * A burst of noise circulates in a delay line whose length sets the pitch; each pass goes
 * through a two-point average (a gentle low-pass) and a loss factor, so high harmonics die
 * first and the note decays like a string. The average adds half a sample of delay, and a
 * first-order all-pass filter supplies the fractional rest, which keeps high notes in tune.
 *
 * Reference: Jaffe, D. A. and Smith, J. O. (1983). Extensions of the Karplus-Strong
 * plucked-string algorithm. Computer Music Journal 7(2), 56–69.
 */

/** Open-string frequencies in Hz, low E to high e (standard tuning, A4 = 440 Hz) */
export const STANDARD_TUNING: readonly number[] = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];

/** Open chords as frets per string, low E to high e; -1 means the string is not played */
export const CHORDS: Readonly<Record<string, readonly number[]>> = {
  G: [3, 2, 0, 0, 0, 3],
  C: [-1, 3, 2, 0, 1, 0],
  D: [-1, -1, 0, 2, 3, 2],
  Em: [0, 2, 2, 0, 0, 0],
  Am: [-1, 0, 2, 2, 1, 0],
  E: [0, 2, 2, 1, 0, 0],
  A: [-1, 0, 2, 2, 2, 0],
  Dm: [-1, -1, 0, 2, 3, 1],
};

export interface PluckOptions {
  sampleRate: number;
  /** Length of the returned buffer in seconds (default 2.5) */
  duration?: number;
  /** Loss per pass through the loop, 0.9–0.9999; higher rings longer (default 0.996) */
  sustain?: number;
  /** 0 = dark, 1 = bright: how much of the initial noise is smoothed away (default 0.5) */
  brightness?: number;
  /** Peak amplitude of the output (default 0.5) */
  gain?: number;
  /** Seed for the noise burst, so a pluck is reproducible (default 1) */
  seed?: number;
}

/** Frequency of a string at a fret, in Hz */
export function fretFrequency(openHz: number, fret: number): number {
  return openHz * Math.pow(2, fret / 12);
}

/** Small seeded PRNG (mulberry32), returning values in [0, 1) */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Render one plucked note into a new buffer */
export function pluck(frequency: number, options: PluckOptions): Float32Array<ArrayBuffer> {
  const { sampleRate } = options;
  const duration = options.duration ?? 2.5;
  const sustain = options.sustain ?? 0.996;
  const brightness = options.brightness ?? 0.5;
  const gain = options.gain ?? 0.5;
  if (!(frequency > 0) || !(sampleRate > 0)) throw new RangeError("frequency and sampleRate must be positive");
  if (frequency > sampleRate / 4) throw new RangeError("frequency too high for this sample rate");
  if (!(sustain > 0 && sustain < 1)) throw new RangeError("sustain must be in (0, 1)");
  if (!(brightness >= 0 && brightness <= 1)) throw new RangeError("brightness must be in [0, 1]");

  // Loop delay = L samples of line + 0.5 (average) + d (all-pass, near 1 at low frequencies)
  const period = sampleRate / frequency;
  const L = Math.floor(period - 0.5 - 0.1);
  const d = period - 0.5 - L;
  const c = (1 - d) / (1 + d);

  // Noise burst, smoothed by a one-pole low-pass whose strength follows `brightness`
  const random = mulberry32(options.seed ?? 1);
  const line = new Float32Array(L);
  const smooth = 0.95 - 0.9 * brightness;
  let prev = 0;
  let mean = 0;
  for (let i = 0; i < L; i++) {
    prev = smooth * prev + (1 - smooth) * (random() * 2 - 1);
    line[i] = prev;
    mean += prev;
  }
  mean /= L;
  let peak = 0;
  for (let i = 0; i < L; i++) {
    line[i] -= mean;
    peak = Math.max(peak, Math.abs(line[i]));
  }
  const scale = peak > 0 ? gain / peak : 0;
  for (let i = 0; i < L; i++) line[i] *= scale;

  const out = new Float32Array(Math.round(duration * sampleRate));
  let idx = 0;
  let last = line[L - 1];
  let apIn = 0;
  let apOut = 0;
  for (let n = 0; n < out.length; n++) {
    const current = line[idx];
    out[n] = current;
    const averaged = sustain * 0.5 * (current + last);
    last = current;
    const y = c * averaged + apIn - c * apOut;
    apIn = averaged;
    apOut = y;
    line[idx] = y;
    idx = idx + 1 === L ? 0 : idx + 1;
  }

  // Short fade at the end so a cut-off buffer never clicks
  const fade = Math.min(out.length, Math.round(0.03 * sampleRate));
  for (let i = 0; i < fade; i++) out[out.length - 1 - i] *= i / fade;
  return out;
}
