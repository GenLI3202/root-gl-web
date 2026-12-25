/**
 * What the study's walls and its roof hide from an eye outside: numbers of things behind them would
 * stand on a wall, or on a drawing that hangs there. Told in the cabin's frame, by the plan the
 * house is built from (`tools/models/lib/cabin-study.json`). No three.js here.
 */
import study from "../../tools/models/lib/cabin-study.json" with { type: "json" };
import type { Vec3 } from "./camera";
import { PLACE } from "./layout";
import { seenFrom } from "./terrain";

const { inner, outer, roof, veranda } = study;
/** The roof's ends in the east and past the gables */
const EAST = veranda.eave[0];
const GABLES = outer.z + 0.73;
/** A thing on a wall or on the roof is not behind it: so near it, in metres, nothing hides it */
const AT_THING = 0.4;
const LOOKS = 80;

/** Height of the roof's underside `x` metres beside the ridge */
function under(x: number): number {
  const aside = Math.abs(x);
  if (aside <= inner.x) return study.ridge - roof.pitch * aside * (1 + roof.sag * (1 - aside / inner.x));
  const out = aside - inner.x;
  return study.ridge - roof.pitch * inner.x - roof.pitch * (1 - roof.sag) * out + roof.ease * out * out;
}

/** Whether the house stands between an eye and a thing, both in the valley */
export function behindHouse(eye: Vec3, thing: Vec3): boolean {
  const [a, b] = [eye, thing].map(([x, y, z]): Vec3 => {
    const [cx, cz] = seenFrom(PLACE.cabin, x, z);
    return [cx, y - PLACE.cabin.y, cz];
  });
  const far = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  let above: boolean | null = null;
  for (let n = 0; n <= LOOKS; n += 1) {
    const t = (n / LOOKS) * Math.max(0, 1 - AT_THING / far);
    const [x, y, z] = [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
    if (x < roof.eaveWest || x > EAST || Math.abs(z) > GABLES) {
      above = null;
      continue;
    }
    const over = y > under(x);
    if (above !== null && over !== above) return true;
    above = over;
    if (!over && y > 0 && Math.abs(x) < outer.x && Math.abs(z) < outer.z) return true;
  }
  return false;
}
