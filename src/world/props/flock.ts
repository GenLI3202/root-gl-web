/** The cranes as meshes: a flying pair with hinged wings, and birds standing at the water */
import { Euler, Matrix4, Mesh, Quaternion, Vector3 } from "three";
import type { Material } from "three";
import type { ModelPack } from "../../models/load";
import { LANDING, STANDING, craneAt } from "../cranes";
import { composeMatrix } from "../kit";
import { shapeOf } from "../models";

/** Drawn a little larger than life, to be seen across the lake */
const SIZE = 1.4;
/** The wing's shoulder on the body, and its wrist from there */
const SHOULDER = new Vector3(0.075, 0.045, 0.1);
const WRIST = new Vector3(0.5, 0.025, 0.07);
const ONE = new Vector3(1, 1, 1);
const FORWARD = new Vector3(0, 0, 1);

export interface Flock {
  meshes: Mesh[];
  /** Returns whether a bird has moved. `touch` is called where a wing tip meets the lake */
  update(seconds: number, night: number, touch: (x: number, z: number) => void): boolean;
}

export function buildFlock(models: ModelPack, material: Material): Flock {
  const standing = shapeOf(models, "crane-stand");
  const whole = shapeOf(models, "crane-fly");
  const part = (name: string) => models.get("crane-fly")?.parts.get(name)?.geometry ?? whole;
  const make = (name: string, geometry = standing): Mesh => {
    const mesh = new Mesh(geometry, material);
    mesh.name = name;
    mesh.matrixAutoUpdate = false;
    return mesh;
  };
  const still = STANDING.map(([at, yaw], i) => {
    const mesh = make(`crane-standing-${i}`);
    // The second looks the other way: the same bird turned over
    const flip = i % 2 === 0 ? 1 : -1;
    mesh.matrix.copy(composeMatrix({ at, rot: [0, yaw, 0], scale: SIZE }));
    mesh.matrix.multiply(new Matrix4().makeScale(flip, 1, 1));
    mesh.updateMatrixWorld();
    return mesh;
  });
  const birds = LANDING.map((_, i) => ({
    landed: make(`crane-landed-${i}`),
    body: make(`crane-body-${i}`, part("body")),
    wings: [1, -1].map((side) => ({
      side,
      inner: make(`crane-inner-${i}-${side}`, part("wing-inner")),
      outer: make(`crane-outer-${i}-${side}`, part("wing-outer")),
    })),
    touched: 0,
    state: "",
  }));

  const euler = new Euler();
  const turn = new Quaternion();
  const place = new Vector3();
  const size = new Vector3();
  const hinge = new Matrix4();
  const mirror = new Matrix4();
  return {
    meshes: [
      ...still,
      ...birds.flatMap(({ landed, body, wings }) =>
        [landed, body, ...wings.flatMap(({ inner, outer }) => [inner, outer])]),
    ],
    update(seconds, night, touch): boolean {
      let moved = false;
      birds.forEach((bird, index) => {
        const now = craneAt(index, seconds, night);
        const flying = now.state === "flying";
        if (flying || bird.state !== now.state) moved = true;
        bird.state = now.state;
        bird.landed.visible = now.state === "standing";
        bird.body.visible = flying;
        for (const { inner, outer } of bird.wings) {
          inner.visible = flying;
          outer.visible = flying;
        }
        if (now.state === "away") return;
        turn.setFromEuler(euler.set(-now.pitch, now.yaw, now.roll, "YXZ"));
        const frame = flying ? bird.body : bird.landed;
        frame.matrix.compose(place.set(...now.at), turn, size.setScalar(SIZE * now.size));
        frame.updateMatrixWorld();
        if (!flying) return;
        for (const { side, inner, outer } of bird.wings) {
          mirror.makeScale(side, 1, 1);
          hinge.compose(SHOULDER, turn.setFromAxisAngle(FORWARD, now.wing), ONE);
          inner.matrix.copy(bird.body.matrix).multiply(mirror).multiply(hinge);
          inner.updateMatrixWorld();
          hinge.compose(WRIST, turn.setFromAxisAngle(FORWARD, now.tip), ONE);
          outer.matrix.copy(inner.matrix).multiply(hinge);
          outer.updateMatrixWorld();
        }
        if (now.touches && seconds - bird.touched > 1.1) {
          bird.touched = seconds;
          touch(now.at[0], now.at[2]);
        }
      });
      return moved;
    },
  };
}
