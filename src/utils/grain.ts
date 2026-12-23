/**
 * Noise with a grain to it, as plain samples. Even noise sounds like an untuned television; snow
 * under a board, water on a shore and rain come in crumbs and swells. Measured on recordings of
 * real ones, their loudness wanders by half of itself and more, that of even noise by a tenth.
 */

/** Dice that fall the same way every time, -1 … 1 */
export function dice(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    return a / 2147483648 - 1;
  };
}

/** Makes even noise softer toward the top, as wind and snow have it (Paul Kellet's filter) */
function pink(): (white: number) => number {
  const b = [0, 0, 0, 0, 0, 0, 0];
  return (white) => {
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

/** Samples a second that are enough for it: twice as many take twice as long to make when somebody opens the sound */
export const GRAIN_RATE = 24000;

export interface Grain {
  /** Samples a second, `GRAIN_RATE` if not said */
  rate?: number;
  /** Length of the loop: its end runs into its beginning without a seam */
  seconds: number;
  seed: number;
  /** As much at the top as at the bottom, instead of less and less */
  bright?: boolean;
  /** Crumbs a second, and the seconds in which one dies away */
  crumbs?: number;
  ring?: number;
  /** The share of the noise that goes on evenly between the crumbs, 0 … 1 */
  floor?: number;
  /** How far the whole swells and falls (0 not at all, 1 strongly), and how many times a second */
  swell?: number;
  pace?: number;
}

/** How loud every grain is on average, whatever its kind */
export const EVEN = 0.16;
/** Seconds over which the end of the loop is blended into its beginning */
const SEAM = 0.06;

export function grainy(kind: Grain): Float32Array<ArrayBuffer> {
  const { rate = GRAIN_RATE, seconds, seed, bright = false } = kind;
  const { crumbs = 0, ring = 0.01, floor = 1, swell = 0, pace = 1 } = kind;
  const length = Math.round(rate * seconds);
  const roll = dice(seed);
  const soften = pink();
  const seam = Math.round(rate * SEAM);
  const next = (): number => (bright ? roll() : soften(roll()));
  // The filter has to settle first
  for (let i = 0; i < 4000; i++) next();
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) out[i] = next();
  for (let i = 0; i < seam; i++) {
    const turn = (i / seam) * (Math.PI / 2);
    out[i] = out[i] * Math.sin(turn) + next() * Math.cos(turn);
  }

  // Swells: points at even distances, a curve through them, the last leading to the first
  const points = Math.max(1, Math.round(seconds * pace));
  const heights = Array.from({ length: points }, () => Math.exp(swell * 1.2 * (roll() + roll())));
  const fade = Math.exp(-1 / (ring * rate));
  const often = crumbs / rate;
  const falls = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    // Many small ones and now and then a big one
    if (crumbs > 0 && (roll() + 1) / 2 < often) falls[i] = (-Math.log(1 - Math.abs(roll()) * 0.995)) ** 0.7;
  }
  let crumb = 0;
  let mean = 0;
  for (let i = 0; i < length; i++) {
    crumb = crumb * fade + falls[i];
    mean += crumb / length;
  }
  // Round a second time, which begins with what the end has left
  let sum = 0;
  for (let i = 0; i < length; i++) {
    crumb = crumb * fade + falls[i];
    const where = (i / length) * points;
    const k = Math.floor(where);
    const ease = (1 - Math.cos((where - k) * Math.PI)) / 2;
    const height = heights[k] + (heights[(k + 1) % points] - heights[k]) * ease;
    out[i] *= height * (mean > 0 ? floor + ((1 - floor) * crumb) / mean : 1);
    sum += out[i] * out[i];
  }
  const even = EVEN / Math.sqrt(sum / length || 1);
  for (let i = 0; i < length; i++) out[i] *= even;
  return out;
}

/**
 * Bubbles that burst on the shore: short tones that slide up, thrown into `into` where there is a
 * swell already, a wrap round the end of the loop included.
 */
export function bubbles(into: Float32Array, rate: number, count: number, seed: number): void {
  const roll = dice(seed);
  const share = (): number => (roll() + 1) / 2;
  for (let n = 0; n < count; n++) {
    const from = Math.floor(share() * into.length);
    const hertz = 420 * 4 ** share();
    const long = Math.round(rate * (0.012 + 0.03 * share()));
    const loud = 0.1 * share() ** 2;
    let phase = 0;
    for (let i = 0; i < long * 4; i++) {
      phase += (2 * Math.PI * hertz * (1 + (0.12 * i) / long)) / rate;
      const shape = Math.min(1, i / 40) * Math.exp(-i / long);
      into[(from + i) % into.length] += loud * shape * Math.sin(phase);
    }
  }
}
