/** What things are to the feet by where they lie, where their names alone do not tell it. No three.js here */
import { PORCH } from "./anchors";
import type { Vec3 } from "./camera";
import { PLACE } from "./layout";
import { kindOf } from "./walk";
import type { Kind } from "./walk";

/**
 * On the veranda one walks on the deck. Table, benches and rail are in the way and no more: whoever
 * comes in by the moon gate goes round the table, and does not get up on to what is written there
 */
const VERANDA = "cabin-porch";
const OVER_DECK = PLACE.cabin.y + PORCH.deck + 0.2;

/** What a triangle of the thing with this name is to the feet */
export function kindAt(name: string, ...corners: readonly Vec3[]): Kind | undefined {
  if (name === VERANDA && corners.some(([, y]) => y > OVER_DECK)) return "soft";
  return kindOf(name);
}
