/** Fetches the modelled suit, once for the whole visit. */
import { loadPack } from "../../models/load";
import { type SuitModel, suitOf } from "./suit";

const HERO_URL = "/models/hero.glb";

let hero: Promise<SuitModel | null> | null = null;

/** The suit, or null when it cannot be had: the figure then keeps its plain solids. */
export function loadSuit(): Promise<SuitModel | null> {
  hero ??= loadPack(HERO_URL).then(suitOf, () => null);
  return hero;
}
