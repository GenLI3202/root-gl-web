/**
 * How far each climber reaches along the wall in the whole of their lesson. The engine has to work
 * out ten postures of every lesson for it, seconds of work on a phone, so the page is given the
 * answer when it is built (ClimbStand.astro). Nothing here draws.
 */
import { actOf } from "./poses";
import type { Act } from "./poses";
import type { Spot, Way } from "./stops";
import type { P3 } from "./wall";

/** the lowest and the highest end of a limb, metres along the wall from the climber's foot */
export type Span = readonly [number, number];

/** in the pose they rest in, and in all of their lesson */
export type Spans = readonly [Span, Span];

const rad = (deg: number): number => (deg * Math.PI) / 180;
/** moments of a lesson that are looked at */
const LOOKS = 9;

/** the way up along the wall, in the climber's own frame */
export function alongOf(on: Spot["on"], act: Act): P3 {
  const own = rad(act.wall[0][0]);
  return on === "wall" ? [0, Math.cos(own), Math.sin(own)] : [0, 1, 0];
}

/** from the soles to the fingertips */
function spanOf(bones: Float32Array, [, up, out]: P3): Span {
  let [low, high] = [Infinity, -Infinity];
  for (let i = 0; i < bones.length - 24; i += 8)
    for (const end of [0, 3]) {
      const h = bones[i + end + 1] * up + bones[i + end + 2] * out;
      [low, high] = [Math.min(low, h), Math.max(high, h)];
    }
  return [low, high];
}

export function spansOf(on: Spot["on"], act: Act): Spans {
  const along = alongOf(on, act);
  const still = spanOf(act.at(act.still).bones, along);
  if (!act.live) return [still, still];
  const [from, till] = act.part;
  const all = Array.from({ length: LOOKS }, (_, i) => spanOf(act.at(from + ((till - from) * i) / (LOOKS - 1)).bones, along));
  return [still, [Math.min(...all.map((a) => a[0])), Math.max(...all.map((a) => a[1]))]];
}

/** every lesson's, to a thousandth of a millimetre: a line that lands half a pixel aside is another picture */
export function allSpans(way: Way): Record<string, Spans> {
  const short = ([low, high]: Span): Span => [Number(low.toFixed(6)), Number(high.toFixed(6))];
  const list = [...way.spots.values()].flatMap((s): [string, Spans][] => {
    const act = actOf(s.id, s.v);
    if (!act) return [];
    const [still, whole] = spansOf(s.on, act);
    return [[s.id, [short(still), short(whole)]]];
  });
  return Object.fromEntries(list);
}
