/**
 * Pointing at what is off screen: where along the edge an arrow stands, and which way it turns.
 * The arrows keep to a frame inside the picture that the boxes of the interface leave free.
 */
import type { PerspectiveCamera, Vector2, Vector3 } from "three";

/** The lines an arrow may stand on, in CSS pixels, and the corner the thumb's buttons take. */
export interface EdgeFrame {
  left: number;
  top: number;
  right: number;
  bottom: number;
  /** Right of `x` and below `y` lies the pad of a touch screen; null without one. */
  pad: { x: number; y: number } | null;
}

/** An arrow at the edge: its middle in CSS pixels, and its turn in radians, 0 to the right. */
export interface EdgeSpot {
  x: number;
  y: number;
  turn: number;
}

/** In a window this low, in CSS pixels, the pad lies down in two rows, as in the page's styles. */
const LOW = 480;

/** In a window this narrow and not low, it is one column, as in the page's styles. */
const NARROW = 640;

/** The frame for a picture of this size: under the buttons at the top, over the hint at the foot. */
export function edgeFrame(width: number, height: number, touch: boolean): EdgeFrame {
  const side = Math.max(34, width * 0.05);
  const [across, up] = height <= LOW ? [238, 192] : width <= NARROW ? [162, 402] : [182, 332];
  return {
    left: side,
    top: 126,
    right: width - side,
    bottom: height - (touch ? 122 : 78),
    pad: touch ? { x: width - across, y: height - up } : null,
  };
}

/** Where a line from the middle of the frame along (dx, dy), down positive, meets the frame. */
export function edgeSpot(dx: number, dy: number, frame: EdgeFrame): EdgeSpot {
  const cx = (frame.left + frame.right) / 2;
  const cy = (frame.top + frame.bottom) / 2;
  const reach = Math.max(
    Math.abs(dx) / Math.max(1, frame.right - cx),
    Math.abs(dy) / Math.max(1, frame.bottom - cy),
    1e-6,
  );
  let x = cx + dx / reach;
  let y = cy + dy / reach;
  const { pad } = frame;
  if (pad && x > pad.x && y > pad.y) {
    // Along the edge to the nearer end of the thumb's corner
    if (frame.right - x < frame.bottom - y) y = pad.y;
    else x = pad.x;
  }
  return { x, y, turn: Math.atan2(dy, dx) };
}

/** True when nothing of the interface lies over (x, y): inside the frame and off the pad. */
function clear(x: number, y: number, frame: EdgeFrame): boolean {
  if (x < frame.left || x > frame.right || y < frame.top || y > frame.bottom) return false;
  return !(frame.pad && x > frame.pad.x && y > frame.pad.y);
}

/**
 * The arrow for the direction `toward` (from the camera, any length); null while what lies there
 * can be seen, on screen and with none of the interface over it. `scratch` is overwritten.
 */
export function edgeOf(
  camera: PerspectiveCamera,
  toward: Vector3,
  screen: Vector2,
  frame: EdgeFrame,
  scratch: Vector3,
): EdgeSpot | null {
  const v = scratch.copy(toward).transformDirection(camera.matrixWorldInverse);
  if (v.z > -1e-3) return edgeSpot(v.x, -v.y || 1e-6, frame);
  const half = Math.tan((camera.fov * Math.PI) / 360);
  const dx = (v.x / (-v.z * half * camera.aspect)) * 0.5 * screen.x;
  const dy = (-v.y / (-v.z * half)) * 0.5 * screen.y;
  const x = 0.5 * screen.x + dx;
  const y = 0.5 * screen.y + dy;
  if (clear(x, y, frame)) return null;
  const spot = edgeSpot(dx, dy, frame);
  // From where the arrow stands to the thing itself, which may lie just under a button
  return { ...spot, turn: Math.atan2(y - spot.y, x - spot.x) };
}

/** Side by side two arrows need room for a name between them: this many times the gap. */
const NAME_GAP = 2.4;

/** `spot` moved along its edge until it is `gap` clear of `other`, and of its name. */
export function apart(spot: EdgeSpot, other: EdgeSpot | null, gap: number, frame: EdgeFrame): EdgeSpot {
  if (!other) return spot;
  const upright = spot.x <= frame.left + 1 || spot.x >= frame.right - 1;
  const wide = gap * NAME_GAP;
  if (Math.abs(spot.y - other.y) >= gap || Math.abs(spot.x - other.x) >= wide) return spot;
  if (upright) {
    const middle = (frame.top + frame.bottom) / 2;
    return { ...spot, y: other.y + (other.y > middle ? -gap : gap) };
  }
  const middle = (frame.left + frame.right) / 2;
  return { ...spot, x: other.x + (other.x > middle ? -wide : wide) };
}
