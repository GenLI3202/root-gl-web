/**
 * Where the valley's own doors stand, and where one stands again on coming back through them; their
 * pages are in `door-names.ts`. Doors of other stages stand on those.
 */
import { BOULDER_ANCHORS } from "./anchors";
import type { Vec3 } from "./camera";
import type { DoorId } from "./door-names";
import { PLACE, toWorld } from "./layout";
import type { Door } from "./stage";

/** One of the valley's own doors; a door that stands elsewhere is none of them */
export const ownDoor = (id: DoorId): Door | undefined => (DOORS as Partial<Record<DoorId, Door>>)[id];

const cliff = PLACE.longmen;
const jetty = PLACE.jetty;
const heading = (from: Vec3, to: Vec3): number => Math.atan2(to[0] - from[0], from[2] - to[2]);

/** The boulder's near face, and the grass one stands on before it */
const FACE = toWorld(cliff, BOULDER_ANCHORS.face);
const BEFORE = toWorld(cliff, [-9.4, 0.5, 11.55]);
/** The last boards of the jetty */
const JETTY_END = toWorld(jetty, [0, 0.7, 9.7]);
const JETTY_BACK = toWorld(jetty, [0, 0.7, 7.6]);

type OwnDoor = Extract<DoorId, "climb" | "lake">;

export const DOORS: Readonly<Record<OwnDoor, Door>> = {
  climb: {
    id: "climb",
    at: BEFORE,
    within: 1.9,
    facing: 1.25,
    near: 5,
    heading: heading(BEFORE, FACE),
    back: BEFORE,
    up: true,
  },
  lake: {
    id: "lake",
    at: JETTY_END,
    within: 1.9,
    // Off its last boards the water lies on three sides
    facing: 2,
    near: 4.5,
    heading: heading(JETTY_BACK, JETTY_END),
    back: JETTY_BACK,
  },
};
