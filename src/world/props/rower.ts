/**
 * The little figure who rows the boat out and dives in. Each builder is one rigid piece;
 * another module moves and turns them. Metres.
 * - `buildRower`: seated and rowing, with both oars. Frame: origin at the seat point (the hips
 *   rest on y = 0), facing -z (toward the stern); place it at `BOAT_ANCHORS.seat`.
 * - `buildDiver`: the same figure stretched in a dive. Frame: origin at the hips, the body along
 *   the y axis with head and hands toward -y, chest facing +z.
 */
import { BoxGeometry, Matrix4, Vector3 } from "three";
import { BOAT_ANCHORS } from "../anchors";
import { Geo, MAT } from "../kit";
import type { Vec3 } from "../kit";
import { C, mix } from "../palette";
import { HAND_REACH, figureOf, vec } from "./figure";
import type { Pose } from "./figure";

/** Oar pivot in the rower's frame (mirrored in x for the other side) */
const { seat, rowlockLeft } = BOAT_ANCHORS;
const ROWLOCK: Vec3 = [
  rowlockLeft[0] - seat[0],
  rowlockLeft[1] - seat[1],
  rowlockLeft[2] - seat[2],
];

const OAR = mix(C.woodLight, C.chalk, 0.2);
const LEATHER = mix(C.woodDark, C.black, 0.35);

/** A flat box centred on `centre`, its length along `long` and its width along `wide` */
function slab(geo: Geo, centre: Vector3, long: Vector3, wide: Vector3, size: Vec3): void {
  const thick = new Vector3().crossVectors(long, wide);
  const g = new BoxGeometry(size[0], size[1], size[2]);
  g.applyMatrix4(new Matrix4().makeBasis(wide, thick, long).setPosition(centre));
  geo.add(g, { color: OAR, mat: MAT.wood, flat: true });
}

/** Outboard direction of an oar on `side`, dipping toward the water, blade a little forward */
function oarDirection(side: number): Vector3 {
  const [pitch, yaw] = [0.34, -0.15];
  return new Vector3(side * Math.cos(pitch) * Math.cos(yaw), -Math.sin(pitch),
    -Math.cos(pitch) * Math.sin(yaw));
}

function addOar(geo: Geo, side: number): void {
  const pivot = new Vector3(side * ROWLOCK[0], ROWLOCK[1], ROWLOCK[2]);
  const d = oarDirection(side);
  const point = (t: number): Vec3 => vec(pivot.clone().addScaledVector(d, t));
  geo.bar(point(-0.62), point(-0.47), 0.02, { color: LEATHER, mat: MAT.wood, seg: 6 });
  geo.bar(point(-0.47), point(1.12), 0.024, { rb: 0.019, color: OAR, mat: MAT.wood, seg: 6 });
  geo.bar(point(-0.08), point(0.08), 0.03, { color: LEATHER, mat: MAT.hard, seg: 6 });
  const wide = new Vector3(0, 1, 0).addScaledVector(d, -d.y).normalize();
  slab(geo, pivot.clone().addScaledVector(d, 1.34), d, wide, [0.15, 0.02, 0.52]);
}

export function rowerPose(): Pose {
  const lean = 0.2;
  return {
    hip: new Vector3(0, 0.075, 0.02),
    up: new Vector3(0, Math.cos(lean), Math.sin(lean)),
    front: new Vector3(0, Math.sin(lean), -Math.cos(lean)),
    // On the grip, not round it: these hands have no fingers
    hand: new Vector3(...ROWLOCK).addScaledVector(oarDirection(1), -0.54).add(new Vector3(0, 0.03, 0.012)),
    handDir: new Vector3(0, -0.22, -1).normalize(),
    ankle: new Vector3(0.13, -0.14, -0.5),
    elbowHint: new Vector3(0.9, -0.6, 0.3),
    kneeHint: new Vector3(0.2, 1, -0.3),
    toes: new Vector3(0, -0.3, -1).normalize(),
  };
}

export function addOars(geo: Geo): void {
  addOar(geo, -1);
  addOar(geo, 1);
}

export function buildRower(): Geo {
  const geo = figureOf(rowerPose());
  addOars(geo);
  return geo;
}

export function diverPose(): Pose {
  return {
    hip: new Vector3(0, 0, 0),
    up: new Vector3(0, -1, 0),
    front: new Vector3(0, 0, 1),
    hand: new Vector3(0.03, -1.09 - HAND_REACH, 0),
    handDir: new Vector3(0, -1, 0),
    ankle: new Vector3(0.06, 0.84, 0),
    elbowHint: new Vector3(0, 0, 1),
    kneeHint: new Vector3(0, 0, 1),
    toes: new Vector3(0, 1, 0),
  };
}

export const buildDiver = (): Geo => figureOf(diverPose());
