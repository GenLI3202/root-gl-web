/** Two things the site's sounds share: samples made into a buffer, and a struck thing that rings. */

export function bufferOf(
  ctx: BaseAudioContext,
  samples: Float32Array<ArrayBuffer>,
  rate = ctx.sampleRate,
): AudioBuffer {
  const buffer = ctx.createBuffer(1, samples.length, rate);
  buffer.getChannelData(0).set(samples);
  return buffer;
}

/** The tones a struck thing rings in: how high (Hz), how loud beside the others, how many seconds */
export type Rings = readonly (readonly [number, number, number])[];

export interface Strike {
  at: number;
  loud: number;
  /** All of its tones so many times as high */
  pitch?: number;
  /** A second set beside the first, so much higher, against which it beats, as cast metal does */
  beside?: number;
}

export function strike(
  ctx: BaseAudioContext,
  into: AudioNode,
  rings: Rings,
  { at, loud, pitch = 1, beside = 0 }: Strike,
): void {
  for (const side of beside ? [1, 1 + beside] : [1]) {
    for (const [hertz, share, seconds] of rings) {
      const tone = ctx.createOscillator();
      tone.frequency.value = hertz * pitch * side;
      const level = ctx.createGain();
      const top = loud * share * (side === 1 ? 1 : 0.5);
      level.gain.setValueAtTime(0.0001, at);
      level.gain.exponentialRampToValueAtTime(Math.max(0.0002, top), at + 0.003);
      level.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
      tone.connect(level).connect(into);
      tone.start(at);
      tone.stop(at + seconds + 0.02);
    }
  }
}
