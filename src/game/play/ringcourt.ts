import {
  BoxGeometry,
  Group,
  Matrix4,
  Mesh,
  type Scene,
  type ShaderMaterial,
  TorusGeometry,
  Vector3,
} from "three";
import { FLAT_ID, type IdAllocator, toonMaterial } from "../render/materials";
import { INK } from "../render/palette";
import { RING_BODY, RING_COURT, RING_HOOP } from "../sim/ringcourt";
import { bodyPosition } from "../sim/system";
import type { Vec3 } from "../sim/types";
import type { HoopPlacement } from "../stage";

const LINE_WIDTH = 0.16;
const LINE_HEIGHT = 0.06;
/** Arc along the middle of the rings from the gate to the line a free throw is taken from. */
const FREE_ARC = 3.6;

/** The court on Saturn's rings as it is drawn: the gate, and the lines painted across the rings. */
export class RingCourt {
  readonly group = new Group();
  /** The gate where it is now; `update` keeps it with the planet. */
  readonly placement: HoopPlacement = {
    center: new Vector3(),
    normal: new Vector3(RING_HOOP.normal.x, RING_HOOP.normal.y, RING_HOOP.normal.z),
    radius: RING_HOOP.radius,
    tube: RING_HOOP.tube,
  };
  private readonly materials: ShaderMaterial[] = [];
  private readonly at: Vec3 = { x: 0, y: 0, z: 0 };

  constructor(scene: Scene, ids: IdAllocator) {
    const rim = toonMaterial({ color: INK.yellowPale, id: ids.take(), lit: false });
    const paint = toonMaterial({ color: INK.white, id: FLAT_ID, lit: false });
    this.materials.push(rim, paint);

    const gate = new Mesh(new TorusGeometry(RING_HOOP.radius, RING_HOOP.tube, 6, 40), rim);
    gate.position.set(RING_HOOP.center.x, RING_HOOP.center.y, RING_HOOP.center.z);
    gate.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), this.placement.normal);
    this.group.add(gate);

    const mid = (RING_COURT.inner + RING_COURT.outer) / 2;
    const normal = new Vector3(RING_COURT.normal.x, RING_COURT.normal.y, RING_COURT.normal.z);
    const along = new Vector3(RING_COURT.along.x, RING_COURT.along.y, RING_COURT.along.z);
    const out = new Vector3(RING_COURT.out.x, RING_COURT.out.y, RING_COURT.out.z);
    // Lines across the rings: under the gate, where a free throw is taken, and the three-point line
    for (const arc of [0, FREE_ARC, RING_COURT.threeArc]) {
      const angle = arc / mid;
      const radial = out.clone().multiplyScalar(Math.cos(angle)).addScaledVector(along, Math.sin(angle));
      const width = arc === RING_COURT.threeArc ? LINE_WIDTH * 2 : LINE_WIDTH;
      const line = new Mesh(new BoxGeometry(RING_COURT.outer - RING_COURT.inner, LINE_HEIGHT, width), paint);
      line.position.copy(radial).multiplyScalar(mid);
      line.quaternion.setFromRotationMatrix(
        new Matrix4().makeBasis(radial, normal, radial.clone().cross(normal)),
      );
      this.group.add(line);
    }
    scene.add(this.group);
    this.update(0);
  }

  /** Moves the court to where the planet is at time `t`. */
  update(t: number): void {
    bodyPosition(RING_BODY, t, this.at);
    this.group.position.set(this.at.x, this.at.y, this.at.z);
    this.placement.center.set(
      this.at.x + RING_HOOP.center.x,
      this.at.y + RING_HOOP.center.y,
      this.at.z + RING_HOOP.center.z,
    );
  }

  /** The gate as it stands at time `t`. */
  placementAt(t: number): HoopPlacement {
    bodyPosition(RING_BODY, t, this.at);
    return {
      center: new Vector3(
        this.at.x + RING_HOOP.center.x,
        this.at.y + RING_HOOP.center.y,
        this.at.z + RING_HOOP.center.z,
      ),
      normal: this.placement.normal.clone(),
      radius: RING_HOOP.radius,
      tube: RING_HOOP.tube,
    };
  }

  dispose(): void {
    for (const child of this.group.children) (child as Mesh).geometry.dispose();
    for (const material of this.materials) material.dispose();
    this.group.removeFromParent();
  }
}
