/** The words a thrown ball calls out when it does not go in: on the rim, in the sun, out of the sky. */
import type { SimEvent } from "../sim/types";

const WORDS: Partial<Record<SimEvent["type"], string>> = { rim: "CLANG!", burn: "TSSS!", lost: "MISS!" };

/** The word for `event`, or null: a ball that has scored has said all it had to say. */
export function wordOf(event: SimEvent["type"], scored: boolean): string | null {
  return scored ? null : (WORDS[event] ?? null);
}
