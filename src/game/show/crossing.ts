/**
 * The picture of a throw through a door: the figure stays in the home comic, and past a tear in
 * the paper its hand, the ball and the ring are drawn the way of the universe beyond.
 */
import type { PerspectiveCamera, Vector3 } from "three";
import type { Universe } from "../play/universes";
import { blendLook, cloneLook, type Look } from "../render/look";

/** What stands beyond the tear: the other universe with the ring of the hoop drawn in it. */
export interface BeyondView {
  /** Puts it behind everything, the ring round `center`, as `camera` has it. */
  show(universe: Universe, camera: PerspectiveCamera, center: Vector3, radius: number): void;
  /** Takes it away and puts the ways between universes back. */
  end(): void;
}

/**
 * `print` with what the staged picture adds to it: the plates slipped apart behind the figure,
 * and light in their two inks round its edge.
 */
export function staged(print: Look): Look {
  // In squares a hand is a few of them: a line of light has to hold it together
  const halo = print.pixel > 1 ? print.pixel * 0.8 : print.halo;
  return { ...cloneLook(print), fringe: 4.6, rim: 0.7, halo };
}

/** How far off the picture the tear starts out, in widths of it. */
const AWAY = 1.45;

/**
 * The look of the picture while the tear runs in from the right, `p` (0..1) of its way: what
 * was on screen fades into the home side of `print`, and what is past the tear is there at once.
 */
export function tearingIn(from: Look, print: Look, p: number, out: Look): Look {
  blendLook(from, print, p, out);
  out.pixel = print.pixel;
  out.scrap = print.scrap;
  out.splitLean = print.splitLean;
  out.splitAt = AWAY + (print.splitAt - AWAY) * p;
  // Never quite none: the two sides are told apart from the first moment
  out.split = Math.max(0.01, p);
  return out;
}

/** The print itself, its plates `slip` pixels apart on the way into register. */
export function tornPrint(print: Look, slip: number, out: Look): Look {
  const look = blendLook(cloneLook(print), print, 0, out);
  look.misreg = slip;
  return look;
}
