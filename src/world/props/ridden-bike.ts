/**
 * The bike while somebody rides it: seven pieces that turn against each other. In the bike's own
 * frame +x is ahead, +z the right, and the wheels stand on y = 0.
 */
import { Matrix4, Mesh, Vector3 } from "three";
import type { Material } from "three";
import type { Model } from "../../models/load";
import { BIKE_ANCHORS } from "../anchors";
import type { Vec3 } from "../camera";
import type { Fit } from "../stance";

/** A point on the steering axis, and the way it leans back */
export const STEER_AXIS: Vec3 = [0.4322, 0.68, 0];
const AXIS = new Vector3(-0.3249, 1, 0).normalize();

export const FIT: Fit = {
  saddle: BIKE_ANCHORS.saddleTop,
  bottomBracket: BIKE_ANCHORS.bottomBracket,
  crank: 0.1725,
  pedalHalf: 0.112,
  hood: BIKE_ANCHORS.hoodRight,
};
/** The wheels' radius, the way between the hubs, and how far the rear one lies behind the origin */
export const WHEEL = 0.34;
export const WHEELBASE = BIKE_ANCHORS.frontAxle[0] - BIKE_ANCHORS.rearAxle[0];
export const REAR = -BIKE_ANCHORS.rearAxle[0];

/** How the model's right crank stands, from straight ahead */
const CRANK_REST = Math.atan2(
  BIKE_ANCHORS.pedalRight[1] - BIKE_ANCHORS.bottomBracket[1],
  BIKE_ANCHORS.pedalRight[0]
);

export class RiddenBike {
  readonly meshes: readonly Mesh[];
  private readonly piece: ReadonlyMap<string, { mesh: Mesh; pivot: Vec3 }>;
  private readonly turn = new Matrix4();
  private readonly place = new Matrix4();
  private readonly at = new Vector3();

  constructor(model: Model, material: Material) {
    this.piece = new Map(
      [...model.parts.values()].map(({ name, geometry, pivot }) => {
        const mesh = new Mesh(geometry, material);
        mesh.name = `bike-${name}`;
        mesh.matrixAutoUpdate = false;
        return [name, { mesh, pivot }];
      })
    );
    this.meshes = [...this.piece.values()].map(({ mesh }) => mesh);
  }

  /**
   * Stand in the world as `frame` says. `rolled` is how far the wheels have turned and `crank`
   * where the left crank stands from straight ahead, both growing as one rides on, in radians;
   * `steer` turns the bars to the left.
   */
  pose(frame: Matrix4, rolled: number, crank: number, steer: number): void {
    const { place, turn, at } = this;
    const set = (name: string, angle: number, base: Matrix4, axis?: Vector3): void => {
      const piece = this.piece.get(name);
      if (!piece) return;
      if (axis) turn.makeRotationAxis(axis, angle);
      else turn.makeRotationZ(angle);
      turn.setPosition(...piece.pivot);
      piece.mesh.matrix.multiplyMatrices(base, turn);
      piece.mesh.matrixWorld.copy(piece.mesh.matrix);
    };
    set("frame", 0, frame);
    set("fork", steer, frame, AXIS);
    // The front wheel goes round with the bars about the steering axis
    place.makeTranslation(...STEER_AXIS)
      .multiply(turn.makeRotationAxis(AXIS, steer))
      .multiply(turn.makeTranslation(-STEER_AXIS[0], -STEER_AXIS[1], -STEER_AXIS[2]))
      .premultiply(frame);
    set("wheel-front", -rolled, place);
    set("wheel-rear", -rolled, frame);
    // The model's right crank points ahead; the left one is across from it
    const right = -(crank + Math.PI) - CRANK_REST;
    set("cranks", right, frame);
    for (const [name, foot] of [["pedal-left", crank], ["pedal-right", crank + Math.PI]] as const) {
      const piece = this.piece.get(name);
      if (!piece) continue;
      const [cx, cy] = [BIKE_ANCHORS.bottomBracket[0], BIKE_ANCHORS.bottomBracket[1]];
      at.set(cx + Math.cos(foot) * FIT.crank, cy - Math.sin(foot) * FIT.crank, piece.pivot[2]);
      turn.makeRotationZ(-0.22 - 0.2 * Math.cos(foot + 0.7 + Math.PI)).setPosition(at);
      piece.mesh.matrix.multiplyMatrices(frame, turn);
      piece.mesh.matrixWorld.copy(piece.mesh.matrix);
    }
  }

  dispose(): void {
    for (const { geometry } of this.meshes) geometry.dispose();
  }
}
