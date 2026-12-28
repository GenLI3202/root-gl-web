/**
 * Why a key would do nothing now. The same answer makes the key pale and is said when it is pressed
 * all the same, so that nobody has to guess.
 */
import { CARVE } from "../sim/carve";
import type { Ride } from "../sim/ride";
import type { Skill } from "../sim/skills";
import type { Move } from "./input";
import type { Text } from "./tips";

/** Falling, lying, on the brake, too slow, on ice, drifting, standing already, on one's feet; on the
 *  edge and nothing learned to follow it, about to land */
export type Hindrance = "falling" | "lying" | "brakes" | "slow" | "ice" | "drifts" | "drifter" | "stands" | "upright" | "carving" | "late";

const t = (zh: string, en: string, de: string): Text => ({ zh, en, de });

/** One short line: what is in the way, and what to do first */
export const HINDERS: Record<Hindrance, Text> = {
  falling: t("正在摔，先按{help}", "Falling: {help} first", "Du fällst: erst {help}"),
  lying: t("先起来，连按{help}", "Get up first: tap {help}", "Erst aufstehen: {help} mehrmals"),
  brakes: t("先松开{slip}，再按{key}", "Let go of {slip}, then {key}", "Erst {slip} loslassen, dann {key}"),
  slow: t("太慢，立不住刃。先松手滑起来", "Too slow for an edge. Let go and pick up speed", "Zu langsam. Loslassen und Tempo holen"),
  ice: t("冰上咬不住，滑回雪上再按", "No grip on ice. Wait for the snow", "Auf Eis kein Halt. Warte auf Schnee"),
  drifts: t("先松开{leaf}，再按{key}", "Let go of {leaf}, then {key}", "Erst {leaf} loslassen, dann {key}"),
  drifter: t("你已经在飘了，按{steer}换边", "You are drifting already: {steer}", "Du pendelst schon: {steer}"),
  stands: t("已经停稳了，松手就接着滑", "You have stopped. Let go to ride on", "Du stehst schon. Loslassen zum Weiterfahren"),
  upright: t("没摔，用不上", "You are not falling", "Du fällst gerade nicht"),
  carving: t("正在刻，用{steer}换边", "Carving: change sides with {steer}", "Du carvst: Seite wechseln mit {steer}"),
  late: t("来不及了，下次刚跳起就再按", "Too late. Press again just after takeoff", "Zu spät. Gleich nach dem Absprung nochmal"),
};

/** Slower than this one stands, m/s */
const STANDS = 0.6;

/** What is in the way of a move, or nothing */
export function hinders(move: Move, ride: Ride, knows: (skill: Skill) => boolean): Hindrance | null {
  const { mode } = ride;
  if (mode === "fall" || mode === "rise") {
    if (move === "help") return ride.saving > 0 || knows("rise") ? null : "lying";
    return ride.saving > 0 ? "falling" : "lying";
  }
  if (move === "help") return jumps(ride, knows);
  if (move === "slip") return ride.speed > STANDS ? null : "stands";
  if (move === "leaf") return ride.turns ? null : "drifter";
  if (move !== "carve" && move !== "switch") return null;
  if (ride.leafing) return "drifts";
  // In the air it is remembered until the board is down again
  if (move === "switch" || mode === "air") return null;
  if (ride.carving > 0) return ride.can.link ? null : "carving";
  if (ride.icy !== null) return "ice";
  if (ride.speed < CARVE.slow) return "slow";
  return ride.braking ? "brakes" : null;
}

/** Upright the key for falls is there to jump, and once in the air to turn round */
function jumps(ride: Ride, knows: (skill: Skill) => boolean): Hindrance | null {
  if (!knows("ollie") || !ride.turns) return "upright";
  if (ride.leafing) return "drifts";
  if (ride.mode === "air") return !ride.can.half || ride.roundable || ride.spin > 0 ? null : "late";
  return ride.icy === null ? null : "ice";
}
