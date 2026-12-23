// Keeps frequent start and end places out of the published ride tracks. Shared by the Strava
// sync (scripts/update-cycling.mjs), its local check (scripts/check-ride-privacy.mjs) and its
// tests; plain .mjs so Node runs it without a build.
//
// Anchors. The rides are taken in the order they began, and each ride's start and then its end
// is looked at once:
// - an end within FREQUENT_METERS of an anchor joins the nearest one (the earliest on a tie);
// - otherwise, an end within FREQUENT_METERS of an earlier lone end of another ride turns that
//   earlier end into a new anchor, which both ends join;
// - otherwise it stays a lone end.
// An anchor never moves once made, however many rides come after it, and a ride's own start
// and end never make one between them. Rides only their owner can see count toward the anchors
// but are never published, so hiding a ride on Strava moves no block, as long as the sync can
// read such rides. Deleting a ride can: when the ride an anchor began with is gone, a later end
// may start it in the next cell, so the block moves by one cell, and two versions of the
// published file side by side then show that the place lies within about FREQUENT_METERS of the
// grid line between those cells.
//
// Hidden cells. A fixed public grid (CELL) lies over the map. Around the cell an anchor lies in,
// a square block of whole cells is hidden: NEAR_HALF_WIDTH cells on every side (3 x 3), or
// BUSY_HALF_WIDTH (5 x 5) once BUSY_ENDS ends have joined it. Which cells are hidden depends on
// nothing but the anchors' cells and how many ends joined each, so the pattern tells at most which
// cell a frequent place lies in, never where inside that cell; ends on both sides of a grid line
// still make one block, around the anchor's cell.
//
// Cutting. The ends are seen to once the hidden cells are known (cutEnds): an end in a hidden cell
// loses every point up to the first one outside the hidden cells, so nothing published depends on
// where inside its cell the end lay; an end outside them loses TRIM_METERS, which is all a lone
// end loses. Then every track is cut on a cell's edge wherever it runs through a hidden cell,
// simplified, and cut again (cutTrack).
//
// Dates. A route that lost part of itself to hidden cells must not be matched to its ride's date
// and length in src/data/cycling.json, or the hidden length would follow by subtraction. Rides
// under DATED_KM are therefore published with the year alone and their visible length; longer
// rides keep their date (the postcards and map labels pick rides by date) and are cut by the
// wider block of WIDE_HALF_WIDTH cells on every side of every anchor (9 x 9). The routes are
// listed by a hash of their tracks (publishRoutes), which hides only their order: when a route
// first appeared shows in the public history, so the sync writes the routes once a month, a
// month's rides together.
//
// What stays public: every ride's full length is in src/data/cycling.json. Within a month's
// batch a year-only route can still be partly matched to its ride by year and length, and a
// dated route by its date; where a route is matched, the length hidden from it can be worked
// out.
//
// An optional private zone (a point and a radius) is turned into whole cells as well: the block
// around the point's cell that reaches past the radius, added to both sets before any cutting.
//
// Coordinates are [lat, lon] in degrees. The grid works in 1e-5 degree units, the precision of
// the encoded polylines, so a point on a cell's edge stays on the same side when encoded.

import { encodePolyline } from "./polyline.mjs";

/** One grid cell, in 1e-5 degree units: 0.018 degrees of latitude by 0.027 of longitude */
export const CELL = { lat: 1800, lon: 2700 };
/** Ends of different rides this close together make an anchor */
export const FREQUENT_METERS = 500;
/** Cells hidden on every side of an anchor's cell: a block of 3 x 3 */
export const NEAR_HALF_WIDTH = 1;
/** An anchor that this many ends have joined hides a larger block */
export const BUSY_ENDS = 10;
/** Cells hidden on every side of a busy anchor's cell: a block of 5 x 5 */
export const BUSY_HALF_WIDTH = 2;
/** Cells hidden on every side of every anchor's cell from a route that keeps its date: 9 x 9 */
export const WIDE_HALF_WIDTH = 4;
/** Every track loses this much at each end */
export const TRIM_METERS = 500;
/** Rides at least this long keep their date when they ran through a hidden cell */
export const DATED_KM = 100;
/** The pieces left after cutting are simplified to about this many meters */
export const SIMPLIFY_METERS = 15;

const UNITS = 1e5;
const EARTH_RADIUS = 6_371_000;
const METERS_PER_DEGREE = (EARTH_RADIUS * Math.PI) / 180;
/** How far a cut end is set back from the cell's edge, in units: about 2 m */
const SET_BACK = 2;

/** @typedef {[number, number]} Point [lat, lon] in degrees */

/**
 * Great-circle distance in meters
 * @param {Point} a
 * @param {Point} b
 * @returns {number}
 */
export function distance([lat1, lon1], [lat2, lon2]) {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(h));
}

/**
 * Length of a track in meters
 * @param {Point[]} points
 * @returns {number}
 */
export function trackLength(points) {
  let meters = 0;
  for (let i = 1; i < points.length; i++) meters += distance(points[i - 1], points[i]);
  return meters;
}

/**
 * Where a track starts once its first end is seen to: past every point in a hidden cell when
 * the end lies in one, else past the first TRIM_METERS
 * @param {Point[]} points
 * @param {Set<string>} cells
 * @returns {number} the index of the first point kept
 */
function keptFrom(points, cells) {
  if (cells.has(cellOf(points[0]))) {
    const outside = points.findIndex((point) => !cells.has(cellOf(point)));
    return outside === -1 ? points.length : outside;
  }
  let start = 0;
  for (let walked = 0; start < points.length - 1 && walked < TRIM_METERS; start++) {
    walked += distance(points[start], points[start + 1]);
  }
  return start;
}

/**
 * A track's two ends seen to before the cutting. An end in a hidden cell loses every point up
 * to the first one outside the hidden cells, so the result does not depend on where inside its
 * cell the end lies; an end outside them loses its first or last TRIM_METERS.
 * @param {Point[][]} pieces the track as recorded, ends included
 * @param {Set<string>} cells
 * @returns {{ pieces: Point[][], dropped: boolean }} dropped: an end lay in a hidden cell
 */
export function cutEnds(pieces, cells) {
  if (!pieces.length) return { pieces, dropped: false };
  const dropped = cells.has(cellOf(pieces[0][0])) || cells.has(cellOf(pieces.at(-1).at(-1)));
  const last = pieces.length - 1;
  const kept = pieces
    .map((piece, i) => {
      const from = i === 0 ? keptFrom(piece, cells) : 0;
      const to = i === last ? piece.length - keptFrom([...piece].reverse(), cells) : piece.length;
      return piece.slice(from, to);
    })
    .filter((piece) => piece.length >= 2);
  return { pieces: kept, dropped };
}

/**
 * Distance from point p to segment a–b, all in planar meters
 * @param {number[]} p
 * @param {number[]} a
 * @param {number[]} b
 * @returns {number}
 */
export function planarSegmentDistance(p, a, b) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared
    ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lengthSquared))
    : 0;
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

/**
 * Douglas–Peucker with the tolerance in meters
 * @param {Point[]} points
 * @param {number} tolerance
 * @returns {Point[]}
 */
export function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const lat0 = (points[0][0] * Math.PI) / 180;
  const xy = points.map(([lat, lon]) => [
    lon * Math.cos(lat0) * METERS_PER_DEGREE,
    lat * METERS_PER_DEGREE,
  ]);
  const last = points.length - 1;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[last] = 1;
  const stack = [[0, last]];
  while (stack.length) {
    const [from, to] = /** @type {[number, number]} */ (stack.pop());
    let far = 0;
    let farIndex = -1;
    for (let i = from + 1; i < to; i++) {
      const d = planarSegmentDistance(xy[i], xy[from], xy[to]);
      if (d > far) [far, farIndex] = [d, i];
    }
    if (far > tolerance) {
      keep[farIndex] = 1;
      stack.push([from, farIndex], [farIndex, to]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/**
 * The cell a point lies in, as [row, column]
 * @param {Point} point
 * @returns {[number, number]}
 */
export function cellIndex([lat, lon]) {
  return [
    Math.floor(Math.round(lat * UNITS) / CELL.lat),
    Math.floor(Math.round(lon * UNITS) / CELL.lon),
  ];
}

/**
 * The cell a point lies in, as "row,column"
 * @param {Point} point
 * @returns {string}
 */
export function cellOf(point) {
  return cellIndex(point).join(",");
}

/**
 * The shorter side of a cell at a latitude, in meters
 * @param {number} lat
 * @returns {number}
 */
export function cellShortSide(lat) {
  const across = Math.cos((Math.min(Math.abs(lat), 89) * Math.PI) / 180);
  return (Math.min(CELL.lat, CELL.lon * across) / UNITS) * METERS_PER_DEGREE;
}

/**
 * A square block of cells, `halfWidth` cells on every side of one cell
 * @param {[number, number]} cell [row, column]
 * @param {number} halfWidth
 * @returns {string[]}
 */
export function blockAround([row, column], halfWidth) {
  const cells = [];
  for (let r = row - halfWidth; r <= row + halfWidth; r++) {
    for (let c = column - halfWidth; c <= column + halfWidth; c++) cells.push(`${r},${c}`);
  }
  return cells;
}

/**
 * @typedef {object} Anchor
 * @property {Point} point where it lies: the first end that an end of another ride came near
 * @property {Point[]} ends every end that has joined it, the first one included
 */

/**
 * The item nearest to a point within FREQUENT_METERS, the earliest on a tie; null without one
 * @template T
 * @param {T[]} items
 * @param {(item: T) => Point} where
 * @param {Point} point
 * @returns {T | null}
 */
function nearest(items, where, point) {
  let best = null;
  let bestDistance = Infinity;
  for (const item of items) {
    const meters = distance(where(item), point);
    if (meters <= FREQUENT_METERS && meters < bestDistance) [best, bestDistance] = [item, meters];
  }
  return best;
}

/**
 * The anchors of a set of rides, as described at the top of this file
 * @param {Point[][]} endsByRide each ride's start and end, the rides in the order they began
 * @returns {Anchor[]} in the order they were made
 */
export function findAnchors(endsByRide) {
  /** @type {Anchor[]} */
  const anchors = [];
  /** @type {{ point: Point, ride: number }[]} */
  let lone = [];
  endsByRide.forEach((ends, ride) => {
    for (const point of ends) {
      const anchor = nearest(anchors, (a) => a.point, point);
      if (anchor) {
        anchor.ends.push(point);
        continue;
      }
      const others = lone.filter((end) => end.ride !== ride);
      const earlier = nearest(others, (end) => end.point, point);
      if (earlier) {
        lone = lone.filter((end) => end !== earlier);
        anchors.push({ point: earlier.point, ends: [earlier.point, point] });
        continue;
      }
      lone.push({ point, ride });
    }
  });
  return anchors;
}

/**
 * How many cells an anchor hides on every side of its own
 * @param {Anchor} anchor
 * @returns {number}
 */
export function halfWidthOf(anchor) {
  return anchor.ends.length >= BUSY_ENDS ? BUSY_HALF_WIDTH : NEAR_HALF_WIDTH;
}

/**
 * The cells hidden around the anchors: `near` from every route, `wide` from a dated one
 * @param {Anchor[]} anchors
 * @returns {{ near: Set<string>, wide: Set<string> }}
 */
export function anchorCells(anchors) {
  const near = new Set();
  const wide = new Set();
  for (const anchor of anchors) {
    const cell = cellIndex(anchor.point);
    for (const key of blockAround(cell, halfWidthOf(anchor))) near.add(key);
    for (const key of blockAround(cell, WIDE_HALF_WIDTH)) wide.add(key);
  }
  return { near, wide };
}

/**
 * @typedef {object} Zone
 * @property {number} lat
 * @property {number} lon
 * @property {number} radius in meters
 */

/**
 * The whole cells that cover a zone: the block around its centre's cell that reaches at least
 * `radius` past the centre on every side
 * @param {Zone} zone
 * @returns {string[]}
 */
export function zoneCells({ lat, lon, radius }) {
  // Cells narrow towards the poles: measure them where the zone comes closest to one
  const farthest = Math.abs(lat) + radius / METERS_PER_DEGREE;
  return blockAround(cellIndex([lat, lon]), Math.ceil(radius / cellShortSide(farthest)));
}

/**
 * The parts of a segment that lie inside hidden cells, as merged [from, to] parameters along it
 * @param {number[]} a start in units
 * @param {number[]} b end in units
 * @param {Set<string>} hidden
 * @returns {[number, number][]}
 */
function insideParts(a, b, hidden) {
  const parts = [];
  const rows = [Math.min(a[0], b[0]), Math.max(a[0], b[0])].map((v) => Math.floor(v / CELL.lat));
  const cols = [Math.min(a[1], b[1]), Math.max(a[1], b[1])].map((v) => Math.floor(v / CELL.lon));
  for (let row = rows[0]; row <= rows[1]; row++) {
    for (let column = cols[0]; column <= cols[1]; column++) {
      if (!hidden.has(`${row},${column}`)) continue;
      // Liang–Barsky: the stretch of the segment inside this cell
      let [from, to] = [0, 1];
      const bounds = [
        [a[0], b[0], row * CELL.lat, (row + 1) * CELL.lat],
        [a[1], b[1], column * CELL.lon, (column + 1) * CELL.lon],
      ];
      for (const [p, q, low, high] of bounds) {
        const step = q - p;
        if (step === 0) {
          if (p < low || p >= high) [from, to] = [1, 0];
          continue;
        }
        const [t1, t2] = [(low - p) / step, (high - p) / step];
        from = Math.max(from, Math.min(t1, t2));
        to = Math.min(to, Math.max(t1, t2));
      }
      if (from <= to) parts.push([from, to]);
    }
  }
  parts.sort((x, y) => x[0] - y[0]);
  const merged = [];
  for (const part of parts) {
    const last = merged[merged.length - 1];
    if (last && part[0] <= last[1]) last[1] = Math.max(last[1], part[1]);
    else merged.push([...part]);
  }
  return merged;
}

/**
 * Cut a track wherever it runs through a hidden cell, straight lines across a cell's corner
 * included. A cut end lies on the cell's edge, set back about 2 m outside it.
 * @param {Point[]} points
 * @param {Set<string>} hidden
 * @returns {Point[][]}
 */
export function clipToCells(points, hidden) {
  const units = points.map(([lat, lon]) => [lat * UNITS, lon * UNITS]);
  /** @type {number[][][]} */
  const pieces = [];
  let current = [];
  const close = () => {
    if (current.length) pieces.push(current);
    current = [];
  };
  const at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  if (units.length === 1 && !hidden.has(cellOf(points[0]))) return [points];
  for (let i = 0; i + 1 < units.length; i++) {
    const [a, b] = [units[i], units[i + 1]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const back = length ? SET_BACK / length : 0;
    // The segment's stretches outside every hidden cell
    let start = 0;
    const outside = [];
    for (const [from, to] of insideParts(a, b, hidden)) {
      if (from > start) outside.push([start, from]);
      start = Math.max(start, to);
    }
    if (start < 1) outside.push([start, 1]);
    for (const [from, to] of outside) {
      if (from > 0) {
        close();
        current.push(at(a, b, Math.min(from + back, to)));
      } else if (!current.length) {
        current.push(a);
      }
      if (to < 1) {
        current.push(at(a, b, Math.max(to - back, from)));
        close();
      } else {
        current.push(b);
      }
    }
    if (!outside.length) close();
  }
  close();
  // Rounded to the encoding's precision, a point may still fall in a hidden cell, or the line
  // to it graze one's corner: drop the point, or break the line, there
  const result = [];
  for (const piece of pieces) {
    let kept = [];
    for (const [latU, lonU] of piece) {
      const point = /** @type {Point} */ ([Math.round(latU) / UNITS, Math.round(lonU) / UNITS]);
      const last = kept[kept.length - 1];
      if (hidden.has(cellOf(point))) {
        if (kept.length >= 2) result.push(kept);
        kept = [];
      } else if (last && last[0] === point[0] && last[1] === point[1]) {
        continue;
      } else if (last && lengthInside(last, point, hidden) > 0) {
        if (kept.length >= 2) result.push(kept);
        kept = [point];
      } else {
        kept.push(point);
      }
    }
    if (kept.length >= 2) result.push(kept);
  }
  return result;
}

/**
 * How many meters of the straight line from a to b run inside the given cells
 * @param {Point} a
 * @param {Point} b
 * @param {Set<string>} cells
 * @returns {number}
 */
export function lengthInside(a, b, cells) {
  const [from, to] = [a, b].map(([lat, lon]) => [lat * UNITS, lon * UNITS]);
  const share = insideParts(from, to, cells).reduce((sum, [start, end]) => sum + (end - start), 0);
  return share * distance(a, b);
}

/**
 * Cut pieces wherever they run through the given cells, simplify what is left, then cut again:
 * a simplified line may take a shortcut across a hidden corner that the track went round
 * @param {Point[][]} pieces
 * @param {Set<string>} cells
 * @returns {Point[][]}
 */
export function cutTrack(pieces, cells) {
  return pieces
    .flatMap((piece) => clipToCells(piece, cells))
    .flatMap((piece) => clipToCells(simplify(piece, SIMPLIFY_METERS), cells));
}

/**
 * @typedef {object} RideTrack
 * @property {string} d ride date, YYYY-MM-DD
 * @property {number} km ride length
 * @property {Point[][]} pieces the track as recorded, ends included, as one or more pieces
 * @property {Point[]} [ends] where the ride began and finished, when the pieces have lost them
 * @property {boolean} [publish] false for a ride only its owner can see: its ends count toward
 *   the anchors, its track is not published
 */

/**
 * @typedef {object} PublishedTrack
 * @property {string} d ride date, or the year alone when the track lost part to a hidden cell
 * @property {number} km ride length, or the visible length when only the year is given
 * @property {Point[][]} pieces
 */

/**
 * @typedef {object} HideOptions
 * @property {Zone | null} [zone] one more place to hide, as whole cells
 */

/**
 * @typedef {object} HideResult
 * @property {PublishedTrack[]} tracks
 * @property {Anchor[]} anchors
 * @property {Set<string>} hidden the cells cut from every route
 * @property {Set<string>} wide the cells cut from a route that keeps its date
 */

/**
 * Hide every frequent place, and the zone when one is given, from a set of ride tracks, as
 * described at the top of this file. Rides with nothing left are dropped. The rides must come
 * in the order they began; the same rides give the same result, run after run.
 * @param {RideTrack[]} rides
 * @param {HideOptions} [options]
 * @returns {HideResult}
 */
export function hideFrequentPlaces(rides, { zone = null } = {}) {
  const anchors = findAnchors(
    rides.map((ride) => ride.ends ?? [ride.pieces[0][0], ride.pieces.at(-1).at(-1)])
  );
  const { near: hidden, wide } = anchorCells(anchors);
  for (const cell of zone ? zoneCells(zone) : []) {
    hidden.add(cell);
    wide.add(cell);
  }
  const tracks = [];
  for (const ride of rides) {
    if (ride.publish === false) continue;
    const ends = cutEnds(ride.pieces, hidden);
    const near = ends.pieces.flatMap((piece) => clipToCells(piece, hidden));
    const simplified = near.map((piece) => simplify(piece, SIMPLIFY_METERS));
    const pieces = simplified.flatMap((piece) => clipToCells(piece, hidden));
    // Untouched only when no end lay in a hidden cell and neither the track nor its simplified
    // line came into one
    if (!ends.dropped && samePieces(near, ends.pieces) && samePieces(pieces, simplified)) {
      if (pieces.length) tracks.push({ d: ride.d, km: ride.km, pieces });
      continue;
    }
    if (ride.km >= DATED_KM) {
      const far = cutTrack(cutEnds(ride.pieces, wide).pieces, wide);
      if (far.length) tracks.push({ d: ride.d, km: ride.km, pieces: far });
      continue;
    }
    if (!pieces.length) continue;
    const meters = pieces.reduce((sum, piece) => sum + trackLength(piece), 0);
    tracks.push({ d: ride.d.slice(0, 4), km: Math.round(meters / 100) / 10, pieces });
  }
  return { tracks, anchors, hidden, wide };
}

/**
 * @typedef {object} RouteRecord
 * @property {string} d
 * @property {number} km
 * @property {string[]} p the pieces as encoded polylines
 */

/**
 * The routes as published: the tracks with every frequent place hidden, encoded, and listed by
 * a hash of their pieces, an order that has nothing to do with when the rides took place
 * @param {RideTrack[]} rides in the order they began
 * @param {HideOptions} [options]
 * @returns {RouteRecord[]}
 */
export function publishRoutes(rides, options) {
  return hideFrequentPlaces(rides, options)
    .tracks.map(({ d, km, pieces }) => ({
      d,
      km,
      p: pieces.filter((piece) => piece.length >= 2).map((piece) => encodePolyline(piece)),
    }))
    .filter((route) => route.p.length)
    .map((route) => ({ route, key: orderKey(route) }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .map(({ route }) => route);
}

/**
 * A route's place in the published list: FNV-1a (32 bits) of its pieces, then the pieces, date
 * and length to settle a tie
 * @param {RouteRecord} route
 * @returns {string}
 */
function orderKey(route) {
  const text = route.p.join(" ");
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193) >>> 0;
  }
  return `${hash.toString(16).padStart(8, "0")} ${text} ${route.d} ${route.km}`;
}

/**
 * Whether clipping left the pieces as they were (up to the encoding's rounding)
 * @param {Point[][]} after
 * @param {Point[][]} before
 * @returns {boolean}
 */
function samePieces(after, before) {
  if (after.length !== before.length) return false;
  return after.every((piece, i) => {
    const original = before[i];
    if (piece.length !== original.length) return false;
    return piece.every(
      ([lat, lon], j) =>
        Math.round(lat * UNITS) === Math.round(original[j][0] * UNITS) &&
        Math.round(lon * UNITS) === Math.round(original[j][1] * UNITS)
    );
  });
}
