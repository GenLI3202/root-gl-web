/**
 * The valley as it lies at the foot of the mountain: the same house, chapel, bridge, pavilion and
 * Buddha as in the real one, taken from the rough models that are already there, set out about a
 * lake of their own and drawn larger the further back they stand, so that from every bend of the
 * road one knows them again. All of them face the road.
 */
import { Matrix4 } from "three";
import type { Vec3 } from "../camera";
import type { Shrine } from "../layout";
import { SHRINE, PLACE } from "../layout";
import { composeMatrix } from "../kit";
import { CLIMB_MIDDLE, VALLEY_FACES, VALLEY_PADS, VALLEY_SCALE, fromValley, groundOf } from "./land";
import { FAR_MOUTH, fromFrame, turnFrame } from "./way";
import type { Flat } from "./way";

/** The mountain's frame as a matrix: from (u, y, v) to the world */
export const FRAME = new Matrix4()
  .makeRotationY(-turnFrame(0))
  .setPosition(FAR_MOUTH.at[0], 0, FAR_MOUTH.at[2]);

/**
 * The high range (`tools/models/src/world/pass-range.mjs`) is modelled a quarter as large and
 * lifted: this sets it down round the stage
 */
export const RANGE_PLACE: Matrix4 = FRAME.clone().multiply(
  composeMatrix({ at: [0, -56, 0], rot: [0, 0, 0], scale: 4 })
);

/** One thing in the valley: where, its size, and how far it is turned from facing the road */
interface Piece {
  model: string;
  p: number;
  q: number;
  scale: number;
  /** Radians, to its own left positive */
  turn?: number;
  /** Height of its foot; that of the ground if absent */
  y?: number;
}

const [cabinP, cabinQ] = VALLEY_PADS.cabin;
const [chapelP, chapelQ] = VALLEY_PADS.chapel;
const [cliffP, cliffQ] = VALLEY_PADS.cliff;
const [pavilionP, pavilionQ] = VALLEY_PADS.pavilion;

/** How much larger than in the real valley the cliff stands here, and how it is turned */
const CLIFF_SCALE = 2.2;
const CLIFF_TURN = -0.3;

export const PIECES: readonly Piece[] = [
  { model: "cabin-house", p: cabinP, q: cabinQ, scale: 3, turn: 0.5 },
  { model: "cabin-porch", p: cabinP, q: cabinQ, scale: 3, turn: 0.5 },
  { model: "chapel", p: chapelP, q: chapelQ, scale: 2.6, turn: 0.4 },
  { model: "longmen-cliff", p: cliffP, q: cliffQ, scale: CLIFF_SCALE, turn: CLIFF_TURN, y: 0.6 },
  { model: "losana", p: cliffP, q: cliffQ, scale: CLIFF_SCALE, turn: CLIFF_TURN, y: 0.6 },
  { model: "pavilion", p: pavilionP, q: pavilionQ, scale: 3.2, turn: -0.2 },
  { model: "bridge", p: 12, q: -54, scale: 2.4, turn: 0.06, y: 1.8 },
  { model: "jetty", p: cabinP + 29, q: cabinQ - 8, scale: 2.4, turn: 1.45, y: 0 },
  { model: "ink-peak-3", p: -12, q: -150, scale: 1.6, turn: 0.4, y: 6 },
  { model: "ink-peak-6", p: -34, q: -176, scale: 1.7, turn: -0.5, y: 10 },
];

/** Yaw, in the mountain's frame, of something that faces the road from the valley */
const FACING = Math.PI - VALLEY_FACES;

const frameOf = ({ p, q, scale, turn = 0, y }: Piece): Matrix4 => {
  const { u, v } = fromValley(p, q);
  return composeMatrix({
    at: [u, y ?? groundOf(u, v).height - 0.1, v],
    rot: [0, FACING + turn, 0],
    scale: scale * VALLEY_SCALE,
  });
};

/** Where a piece stands in the world */
export const placeOf = (piece: Piece): Matrix4 => FRAME.clone().multiply(frameOf(piece));

const cliff = PIECES.find(({ model }) => model === "longmen-cliff") as Piece;

/** A place of the real cliff's own frame, given in the world, as it lies here */
function moved([x, y, z]: Vec3): Vec3 {
  const { longmen } = PLACE;
  const [dx, dz] = [x - longmen.x, z - longmen.z];
  const [s, c] = [Math.sin(longmen.yaw), Math.cos(longmen.yaw)];
  const local: Vec3 = [dx * c - dz * s, y - longmen.y, dx * s + dz * c];
  const e = placeOf(cliff).elements;
  return [
    e[0] * local[0] + e[4] * local[1] + e[8] * local[2] + e[12],
    e[1] * local[0] + e[5] * local[1] + e[9] * local[2] + e[13],
    e[2] * local[0] + e[6] * local[1] + e[10] * local[2] + e[14],
  ];
}

const direction = (from: Vec3, way: Vec3): Vec3 => {
  const [a, b] = [moved(from), moved([from[0] + way[0], from[1] + way[1], from[2] + way[2]])];
  return [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
};

/** The Buddha's face here, and the lights that go with it */
export const SHRINE_BELOW: Shrine = {
  face: moved(SHRINE.face),
  reach: SHRINE.reach * CLIFF_SCALE * VALLEY_SCALE,
  waterFrom: direction(SHRINE.face, SHRINE.waterFrom),
  kindly: direction(SHRINE.face, SHRINE.kindly),
  niches: SHRINE.niches.map(([x, y, z, reach]) => [...moved([x, y, z]), reach * CLIFF_SCALE * VALLEY_SCALE]),
};

/** The middle of the climb in the world: the high range stands about it */
export const climbMiddle = (): Flat => fromFrame(CLIMB_MIDDLE.u, CLIMB_MIDDLE.v);

/** The middle of the lake in the world, for its light and its shadows */
export const lakeMiddle = (): Vec3 => {
  const { u, v } = fromValley(0, -34);
  const { x, z } = fromFrame(u, v);
  return [x, 10, z];
};
