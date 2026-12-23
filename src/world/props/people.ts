/**
 * The valley's neighbour on the bank: the same little figure as the rower, walking, standing and
 * riding. Each builder is one rigid piece; walking is a few of them shown in turn.
 * - `buildWalker(frame)`: one drawing of the walk. Frame: feet on y = 0, walking toward +z.
 * - `buildStander()`: standing still, same frame.
 * - `buildCyclist()`: seated on the bike, in the bike's own frame (front toward +x, the right
 *   side toward +z, wheels on y = 0); place it with the bike.
 */
import { Vector3 } from "three";
import { BIKE_ANCHORS } from "../anchors";
import { Geo } from "../kit";
import { addFigure } from "./figure";
import type { Pose, Side } from "./figure";

/** Drawings in one full walking cycle (two steps), and the ground one step covers */
export const WALK_FRAMES = 6;
export const STRIDE = 0.62;

/** Ankle height with the sole flat on the ground */
const ANKLE = 0.05;
const HIP_HALF = 0.095;
const HAND_OUT = 0.25;

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** One side of a walk at `phase` of its own cycle: 0 is the heel striking ahead */
function walkSide(phase: number, x: number, hipY: number): Side {
  const stance = phase < 0.5;
  const u = stance ? phase / 0.5 : (phase - 0.5) / 0.5;
  const z = stance ? STRIDE / 2 - STRIDE * u : -STRIDE / 2 + STRIDE * smooth(u);
  const lift = stance ? 0 : Math.sin(Math.PI * u);
  const swing = -Math.cos(phase * Math.PI * 2);
  return {
    ankle: new Vector3(x, ANKLE + 0.12 * lift, z),
    toes: new Vector3(0, -0.35 * lift, 1).normalize(),
    kneeHint: new Vector3(0, 0.2, 1),
    hand: new Vector3(Math.sign(x) * HAND_OUT, hipY - 0.03 + 0.04 * Math.abs(swing), 0.21 * swing),
    handDir: new Vector3(0, -1, 0.25 * swing + 0.1).normalize(),
    elbowHint: new Vector3(Math.sign(x) * 0.3, 0, -1),
  };
}

function walkPose(phase: number): Pose {
  const hipY = 0.87 - 0.03 * Math.cos(phase * Math.PI * 4);
  return {
    hip: new Vector3(0, hipY, 0),
    up: new Vector3(0, 1, 0.04).normalize(),
    front: new Vector3(0, -0.04, 1).normalize(),
    // Facing +z, the figure's own first side lies toward -x
    ...walkSide(phase, -HIP_HALF, hipY),
    other: walkSide((phase + 0.5) % 1, HIP_HALF, hipY),
  };
}

export function buildWalker(frame: number): Geo {
  const geo = new Geo();
  addFigure(geo, walkPose((frame % WALK_FRAMES) / WALK_FRAMES));
  return geo;
}

export function buildStander(): Geo {
  const hipY = 0.885;
  const side = (x: number): Side => ({
    ankle: new Vector3(x, ANKLE, 0),
    toes: new Vector3(Math.sign(x) * 0.15, 0, 1).normalize(),
    kneeHint: new Vector3(0, 0, 1),
    hand: new Vector3(Math.sign(x) * HAND_OUT, hipY - 0.02, 0.03),
    handDir: new Vector3(0, -1, 0.08).normalize(),
    elbowHint: new Vector3(Math.sign(x) * 0.3, 0, -1),
  });
  const geo = new Geo();
  addFigure(geo, {
    hip: new Vector3(0, hipY, 0),
    up: new Vector3(0, 1, 0),
    front: new Vector3(0, 0, 1),
    ...side(-HIP_HALF),
    other: side(HIP_HALF),
  });
  return geo;
}

export function buildCyclist(): Geo {
  // Low over the bars, hands on the hoods, feet on the pedals as the cranks stand
  const up = new Vector3(0.84, 0.54, 0).normalize();
  const front = new Vector3(0.54, -0.84, 0).normalize();
  const side = (z: number, pedal: readonly [number, number, number]): Side => ({
    hand: new Vector3(BIKE_ANCHORS.hoodRight[0], BIKE_ANCHORS.hoodRight[1] + 0.03, z * BIKE_ANCHORS.hoodRight[2]),
    handDir: new Vector3(1, -0.25, 0).normalize(),
    elbowHint: new Vector3(-0.2, -0.5, z),
    ankle: new Vector3(pedal[0] - 0.06, pedal[1] + 0.1, pedal[2]),
    kneeHint: new Vector3(1, 0.4, z * 0.1),
    toes: new Vector3(1, -0.2, 0).normalize(),
  });
  const geo = new Geo();
  addFigure(geo, {
    hip: new Vector3(BIKE_ANCHORS.saddleTop[0] + 0.02, BIKE_ANCHORS.saddleTop[1] + 0.08, 0),
    up,
    front,
    // Leaning forward along +x, the figure's own first side lies toward +z: the bike's right
    ...side(1, BIKE_ANCHORS.pedalRight),
    other: side(-1, BIKE_ANCHORS.pedalLeft),
  });
  return geo;
}
