/**
 * What a board sounds like, as numbers: from how one rides and what lies under the board to how
 * loud each voice of the snow is and where it sits. No audio here, so it can be tested.
 */
export interface Heard {
  /** Metres per second */
  speed: number;
  /** How far the board is on its edge, 0 … 1 */
  edge: number;
  /** How far it scrapes across its way, 0 … 1 */
  skid: number;
  /** Under it: ice, deep snow, and how hard the evening has frozen the piste, each 0 … 1 */
  ice: number;
  soft: number;
  hard: number;
  /** Off the snow; lying in it; on the edge alone */
  air: boolean;
  down: boolean;
  carving: boolean;
}

export interface Voice {
  gain: number;
  /** Where the band lies, Hz */
  pitch: number;
}

export interface Levels {
  /** Air past the ears */
  wind: Voice;
  /** The broad scrape of a skid, the thin hiss of an edge, the hum of the base */
  scrape: Voice;
  hiss: Voice;
  base: Voice;
  /** Single grains: frozen ridges, chips of ice */
  grains: Voice;
  /** Deep snow closing round the board */
  hush: Voice;
}

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Speed at which the snow is as loud as it gets, m/s */
const FULL = 13;

export function levels(h: Heard): Levels {
  const quick = clamp01(h.speed / FULL);
  // Standing, nothing sounds; from a walk on the snow is heard
  const go = h.air ? 0 : clamp01((h.speed - 0.4) / 2.2) * mix(0.35, 1, quick);
  const groomed = 1 - h.soft;
  const skid = h.down ? 1 : clamp01(h.skid);
  const rough = Math.max(h.ice, h.hard * 0.7);
  return {
    wind: { gain: 0.85 * quick ** 2 * (h.air ? 1.3 : 1), pitch: 190 + 22 * h.speed },
    scrape: {
      gain: 1.35 * go * mix(0.1, 1, skid) * mix(0.45, 1, groomed),
      pitch: mix(mix(900, 1150, h.hard), 1650, h.ice) * mix(0.45, 1, groomed),
    },
    hiss: {
      // On a clean edge a voice of its own, in a skid the fine snow that flies up
      gain: go * groomed * mix(0.95 * clamp01(h.edge) * (h.carving ? 1.3 : 1), 0.24, skid),
      pitch: mix(1500 + 45 * h.speed + 600 * h.ice, 5600, skid),
    },
    base: { gain: 0.72 * go * mix(0.75, 1, rough) * groomed, pitch: 210 + 6 * h.speed },
    grains: {
      gain: 0.75 * go * (0.3 + 0.7 * rough) * mix(0.5, 1, skid) * groomed,
      pitch: mix(1800, 2900, h.ice),
    },
    hush: { gain: 0.8 * go * h.soft * mix(0.7, 1, skid), pitch: 560 + 22 * h.speed },
  };
}

/** The steps a row of coins climbs, in semitones: a scale with no wrong note in it */
const CLIMB = [0, 2, 4, 7, 9, 12, 14, 16, 19] as const;

/** The pitch of the n-th coin in a row, Hz */
export function coinPitch(row: number): number {
  // At the top it turns round and comes down a little, and up again
  const top = CLIMB.length - 1;
  const over = (Math.max(0, row) - top) % 8;
  const step = row <= top ? Math.max(0, row) : top - (over <= 4 ? over : 8 - over);
  return 784 * 2 ** (CLIMB[step] / 12);
}
