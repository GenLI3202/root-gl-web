/**
 * Where the numbers of the stations stand on the picture. Things that stand close together
 * (everything around the cabin, seen from across the lake) would stack their numbers, so
 * those are nudged apart; and no number is pushed, or left, half out of the picture. A
 * station the whole valley's view does not show keeps its number at the picture's edge, on
 * the side it lies.
 */

export interface Spot {
  id: string;
  /** Pixels from the picture's top left */
  x: number;
  y: number;
  visible: boolean;
}

export interface Frame {
  width: number;
  height: number;
}

/** Closest two markers may stand on screen, centre to centre, in pixels */
export const MARKER_GAP = 42;
/** Closest a marker's centre may come to the picture's edge, in pixels */
export const MARKER_MARGIN = 20;
const PASSES = 12;

const clamp = (value: number, low: number, high: number): number =>
  high < low ? value : Math.min(high, Math.max(low, value));

/**
 * The visible spots, moved until no two are closer than `gap` and all lie `margin` inside
 * the frame (as far as twelve passes get; a frame too small for them all keeps them inside
 * and lets them touch).
 */
export function spreadMarkers<T extends Spot>(
  states: readonly T[],
  frame: Frame,
  gap: number = MARKER_GAP,
  margin: number = MARKER_MARGIN
): T[] {
  const spots = states.filter((state) => state.visible).map((state) => ({ ...state }));
  const keepInside = (): void => {
    for (const spot of spots) {
      spot.x = clamp(spot.x, margin, frame.width - margin);
      spot.y = clamp(spot.y, margin, frame.height - margin);
    }
  };
  keepInside();
  for (let pass = 0; pass < PASSES; pass += 1) {
    for (let i = 0; i < spots.length; i += 1) {
      for (let j = i + 1; j < spots.length; j += 1) {
        const dx = spots[j].x - spots[i].x || 0.5 - (j % 2);
        const dy = spots[j].y - spots[i].y || 0.3;
        const distance = Math.hypot(dx, dy);
        if (distance >= gap) continue;
        const push = (gap - distance) / 2 / distance;
        spots[i].x -= dx * push;
        spots[i].y -= dy * push;
        spots[j].x += dx * push;
        spots[j].y += dy * push;
      }
    }
    keepInside();
  }
  return spots;
}

/** How far out toward the picture's edge a pinned number stands (1 is the edge itself) */
const EDGE_X = 0.9;
const EDGE_Y = 0.86;
/** Lowest a pinned number stands: the bottom edge belongs to the cover's buttons */
const EDGE_LOW = -0.4;

export interface EdgeSpot {
  /** Where the number stands, in the picture's own units: -1..1 across, -1..1 up */
  x: number;
  y: number;
  /** The way from there to the thing, on screen: radians, clockwise from +x, y downward */
  toward: number;
}

/**
 * Where to pin the number of a thing the camera does not show. `right` and `up` are the
 * thing's place in the camera's own frame (it may be behind the camera); null when it lies
 * dead ahead or dead behind.
 */
export function edgeSpot(right: number, up: number): EdgeSpot | null {
  const length = Math.hypot(right, up);
  if (length < 1e-6) return null;
  const dx = right / length;
  const dy = up / length;
  const reach = Math.min(
    dx === 0 ? Infinity : EDGE_X / Math.abs(dx),
    dy === 0 ? Infinity : EDGE_Y / Math.abs(dy)
  );
  let x = dx * reach;
  let y = dy * reach;
  if (y < EDGE_LOW) {
    // Too low for the bottom edge: up the nearer side edge instead
    y = EDGE_LOW;
    x = (dx < 0 ? -1 : 1) * EDGE_X;
  }
  return { x, y, toward: Math.atan2(-dy, dx) };
}

/** A rectangle on the picture, in pixels from its top left */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Closest two marks may stand on the upright scroll: each takes a finger */
export const TAP_PITCH = 46;
/** The dot that stands for all that is in and on the cabin */
export const HOUSE = "house";

/**
 * On the upright scroll every mark lies on its own thing, a slip for a door and a dot for the
 * rest, and what is in the cabin is one dot on its roof: from up there it is one spot. No lines.
 */
export function scrollMarkers<T extends Spot>(
  states: readonly T[],
  frame: Frame,
  cabin: Box,
  inCabin: readonly string[]
): Spot[] {
  const house: Spot = {
    id: HOUSE, x: (cabin.left + cabin.right) / 2, y: cabin.top + (cabin.bottom - cabin.top) * 0.3, visible: true,
  };
  const shown = states.filter(({ id }) => !inCabin.includes(id)).map(({ id, x, y, visible }) => ({ id, x, y, visible }));
  return spreadMarkers<Spot>([house, ...shown], frame, TAP_PITCH, TAP_PITCH / 2);
}

/**
 * Which side of its number a marker's label opens on: toward the middle of the picture, so
 * a number near the right edge does not push its label out of it.
 */
export function labelSide(x: number, width: number): "left" | "right" {
  return x > width / 2 ? "left" : "right";
}
