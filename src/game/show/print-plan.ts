/**
 * Where the print of a basket is seen from and how it is torn. Many views are tried; each is
 * framed and judged on what makes a print readable (both in the picture, the ring seen open, the
 * wall it hangs on still there, the tear clear of the figure and the ring), and the best-composed
 * of those that pass is kept. When none passes, the print is the ordinary one, not torn.
 */
import { Matrix4, Quaternion, Vector3 } from "three";
import { cloneLook, type Look, LOOKS } from "../render/look";
import { outsideWall } from "./room";
import type { ShowKind } from "./plan";
import type { ShowSetup, Vantage } from "./score-show";

/** The room the figure takes in the picture: the radius of a disk round it. */
export const FIGURE_RADIUS = 1.8;
/** How open, at least, a ring must be seen: the cosine between the view and its way through. */
export const OPEN_RING = 0.5;
/**
 * How far the print's tear wanders either side of its straight line, in heights of the picture,
 * with a little to spare: the shader roughens its edge by up to 0.061.
 */
export const TEAR_WOBBLE = 0.075;
/** How nearly a hoop's way through runs along the figure's up for the hoop to lie flat for it. */
const FLAT_HOOP = 0.7;
/** Closer than this to the hoop, the figure is the picture and the ring only needs a corner. */
const CLOSE = 9;
/** How far back the flattened picture is taken from, as the show's print camera stands. */
const PRINT_BACK = 400;
/** What the far view gives up to put the figure on the right instead of the left. */
const MIRRORED = 0.3;
/** What a wide picture gives up to stack the figure and the hoop instead of setting them apart. */
const STACKED = 0.25;
/** What a view along the shot gives up, up close, to one from behind the figure. */
const ALONG_CLOSE = 0.6;
/** What a view straight into the hoop's wall gives up: the plainest picture of all. */
const WALL_LOOK = 0.5;
/** The tear is never laid flatter than this: its shader measures where it crosses mid-height. */
const TEAR_STEEPEST = 0.1;

/** A way to look at the picture, and how well it is composed before it is judged. */
interface View {
  forward: Vector3;
  up: Vector3;
  score: number;
}

/** What makes a print readable, measured on one framed view and the look it is printed in. */
export interface PrintJudgement {
  /** The figure's middle and the whole ring are in the picture. */
  inFrame: boolean;
  /** In a room, the wall the hoop is drawn on is not cut away for the camera. */
  wallKept: boolean;
  /** How open the ring is seen: the cosine between the view and its way through. */
  open: number;
  /** Whether this ring must be seen open: in a room, or lying flat for the figure. */
  needOpen: boolean;
  /**
   * How far the tear keeps clear of the figure and of the ring, its wander allowed for, in
   * heights of the picture; Infinity when the print is not torn.
   */
  tear: number;
  ok: boolean;
}

/** How a print is to be made: from where, in what look, how it was judged. */
export interface PrintPlan {
  vantage: Vantage;
  look: Look;
  judgement: PrintJudgement;
  /** True when no torn view passed and the ordinary print is made instead. */
  plain: boolean;
}

function basisQuaternion(right: Vector3, up: Vector3, forward: Vector3): Quaternion {
  const back = forward.clone().multiplyScalar(-1);
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right, up, back));
}

/** The first of `wishes` made square to `forward` that does not run along it. */
function upFor(forward: Vector3, ...wishes: Vector3[]): Vector3 {
  for (const wish of [...wishes, new Vector3(0, 1, 0), new Vector3(1, 0, 0)]) {
    const up = wish.clone().addScaledVector(forward, -wish.dot(forward));
    if (up.lengthSq() > 1e-6) return up.normalize();
  }
  return new Vector3(0, 1, 0);
}

/** The print of a basket in the home comic, untorn. */
function plainLook(kind: ShowKind): Look {
  return kind === "boom" ? LOOKS.boom() : LOOKS.swish();
}

/** How far the ring reaches either side of its middle along `axis`, seen flattened. */
function ringReach(setup: ShowSetup, axis: Vector3): number {
  const n = setup.hoopNormal.clone().normalize();
  return setup.hoopRadius * Math.sqrt(Math.max(0, 1 - axis.dot(n) ** 2));
}

/** The middle of the figure, as the picture keeps room for it. */
function figureMiddle(setup: ShowSetup): Vector3 {
  return setup.figurePos.clone().addScaledVector(setup.figureUp, 0.2);
}

/** Where `point` falls on the picture, in heights of the picture from its middle: across, up. */
function onPicture(point: Vector3, vantage: Vantage): [number, number] {
  const rel = point.clone().sub(vantage.target);
  return [rel.dot(vantage.right) / vantage.height, rel.dot(vantage.up) / vantage.height];
}

/** What every way of looking at one shot shares. */
interface Shot {
  setup: ShowSetup;
  toHoop: Vector3;
  distance: number;
  /** The hoop's way through. */
  n: Vector3;
  /** The figure's up. */
  u: Vector3;
  /** The ring lies in the plane the figure stands in, as in a floor or a ceiling. */
  flatHoop: boolean;
}

/** How well a view is composed like a panel: the hoop up and to the right of the figure. */
function composed(shot: Shot, forward: Vector3, up: Vector3): number {
  const right = new Vector3().crossVectors(forward, up);
  return (shot.toHoop.dot(right) * 1.2 + shot.toHoop.dot(up) * 0.5) / shot.distance;
}

/**
 * Close by: three-quarters from behind and a little below, so the back, the pack and the
 * trailing boot all show. In a room the camera may also stand a little above; a flat ring is
 * also looked at steeply from above and below.
 */
function behindViews(shot: Shot): View[] {
  const { setup, n, u } = shot;
  const f = upFor(u, setup.figureFacing, shot.toHoop, n);
  const s = new Vector3().crossVectors(u, f);
  const lifts = setup.room ? [-16, -4, 4, 16] : [4, 16];
  if (shot.flatHoop) lifts.push(-65, -40, 40, 65);
  const views: View[] = [];
  for (const yawDeg of [-50, -30, 30, 50]) {
    for (const liftDeg of lifts) {
      const yaw = (yawDeg * Math.PI) / 180;
      const lift = (liftDeg * Math.PI) / 180;
      const forward = f.clone().multiplyScalar(Math.cos(yaw) * Math.cos(lift));
      forward.addScaledVector(s, Math.sin(yaw) * Math.cos(lift));
      forward.addScaledVector(u, Math.sin(lift)).normalize();
      const up = upFor(forward, u, f);
      // Not edge on to the ring either: the burst that replaces it wants a face
      const score = composed(shot, forward, up) + Math.abs(forward.dot(n)) * 0.4;
      views.push({ forward, up, score });
    }
  }
  return views;
}

/**
 * Along the shot, turned so the figure stands on one side and the hoop on the other, or tipped
 * so one stands above the other (for a tall picture, or a ring lying flat). Up close these
 * give up `close` to the views from behind, and are there for a tear to fit between the two.
 */
function alongViews(shot: Shot, close: number): View[] {
  const { setup, n, u, distance } = shot;
  const line = shot.toHoop.clone().multiplyScalar(1 / distance);
  const up0 = upFor(line, u, n);
  const lateral = new Vector3().crossVectors(line, up0).normalize();
  const guess = Math.max(6.8, setup.hoopRadius * 3.3);
  const across = (spread: number): number =>
    Math.asin(Math.min(0.95, (spread * guess * setup.aspect) / distance));
  const views: View[] = [];
  for (const turn of setup.room ? [-1, 1] : [-1]) {
    const mirrored = (turn > 0 ? MIRRORED : 0) + close;
    for (let k = 0; k < 5; k++) {
      // Five ways to open up the shot: level, from above and below, tighter and wider
      const spread = [0.5, 0.5, 0.5, 0.42, 0.58][k];
      const tilt = [0, 0.1, -0.1, 0.05, -0.05][k];
      const angle = across(spread);
      const forward = line.clone().multiplyScalar(Math.cos(angle));
      forward.addScaledVector(lateral, turn * Math.sin(angle));
      forward.addScaledVector(up0, tilt).normalize();
      const up = upFor(forward, up0, u);
      // Best: the ring seen open, not edge on
      const off = Math.abs(tilt) * 0.5 + Math.abs(spread - 0.5) + mirrored;
      views.push({ forward, up, score: Math.abs(forward.dot(n)) - off });
    }
    // Tipped up or down the shot: the two stacked in a tall picture, a flat ring seen open
    if (!setup.room && !shot.flatHoop && setup.aspect >= 1.2) continue;
    const stacked = setup.aspect < 1 ? 0 : STACKED;
    for (const spread of [0, 0.25]) {
      const angle = across(spread);
      for (const tip of [-1, -0.7, -0.4, 0.4, 0.7, 1]) {
        const forward = line.clone().multiplyScalar(Math.cos(angle));
        forward.addScaledVector(lateral, turn * Math.sin(angle)).normalize();
        forward.multiplyScalar(Math.cos(tip)).addScaledVector(up0, Math.sin(tip)).normalize();
        const up = upFor(forward, up0, u);
        const score = Math.abs(forward.dot(n)) - Math.abs(tip) * 0.1 - stacked - mirrored;
        views.push({ forward, up, score });
      }
    }
  }
  return views;
}

/**
 * In a room: straight into the wall the hoop is drawn on, and turned a little each way along
 * it, which always keeps that wall and sees the ring open.
 */
function wallViews(shot: Shot, axis: Vector3): View[] {
  const { n, u } = shot;
  const along = upFor(n, u, axis);
  const other = new Vector3().crossVectors(n, along);
  const views: View[] = [];
  for (const [a, b] of [
    [0, 0],
    [0.45, 0],
    [-0.45, 0],
    [0, 0.45],
    [0, -0.45],
  ]) {
    const forward = n.clone().negate().addScaledVector(along, Math.tan(a));
    forward.addScaledVector(other, Math.tan(b)).normalize();
    const up = upFor(forward, u, along);
    views.push({ forward, up, score: composed(shot, forward, up) * 0.5 - WALL_LOOK });
  }
  return views;
}

/** The views worth trying for a print of `setup`. */
function candidateViews(setup: ShowSetup): View[] {
  const toHoop = new Vector3().subVectors(setup.hoopCenter, setup.figurePos);
  const n = setup.hoopNormal.clone().normalize();
  const u = setup.figureUp.clone().normalize();
  const shot: Shot = {
    setup,
    toHoop,
    distance: Math.max(toHoop.length(), 0.01),
    n,
    u,
    flatHoop: Math.abs(n.dot(u)) > FLAT_HOOP,
  };
  const close = shot.distance < CLOSE;
  return [
    ...(close ? behindViews(shot) : []),
    ...alongViews(shot, close ? ALONG_CLOSE : 0),
    ...(setup.room ? wallViews(shot, setup.room.axis) : []),
  ];
}

/**
 * Frames the figure and the whole ring seen along `view`: up close snugly, the figure being the
 * picture; from range with room round the ring.
 */
function frameView(setup: ShowSetup, view: View): Vantage {
  const close = setup.figurePos.distanceTo(setup.hoopCenter) < CLOSE;
  const { forward, up } = view;
  const right = new Vector3().crossVectors(forward, up).normalize();
  const spare = close ? 1.05 : 1.3;
  const subjects: [Vector3, number, number][] = [
    [figureMiddle(setup), FIGURE_RADIUS, FIGURE_RADIUS],
    [setup.hoopCenter, ringReach(setup, right) * spare + 0.3, ringReach(setup, up) * spare + 0.3],
  ];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [point, reachX, reachY] of subjects) {
    const x = point.dot(right);
    const y = point.dot(up);
    minX = Math.min(minX, x - reachX);
    maxX = Math.max(maxX, x + reachX);
    minY = Math.min(minY, y - reachY);
    maxY = Math.max(maxY, y + reachY);
  }
  const room = close ? 1.08 : 1.3;
  const height = Math.max((maxY - minY) * room, ((maxX - minX) * 1.12) / setup.aspect);
  const depth = setup.figurePos.dot(forward);
  // Up close the subjects sit right of centre, as far as the picture has room: the left of the
  // frame belongs to the lettering
  const width = height * setup.aspect;
  const slack = Math.max(0, (width * 0.99 - (maxX - minX)) / 2);
  const shift = close ? -Math.min(0.13 * width, slack) : 0;
  const target = new Vector3()
    .addScaledVector(right, (minX + maxX) / 2 + shift)
    .addScaledVector(up, (minY + maxY) / 2)
    .addScaledVector(forward, depth);
  const quaternion = basisQuaternion(right, up, forward);
  return { target, right, up: up.clone(), forward: forward.clone(), height, quaternion };
}

/**
 * `look` with its tear laid across the line from the figure to the hoop on the picture, in the
 * middle of the gap between the figure and the ring, so the thrower stays in the home comic and
 * the hoop is in the universe beyond. An untorn look comes back as it is.
 */
export function placeTear(look: Look, setup: ShowSetup, vantage: Vantage): Look {
  const torn = cloneLook(look);
  if (torn.split <= 0) return torn;
  const [fx, fy] = onPicture(figureMiddle(setup), vantage);
  const [hx, hy] = onPicture(setup.hoopCenter, vantage);
  let lean = Math.atan2(hy - fy, hx - fx);
  // Laid nearly flat, the tear would cross mid-height far outside the picture
  if (Math.abs(Math.cos(lean)) < TEAR_STEEPEST) {
    lean = Math.atan2(Math.sin(lean), Math.sign(Math.cos(lean) || 1) * TEAR_STEEPEST);
  }
  const nx = Math.cos(lean);
  const ny = Math.sin(lean);
  const near = FIGURE_RADIUS / vantage.height + TEAR_WOBBLE;
  const far = (hx - fx) * nx + (hy - fy) * ny - setup.hoopRadius / vantage.height - TEAR_WOBBLE;
  const s = (near + far) / 2;
  const qx = fx + nx * s;
  const qy = fy + ny * s;
  // The shader measures across from where the tear crosses mid-height, in widths of the picture
  torn.splitLean = lean;
  torn.splitAt = 0.5 + (qx + (qy * ny) / nx) / setup.aspect;
  return torn;
}

/** Where along the arm that reaches through a door the tear crosses it: past the elbow. */
const TEAR_ON_ARM = 0.7;
/** The tear leans this much more than the way from the figure to the ring, and at most so far. */
const CROSS_LEAN = 0.24;
const CROSS_LEAN_MOST = 1.05;

/** What the tear of a staged picture is laid by, in the space of the scene. */
export interface CrossedPicture {
  eye: Vector3;
  turn: Quaternion;
  fov: number;
  figure: { position: Vector3 };
  hoop: { center: Vector3 };
  /** Shoulder and wrist of the arm that reaches through. */
  reach: readonly Vector3[];
}

/**
 * `look` with its tear laid across the arm that reaches after the ball: the forearm's end, the
 * hand, the ball and the ring are beyond it, the rest of the figure is not.
 */
export function crossTear(look: Look, picture: CrossedPicture, aspect: number): Look {
  const back = picture.turn.clone().invert();
  const tall = 2 * Math.tan((picture.fov * Math.PI) / 360);
  // Across and up from the middle of the picture, in its heights
  const seen = (point: Vector3): [number, number] => {
    const p = point.clone().sub(picture.eye).applyQuaternion(back);
    return [p.x / -p.z / tall, p.y / -p.z / tall];
  };
  const [shoulder, wrist] = picture.reach.map(seen);
  const [fx, fy] = seen(picture.figure.position);
  const [hx, hy] = seen(picture.hoop.center);
  const lean = Math.min(CROSS_LEAN_MOST, Math.atan2(hy - fy, hx - fx) + CROSS_LEAN);
  const qx = shoulder[0] + (wrist[0] - shoulder[0]) * TEAR_ON_ARM;
  const qy = shoulder[1] + (wrist[1] - shoulder[1]) * TEAR_ON_ARM;
  const torn = cloneLook(look);
  torn.splitLean = lean;
  torn.splitAt = 0.5 + (qx + qy * Math.tan(lean)) / aspect;
  return torn;
}

/** How far a point on the picture stands from the tear of `look`, negative on the home side. */
function tearDistance(look: Look, aspect: number, x: number, y: number): number {
  const c = (0.5 - look.splitAt) * aspect;
  return (x + c) * Math.cos(look.splitLean) + y * Math.sin(look.splitLean);
}

/** Judges the print seen from `vantage` in `look` on what makes it readable. */
export function judgePrint(setup: ShowSetup, vantage: Vantage, look: Look): PrintJudgement {
  const n = setup.hoopNormal.clone().normalize();
  const [fx, fy] = onPicture(figureMiddle(setup), vantage);
  const [hx, hy] = onPicture(setup.hoopCenter, vantage);
  const half = setup.aspect / 2 + 1e-6;
  const reachX = ringReach(setup, vantage.right) / vantage.height;
  const reachY = ringReach(setup, vantage.up) / vantage.height;
  const figureIn = Math.abs(fx) <= half && Math.abs(fy) <= 0.5;
  const inFrame = figureIn && Math.abs(hx) + reachX <= half && Math.abs(hy) + reachY <= 0.5 + 1e-6;
  let wallKept = true;
  if (setup.room) {
    const eye = vantage.target.clone().addScaledVector(vantage.forward, -PRINT_BACK);
    wallKept = !outsideWall(setup.room, n.clone().negate(), eye);
  }
  const open = Math.abs(vantage.forward.dot(n));
  const flat = Math.abs(n.dot(setup.figureUp.clone().normalize())) > FLAT_HOOP;
  const needOpen = Boolean(setup.room) || flat;
  let tear = Infinity;
  if (look.split > 0) {
    const figure = -tearDistance(look, setup.aspect, fx, fy) - FIGURE_RADIUS / vantage.height;
    const ring = tearDistance(look, setup.aspect, hx, hy) - setup.hoopRadius / vantage.height;
    tear = Math.min(figure, ring) - TEAR_WOBBLE;
  }
  const ok = inFrame && wallKept && (!needOpen || open >= OPEN_RING) && tear >= 0;
  return { inFrame, wallKept, open, needOpen, tear, ok };
}

/**
 * Plans the print: of the views worth trying, the best-composed one whose print passes. A throw
 * into another universe that no torn view can show well is printed as an ordinary basket.
 */
export function planPrint(setup: ShowSetup): PrintPlan {
  const views = candidateViews(setup);
  const framed = views.map((view) => ({ view, vantage: frameView(setup, view) }));
  const best = (look: Look, plain: boolean): PrintPlan | null => {
    let pick: PrintPlan | null = null;
    let top = -Infinity;
    for (const { view, vantage } of framed) {
      const placed = placeTear(look, setup, vantage);
      const judgement = judgePrint(setup, vantage, placed);
      if (!judgement.ok) continue;
      // Among the good ones: well composed, the ring open, the tear well clear
      const score =
        view.score +
        (judgement.needOpen ? judgement.open * 0.5 : 0) +
        (placed.split > 0 ? Math.min(judgement.tear, 0.1) * 2 : 0);
      if (score > top) {
        top = score;
        pick = { vantage, look: placed, judgement, plain };
      }
    }
    return pick;
  };
  const torn = best(setup.printLook ?? plainLook(setup.kind), false);
  if (torn) return torn;
  const ordinary = plainLook(setup.kind);
  const plain = best(ordinary, true);
  if (plain) return plain;
  // Nothing passes: the view that keeps the hoop's wall and sees the ring most open
  let last = framed[0];
  let top = -Infinity;
  for (const item of framed) {
    const judgement = judgePrint(setup, item.vantage, ordinary);
    const value = (judgement.wallKept ? 2 : 0) + (judgement.inFrame ? 1 : 0) + judgement.open;
    if (value > top) {
      top = value;
      last = item;
    }
  }
  const judgement = judgePrint(setup, last.vantage, ordinary);
  return { vantage: last.vantage, look: ordinary, judgement, plain: true };
}

/** Where a thorn of colour stands in the print, in the terms of the show's flat layers. */
export interface SpikePlace {
  /** Its middle, across in widths and up in heights of the picture, from the middle. */
  x: number;
  y: number;
  /** How long it is, in heights of the picture; 0 when there is no room for it. */
  length: number;
  /** 0 when it enters from the right edge, π from the left. */
  angle: number;
}

/** How the print's thorns sit round the hoop's height, and how long each is at most. */
const SPIKE_ROWS: readonly (readonly [number, number])[] = [
  [0.25, 0.2],
  [0.02, 0.26],
  [-0.2, 0.17],
];
/** The shortest thorn worth drawing, in widths of the picture; the room left before the ring. */
const SPIKE_SHORTEST = 0.1;
const SPIKE_GAP = 0.02;

/**
 * The thorns of colour that rush at the hoop in a swish print: in from the edge of the picture
 * nearest the hoop, at its height, stopping short of the ring.
 */
export function spikePlaces(setup: ShowSetup, vantage: Vantage): SpikePlace[] {
  const aspect = setup.aspect;
  const [hx, hy] = onPicture(setup.hoopCenter, vantage);
  const centre = hx / aspect;
  const reach = ringReach(setup, vantage.right) / vantage.height / aspect;
  const fromRight = centre >= 0;
  const room = fromRight ? 0.5 - (centre + reach) - SPIKE_GAP : centre - reach - SPIKE_GAP + 0.5;
  return SPIKE_ROWS.map(([dy, most]) => {
    const across = Math.min(most / aspect, 0.32, room);
    if (across < SPIKE_SHORTEST) return { x: 0, y: 0, length: 0, angle: 0 };
    const x = fromRight ? 0.5 - across / 2 : -0.5 + across / 2;
    const y = Math.max(-0.45, Math.min(0.45, hy + dy));
    return { x, y, length: across * aspect, angle: fromRight ? 0 : Math.PI };
  });
}

/** Where the flattened picture is seen from: the view of the planned print. */
export function chooseVantage(setup: ShowSetup): Vantage {
  return planPrint(setup).vantage;
}
