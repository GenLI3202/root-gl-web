/**
 * The camera's fixed views: the wide view of the valley, the map it rises from, and one view
 * per station, each with the world point its marker hangs on.
 */
import {
  BOULDER_ANCHORS,
  CABIN_ANCHORS,
  CABIN_BOX,
  LONGMEN_ANCHORS,
  MAILBOX_ANCHORS,
  PAVILION_ANCHORS,
} from "./anchors";
import { WIDEST_LENS } from "./camera";
import type { LookUp, Pose, Vec3 } from "./camera";
import { BIKE_PARKED, MOORING, PLACE, toWorld } from "./layout";
import type { Placement } from "./layout";
import { smoothstep } from "./noise";
import type { Place, StationId } from "./stations";
import { VIEWPOINT } from "./terrain";

export interface StationView {
  pose: Pose;
  /** World point of the thing itself: the marker sits here and clicks near it count */
  anchor: Vec3;
  /** Click radius around the anchor in metres */
  reach: number;
  /** Which side of the screen the sheet of paper takes, away from the thing */
  paper: "left" | "right";
}

/** How the lake folds the picture along its shore */
export interface Fold {
  /** 0..1; 0 is a plain mirror, half lays the horizon on the shore line */
  amount: number;
  /** How far from the eye the picture folds, in metres */
  shore: number;
}

/** From the near bank: with all of the fold the far mountains would lie below it */
const LOW: Fold = { amount: 0.42, shore: 38 };
/** From high above, where the valley is a hanging scroll */
const HIGH: Fold = { amount: 0.5, shore: 42.5 };

/**
 * How the lake folds the picture for an eye at this place. Low on the near bank the reflection is
 * a drawing's: the whole valley upside down. So it is from high above, where a plain mirror would
 * hold nothing but the top of the sky. In between, and among the things on the other shore, it is
 * a plain mirror.
 */
export function foldAt([, y, z]: Vec3): Fold {
  const near = smoothstep(17, 27, z);
  const high = smoothstep(34, 58, y) * near;
  if (high > 0) return { ...HIGH, amount: HIGH.amount * high };
  return { ...LOW, amount: LOW.amount * (1 - smoothstep(7, 13, y)) * near };
}

/**
 * The whole valley, the picture on the cover. It looks a little to the left of straight across the
 * lake, so that the store and the garden wall west of the study are in it, and the house does not
 * stand against the paper's edge
 */
export const OVERVIEW: Pose = {
  position: [VIEWPOINT.x, VIEWPOINT.y, VIEWPOINT.z],
  target: [VIEWPOINT.x - 1.5, 1.44, 0],
  fov: 33,
};

/**
 * The whole valley on a screen held upright: closer and through a longer lens, so the two
 * banks fill the width, and low over the water, so their reflection fills the lake. Inside
 * the valley the picture is the whole tall window: the lens may open as far as it takes to
 * keep both banks in it, where a station's view would rather stay close to its thing.
 */
export const OVERVIEW_TALL: Pose = {
  position: [-13.6, 3.9, 29],
  target: [-13.6, 1.8, 0],
  fov: 29,
  widest: 104,
};

/**
 * The whole valley as a hanging scroll, for a picture more than half again as tall as it is
 * wide (a phone's whole window): from high up and steeply down, so the depth of the valley
 * runs up the picture. Far mountains at the top, the two banks under them, the lake below,
 * the near bank as an edge at the bottom.
 */
export const OVERVIEW_SCROLL: Pose = {
  position: [-16.5, 62, 42],
  target: [-16.5, 0, -36],
  fov: 34,
};

/**
 * What a phone's whole window opens on: from the near bank, low enough for the lake to hold the
 * whole picture, so close that the things in it are large. The range and the pencil's bank at the
 * left, the cliff and the ink's bank at the right, sky above them for the title, peonies at the
 * foot. The first touch lifts the eye from here to the hanging scroll.
 */
export const OVERVIEW_SHORE: Pose = {
  position: [-14.7, 5.1, 34.5],
  target: [-10.2, 3.05, 0],
  fov: 20.8,
};

/** Right before the hut on the far range: from here it is a cut to the summit itself */
export const SUMMIT_AFAR: Pose = {
  position: [-101, 79, -350],
  target: [-111.7, 72, -386.3],
  fov: 30,
};

/** Narrower than this (width over height), the canvas counts as held upright */
export const TALL_ASPECT = 1.15;
/** Narrower than this it is a scroll: the valley is looked at from above */
export const SCROLL_ASPECT = 0.62;
/** Narrower than this a window opens on the shore: every phone held upright, the small ones too */
export const SHORE_ASPECT = 0.72;

/** A view of `local` (in a prop's frame) from `eye` (same frame) */
function look(place: Placement, eye: Vec3, local: Vec3, fov: number): Pose {
  return { position: toWorld(place, eye), target: toWorld(place, local), fov };
}

const cabin = PLACE.cabin;
const longmen = PLACE.longmen;
const pavilion = PLACE.pavilion;
const signpost = PLACE.signpost;
const mailbox = PLACE.mailbox;
const jetty = PLACE.jetty;
const at = CABIN_ANCHORS;
const bike = BIKE_PARKED.at;

/** The corners of a box around the cabin, chimney, eaves and porch included, in the world */
export const CABIN_CORNERS: readonly Vec3[] = CABIN_BOX.flatMap(([x]) =>
  CABIN_BOX.flatMap(([, y]) => CABIN_BOX.map(([, , z]) => toWorld(cabin, [x, y, z])))
);

export const STATION_VIEWS: Record<StationId, StationView> = {
  signpost: {
    pose: look(signpost, [1.6, 2.3, 7.2], [0.1, 2.0, 0], 30),
    anchor: toWorld(signpost, [0, 2.1, 0]),
    reach: 1.4,
    paper: "right",
  },
  notes: {
    pose: look(cabin, [9.8, 2.9, 5.8], at.notebook, 24),
    anchor: toWorld(cabin, at.notebook),
    reach: 0.7,
    paper: "left",
  },
  lately: {
    // A little to the right of the board, so that it stands free of its sheet
    pose: look(cabin, [6.5, 2.05, 1.5], [at.chalkboard[0], at.chalkboard[1], at.chalkboard[2] - 0.15], 36),
    anchor: toWorld(cabin, at.chalkboard),
    reach: 0.6,
    paper: "right",
  },
  energy: {
    // From the road: the panels on the long slope, and under its eave the battery they feed
    pose: look(cabin, [15, 4.9, -3.4], [3, 2.95, 0.25], 33),
    anchor: toWorld(cabin, at.solar),
    reach: 1.8,
    paper: "left",
  },
  reading: {
    // From the road's side, where the bench rail leaves the veranda open: the round entrance and its lattice
    pose: look(cabin, [8.6, 1.95, -1], [3.77, 1.62, -1.15], 36),
    anchor: toWorld(cabin, at.door),
    reach: 0.7,
    paper: "right",
  },
  ride: {
    pose: look(cabin, [bike[0] + 3.4, 1.8, bike[2] + 6.8], [bike[0], 0.8, bike[2]], 26),
    anchor: toWorld(cabin, [bike[0], 0.8, bike[2]]),
    reach: 1.4,
    paper: "left",
  },
  train: {
    // From over the water: the climbers' boulder at the foot, the Buddha above and behind it
    pose: look(longmen, [-8.6, 2.5, 30], [2.2, 7.5, 0], 46),
    anchor: toWorld(longmen, BOULDER_ANCHORS.face),
    reach: 2.4,
    paper: "right",
  },
  guitar: {
    pose: look(pavilion, [1.6, 2.3, 8.6], [0, 1.9, 0], 30),
    anchor: toWorld(pavilion, PAVILION_ANCHORS.lantern),
    reach: 2.6,
    paper: "left",
  },
  lake: {
    // Low over the water, the boat before the bridge, the pavilion and the peaks
    pose: { position: [-16.2, 2.5, 19.4], target: [-11.4, 1.35, 0], fov: 37 },
    anchor: toWorld(jetty, [MOORING[0], 0.5, MOORING[2]]),
    reach: 2.4,
    paper: "left",
  },
  contact: {
    pose: look(mailbox, [1.2, 1.5, 4.3], [0, 1.0, 0], 26),
    anchor: toWorld(mailbox, MAILBOX_ANCHORS.slot),
    reach: 0.7,
    paper: "right",
  },
  credits: {
    // The sheet lies over the left of the picture: board, drawings and shelf stand clear of it
    pose: look(cabin, [2.8, 1.98, -8.7], [at.creditsPlaque[0] + 0.42, 1.69, at.creditsPlaque[2]], 25),
    anchor: toWorld(cabin, at.creditsPlaque),
    reach: 0.7,
    paper: "left",
  },
  longmen: {
    // Well under the face, as one stands before the real one: from there its lowered gaze meets you
    pose: look(longmen, [2.3, 10.2, 14.8], [1.6, 14.75, -1.4], 31),
    anchor: toWorld(longmen, LONGMEN_ANCHORS.face),
    // Not a thing to click on
    reach: 0,
    paper: "right",
  },
};

/** Where a station's thing stands in the valley a second time, and how it is come up to there */
export interface SecondPlace {
  anchor: Vec3;
  /** The side it is looked at from */
  from: Vec3;
  /** Click radius about the anchor, and on foot: how near one reads its sheet, how far off one stands */
  reach: number;
  within: number;
  stand: number;
}

/** The gear in the store beside the house leads to the training room too, as the boulder does */
export const ALSO_AT: Readonly<Partial<Record<StationId, SecondPlace>>> = {
  train: {
    anchor: toWorld(cabin, at.store),
    from: toWorld(cabin, [at.storeDoor[0], 1.7, at.storeDoor[2] + 2.4]),
    reach: 0.8,
    within: 4.4,
    stand: 3.1,
  },
};

export function poseFor(place: Place, aspect = 16 / 9, ashore = false): Pose {
  if (place !== "overview") return STATION_VIEWS[place].pose;
  if (ashore && aspect < SHORE_ASPECT) return OVERVIEW_SHORE;
  if (aspect < SCROLL_ASPECT) return OVERVIEW_SCROLL;
  return aspect < TALL_ASPECT ? OVERVIEW_TALL : OVERVIEW;
}

/**
 * Widen the lens on tall, narrow screens so the picture keeps its width: the view was framed
 * for 16:9, and a phone held upright would otherwise see only the middle of the lake.
 */
export function fovForAspect(fov: number, aspect: number, widest = WIDEST_LENS): number {
  const designed = 16 / 9;
  if (aspect >= designed) return fov;
  const half = Math.atan((Math.tan((fov * Math.PI) / 360) * designed) / aspect);
  return Math.min(widest, (half * 360) / Math.PI);
}

/** A station's thing that a ray meets, and whether it is met at its second place in the valley */
export interface Picked {
  id: StationId;
  second: boolean;
}

/** The station whose anchor a ray passes closest to, within its reach; nearest wins */
export function pickStation(origin: Vec3, direction: Vec3, skip?: Place): StationId | null {
  return pickPlace(origin, direction, skip)?.id ?? null;
}

/** The same, and at which of its places the station's thing was met */
export function pickPlace(origin: Vec3, direction: Vec3, skip?: Place): Picked | null {
  let best: Picked | null = null;
  let bestAlong = Infinity;
  const things = (Object.entries(STATION_VIEWS) as [StationId, StationView][]).map(
    ([id, { anchor, reach }]) => [id, anchor, reach, false] as const
  );
  const seconds = (Object.entries(ALSO_AT) as [StationId, SecondPlace][]).map(
    ([id, { anchor, reach }]) => [id, anchor, reach, true] as const
  );
  for (const [id, anchor, reach, second] of [...things, ...seconds]) {
    if (id === skip || reach === 0) continue;
    const ox = anchor[0] - origin[0];
    const oy = anchor[1] - origin[1];
    const oz = anchor[2] - origin[2];
    const along = ox * direction[0] + oy * direction[1] + oz * direction[2];
    if (along <= 0) continue;
    const off = Math.sqrt(Math.max(0, ox * ox + oy * oy + oz * oz - along * along));
    // Far things are small on screen: be a little generous with distance
    if (off <= reach + along * 0.006 && along < bestAlong) {
      best = { id, second };
      bestAlong = along;
    }
  }
  return best;
}

/** The look up from the bench at the cliff's foot, along one fold of the robe to the face */
export const LOOKING_UP: LookUp = {
  stand: toWorld(PLACE.longmen, [-7.15, 2.15, 8.1]),
  // The fold's last two points lie on the boulder, beside whoever sits here: the gaze takes it
  // up where it comes out of the rock before them
  line: LONGMEN_ANCHORS.thread
    .slice(0, 5)
    .reverse()
    .map((point) => toWorld(PLACE.longmen, point)),
  at: toWorld(PLACE.longmen, LONGMEN_ANCHORS.face),
};
