/**
 * The beacons over the sky: small marks on the screen for the places worth flying to, the hoop,
 * the lake overhead, the door, the tunnel, the Dipper, the three suns and the ring court, and the
 * names of the stars of the Dipper as they light up.
 */
import { type PerspectiveCamera, type Vector2, Vector3 } from "three";
import { RING_COURT } from "../sim/ringcourt";
import { DANCE_HOOP } from "./dance-map";
import { DIPPER_COUNT, DIPPER_HOOP } from "./dipper-map";
import { type EdgeFrame, edgeOf, type EdgeSpot } from "./edge";
import type { BeaconName, Hud } from "./hud";
import { PORTAL_RADIUS } from "./portal";
import { LAKE } from "./sky";
import { WALL_HOOP_RADIUS, WALL_HOOPS, WALL_UNIVERSES, type WallUniverse } from "./tunnel-map";
import { TUNNEL, type Universe } from "./universes";

/** Where on the screen a beacon goes and how big the thing it marks looks, in CSS pixels. */
export interface BeaconSpot {
  x: number;
  y: number;
  size: number;
}

/** The camera and screen beacons are placed for, and a vector to project with. */
export interface BeaconView {
  camera: PerspectiveCamera;
  screen: Vector2;
  project: Vector3;
}

/** Where the marked places are this frame. */
export interface BeaconScene {
  hoop: { center: Vector3; radius: number };
  /** The ball is out in its orbit: the way home through the lake is shown. */
  orbiting: boolean;
  universe: Universe;
  door: Vector3;
  tunnel: Vector3;
  /** The player is inside the tunnel: the hoops in its walls are named. */
  inTunnel: boolean;
  dipper: Vector3;
  dance: Vector3;
  court: Vector3;
  starsLit: number;
  starAt(index: number, out: Vector3): Vector3;
}

const at = new Vector3();

const WALL_BEACON: Readonly<Record<WallUniverse, "wallPixel" | "wallNeon" | "wallScrap">> = {
  pixel: "wallPixel",
  neon: "wallNeon",
  scrap: "wallScrap",
};

/**
 * Where on screen a beacon for a thing of `radius` at `place` goes, or null when the thing is
 * behind the camera, off screen or already bigger than `limit` pixels.
 */
export function beaconAt(view: BeaconView, place: Vector3, radius: number, limit: number): BeaconSpot | null {
  const { camera, screen } = view;
  const distance = place.distanceTo(camera.position);
  const pixelsPerRadian = screen.y / (2 * Math.tan((camera.fov * Math.PI) / 360));
  const size = (radius / distance) * pixelsPerRadian * 2;
  const ndc = view.project.copy(place).project(camera);
  if (size > limit || ndc.z > 1 || Math.abs(ndc.x) > 0.96 || Math.abs(ndc.y) > 0.92) return null;
  return { x: (ndc.x * 0.5 + 0.5) * screen.x, y: (0.5 - ndc.y * 0.5) * screen.y, size: size + 14 };
}

/** Nearer to the crosshair than this, in CSS pixels, a place keeps its name whatever it lies over. */
const LOOKED_AT = 200;
/** The room of a name over its beacon, in CSS pixels: half its breadth, and its height. */
const NAME_HALF = 45;
const NAME_HEIGHT = 18;

/** True when the names over two beacons would lie on each other. */
export function namesMeet(a: BeaconSpot, b: BeaconSpot): boolean {
  const over = (spot: BeaconSpot): number => spot.y - Math.max(26, spot.size) / 2;
  return Math.abs(a.x - b.x) < 2 * NAME_HALF && Math.abs(over(a) - over(b)) < NAME_HEIGHT;
}

/** `spot`, unless its name lies over the hoop's and the player is not looking at the place. */
export function besideHoop(spot: BeaconSpot | null, hoop: BeaconSpot | null, screen: Vector2): BeaconSpot | null {
  if (!spot || !hoop || !namesMeet(spot, hoop)) return spot;
  return Math.hypot(spot.x - screen.x / 2, spot.y - screen.y / 2) < LOOKED_AT ? spot : null;
}

/** Puts every beacon and star name where it belongs this frame, or takes it away. */
export function feedBeacons(hud: Hud, view: BeaconView, scene: BeaconScene): void {
  const hoop = beaconAt(view, scene.hoop.center, scene.hoop.radius, 70);
  hud.setBeacon("hoop", hoop);
  // The way back to the hoop is never hidden by the name of another place
  const put = (name: BeaconName, spot: BeaconSpot | null): void =>
    hud.setBeacon(name, besideHoop(spot, hoop, view.screen));
  const lake = at.set(LAKE.x, LAKE.y, LAKE.z);
  put("lake", scene.orbiting ? beaconAt(view, lake, LAKE.radius, 200) : null);
  const door = beaconAt(view, scene.door, PORTAL_RADIUS, 220);
  put("ink", scene.universe === "home" ? door : null);
  put("home", scene.universe === "ink" ? door : null);
  put("tunnel", beaconAt(view, scene.tunnel, TUNNEL.half, 260));
  const inside = scene.universe === "home" && scene.inTunnel;
  for (const universe of WALL_UNIVERSES) {
    const c = WALL_HOOPS[universe].center;
    put(WALL_BEACON[universe], inside ? beaconAt(view, at.set(c.x, c.y, c.z), WALL_HOOP_RADIUS, 900) : null);
  }
  const sky = scene.universe === "home";
  put("dipper", sky ? beaconAt(view, scene.dipper, DIPPER_HOOP.radius, 260) : null);
  put("dance", sky ? beaconAt(view, scene.dance, DANCE_HOOP.radius, 260) : null);
  put("court", beaconAt(view, scene.court, RING_COURT.outer, 260));
  for (let i = 0; i < DIPPER_COUNT; i++) {
    const lit = sky && i < scene.starsLit;
    hud.setStarName(i, lit ? beaconAt(view, scene.starAt(i, at), 1, Infinity) : null);
  }
}

/** Further from the hoop than this, in units of the sky, an arrow shows the way back to it. */
const WAY_BACK = 60;

/** The arrow to a hoop that is far away and off screen; null when none is due. */
export function hoopArrow(view: BeaconView, hoop: Vector3, frame: EdgeFrame): EdgeSpot | null {
  const { camera, screen, project } = view;
  if (hoop.distanceTo(camera.position) < WAY_BACK) return null;
  const ndc = project.copy(hoop).project(camera);
  if (ndc.z <= 1 && Math.abs(ndc.x) <= 0.96 && Math.abs(ndc.y) <= 0.92) return null;
  return edgeOf(camera, at.copy(hoop).sub(camera.position), screen, frame, project);
}
