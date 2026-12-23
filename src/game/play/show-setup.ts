/**
 * What the scoring show of a basket is given to work with: the path of the ball, the word over
 * the picture, the way the print is drawn, and where the hoop, the figure and the view are.
 */
import { type Vector2, Vector3 } from "three";
import { cloneLook, type Look, LOOKS } from "../render/look";
import type { ShowOptions } from "../show/plan";
import type { BeyondView } from "../show/crossing";
import type { ShowCast } from "../show/hero-stage";
import type { ShowRoom } from "../show/room";
import type { ShowSetup } from "../show/score-show";
import type { Shot } from "./shot";
import { crossingLookOf, printLookOf, type Universe } from "./universes";

/** The most points of the ball's path the show draws its trail through. */
const PATH_POINTS = 40;

/** Where the hoop that takes the ball stands when the ball meets it. */
export interface HoopPlacement {
  center: Vector3;
  normal: Vector3;
  radius: number;
}

/** What the scene gives the show besides the throw. */
export interface ShowScene {
  options: ShowOptions;
  hoop: HoopPlacement;
  figure: Pick<ShowSetup, "figurePos" | "figureUp" | "figureFacing" | "trail" | "pose">;
  /** Where the ball is now: the path starts here when the throw has no samples to show. */
  ballAt: Vector3;
  aspect: number;
  /** The look the game is in as the show begins. */
  look: Look;
  screen: Vector2;
  universe: Universe;
  /** The room the figure stands in, if any. */
  room?: ShowRoom;
  /** Who can act out the picture of a dunk. */
  cast?: ShowCast;
  /** What can be shown past the tear of a throw through a door. */
  beyond?: BeyondView;
}

/** The path of the ball from the hand to the hoop, thinned to at most `PATH_POINTS` points. */
export function showPath(shot: Shot, ballAt: Vector3): Vector3[] {
  const path: Vector3[] = [];
  const last = Math.min(shot.count - 1, Math.ceil((shot.crossStep - shot.releaseStep) / shot.stride));
  const every = Math.max(1, Math.ceil(last / PATH_POINTS));
  for (let i = 0; i < last; i += every) {
    path.push(new Vector3(shot.points[i * 3], shot.points[i * 3 + 1], shot.points[i * 3 + 2]));
  }
  if (path.length === 0) path.push(ballAt.clone());
  path.push(shot.crossAt.clone());
  return path;
}

/** The lettering over the picture: the alley-oop, the three on the rings, the dunk; or none. */
export function showWord(shot: Shot): string {
  if (shot.oopAt) return "OOP!";
  if (shot.three) return "THREE!";
  return shot.kind === "boom" ? "BOOM!" : "";
}

/**
 * The way the print is drawn. It belongs to the universe; a throw through the door is printed
 * as it crosses over; at home, a throw the solver made is printed at the pencil stage of the same
 * comic; otherwise the kind of the show decides.
 */
export function printLookFor(shot: Shot, universe: Universe): Look | undefined {
  const beyond = shot.place?.universe;
  if (beyond) return crossingLookOf(beyond) ?? undefined;
  return printLookOf(universe) ?? (shot.solver && shot.kind === "swish" ? LOOKS.blueprint() : undefined);
}

/** Everything the scoring show of `shot` begins with. */
export function showSetupOf(shot: Shot, scene: ShowScene): ShowSetup {
  return {
    kind: shot.kind,
    options: scene.options,
    word: showWord(shot),
    hoopCenter: scene.hoop.center.clone(),
    hoopNormal: scene.hoop.normal.clone(),
    hoopRadius: scene.hoop.radius,
    ...scene.figure,
    path: showPath(shot, scene.ballAt),
    aspect: scene.aspect,
    fromLook: cloneLook(scene.look),
    screen: scene.screen.clone(),
    printLook: printLookFor(shot, scene.universe),
    room: scene.room,
    cast: scene.cast,
    beyond: scene.beyond,
    // A throw through a door is printed in the inks of the universe beyond
    universe: shot.place?.universe ?? scene.universe,
  };
}
