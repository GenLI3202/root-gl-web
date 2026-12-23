/**
 * The places of the valley a visitor can go to, and how they map to the address bar and the
 * keyboard. Pure data and functions: the page's light UI layer uses them without three.js.
 */

export const STATION_IDS = [
  "signpost",
  "notes",
  "lately",
  "energy",
  "reading",
  "ride",
  "train",
  "guitar",
  "lake",
  "contact",
  "credits",
  "longmen",
] as const;

export type StationId = (typeof STATION_IDS)[number];

/** The stations in and on the cabin: seen from far above they are one spot on the picture */
export const CABIN_STATIONS: readonly StationId[] = [
  "notes",
  "lately",
  "energy",
  "reading",
  "ride",
  "credits",
];

/** A station, or the wide view of the whole valley */
export type Place = StationId | "overview";

/**
 * All places in the order the arrow keys walk them. The Buddha of Longmen has no number of its
 * own: one comes to it by looking up from the climbers' boulder at its feet.
 */
export const PLACES: readonly Place[] = [
  "overview",
  ...STATION_IDS.filter((id) => id !== "longmen").flatMap((id): Place[] =>
    id === "train" ? ["train", "longmen"] : [id]
  ),
];

export function isStationId(value: unknown): value is StationId {
  return typeof value === "string" && (STATION_IDS as readonly string[]).includes(value);
}

/** "#ride" or "ride" to a place; anything else (other anchors on the page) is not ours */
export function placeFromHash(hash: string): Place | null {
  const id = hash.replace(/^#/, "").trim().toLowerCase();
  if (id === "" || id === "valley") return id === "valley" ? "overview" : null;
  return isStationId(id) ? id : null;
}

/** The fragment that addresses a place; the overview has none */
export function hashForPlace(place: Place): string {
  return place === "overview" ? "" : `#${place}`;
}

/** The next or previous place, wrapping around through the overview */
export function neighbour(place: Place, step: 1 | -1): Place {
  const index = PLACES.indexOf(place);
  return PLACES[(index + step + PLACES.length) % PLACES.length];
}

/**
 * Keyboard map: digits 1 to 9 and 0 pick the first ten stations in order, the arrow keys step
 * through all of them, Escape and Home return to the overview. Other keys are left alone.
 */
export function placeForKey(key: string, current: Place): Place | null {
  if (key === "Escape" || key === "Home") return "overview";
  if (key === "ArrowRight" || key === "ArrowDown") return neighbour(current, 1);
  if (key === "ArrowLeft" || key === "ArrowUp") return neighbour(current, -1);
  if (/^[0-9]$/.test(key)) {
    const index = key === "0" ? 9 : Number(key) - 1;
    return STATION_IDS[index] ?? null;
  }
  return null;
}

/** The digit that jumps to a station, for hints; those past the tenth have none */
export function keyForStation(id: StationId): string {
  const index = STATION_IDS.indexOf(id);
  if (index > 9) return "";
  return index === 9 ? "0" : String(index + 1);
}
