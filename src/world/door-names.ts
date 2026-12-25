/**
 * The doors of the valley by name: which page lies behind each, and which place its way back
 * names in the address. The page's light layer needs no more than this; where the doors stand is
 * in `doors.ts`.
 *
 * A page is told where the visitor comes from by `?from=valley`; it sends them back to
 * `/?from=<name>#<place>`, and they stand before the door again. A further door is one more line
 * here and one in `doors.ts`.
 */
import type { Place } from "./stations";

export interface DoorName {
  /** What `from` says when one comes back through it */
  from: string;
  /** The place its way back names in the address */
  place: Place;
  /** The page behind it, without the language; none for the lake, which keeps its own way */
  page: string | null;
}

export const DOOR_NAMES = {
  climb: { from: "climb", place: "train", page: "/training/climb/" },
  lake: { from: "play", place: "lake", page: null },
  // On the summit beyond the pass: into the hut, and the boards that lean on its wall
  snow: { from: "snow", place: "overview", page: "/training/snow/" },
  snowgame: { from: "snowgame", place: "overview", page: "/training/snow/game/" },
  // In the cabin's room: the map on its wall, behind which the whole valley lies and no page; and
  // the way back from the reading room's page, to where the books stand
  map: { from: "map", place: "overview", page: null },
  cabin: { from: "cabin", place: "reading", page: "/hobbies/reading/" },
} as const satisfies Record<string, DoorName>;

export type DoorId = keyof typeof DOOR_NAMES;
export const DOOR_IDS = Object.keys(DOOR_NAMES) as DoorId[];

/** The door one has just come back through, told by the address; the lake has a way of its own */
export function doorFrom(search: string): DoorId | null {
  const from = new URLSearchParams(search).get("from");
  return DOOR_IDS.find((id) => DOOR_NAMES[id].page !== null && DOOR_NAMES[id].from === from) ?? null;
}

/**
 * The addresses of the doors behind which the site has a page, as the cover hands them to its
 * script. `pages` are the paths of the site's page files; a door whose page is not built yet is
 * left out, and nothing in the valley speaks of it.
 */
export function openDoors(
  pages: readonly string[],
  localize: (path: string) => string
): Partial<Record<DoorId, string>> {
  return Object.fromEntries(
    DOOR_IDS.flatMap((id) => {
      const { page } = DOOR_NAMES[id];
      if (!page) return [];
      const files = [`${page}index.astro`, `${page.slice(0, -1)}.astro`];
      const own = pages.filter((path) => files.some((file) => path.endsWith(file)));
      if (own.length === 0) return [];
      const spoken = own.some((path) => path.includes("[locale]"));
      return [[id, `${spoken ? localize(page) : page}?from=valley`]];
    })
  );
}
